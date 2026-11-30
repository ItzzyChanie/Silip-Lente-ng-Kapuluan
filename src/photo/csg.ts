/**
 * CSG for the photo mechanic (three-bvh-csg), part-aware:
 *  - intersect(): what of a piece lies inside a photo frustum (capture)
 *  - subtract():  what lies outside it (placement carves space)
 * Parts fully inside/outside the frustum are kept or dropped without any boolean
 * math; only parts straddling a frustum plane go through CSG.
 */
import * as THREE from 'three';
import { Brush, Evaluator, INTERSECTION, SUBTRACTION } from 'three-bvh-csg';
import { STANDARD_ATTRIBUTES, mergeStandard } from '@/art/builder';
import { frustumVolume, type FrustumParams } from './frustum';
import { classifyPart, ensureIndex, extractParts, getParts, rangeBox, PART_CONVEX, PART_NONCONVEX, PART_OPEN, type Part } from './parts';
import { clipRegion, intersectRegion, subtractRegions, TriSink, type CapStyle } from './clip';

const evaluator = new Evaluator();
evaluator.attributes = [...STANDARD_ATTRIBUTES];
evaluator.useGroups = false;
const dummyMaterial = new THREE.MeshBasicMaterial();

/** Kept for API symmetry with the session's disposal (no persistent caches now). */
export function releaseBrush(_geometry: THREE.BufferGeometry) {}

const capCache = new WeakMap<THREE.BufferGeometry, CapStyle>();

/**
 * The color/pattern covering the most surface area of a geometry. Used to paint
 * the "cut faces" so a sliced wall shows wall color inside, not grey.
 */
export function capStyleOf(g: THREE.BufferGeometry): CapStyle {
  const hit = capCache.get(g);
  if (hit) return hit;
  const pos = g.attributes.position;
  const col = g.attributes.color;
  const pat = g.attributes.pattern;
  const idx = g.index;
  const tris = idx ? idx.count / 3 : pos.count / 3;
  const step = Math.max(1, Math.floor(tris / 1500));
  const buckets = new Map<string, { area: number; r: number; gr: number; b: number; p: number }>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let t = 0; t < tris; t += step) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    const area = b.sub(a).cross(c.sub(a)).length();
    const r = col.getX(i0);
    const gg = col.getY(i0);
    const bb = col.getZ(i0);
    const key = `${Math.round(r * 12)}|${Math.round(gg * 12)}|${Math.round(bb * 12)}`;
    const e = buckets.get(key) ?? { area: 0, r, gr: gg, b: bb, p: pat.getX(i0) };
    e.area += area;
    buckets.set(key, e);
  }
  let best = { area: -1, r: 0.6, gr: 0.6, b: 0.6, p: 0 };
  for (const e of buckets.values()) if (e.area > best.area) best = e;
  const style = { color: new THREE.Color(best.r * 0.9, best.gr * 0.9, best.b * 0.9), pattern: best.p };
  capCache.set(g, style);
  return style;
}

function triCount(g: THREE.BufferGeometry) {
  return g.index ? g.index.count / 3 : g.attributes.position.count / 3;
}

/** Raw boolean op between a (small) geometry and the frustum volume. */
function boolean(geometry: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, op: typeof INTERSECTION, style: CapStyle) {
  const t0 = performance.now();
  const a = new Brush(geometry, dummyMaterial);
  a.updateMatrixWorld(true);
  const fb = new Brush(frustumVolume(params, style.color, style.pattern), dummyMaterial);
  world.decompose(fb.position, fb.quaternion, fb.scale);
  fb.updateMatrixWorld(true);
  try {
    const out = evaluator.evaluate(a, fb, op).geometry;
    if (import.meta.env.DEV && performance.now() - t0 > 25) {
      console.debug(`[silip] csg ${op === SUBTRACTION ? 'sub' : 'int'} ${(performance.now() - t0).toFixed(0)}ms tris=${triCount(geometry)}`);
    }
    return out;
  } catch (e) {
    console.warn('[silip] CSG failed', e);
    return null;
  } finally {
    a.disposeCacheData();
    fb.disposeCacheData();
    fb.geometry.dispose();
  }
}

export type CutResult = { kind: 'unchanged' } | { kind: 'empty' } | { kind: 'geometry'; geometry: THREE.BufferGeometry };

function cut(geometry: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, frustum: THREE.Frustum, op: typeof INTERSECTION): CutResult {
  const parts = getParts(geometry);
  const inside: Part[] = [];
  const outside: Part[] = [];
  const straddle: Part[] = [];
  for (const p of parts) {
    const k = classifyPart(p, frustum);
    (k === 'inside' ? inside : k === 'outside' ? outside : straddle).push(p);
  }
  const keep = op === INTERSECTION ? inside : outside;
  if (op === SUBTRACTION && keep.length === parts.length) return { kind: 'unchanged' };
  if (!straddle.length) {
    if (!keep.length) return { kind: 'empty' };
    if (keep.length === parts.length) return { kind: 'geometry', geometry: geometry.clone() };
    return { kind: 'geometry', geometry: extractParts(geometry, keep) };
  }

  const pieces: THREE.BufferGeometry[] = [];
  if (keep.length) pieces.push(extractParts(geometry, keep));

  // Fast path: convex (or open) parts are clipped directly, region by region.
  const planes = frustum.planes;
  const regions = op === INTERSECTION ? [intersectRegion(planes)] : subtractRegions(planes);
  const nonconvex: Part[] = [];
  for (const p of straddle) {
    if (p.k === PART_NONCONVEX) {
      nonconvex.push(p);
      continue;
    }
    const style = partStyle(geometry, p);
    for (const cons of regions) {
      const sink = new TriSink();
      clipRegion(geometry, p.s, p.c, p.nc, cons, p.k !== PART_OPEN, style, sink);
      const g = sinkToGeometry(sink, p.k === PART_OPEN ? PART_OPEN : PART_CONVEX);
      if (g) pieces.push(g);
    }
  }

  // Slow path: general boolean for the few non-convex parts (arches, torus, ground with holes).
  if (nonconvex.length) {
    const sub = extractParts(geometry, nonconvex);
    const res = boolean(sub, params, world, op, capStyleOf(sub));
    sub.dispose();
    if (res) {
      ensureIndex(res);
      if (triCount(res) > 0) {
        res.userData.parts = [{ s: 0, c: res.index!.count, b: rangeBox(res, 0, res.index!.count), k: PART_NONCONVEX }];
        pieces.push(res);
      } else res.dispose();
    } else if (op === SUBTRACTION) {
      pieces.push(extractParts(geometry, nonconvex)); // CSG failed: keep them untouched
    }
  }

  if (!pieces.length) return { kind: 'empty' };
  let out: THREE.BufferGeometry;
  if (pieces.length === 1) out = pieces[0];
  else {
    out = mergeStandard(pieces);
    pieces.forEach((p) => p.dispose());
  }
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return { kind: 'geometry', geometry: out };
}

/** Cap color for a part: its own (first vertex) color, slightly darker. */
function partStyle(g: THREE.BufferGeometry, p: Part): CapStyle {
  const v = g.index!.array[p.s];
  const col = g.attributes.color;
  return {
    color: new THREE.Color(col.getX(v) * 0.88, col.getY(v) * 0.88, col.getZ(v) * 0.88),
    pattern: g.attributes.pattern.getX(v),
  };
}

function sinkToGeometry(sink: TriSink, kind: number): THREE.BufferGeometry | null {
  const n = sink.vertexCount;
  if (n < 3) return null;
  const a = sink.arrays();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(a.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(a.normal, 3));
  g.setAttribute('color', new THREE.BufferAttribute(a.color, 3));
  g.setAttribute('sway', new THREE.BufferAttribute(a.sway, 1));
  g.setAttribute('pattern', new THREE.BufferAttribute(a.pattern, 1));
  ensureIndex(g);
  const nc = sink.noOutline ? 0 : sink.surfaceCount;
  g.userData.parts = [{ s: 0, c: n, b: rangeBox(g, 0, n), k: kind, nc }];
  return g;
}

/**
 * Resolve a cut without boolean math when no part straddles the frustum.
 * Returns null when real CSG is needed.
 */
export function quickCut(geometry: THREE.BufferGeometry, frustum: THREE.Frustum, op: 'int' | 'sub'): CutResult | null {
  const parts = getParts(geometry);
  const keep: Part[] = [];
  for (const p of parts) {
    const k = classifyPart(p, frustum);
    if (k === 'straddle') return null;
    if ((op === 'int') === (k === 'inside')) keep.push(p);
  }
  if (op === 'sub' && keep.length === parts.length) return { kind: 'unchanged' };
  if (!keep.length) return { kind: 'empty' };
  if (keep.length === parts.length) return { kind: 'geometry', geometry: geometry.clone() };
  return { kind: 'geometry', geometry: extractParts(geometry, keep) };
}

export function intersect(geometry: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, frustum: THREE.Frustum) {
  return cut(geometry, params, world, frustum, INTERSECTION);
}

export function subtract(geometry: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, frustum: THREE.Frustum) {
  return cut(geometry, params, world, frustum, SUBTRACTION);
}

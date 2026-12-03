/**
 * ModelBuilder: assembles many small shapes into a few merged meshes (one per
 * material + collision bucket). Every vertex carries the same attribute set so
 * the photo mechanic (CSG) can cut and recombine ANY world geometry:
 *   position, normal, color (linear RGB), sway (foliage wind weight / water foam),
 *   pattern (procedural surface pattern id, see Pattern).
 */
import * as THREE from 'three';
import { rng } from './palette';
import * as S from './shapes';

export type MatKey = 'toon' | 'glow' | 'glass' | 'water';

/** Procedural surface patterns drawn in the toon shader from world position. */
export const Pattern = {
  none: 0,
  cobble: 1,
  planks: 2,
  weave: 3,
  thatch: 4,
  brick: 5,
  tiles: 6,
  grass: 7,
  stripes: 8,
  /** City windows (glowing at night): office curtain wall, apartments, old shophouses. */
  windows: 9,
  flats: 10,
  shophouse: 11,
} as const;
export type PatternId = (typeof Pattern)[keyof typeof Pattern];

export interface PartOpts {
  color: number;
  mat?: MatKey;
  pattern?: PatternId;
  /** Wind weight: constant, or [bottom, top] mapped over the part's local height. */
  sway?: number | [number, number];
  /** Per-vertex sway from LOCAL position (overrides `sway`), e.g. radial water foam. */
  swayFn?: (x: number, y: number, z: number) => number;
  /** Whether the part gets a physics collider (default: true for toon/glass). */
  collide?: boolean;
  /** Random brightness variation, 0..1 (default 0.035). */
  jitter?: number;
  /** Set false to skip the ink outline (e.g. ground slabs that tile seamlessly). */
  outline?: boolean;
}

export interface Xf {
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: number | [number, number, number];
}

export interface BuiltPart {
  geometry: THREE.BufferGeometry;
  mat: MatKey;
  collide: boolean;
}

export const STANDARD_ATTRIBUTES = ['position', 'normal', 'color', 'sway', 'pattern'] as const;

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

export function xfMatrix(xf: Xf, out = new THREE.Matrix4()) {
  const p = xf.pos ?? [0, 0, 0];
  const r = xf.rot ?? [0, 0, 0];
  const sc = xf.scale ?? 1;
  _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ'));
  if (typeof sc === 'number') _s.set(sc, sc, sc);
  else _s.set(sc[0], sc[1], sc[2]);
  return out.compose(_v.set(p[0], p[1], p[2]), _q, _s);
}

interface Bucket {
  mat: MatKey;
  collide: boolean;
  geos: THREE.BufferGeometry[];
}

export class ModelBuilder {
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private buckets = new Map<string, Bucket>();
  private rand: () => number;

  constructor(seed = 7) {
    this.rand = rng(seed);
  }

  /** Random 0..1 from the builder's deterministic stream. */
  random() {
    return this.rand();
  }

  push(xf: Xf | THREE.Matrix4) {
    const m = xf instanceof THREE.Matrix4 ? xf : xfMatrix(xf);
    this.stack.push(this.top().clone().multiply(m));
    return this;
  }

  pop() {
    if (this.stack.length > 1) this.stack.pop();
    return this;
  }

  /** Run `fn` with an extra local transform applied. */
  at(xf: Xf | THREE.Matrix4, fn: () => void) {
    this.push(xf);
    fn();
    this.pop();
    return this;
  }

  top() {
    return this.stack[this.stack.length - 1];
  }

  /** Add a shape. The geometry is consumed (transformed in place). */
  add(geo: THREE.BufferGeometry, opts: PartOpts, xf: Xf = {}) {
    const g = geo;
    const count = g.attributes.position.count;

    // Sway weights computed from local height BEFORE transforming.
    const sway = new Float32Array(count);
    if (opts.swayFn) {
      const pos = g.attributes.position;
      for (let i = 0; i < count; i++) sway[i] = opts.swayFn(pos.getX(i), pos.getY(i), pos.getZ(i));
    } else if (opts.sway !== undefined) {
      if (typeof opts.sway === 'number') sway.fill(opts.sway);
      else {
        g.computeBoundingBox();
        const bb = g.boundingBox!;
        const span = Math.max(1e-4, bb.max.y - bb.min.y);
        const pos = g.attributes.position;
        for (let i = 0; i < count; i++) {
          const t = (pos.getY(i) - bb.min.y) / span;
          sway[i] = opts.sway[0] + (opts.sway[1] - opts.sway[0]) * t * t;
        }
      }
    }

    g.applyMatrix4(_m.copy(this.top()).multiply(xfMatrix(xf)));

    const jitter = opts.jitter ?? 0.035;
    _c.setHex(opts.color);
    const k = 1 + (this.rand() * 2 - 1) * jitter;
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      col[i * 3] = Math.min(1, _c.r * k);
      col[i * 3 + 1] = Math.min(1, _c.g * k);
      col[i * 3 + 2] = Math.min(1, _c.b * k);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('sway', new THREE.BufferAttribute(sway, 1));
    g.setAttribute('pattern', new THREE.BufferAttribute(new Float32Array(count).fill(opts.pattern ?? 0), 1));
    if (opts.outline === false) g.userData.noOutline = true;

    const mat = opts.mat ?? 'toon';
    const collide = opts.collide ?? (mat === 'toon' || mat === 'glass');
    const key = `${mat}|${collide ? 1 : 0}`;
    let b = this.buckets.get(key);
    if (!b) {
      b = { mat, collide, geos: [] };
      this.buckets.set(key, b);
    }
    b.geos.push(g);
    return this;
  }

  // ---------- Convenience helpers (all accept a local transform) ----------

  box(w: number, h: number, d: number, opts: PartOpts & { r?: number }, xf: Xf = {}) {
    const r = opts.r ?? Math.min(0.08, Math.min(w, h, d) * 0.25);
    // LOD by size: tiny bevels aren't visible, so small parts get cheaper geometry.
    if (r <= 0.012) return this.add(S.box(w, h, d), opts, xf);
    const seg = Math.max(w, h, d) < 0.6 || r < 0.035 ? 1 : 2;
    return this.add(S.roundedBox(w, h, d, r, seg), opts, xf);
  }

  /** Box whose base sits on the given position (handy for buildings and props). */
  block(w: number, h: number, d: number, opts: PartOpts & { r?: number }, pos: [number, number, number] = [0, 0, 0], rotY = 0) {
    return this.box(w, h, d, opts, { pos: [pos[0], pos[1] + h / 2, pos[2]], rot: [0, rotY, 0] });
  }

  cyl(r: number, h: number, opts: PartOpts & { bevel?: number; radial?: number }, xf: Xf = {}) {
    const geo = (opts.bevel ?? 0.04) > 0 ? S.roundedCylinder(r, h, opts.bevel ?? 0.04, opts.radial ?? 14) : S.cylinder(r, r, h, opts.radial ?? 14);
    return this.add(geo, opts, xf);
  }

  /** Straight run of steps rising along +Z. */
  stairs(w: number, stepH: number, stepD: number, count: number, opts: PartOpts, xf: Xf = {}) {
    this.at(xf, () => {
      for (let i = 0; i < count; i++) {
        const h = stepH * (i + 1);
        this.box(w, h, stepD, { ...opts, r: 0.04 }, { pos: [0, h / 2, i * stepD + stepD / 2] });
      }
    });
    return this;
  }

  /** Simple picket fence along +X from the local origin. */
  fence(length: number, height: number, opts: PartOpts, xf: Xf = {}) {
    this.at(xf, () => {
      const posts = Math.max(2, Math.round(length / 0.6) + 1);
      for (let i = 0; i < posts; i++) {
        const x = (i / (posts - 1)) * length;
        this.box(0.12, height, 0.12, { ...opts, r: 0.03 }, { pos: [x, height / 2, 0] });
      }
      this.box(length + 0.1, 0.08, 0.06, { ...opts, r: 0.02 }, { pos: [length / 2, height * 0.75, 0.07] });
      this.box(length + 0.1, 0.08, 0.06, { ...opts, r: 0.02 }, { pos: [length / 2, height * 0.3, 0.07] });
    });
    return this;
  }

  /** Merge each bucket into a single indexed geometry. */
  build(): BuiltPart[] {
    const out: BuiltPart[] = [];
    for (const b of this.buckets.values()) {
      const geometry = mergeStandard(b.geos);
      b.geos.forEach((g) => g.dispose());
      out.push({ geometry, mat: b.mat, collide: b.collide });
    }
    this.buckets.clear();
    return out;
  }
}

/** Concatenate geometries that all carry the STANDARD_ATTRIBUTES + an index. */
export function mergeStandard(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let vCount = 0;
  let iCount = 0;
  for (const g of geos) {
    vCount += g.attributes.position.count;
    iCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const sizes: Record<string, number> = { position: 3, normal: 3, color: 3, sway: 1, pattern: 1 };
  const arrays: Record<string, Float32Array> = {};
  for (const a of STANDARD_ATTRIBUTES) arrays[a] = new Float32Array(vCount * sizes[a]);
  const index = new Uint32Array(iCount);
  // Part table: which index range came from which shape (see photo/parts.ts).
  const parts: { s: number; c: number; b: number[]; k?: number; nc?: number }[] = [];
  let vo = 0;
  let io = 0;
  for (const g of geos) {
    const n = g.attributes.position.count;
    const ic = g.index ? g.index.count : n;
    const srcParts = g.userData.parts as { s: number; c: number; b: number[]; k?: number; nc?: number }[] | undefined;
    if (srcParts?.length) {
      for (const p of srcParts) parts.push({ s: p.s + io, c: p.c, b: p.b, k: p.k, nc: p.nc });
    } else {
      if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox!;
      // Shape kind set by the shape builders (convex unless flagged otherwise).
      parts.push({
        s: io,
        c: ic,
        b: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z],
        k: g.userData.kind ?? 0,
        nc: g.userData.noOutline ? 0 : undefined,
      });
    }
    for (const a of STANDARD_ATTRIBUTES) {
      const src = g.attributes[a] as THREE.BufferAttribute | undefined;
      if (src) arrays[a].set(src.array as Float32Array, vo * sizes[a]);
    }
    if (g.index) {
      const idx = g.index.array;
      for (let i = 0; i < idx.length; i++) index[io + i] = idx[i] + vo;
      io += idx.length;
    } else {
      for (let i = 0; i < n; i++) index[io + i] = vo + i;
      io += n;
    }
    vo += n;
  }
  const out = new THREE.BufferGeometry();
  for (const a of STANDARD_ATTRIBUTES) out.setAttribute(a, new THREE.BufferAttribute(arrays[a], sizes[a]));
  out.setIndex(new THREE.BufferAttribute(index, 1));
  out.userData.parts = parts;
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

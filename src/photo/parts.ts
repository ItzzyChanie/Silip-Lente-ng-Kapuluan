/**
 * Geometry "parts": every merged geometry remembers which index range came from
 * which original shape (box, cylinder…) plus its bounding box. The photo cutter
 * uses this to keep/drop whole parts instantly and only runs CSG on the parts
 * that actually straddle a frustum boundary — a huge speed-up for big merged
 * models like grass patches, jeepneys and bunting.
 */
import * as THREE from 'three';
import { STANDARD_ATTRIBUTES } from '@/art/builder';

export interface Part {
  /** Start offset in the index buffer and number of indices. */
  s: number;
  c: number;
  /** Bounding box: min xyz, max xyz. */
  b: [number, number, number, number, number, number];
  /** Shape kind: 0/undefined closed convex, 1 non-convex (needs CSG), 2 open surface. */
  k?: number;
  /**
   * Number of leading indices that are ORIGINAL surface; the rest are cut faces
   * (caps). Undefined = all original. 0 = never outlined (e.g. ground slabs).
   * The outline pass only uses original surface, so cut seams don't draw lines.
   */
  nc?: number;
}

export const PART_CONVEX = 0;
export const PART_NONCONVEX = 1;
export const PART_OPEN = 2;

export function ensureIndex(g: THREE.BufferGeometry) {
  if (!g.index) {
    const n = g.attributes.position.count;
    const idx = new Uint32Array(n);
    for (let i = 0; i < n; i++) idx[i] = i;
    g.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  return g;
}

/** Bounding box of an index range. */
export function rangeBox(g: THREE.BufferGeometry, s: number, c: number): Part['b'] {
  const pos = g.attributes.position.array as Float32Array;
  const idx = g.index!.array;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = s; i < s + c; i++) {
    const v = idx[i] * 3;
    const x = pos[v], y = pos[v + 1], z = pos[v + 2];
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (z < z0) z0 = z;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
    if (z > z1) z1 = z;
  }
  return [x0, y0, z0, x1, y1, z1];
}

export function getParts(g: THREE.BufferGeometry): Part[] {
  ensureIndex(g);
  const p = g.userData.parts as Part[] | undefined;
  if (p && p.length) return p;
  const whole: Part[] = [{ s: 0, c: g.index!.count, b: rangeBox(g, 0, g.index!.count), k: g.userData.kind ?? PART_NONCONVEX }];
  g.userData.parts = whole;
  return whole;
}

/** Apply a matrix to a geometry AND its part boxes (fresh parts array). */
export function transformGeometry(g: THREE.BufferGeometry, m: THREE.Matrix4) {
  const parts = getParts(g);
  g.applyMatrix4(m);
  const box = new THREE.Box3();
  g.userData.parts = parts.map((p) => {
    box.min.set(p.b[0], p.b[1], p.b[2]);
    box.max.set(p.b[3], p.b[4], p.b[5]);
    box.applyMatrix4(m);
    return { s: p.s, c: p.c, k: p.k, nc: p.nc, b: [box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z] };
  });
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** New geometry containing only the given parts (vertices compacted). */
export function extractParts(g: THREE.BufferGeometry, parts: Part[]): THREE.BufferGeometry {
  const idx = g.index!.array;
  const remap = new Map<number, number>();
  let total = 0;
  for (const p of parts) total += p.c;
  const newIdx = new Uint32Array(total);
  const outParts: Part[] = [];
  let o = 0;
  for (const p of parts) {
    outParts.push({ s: o, c: p.c, b: p.b, k: p.k, nc: p.nc });
    for (let i = p.s; i < p.s + p.c; i++) {
      const v = idx[i];
      let nv = remap.get(v);
      if (nv === undefined) {
        nv = remap.size;
        remap.set(v, nv);
      }
      newIdx[o++] = nv;
    }
  }
  const out = new THREE.BufferGeometry();
  const n = remap.size;
  for (const name of STANDARD_ATTRIBUTES) {
    const src = g.attributes[name] as THREE.BufferAttribute;
    const size = src.itemSize;
    const a = src.array as Float32Array;
    const dst = new Float32Array(n * size);
    for (const [ov, nv] of remap) {
      for (let k = 0; k < size; k++) dst[nv * size + k] = a[ov * size + k];
    }
    out.setAttribute(name, new THREE.BufferAttribute(dst, size));
  }
  out.setIndex(new THREE.BufferAttribute(newIdx, 1));
  out.userData.parts = outParts;
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

const _box = new THREE.Box3();
const _corner = new THREE.Vector3();

export type PartClass = 'inside' | 'outside' | 'straddle';

export function classifyPart(p: Part, f: THREE.Frustum): PartClass {
  _box.min.set(p.b[0], p.b[1], p.b[2]);
  _box.max.set(p.b[3], p.b[4], p.b[5]);
  if (!f.intersectsBox(_box)) return 'outside';
  for (let i = 0; i < 8; i++) {
    _corner.set(i & 1 ? p.b[3] : p.b[0], i & 2 ? p.b[4] : p.b[1], i & 4 ? p.b[5] : p.b[2]);
    if (!f.containsPoint(_corner)) return 'straddle';
  }
  return 'inside';
}

/**
 * Fast convex clipper for the photo mechanic.
 *
 * Almost every part in the game is a closed CONVEX primitive (bevelled boxes,
 * cylinders, cones, spheres, blobs). Cutting such a part by the (convex) photo
 * frustum needs no general boolean algorithm:
 *  - triangles are clipped plane-by-plane (Sutherland–Hodgman), and
 *  - the cut faces ("caps") are the part's cross-section on each frustum plane,
 *    which for a convex solid is the convex hull of the edge/plane crossings,
 *    clipped to that frustum face.
 * Intersection and subtraction share the same caps with opposite normals.
 */
import * as THREE from 'three';

/** Vertex with all standard attributes (position, normal, color, sway, pattern). */
interface V {
  p: THREE.Vector3;
  n: THREE.Vector3;
  c: [number, number, number];
  s: number;
  t: number;
}

const EPS = 1e-6;

function lerpV(a: V, b: V, t: number): V {
  return {
    p: a.p.clone().lerp(b.p, t),
    n: a.n.clone().lerp(b.n, t).normalize(),
    c: [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, a.c[2] + (b.c[2] - a.c[2]) * t],
    s: a.s + (b.s - a.s) * t,
    t: a.t,
  };
}

/** Clip a convex polygon by a plane; keep the side where sign*distance >= 0. */
function clipPoly(poly: V[], plane: THREE.Plane, sign: 1 | -1): V[] {
  const out: V[] = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const da = plane.distanceToPoint(a.p) * sign;
    const db = plane.distanceToPoint(b.p) * sign;
    if (da >= -EPS) out.push(a);
    if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) out.push(lerpV(a, b, da / (da - db)));
  }
  return out.length >= 3 ? out : [];
}

class Buf {
  pos: number[] = [];
  nrm: number[] = [];
  col: number[] = [];
  sway: number[] = [];
  pat: number[] = [];
  poly(p: V[]) {
    for (let i = 1; i + 1 < p.length; i++) {
      for (const v of [p[0], p[i], p[i + 1]]) {
        this.pos.push(v.p.x, v.p.y, v.p.z);
        this.nrm.push(v.n.x, v.n.y, v.n.z);
        this.col.push(v.c[0], v.c[1], v.c[2]);
        this.sway.push(v.s);
        this.pat.push(v.t);
      }
    }
  }
}

/**
 * Output for one part: original-surface triangles first, then cut faces (caps).
 * Keeping them apart lets the outline pass ignore cut seams.
 */
export class TriSink {
  surf = new Buf();
  cap = new Buf();
  /** True when the source part had no outline at all. */
  noOutline = false;

  get vertexCount() {
    return (this.surf.pos.length + this.cap.pos.length) / 3;
  }
  /** Vertex (= index) count of the original surface section. */
  get surfaceCount() {
    return this.surf.pos.length / 3;
  }
  /** Concatenated attribute arrays (surface then caps). */
  arrays() {
    const cat = (a: number[], b: number[]) => {
      const out = new Float32Array(a.length + b.length);
      out.set(a);
      out.set(b, a.length);
      return out;
    };
    return {
      position: cat(this.surf.pos, this.cap.pos),
      normal: cat(this.surf.nrm, this.cap.nrm),
      color: cat(this.surf.col, this.cap.col),
      sway: cat(this.surf.sway, this.cap.sway),
      pattern: cat(this.surf.pat, this.cap.pat),
    };
  }
}

function readTri(g: THREE.BufferGeometry, idx: ArrayLike<number>, i: number): V[] {
  const P = g.attributes.position.array as Float32Array;
  const N = g.attributes.normal.array as Float32Array;
  const C = g.attributes.color.array as Float32Array;
  const S = g.attributes.sway.array as Float32Array;
  const T = g.attributes.pattern.array as Float32Array;
  const out: V[] = [];
  for (let k = 0; k < 3; k++) {
    const v = idx[i + k];
    out.push({
      p: new THREE.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]),
      n: new THREE.Vector3(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]),
      c: [C[v * 3], C[v * 3 + 1], C[v * 3 + 2]],
      s: S[v],
      t: T[v],
    });
  }
  return out;
}

/** Cross-section polygon of a closed convex part on a plane (unordered → hull). */
function section(g: THREE.BufferGeometry, idx: ArrayLike<number>, s: number, c: number, plane: THREE.Plane): THREE.Vector3[] {
  const P = g.attributes.position.array as Float32Array;
  const pts: THREE.Vector3[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = s; i < s + c; i += 3) {
    for (let k = 0; k < 3; k++) {
      const ia = idx[i + k];
      const ib = idx[i + ((k + 1) % 3)];
      a.set(P[ia * 3], P[ia * 3 + 1], P[ia * 3 + 2]);
      b.set(P[ib * 3], P[ib * 3 + 1], P[ib * 3 + 2]);
      const da = plane.distanceToPoint(a);
      const db = plane.distanceToPoint(b);
      if ((da > 0 && db < 0) || (da < 0 && db > 0)) pts.push(a.clone().lerp(b, da / (da - db)));
      else if (Math.abs(da) <= EPS) pts.push(a.clone());
    }
  }
  return pts;
}

/** 2D convex hull (monotone chain) of points lying on `plane`, CCW around its normal. */
function hullOnPlane(pts: THREE.Vector3[], normal: THREE.Vector3): THREE.Vector3[] {
  if (pts.length < 3) return [];
  const u = new THREE.Vector3();
  if (Math.abs(normal.x) < 0.9) u.set(1, 0, 0);
  else u.set(0, 1, 0);
  u.cross(normal).normalize();
  const w = new THREE.Vector3().crossVectors(normal, u);
  const P = pts.map((p) => ({ x: p.dot(u), y: p.dot(w), p }));
  P.sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: (typeof P)[0], a: (typeof P)[0], b: (typeof P)[0]) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: typeof P = [];
  for (const p of P) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 1e-9) lower.pop();
    lower.push(p);
  }
  const upper: typeof P = [];
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 1e-9) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return [...lower, ...upper].map((q) => q.p);
}

export interface CapStyle {
  color: THREE.Color;
  pattern: number;
}

export interface Constraint {
  plane: THREE.Plane;
  /** Keep the side where sign * distance >= 0. */
  sign: 1 | -1;
}

/**
 * Clip one part (index range [s, s+c)) to a convex region given by half-space
 * constraints. The result is itself convex. With `caps`, the cut faces on each
 * constraint plane are added (only valid for closed convex parts).
 */
export function clipRegion(g: THREE.BufferGeometry, s: number, c: number, nc: number | undefined, cons: Constraint[], caps: boolean, style: CapStyle, sink: TriSink) {
  const idx = g.index!.array;
  // Indices at or beyond `capFrom` are earlier cut faces: they stay "cap".
  const capFrom = s + (nc ?? c);
  sink.noOutline = nc === 0;
  for (let i = s; i < s + c; i += 3) {
    let poly = readTri(g, idx, i);
    for (const k of cons) {
      poly = clipPoly(poly, k.plane, k.sign);
      if (!poly.length) break;
    }
    if (poly.length) (i >= capFrom ? sink.cap : sink.surf).poly(poly);
  }
  if (!caps) return;
  const col: [number, number, number] = [style.color.r, style.color.g, style.color.b];
  for (let k = 0; k < cons.length; k++) {
    const { plane, sign } = cons[k];
    const hull = hullOnPlane(section(g, idx, s, c, plane), plane.normal);
    if (hull.length < 3) continue;
    // Outward normal of the region on this plane points away from the kept side.
    const n = plane.normal.clone().multiplyScalar(-sign);
    let poly: V[] = hull.map((p) => ({ p, n, c: col, s: 0, t: style.pattern }));
    for (let j = 0; j < cons.length && poly.length; j++) if (j !== k) poly = clipPoly(poly, cons[j].plane, cons[j].sign);
    if (poly.length < 3) continue;
    // Hull is CCW around +plane.normal; flip when the cap faces -normal.
    if (sign > 0) poly.reverse();
    sink.cap.poly(poly);
  }
}

/**
 * The convex regions making up (part − frustum): outside plane 0, then
 * inside 0 ∩ outside 1, … Each is convex, so later cuts stay on the fast path.
 */
export function subtractRegions(planes: THREE.Plane[]): Constraint[][] {
  const out: Constraint[][] = [];
  for (let i = 0; i < planes.length; i++) {
    const cons: Constraint[] = [];
    for (let j = 0; j < i; j++) cons.push({ plane: planes[j], sign: 1 });
    cons.push({ plane: planes[i], sign: -1 });
    out.push(cons);
  }
  return out;
}

export function intersectRegion(planes: THREE.Plane[]): Constraint[] {
  return planes.map((plane) => ({ plane, sign: 1 as const }));
}

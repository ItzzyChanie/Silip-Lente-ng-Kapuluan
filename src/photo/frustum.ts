/**
 * Photo frustum helpers: corner points, a closed CSG volume mesh, and a
 * THREE.Frustum for fast culling.
 */
import * as THREE from 'three';

export interface FrustumParams {
  vFov: number; // degrees
  aspect: number;
  near: number;
  far: number;
}

/** 8 corners in camera-local space (camera looks down -Z). near: 0-3, far: 4-7. */
export function frustumCorners({ vFov, aspect, near, far }: FrustumParams) {
  const t = Math.tan((vFov * Math.PI) / 360);
  const out: THREE.Vector3[] = [];
  for (const d of [near, far]) {
    const h = d * t;
    const w = h * aspect;
    out.push(new THREE.Vector3(-w, -h, -d), new THREE.Vector3(w, -h, -d), new THREE.Vector3(w, h, -d), new THREE.Vector3(-w, h, -d));
  }
  return out;
}

/**
 * Closed frustum volume (camera-local) with the standard attribute set.
 * `color`/`pattern` paint the cap faces that appear where the frustum cuts solids.
 */
export function frustumVolume(p: FrustumParams, color: THREE.Color, pattern: number) {
  const c = frustumCorners(p);
  // Each face: 4 corner indices, CCW seen from outside.
  const faces = [
    [0, 1, 2, 3], // near (outward = +Z, toward the camera)
    [4, 7, 6, 5], // far
    [0, 3, 7, 4], // left
    [1, 5, 6, 2], // right
    [3, 2, 6, 7], // top
    [0, 4, 5, 1], // bottom
  ];
  const pos: number[] = [];
  const nrm: number[] = [];
  const idx: number[] = [];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const f of faces) {
    const base = pos.length / 3;
    e1.subVectors(c[f[1]], c[f[0]]);
    e2.subVectors(c[f[2]], c[f[0]]);
    n.crossVectors(e1, e2).normalize();
    for (const i of f) {
      pos.push(c[i].x, c[i].y, c[i].z);
      nrm.push(n.x, n.y, n.z);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  const vCount = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  const col = new Float32Array(vCount * 3);
  for (let i = 0; i < vCount; i++) col.set([color.r, color.g, color.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('sway', new THREE.BufferAttribute(new Float32Array(vCount), 1));
  g.setAttribute('pattern', new THREE.BufferAttribute(new Float32Array(vCount).fill(pattern), 1));
  g.setIndex(idx);
  return g;
}

/** World-space THREE.Frustum for a photo taken with camera matrix `world`. */
export function worldFrustum(p: FrustumParams, world: THREE.Matrix4) {
  const cam = new THREE.PerspectiveCamera(p.vFov, p.aspect, p.near, p.far);
  cam.matrixWorld.copy(world);
  cam.matrixWorldInverse.copy(world).invert();
  const m = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  return new THREE.Frustum().setFromProjectionMatrix(m);
}

const _corner = new THREE.Vector3();
/** True if every corner of the box lies inside the frustum. */
export function boxInside(f: THREE.Frustum, b: THREE.Box3) {
  for (let i = 0; i < 8; i++) {
    _corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
    if (!f.containsPoint(_corner)) return false;
  }
  return true;
}

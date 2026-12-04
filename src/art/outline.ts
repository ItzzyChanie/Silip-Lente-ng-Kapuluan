/**
 * Inverted-hull outline helpers shared by world pieces and characters.
 */
import * as THREE from 'three';
import { outlineMaterial } from './materials';

const cache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/**
 * Weld vertices that share a position and sway value (to 1 mm), keeping only those the index
 * uses, in first-use order. Same result as three's mergeVertices on (position, sway) with a
 * 1e-3 tolerance, but with a numeric open-addressing hash instead of string keys (~10× faster
 * on big merged city meshes).
 */
function weld(pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, sway: ArrayLike<number> | null, index: ArrayLike<number> | null) {
  const count = index ? index.length : pos.count;
  const Q = 1000;
  let cap = 1;
  while (cap < count * 2) cap <<= 1;
  const slots = new Int32Array(cap).fill(-1);
  const keys = new Int32Array(count * 4);
  const outPos = new Float32Array(count * 3);
  const outSway = new Float32Array(count);
  const outIdx = new Uint32Array(count);
  let n = 0;
  for (let i = 0; i < count; i++) {
    const v = index ? index[i] : i;
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
    const s = sway ? sway[v] : 0;
    const qx = Math.round(x * Q) | 0, qy = Math.round(y * Q) | 0, qz = Math.round(z * Q) | 0, qs = Math.round(s * Q) | 0;
    let h = (Math.imul(qx, 73856093) ^ Math.imul(qy, 19349663) ^ Math.imul(qz, 83492791) ^ Math.imul(qs, 2654435761)) & (cap - 1);
    let found = -1;
    for (;;) {
      const at = slots[h];
      if (at < 0) break;
      const k = at * 4;
      if (keys[k] === qx && keys[k + 1] === qy && keys[k + 2] === qz && keys[k + 3] === qs) {
        found = at;
        break;
      }
      h = (h + 1) & (cap - 1);
    }
    if (found < 0) {
      found = n++;
      slots[h] = found;
      const k = found * 4;
      keys[k] = qx;
      keys[k + 1] = qy;
      keys[k + 2] = qz;
      keys[k + 3] = qs;
      outPos[found * 3] = x;
      outPos[found * 3 + 1] = y;
      outPos[found * 3 + 2] = z;
      outSway[found] = s;
    }
    outIdx[i] = found;
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(outPos.slice(0, n * 3), 3));
  o.setAttribute('sway', new THREE.BufferAttribute(outSway.slice(0, n), 1));
  o.setIndex(new THREE.BufferAttribute(n > 65535 ? outIdx : new Uint16Array(outIdx), 1));
  return o;
}

/** Smooth-normal copy of a geometry (position + sway only) for the outline hull. */
export function outlineGeometry(g: THREE.BufferGeometry) {
  let o = cache.get(g);
  if (o) return o;
  const sway = (g.attributes.sway?.array as ArrayLike<number> | undefined) ?? null;
  // Only ORIGINAL surface gets an outline: cut faces and seams would draw stray ink lines.
  const parts = g.userData.parts as { s: number; c: number; nc?: number }[] | undefined;
  let index: ArrayLike<number> | null = g.index ? g.index.array : null;
  if (g.index && parts?.length) {
    const src = g.index.array;
    const keep: number[] = [];
    for (const p of parts) {
      const end = p.s + (p.nc ?? p.c);
      for (let i = p.s; i < end; i++) keep.push(src[i]);
    }
    index = keep;
  }
  o = weld(g.attributes.position as THREE.BufferAttribute, sway, index);
  o.computeVertexNormals();
  o.computeBoundingSphere();
  cache.set(g, o);
  return o;
}

/** Create an outline mesh that should be parented to (or placed with) `mesh`. */
export function makeOutline(geometry: THREE.BufferGeometry) {
  const o = new THREE.Mesh(outlineGeometry(geometry), outlineMaterial());
  o.raycast = () => {};
  o.castShadow = false;
  o.receiveShadow = false;
  return o;
}

export function disposeOutline(g: THREE.BufferGeometry) {
  const o = cache.get(g);
  if (o) {
    o.dispose();
    cache.delete(g);
  }
}

/**
 * Distance LOD for a model built from meshes + outline hulls (animals, vehicles):
 * far away the ink outlines are hidden and nothing casts shadows. Cheap to call
 * every frame: the lists are cached on the root and only flipped on change.
 */
export function setLodFar(root: THREE.Object3D, far: boolean) {
  const ud = root.userData as { lodFar?: boolean; lodOutlines?: THREE.Object3D[]; lodCasters?: THREE.Mesh[] };
  if (ud.lodFar === far) return;
  if (!ud.lodOutlines) {
    const outline = outlineMaterial();
    ud.lodOutlines = [];
    ud.lodCasters = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (m.material === outline) ud.lodOutlines!.push(m);
      else if (m.castShadow) ud.lodCasters!.push(m);
    });
  }
  ud.lodFar = far;
  for (const o of ud.lodOutlines) o.visible = !far;
  for (const m of ud.lodCasters!) m.castShadow = !far;
}

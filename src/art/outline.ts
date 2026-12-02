/**
 * Inverted-hull outline helpers shared by world pieces and characters.
 */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { outlineMaterial } from './materials';

const cache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** Smooth-normal copy of a geometry (position + sway only) for the outline hull. */
export function outlineGeometry(g: THREE.BufferGeometry) {
  let o = cache.get(g);
  if (o) return o;
  const tmp = new THREE.BufferGeometry();
  tmp.setAttribute('position', g.attributes.position);
  tmp.setAttribute('sway', g.attributes.sway ?? new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  // Only ORIGINAL surface gets an outline: cut faces and seams would draw stray ink lines.
  const parts = g.userData.parts as { s: number; c: number; nc?: number }[] | undefined;
  if (g.index && parts?.length) {
    const src = g.index.array;
    const keep: number[] = [];
    for (const p of parts) {
      const end = p.s + (p.nc ?? p.c);
      for (let i = p.s; i < end; i++) keep.push(src[i]);
    }
    tmp.setIndex(keep);
  } else if (g.index) tmp.setIndex(g.index);
  o = mergeVertices(tmp, 1e-3);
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

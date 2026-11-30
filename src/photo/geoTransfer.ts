/**
 * (De)serialize standard-attribute geometries for posting to CSG workers.
 * Arrays are COPIED on send (the main thread keeps using its geometry) and
 * transferred (zero-copy) on the way back.
 */
import * as THREE from 'three';
import { STANDARD_ATTRIBUTES } from '@/art/builder';
import { getParts, type Part } from './parts';

export interface GeoMsg {
  attrs: Record<string, Float32Array>;
  index: Uint32Array;
  parts: Part[];
}

const SIZES: Record<string, number> = { position: 3, normal: 3, color: 3, sway: 1, pattern: 1 };

export function packGeometry(g: THREE.BufferGeometry, copy = true): GeoMsg {
  const parts = getParts(g);
  const attrs: Record<string, Float32Array> = {};
  for (const name of STANDARD_ATTRIBUTES) {
    const a = g.attributes[name].array as Float32Array;
    attrs[name] = copy ? a.slice() : a;
  }
  const idx = g.index!.array;
  const index = idx instanceof Uint32Array ? (copy ? idx.slice() : idx) : Uint32Array.from(idx);
  return { attrs, index, parts };
}

export function unpackGeometry(m: GeoMsg): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  for (const name of STANDARD_ATTRIBUTES) g.setAttribute(name, new THREE.BufferAttribute(m.attrs[name], SIZES[name]));
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  g.userData.parts = m.parts;
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

export function transferList(m: GeoMsg): ArrayBuffer[] {
  return [...Object.values(m.attrs).map((a) => a.buffer as ArrayBuffer), m.index.buffer as ArrayBuffer];
}

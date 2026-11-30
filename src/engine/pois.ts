/** Points of interest shown on the compass (goal portal, NPC markers, ...). */
import type * as THREE from 'three';

export interface Poi {
  id: string;
  pos: THREE.Vector3;
  kind: 'goal' | 'npc' | 'coin' | 'tarsi' | 'mission';
  label?: string;
}

const pois = new Map<string, Poi>();

export function registerPoi(p: Poi) {
  pois.set(p.id, p);
  return () => {
    if (pois.get(p.id) === p) pois.delete(p.id);
  };
}

export function allPois() {
  return pois.values();
}

/** Build a model with the ModelBuilder and return plain meshes (not world pieces): vehicles, animals, scenery. */
import * as THREE from 'three';
import { ModelBuilder } from './builder';
import { worldMaterials } from './materials';
import { makeOutline } from './outline';

export function meshFrom(build: (b: ModelBuilder) => void) {
  const b = new ModelBuilder(5);
  build(b);
  const g = new THREE.Group();
  for (const part of b.build()) {
    const m = new THREE.Mesh(part.geometry, worldMaterials()[part.mat]);
    m.castShadow = true;
    g.add(m);
    if (part.mat === 'toon') g.add(makeOutline(part.geometry));
  }
  return g;
}

/**
 * Lola's camera, with cosmetic skins (classic, chrome jeepney, banig weave,
 * capiz shell, glowing parol, golden Batikan). Used by the first-person
 * viewmodel and the 3D previews in the store / studio / workshop.
 */
import * as THREE from 'three';
import { roundedBox, roundedCylinder, sphere } from '@/art/shapes';
import { characterToon } from '@/art/materials';
import { makeOutline } from '@/art/outline';
import { PAL } from '@/art/palette';

interface Skin {
  body: number;
  band: number;
  barrel: number;
  glass: number;
  top: number;
  button: number;
  /** Extra decoration. */
  deco?: 'weave' | 'shell' | 'star' | 'stripes';
}

export const CAMERA_SKINS: Record<string, Skin> = {
  classic: { body: 0x2b2b30, band: PAL.jeepRed, barrel: 0x3a3f47, glass: 0x8fd3ff, top: PAL.chrome, button: PAL.jeepYellow },
  chrome: { body: 0xc8d2dc, band: PAL.jeepRed, barrel: 0xe6ecf2, glass: 0x8fd3ff, top: PAL.jeepYellow, button: PAL.jeepBlue, deco: 'stripes' },
  banig: { body: 0xd9b26a, band: 0x8a5a2b, barrel: 0x5e3a24, glass: 0x8fd3ff, top: 0xc8557a, button: 0x7cc04b, deco: 'weave' },
  capiz: { body: 0xf3efe6, band: 0xd8c89a, barrel: 0xe6dcc8, glass: 0xbfe6ff, top: 0xfff8ec, button: 0xff9fb8, deco: 'shell' },
  parol: { body: 0xe23b3b, band: PAL.jeepYellow, barrel: 0x8a1f2a, glass: 0xfff1a8, top: 0x2f6fdb, button: 0xffffff, deco: 'star' },
  golden: { body: 0xe8b84a, band: 0x2b2b30, barrel: 0xc9962e, glass: 0x8fd3ff, top: 0xfff1a8, button: 0x2b2b30 },
};

function part(g: THREE.Group, geo: THREE.BufferGeometry, color: number, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], outline = true) {
  const m = new THREE.Mesh(geo, characterToon(color));
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (outline) m.add(makeOutline(geo));
  g.add(m);
  return m;
}

/** Camera model, ~0.2 m wide, lens pointing -Z. */
export function buildCameraModel(skinId = 'classic') {
  const k = CAMERA_SKINS[skinId] ?? CAMERA_SKINS.classic;
  const g = new THREE.Group();
  part(g, roundedBox(0.2, 0.12, 0.08, 0.025, 2), k.body, [0, 0, 0]);
  part(g, roundedBox(0.205, 0.04, 0.085, 0.015, 1), k.band, [0, -0.03, 0]);
  part(g, roundedCylinder(0.045, 0.07, 0.012, 16), k.barrel, [0.02, 0, -0.06], [Math.PI / 2, 0, 0]);
  part(g, roundedCylinder(0.032, 0.02, 0.008, 16), k.glass, [0.02, 0, -0.096], [Math.PI / 2, 0, 0]);
  part(g, roundedBox(0.05, 0.03, 0.03, 0.01, 1), k.top, [-0.06, 0.07, 0]);
  part(g, roundedCylinder(0.018, 0.02, 0.006, 10), k.button, [0.07, 0.07, 0.01]);
  if (k.deco === 'weave') {
    // Criss-cross banig strips on the front.
    for (let i = 0; i < 5; i++) part(g, roundedBox(0.012, 0.075, 0.004, 0.002, 1), i % 2 ? 0xc8557a : 0x7cc04b, [-0.085 + i * 0.022, 0.015, -0.042], [0, 0, 0.5], false);
  } else if (k.deco === 'shell') {
    for (let i = 0; i < 6; i++) part(g, roundedCylinder(0.014, 0.004, 0.002, 8), 0xfff8ec, [-0.08 + (i % 3) * 0.024, 0.03 - Math.floor(i / 3) * 0.035, -0.042], [Math.PI / 2, 0, 0], false);
  } else if (k.deco === 'stripes') {
    for (const [c, y] of [[PAL.jeepYellow, 0.035], [PAL.jeepBlue, 0.022]] as const) part(g, roundedBox(0.205, 0.008, 0.086, 0.003, 1), c, [0, y, 0], [0, 0, 0], false);
  } else if (k.deco === 'star') {
    // A glowing little parol on top.
    const glow = new THREE.Mesh(sphere(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1a8 }));
    glow.position.set(0.02, 0.1, 0);
    glow.scale.set(1, 1, 0.5);
    g.add(glow);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const ray = new THREE.Mesh(roundedBox(0.01, 0.03, 0.008, 0.003, 1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4f6d : PAL.jeepYellow }));
      ray.position.set(0.02 + Math.sin(a) * 0.03, 0.1 + Math.cos(a) * 0.03, 0);
      ray.rotation.z = -a;
      g.add(ray);
    }
    const light = new THREE.PointLight(0xffd27a, 0.6, 1.2);
    light.position.set(0.02, 0.1, 0.05);
    g.add(light);
  }
  return g;
}

export function disposeGroup(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) m.geometry.dispose();
  });
}

/**
 * Street vehicles (front faces +Z, wheels on y = 0): cars and taxis, city
 * buses, pedicabs, bicycles, and the paraw outrigger sailboat.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

function wheels(b: ModelBuilder, xs: number[], zs: number[], r: number, w = 0.22) {
  for (const x of xs)
    for (const z of zs) {
      b.add(S.roundedCylinder(r, w, 0.04, 14), { color: PAL.tire }, { pos: [x, r, z], rot: [0, 0, Math.PI / 2] });
      b.add(S.roundedCylinder(r * 0.5, w + 0.02, 0.02, 10), { color: PAL.chrome }, { pos: [x, r, z], rot: [0, 0, Math.PI / 2] });
    }
}

export function buildCar(b: ModelBuilder, color: number, taxi = false) {
  b.box(1.8, 0.6, 4.2, { color, r: 0.18 }, { pos: [0, 0.65, 0] });
  b.box(1.6, 0.55, 2.2, { color, r: 0.2 }, { pos: [0, 1.15, -0.2] });
  b.box(1.62, 0.42, 2.0, { color: 0x9fd3f0, mat: 'glass', r: 0.12, collide: false }, { pos: [0, 1.18, -0.2] });
  for (const s of [-1, 1]) {
    b.box(0.3, 0.14, 0.06, { color: 0xfff1c4, mat: 'glow', r: 0.03, jitter: 0, collide: false }, { pos: [s * 0.62, 0.72, 2.11] });
    b.box(0.3, 0.14, 0.06, { color: 0xe23b3b, r: 0.03 }, { pos: [s * 0.62, 0.75, -2.11] });
  }
  b.box(1.0, 0.18, 0.08, { color: PAL.chrome, r: 0.03 }, { pos: [0, 0.5, 2.12] });
  if (taxi) {
    b.box(0.6, 0.22, 0.3, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, 1.55, -0.2] });
    b.box(1.82, 0.12, 4.22, { color: PAL.jeepYellow, r: 0.03 }, { pos: [0, 0.75, 0] });
  }
  wheels(b, [-0.85, 0.85], [-1.35, 1.35], 0.36);
}

export function buildBus(b: ModelBuilder, seed = 0) {
  const body = [0xf2f2f2, 0x2f8a5a, 0x3a6ad8][seed % 3];
  b.box(2.5, 2.6, 10, { color: body, r: 0.25 }, { pos: [0, 1.75, 0] });
  b.box(2.52, 0.4, 10.02, { color: [PAL.jeepRed, PAL.jeepYellow, 0xffffff][seed % 3], r: 0.05 }, { pos: [0, 1.0, 0] });
  for (const s of [-1, 1]) b.box(0.05, 0.9, 8.6, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [s * 1.26, 2.25, -0.3] });
  b.box(2.2, 1.0, 0.05, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [0, 2.25, 5.01] });
  b.box(1.6, 0.35, 0.06, { color: 0x2a2a30, r: 0.02 }, { pos: [0, 2.95, 5.02] }); // route sign
  wheels(b, [-1.15, 1.15], [-3.4, 3.2], 0.5, 0.3);
}

export function buildPedicab(b: ModelBuilder, seed = 0) {
  const c = [PAL.jeepBlue, PAL.jeepRed, PAL.jeepGreen][seed % 3];
  // Bicycle in front, sidecar on the right.
  b.box(0.08, 0.08, 1.4, { color: PAL.iron, r: 0.02 }, { pos: [-0.35, 0.65, 0.4] });
  b.box(0.3, 0.08, 0.22, { color: 0x2a2a30, r: 0.03 }, { pos: [-0.35, 0.95, 0.15] });
  wheels(b, [-0.35], [1.05, -0.2], 0.32, 0.06);
  b.box(0.9, 0.5, 1.2, { color: c, r: 0.1 }, { pos: [0.4, 0.75, 0.0] });
  b.box(0.95, 0.06, 1.25, { color: PAL.jeepYellow, r: 0.02 }, { pos: [0.4, 1.7, 0.0] });
  for (const [x, z] of [[0, -0.55], [0.82, -0.55], [0, 0.55], [0.82, 0.55]] as const) b.cyl(0.025, 0.8, { color: PAL.chrome, bevel: 0.01, radial: 6 }, { pos: [x, 1.3, z] });
  wheels(b, [0.95], [0.0], 0.28, 0.06);
}

export function buildBicycle(b: ModelBuilder, color: number = PAL.jeepRed) {
  wheels(b, [0], [-0.5, 0.5], 0.33, 0.05);
  b.box(0.06, 0.06, 1.0, { color, r: 0.02 }, { pos: [0, 0.6, 0], rot: [0.15, 0, 0] });
  b.box(0.22, 0.06, 0.25, { color: 0x2a2a30, r: 0.03 }, { pos: [0, 0.9, -0.25] });
  b.box(0.5, 0.04, 0.04, { color: PAL.chrome, r: 0.01 }, { pos: [0, 0.95, 0.45] });
}

/** Paraw outrigger sailboat (Boracay), ~7 m, waterline y = 0. */
export function buildParaw(b: ModelBuilder, sail: number = 0xffffff) {
  b.box(0.9, 0.5, 6.2, { color: PAL.offWhite, r: 0.22 }, { pos: [0, 0.05, 0] });
  b.box(0.95, 0.12, 6.25, { color: PAL.jeepBlue, r: 0.04 }, { pos: [0, 0.3, 0] });
  for (const s of [-1, 1]) {
    b.cyl(0.1, 6.5, { color: PAL.bamboo, bevel: 0.03, radial: 6 }, { pos: [s * 2.8, -0.02, 0], rot: [Math.PI / 2, 0, 0] });
    for (const z of [-1.5, 1.5]) b.box(2.8, 0.08, 0.1, { color: PAL.bamboo, r: 0.03 }, { pos: [s * 1.4, 0.32, z] });
  }
  b.cyl(0.07, 6, { color: PAL.narra, bevel: 0.02, radial: 6 }, { pos: [0, 3.2, 0.6] });
  b.add(S.wedge(0.04, 5.2, 3.6), { color: sail, collide: false, sway: 0.3 }, { pos: [0, 0.6, -1.2] });
}

/** Simple roof-rack cargo for vehicles / stalls (sacks, a balikbayan box). */
export function buildCargo(b: ModelBuilder) {
  b.box(0.7, 0.5, 0.5, { color: 0xc8a06a, pattern: Pattern.none, r: 0.04 }, { pos: [0, 0.25, 0] });
  b.add(S.blob(0.3, 1, 0.1, 3), { color: 0xe0d2b0 }, { pos: [0.6, 0.25, 0.1] });
}

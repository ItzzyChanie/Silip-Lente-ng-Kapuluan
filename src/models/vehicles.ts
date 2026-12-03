/**
 * Vehicles: kalesa (horse carriage) parts for the animated kalesa, and a
 * parked tricycle. Front faces +Z.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

/** Kalesa carriage body (without wheels), seat at y ≈ 1.2. */
export function buildKalesaBody(b: ModelBuilder) {
  b.box(1.5, 0.15, 2.0, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.85, 0] });
  b.box(1.5, 0.55, 0.12, { color: PAL.jeepRed, r: 0.05 }, { pos: [0, 1.15, -0.95] });
  for (const s of [-1, 1]) b.box(0.1, 0.45, 1.9, { color: PAL.jeepRed, r: 0.04 }, { pos: [s * 0.72, 1.1, 0] });
  b.box(1.3, 0.18, 0.7, { color: PAL.jeepYellow, r: 0.06 }, { pos: [0, 1.15, -0.45] });
  // Canopy on four thin posts.
  for (const [x, z] of [[-0.68, -0.9], [0.68, -0.9], [-0.68, 0.45], [0.68, 0.45]] as const) {
    b.cyl(0.03, 1.1, { color: PAL.chrome, bevel: 0.01, radial: 6 }, { pos: [x, 1.85, z] });
  }
  b.box(1.65, 0.1, 1.6, { color: PAL.offWhite, r: 0.04 }, { pos: [0, 2.42, -0.22] });
  b.box(1.7, 0.16, 1.65, { color: PAL.jeepRed, r: 0.03 }, { pos: [0, 2.34, -0.22] });
  // Driver's bench + shafts to the horse.
  b.box(1.0, 0.12, 0.4, { color: PAL.narra, r: 0.04 }, { pos: [0, 1.05, 0.85] });
  for (const s of [-1, 1]) b.box(0.06, 0.06, 2.2, { color: PAL.narraDark, r: 0.02 }, { pos: [s * 0.45, 0.95, 1.9] });
  b.box(0.3, 0.3, 0.06, { color: PAL.glowWarm, mat: 'glow', r: 0.04, jitter: 0, collide: false }, { pos: [0.78, 1.6, 0.5] });
}

export function buildCarriageWheel(b: ModelBuilder) {
  b.add(S.torus(0.48, 0.05, 6, 20), { color: PAL.narraDark }, { rot: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 6; i++) b.box(0.04, 0.9, 0.04, { color: PAL.narra, r: 0 }, { rot: [(i / 6) * Math.PI, 0, 0] });
  b.add(S.roundedCylinder(0.09, 0.14, 0.02, 10), { color: PAL.chrome }, { rot: [0, 0, Math.PI / 2] });
}

/** Horse body + head (legs are separate so they can swing). Origin at hoof level center. */
export function buildHorseBody(b: ModelBuilder, coat: number = 0x8a5a3b) {
  b.box(0.55, 0.6, 1.4, { color: coat, r: 0.18 }, { pos: [0, 1.25, 0] });
  b.box(0.32, 0.75, 0.35, { color: coat, r: 0.12 }, { pos: [0, 1.75, 0.6], rot: [-0.55, 0, 0] });
  b.box(0.3, 0.32, 0.65, { color: coat, r: 0.12 }, { pos: [0, 2.05, 0.95] });
  b.box(0.26, 0.2, 0.2, { color: 0x6e4630, r: 0.07 }, { pos: [0, 1.98, 1.28] });
  for (const s of [-1, 1]) {
    b.box(0.08, 0.18, 0.06, { color: coat, r: 0.02 }, { pos: [s * 0.1, 2.3, 0.8] });
    b.add(S.sphere(0.04, 6, 4), { color: PAL.ink }, { pos: [s * 0.15, 2.12, 1.08] });
  }
  b.box(0.1, 0.55, 0.5, { color: PAL.hair, r: 0.04, sway: 0.2 }, { pos: [0, 2.05, 0.5], rot: [-0.55, 0, 0] });
  b.box(0.12, 0.6, 0.12, { color: PAL.hair, r: 0.04, sway: [0.1, 0.6] }, { pos: [0, 1.15, -0.78], rot: [0.5, 0, 0] });
  // Harness + plume.
  b.box(0.6, 0.12, 0.2, { color: PAL.jeepRed, r: 0.04 }, { pos: [0, 1.45, 0.45] });
  b.add(S.blob(0.12, 1, 0.1, 2), { color: PAL.jeepYellow, sway: 0.4 }, { pos: [0, 2.35, 0.95] });
}

export function buildHorseLeg(b: ModelBuilder, coat: number = 0x8a5a3b) {
  b.box(0.16, 0.95, 0.18, { color: coat, r: 0.06 }, { pos: [0, -0.48, 0] });
  b.box(0.18, 0.12, 0.2, { color: PAL.ink, r: 0.04 }, { pos: [0, -0.95, 0.02] });
}

/** A small motorcycle (front +Z, ~1.9 m), the base of the tricycle too. */
export function buildMotorcycle(b: ModelBuilder, tank: number = PAL.jeepRed) {
  for (const z of [-0.6, 0.65]) {
    b.add(S.roundedCylinder(0.3, 0.12, 0.05, 14), { color: PAL.tire }, { pos: [0, 0.3, z], rot: [0, 0, Math.PI / 2] });
    b.add(S.roundedCylinder(0.13, 0.14, 0.03, 10), { color: PAL.chrome }, { pos: [0, 0.3, z], rot: [0, 0, Math.PI / 2] });
  }
  b.box(0.26, 0.35, 1.0, { color: tank, r: 0.1 }, { pos: [0, 0.65, 0.0] });
  b.box(0.3, 0.12, 0.6, { color: PAL.tire, r: 0.05 }, { pos: [0, 0.88, -0.15] });
  b.box(0.08, 0.6, 0.08, { color: PAL.chrome, r: 0.02 }, { pos: [0, 0.9, 0.62], rot: [-0.3, 0, 0] });
  b.box(0.7, 0.05, 0.05, { color: PAL.chrome, r: 0.02 }, { pos: [0, 1.18, 0.55] });
  b.add(S.roundedCylinder(0.08, 0.06, 0.02, 10), { color: PAL.glowWarm, mat: 'glow', jitter: 0, collide: false }, { pos: [0, 0.9, 0.78], rot: [Math.PI / 2, 0, 0] });
  b.box(0.22, 0.08, 0.06, { color: 0xff3b30, mat: 'glow', r: 0.02, jitter: 0, collide: false }, { pos: [0, 0.78, -0.72] });
}

/** Philippine tricycle: motorcycle + covered sidecar. */
export function buildTricycle(b: ModelBuilder, body: number = PAL.jeepBlue) {
  buildMotorcycle(b);
  // Sidecar (to the right).
  b.at({ pos: [0.95, 0, 0] }, () => {
    b.add(S.roundedCylinder(0.26, 0.12, 0.05, 14), { color: PAL.tire }, { pos: [0.45, 0.26, 0], rot: [0, 0, Math.PI / 2] });
    b.box(1.0, 0.7, 1.5, { color: body, r: 0.14 }, { pos: [0, 0.75, 0] });
    b.box(0.85, 0.12, 1.2, { color: PAL.tire, r: 0.05 }, { pos: [0, 1.05, -0.05] });
    b.box(1.05, 0.08, 1.6, { color: PAL.jeepYellow, r: 0.03 }, { pos: [0, 1.0, 0] });
    for (const z of [-0.7, 0.55]) b.box(0.06, 0.8, 0.06, { color: PAL.chrome, r: 0.02 }, { pos: [0.45, 1.5, z] });
    b.box(1.15, 0.12, 1.65, { color: body, r: 0.05 }, { pos: [0, 1.95, -0.05] });
    b.box(1.2, 0.18, 0.08, { color: PAL.offWhite, r: 0.03 }, { pos: [0, 1.7, 0.74] });
  });
}

/** Bangka (outrigger boat), ~6 m long, front +Z, waterline at y = 0. Seats at y ≈ 0.45. */
export function buildBangka(b: ModelBuilder) {
  // Hull: a long rounded box with tapered bow and stern.
  b.box(1.3, 0.55, 4.4, { color: PAL.offWhite, r: 0.25 }, { pos: [0, 0.05, 0] });
  b.box(1.36, 0.14, 4.46, { color: PAL.jeepBlue, r: 0.06 }, { pos: [0, 0.32, 0] });
  for (const s of [-1, 1]) b.add(S.wedge(1.1, 0.5, 1.0), { color: PAL.offWhite }, { pos: [0, 0.07, s * 2.65], rot: [0, s > 0 ? 0 : Math.PI, 0] });
  b.box(0.12, 0.5, 0.12, { color: PAL.jeepRed, r: 0.04 }, { pos: [0, 0.55, 3.05] });
  // Benches.
  for (const z of [-1.2, 0, 1.2]) b.box(1.2, 0.08, 0.35, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.42, z] });
  // Outriggers (katig) on bamboo arms.
  for (const s of [-1, 1]) {
    b.cyl(0.09, 4.6, { color: PAL.bamboo, bevel: 0.03, radial: 8 }, { pos: [s * 2.2, -0.05, 0], rot: [Math.PI / 2, 0, 0] });
    for (const z of [-1.3, 1.3]) b.box(2.2, 0.08, 0.1, { color: PAL.bamboo, r: 0.03 }, { pos: [s * 1.1, 0.35, z], rot: [0, 0, s * -0.15] });
  }
  // Little lantern at the bow (it's dark in the cave).
  b.box(0.22, 0.26, 0.22, { color: PAL.glowWarm, mat: 'glow', r: 0.05, jitter: 0, collide: false }, { pos: [0, 0.92, 3.05] });
}

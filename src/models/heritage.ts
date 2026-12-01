/**
 * Heritage props for Intramuros & Vigan: cannons, pedestals, stone staircases,
 * bastions, drawbridges, parked kalesa, bahay na bato row houses, the old stone
 * bridge (intact and ruined), and a fiesta stage. Front faces +Z, base y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { FESTIVE, PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { buildCarriageWheel, buildHorseBody, buildHorseLeg, buildKalesaBody } from './vehicles';

export function buildCannon(b: ModelBuilder) {
  for (const s of [-1, 1]) b.add(S.roundedCylinder(0.38, 0.12, 0.03, 14), { color: PAL.narraDark }, { pos: [s * 0.42, 0.38, 0], rot: [0, 0, Math.PI / 2] });
  b.box(0.7, 0.3, 1.2, { color: PAL.narra, pattern: Pattern.planks, r: 0.06 }, { pos: [0, 0.45, 0] });
  b.add(S.roundedCylinder(0.22, 2.0, 0.06, 14), { color: PAL.iron }, { pos: [0, 0.78, 0.4], rot: [Math.PI / 2 - 0.12, 0, 0] });
  b.add(S.torus(0.24, 0.05, 6, 14), { color: PAL.iron }, { pos: [0, 0.9, 1.35], rot: [-0.12, 0, 0] });
  b.add(S.sphere(0.13, 8, 6), { color: PAL.iron }, { pos: [0, 0.66, -0.62] });
  for (let i = 0; i < 3; i++) b.add(S.sphere(0.14, 8, 6), { color: PAL.iron }, { pos: [0.7 + (i % 2) * 0.28, 0.14 + (i > 1 ? 0.24 : 0), 0.2 + (i % 2) * 0.1] });
}

/** Empty stone pedestal (where a missing landmark should go). */
export function buildPedestal(b: ModelBuilder, r = 2.2) {
  b.add(S.cylinder(r + 0.5, r + 0.7, 0.3, 8), { color: PAL.stoneDark }, { pos: [0, 0.15, 0], rot: [0, Math.PI / 8, 0] });
  b.add(S.cylinder(r, r + 0.2, 0.5, 8), { color: PAL.stone, pattern: Pattern.brick }, { pos: [0, 0.55, 0], rot: [0, Math.PI / 8, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(S.blob(0.22, 1, 0.3, i), { color: PAL.stoneDark }, { pos: [Math.cos(a) * (r - 0.6), 0.85, Math.sin(a) * (r - 0.6)] });
  }
}

/** Free-standing stone staircase rising along -Z to a landing at height h, with side walls. */
export function buildStoneStairs(b: ModelBuilder, w = 3, h = 6, steps = 20) {
  const stepH = h / steps;
  const stepD = 0.45;
  b.stairs(w, stepH, stepD, steps, { color: PAL.stone, pattern: Pattern.cobble }, { rot: [0, Math.PI, 0] });
  const len = steps * stepD;
  for (const s of [-1, 1]) {
    b.add(S.wedge(0.4, h + 0.6, len), { color: PAL.adobe, pattern: Pattern.brick }, { pos: [s * (w / 2 + 0.2), 0, -len / 2], rot: [0, Math.PI, 0] });
  }
  b.box(w + 0.8, h, 2.4, { color: PAL.adobe, pattern: Pattern.brick, r: 0.08 }, { pos: [0, h / 2, -len - 1.2] });
  b.box(w + 1, 0.2, 2.6, { color: PAL.stone, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, h + 0.1, -len - 1.2] });
}

/** Bastion: tall stone platform with crenellations and a corner sentry box. Top at h. */
export function buildBastion(b: ModelBuilder, w: number, d: number, h: number) {
  b.box(w, h, d, { color: PAL.adobe, pattern: Pattern.brick, r: 0.12 }, { pos: [0, h / 2, 0] });
  b.box(w + 0.4, 0.3, d + 0.4, { color: PAL.stone, pattern: Pattern.cobble, r: 0.08 }, { pos: [0, h + 0.15, 0] });
  for (let i = 0; i < Math.floor(w / 1.6); i++) {
    b.box(0.7, 0.7, 0.6, { color: PAL.adobe, pattern: Pattern.brick, r: 0.06 }, { pos: [-w / 2 + 0.8 + i * 1.6, h + 0.65, -d / 2 + 0.3] });
  }
  b.at({ pos: [w / 2 - 1, h + 0.3, -d / 2 + 1] }, () => {
    b.add(S.roundedCylinder(0.9, 2.2, 0.1, 12), { color: PAL.stone }, { pos: [0, 1.1, 0] });
    b.add(S.cone(1.2, 1.4, 12), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 2.9, 0] });
  });
  b.box(w + 0.1, 0.4, d + 0.1, { color: PAL.grassDark, r: 0.08, jitter: 0.06 }, { pos: [0, 0.18, 0] });
}

/** Wooden drawbridge spanning `len` along -Z from the origin (deck top at y = 0.15), chains to posts. */
export function buildDrawbridge(b: ModelBuilder, len = 14, w = 3.2) {
  b.box(w, 0.3, len, { color: PAL.narra, pattern: Pattern.planks, r: 0.05 }, { pos: [0, 0, -len / 2] });
  for (const s of [-1, 1]) {
    b.box(0.2, 0.2, len, { color: PAL.narraDark, r: 0.04 }, { pos: [s * (w / 2 - 0.1), 0.25, -len / 2] });
    for (let i = 0; i < 6; i++) b.box(0.08, 0.08, 0.08, { color: PAL.iron, r: 0 }, { pos: [s * (w / 2 - 0.1), 0.4, -1 - i * (len - 2) / 5] });
    b.box(0.35, 3.2, 0.35, { color: PAL.narraDark, r: 0.06 }, { pos: [s * (w / 2 + 0.3), 1.6, -len] });
    b.box(0.05, 0.05, 4.2, { color: PAL.iron, r: 0, collide: false }, { pos: [s * (w / 2 + 0.05), 1.6, -len + 1.8], rot: [0.8, 0, 0] });
  }
}

/** A parked kalesa (static, photographable) with its horse. */
export function buildParkedKalesa(b: ModelBuilder) {
  buildKalesaBody(b);
  for (const x of [-0.85, 0.85]) b.at({ pos: [x, 0.5, -0.25] }, () => buildCarriageWheel(b));
  b.at({ pos: [0, 0, 3] }, () => {
    buildHorseBody(b, 0xf2ead8);
    for (const [x, z] of [[-0.17, 0.55], [0.17, 0.55], [-0.17, -0.5], [0.17, -0.5]] as const) b.at({ pos: [x, 1.0, z] }, () => buildHorseLeg(b, 0xf2ead8));
  });
}

const HOUSE_COLORS = [0xf2e6cf, 0xe8d5b0, 0xf6f1e4, 0xd9c7a3];

/** Bahay na bato row house (Vigan style): stone base with arches, wooden upper floor with capiz windows. */
export function buildRowHouse(b: ModelBuilder, w = 6, d = 8, variant = 0) {
  const wall = HOUSE_COLORS[variant % HOUSE_COLORS.length];
  b.box(w, 3.4, d, { color: wall, pattern: Pattern.brick, r: 0.08 }, { pos: [0, 1.7, 0] });
  b.add(S.archWall(2.2, 3, 0.2, 1.6, 2.6), { color: PAL.stoneDark }, { pos: [0, 0, d / 2 + 0.02] });
  b.box(1.6, 2.5, 0.1, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 1.25, d / 2 - 0.08] });
  b.box(w + 0.8, 0.25, d + 1, { color: PAL.narraDark, r: 0.05 }, { pos: [0, 3.5, 0.2] });
  b.box(w + 0.6, 2.8, d + 0.8, { color: PAL.narra, pattern: Pattern.planks, r: 0.08 }, { pos: [0, 5.0, 0.2] });
  for (const x of [-w / 4, w / 4]) {
    b.box(2.3, 1.7, 0.1, { color: PAL.narraDark, r: 0.02 }, { pos: [x, 5.0, d / 2 + 0.62] });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(0.48, 0.48, 0.04, { color: PAL.capiz, r: 0, jitter: 0.05 }, { pos: [x - 0.81 + i * 0.54, 4.46 + j * 0.54, d / 2 + 0.67] });
  }
  b.add(S.hipRoof(w + 1.4, d + 2, 2.2), { color: variant % 2 ? PAL.roofTile : PAL.roofTileDark, pattern: Pattern.tiles }, { pos: [0, 6.4, 0.2] });
  // Hanging lantern (lit at sunset).
  b.box(0.3, 0.38, 0.3, { color: PAL.glowWarm, mat: 'glow', r: 0.06, jitter: 0, collide: false }, { pos: [w / 2 - 0.6, 3.0, d / 2 + 0.5] });
}

/** Old stone arch bridge across a river along -Z (deck top y = 0.2), length len. */
export function buildStoneBridge(b: ModelBuilder, len = 14, w = 4) {
  b.box(w, 0.5, len, { color: PAL.stone, pattern: Pattern.cobble, r: 0.06 }, { pos: [0, -0.05, -len / 2] });
  for (const s of [-1, 1]) {
    b.box(0.35, 0.8, len, { color: PAL.adobe, pattern: Pattern.brick, r: 0.06 }, { pos: [s * (w / 2 - 0.18), 0.6, -len / 2] });
    b.box(0.5, 0.15, len + 0.2, { color: PAL.stone, r: 0.04 }, { pos: [s * (w / 2 - 0.18), 1.05, -len / 2] });
  }
  for (const z of [-len * 0.25, -len * 0.75]) b.add(S.arch(len * 0.42, 3.2, w - 0.4, 0.5), { color: PAL.adobe, pattern: Pattern.brick }, { pos: [0, -3.5, z], rot: [0, Math.PI / 2, 0] });
  b.box(w - 0.4, 3.2, 1.4, { color: PAL.adobe, pattern: Pattern.brick, r: 0.08 }, { pos: [0, -1.9, -len / 2] });
}

/** What's left of the old bridge: two broken stumps and fallen stones. */
export function buildRuinedBridge(b: ModelBuilder, len = 14, w = 4) {
  for (const z of [-1.2, -len + 1.2]) {
    b.box(w, 0.5, 2.4, { color: PAL.stone, pattern: Pattern.cobble, r: 0.1 }, { pos: [0, -0.05, z] });
  }
  b.box(w - 0.4, 3.2, 1.4, { color: PAL.adobe, pattern: Pattern.brick, r: 0.15 }, { pos: [0, -2.6, -len / 2], rot: [0.12, 0, 0.1] });
  for (let i = 0; i < 5; i++) b.add(S.blob(0.45, 1, 0.25, i), { color: PAL.stoneDark }, { pos: [(i - 2) * 0.9, -2.4, -len / 2 + (i % 2 ? 2 : -2)] });
}

/** Fiesta stage with banderitas, a parol and speaker stacks. Front faces +Z. */
export function buildFiestaStage(b: ModelBuilder) {
  b.box(10, 1.2, 6, { color: PAL.narra, pattern: Pattern.planks, r: 0.08 }, { pos: [0, 0.6, 0] });
  b.box(10.4, 0.2, 6.4, { color: PAL.jeepRed, r: 0.05 }, { pos: [0, 1.25, 0] });
  b.stairs(2.4, 0.3, 0.45, 4, { color: PAL.narraDark }, { pos: [0, 0, 4.8], rot: [0, Math.PI, 0] });
  for (const s of [-1, 1]) {
    b.box(0.3, 5, 0.3, { color: PAL.bamboo, r: 0.06 }, { pos: [s * 4.8, 3.6, -2.7] });
    b.box(1.2, 2.2, 1, { color: PAL.tire, r: 0.1 }, { pos: [s * 4.2, 2.45, 1.8] });
    b.add(S.roundedCylinder(0.35, 0.1, 0.03, 14), { color: PAL.chromeDark }, { pos: [s * 4.2, 2.6, 2.32], rot: [Math.PI / 2, 0, 0] });
  }
  b.box(9.8, 0.4, 0.3, { color: PAL.jeepYellow, r: 0.08 }, { pos: [0, 6.0, -2.7] });
  for (let i = 0; i < 12; i++) b.box(0.5, 0.6, 0.04, { color: FESTIVE[i % FESTIVE.length], r: 0.01, sway: 0.6, collide: false }, { pos: [-4.4 + i * 0.8, 5.55, -2.6] });
  // Star parol.
  b.at({ pos: [0, 4.2, -2.6] }, () => {
    for (let i = 0; i < 5; i++) b.box(0.25, 1.1, 0.12, { color: PAL.glowParol, mat: 'glow', r: 0.04, jitter: 0, collide: false }, { rot: [0, 0, (i / 5) * Math.PI * 2], pos: [Math.sin((i / 5) * Math.PI * 2) * 0.4, Math.cos((i / 5) * Math.PI * 2) * 0.4, 0] });
    b.add(S.sphere(0.25, 10, 8), { color: PAL.glowWarm, mat: 'glow', jitter: 0, collide: false });
  });
}

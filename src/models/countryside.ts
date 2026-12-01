/**
 * Countryside props for Banaue & Bohol: rice terraces, bamboo irrigation
 * channels, hanging bridges, the carabao, Chocolate Hills, a ranger hut with a
 * toy bridge & bangkito, baby tarsiers. Front faces +Z, base y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

/** One rice terrace: stone-faced wall (front at z = +d/2) with a flooded paddy and rice rows on top. */
export function buildTerrace(b: ModelBuilder, w: number, d: number, h: number, seed = 1) {
  b.box(w, h, d, { color: PAL.soil, r: 0.05, outline: false }, { pos: [0, h / 2, 0] });
  b.box(w, h, 0.5, { color: PAL.rock, pattern: Pattern.cobble, r: 0.08 }, { pos: [0, h / 2, d / 2 - 0.25] });
  b.box(w, 0.08, d - 1.2, { color: PAL.water, mat: 'water', r: 0, collide: false }, { pos: [0, h + 0.02, -0.4] });
  b.box(w, 0.2, 0.6, { color: PAL.grassDark, r: 0.05 }, { pos: [0, h + 0.1, d / 2 - 0.8] }); // dike path
  const r = rng(seed);
  const rows = Math.floor((d - 1.6) / 0.9);
  for (let i = 0; i < rows; i++) {
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.4; x += 0.8) {
      const hh = 0.35 + r() * 0.15;
      b.add(S.cone(0.12, hh, 4), { color: i % 2 ? PAL.riceGreen : 0x8fd05a, sway: [0, 0.8], collide: false, jitter: 0.08 }, {
        pos: [x + r() * 0.2, h + hh / 2, d / 2 - 1.6 - i * 0.9],
      });
    }
  }
}

/** Bamboo irrigation channel running along X (length len), flowing water inside. Top at y ≈ 0.5. */
export function buildChannel(b: ModelBuilder, len: number) {
  b.box(len, 0.12, 0.7, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.3, 0] });
  for (const s of [-1, 1]) b.box(len, 0.32, 0.1, { color: PAL.bamboo, r: 0.03 }, { pos: [0, 0.48, s * 0.32] });
  b.box(len - 0.1, 0.06, 0.5, { color: PAL.water, mat: 'water', r: 0, collide: false, swayFn: () => 0.2 }, { pos: [0, 0.42, 0] });
  for (let x = -len / 2 + 0.5; x < len / 2; x += 1.6) {
    for (const s of [-1, 1]) b.box(0.08, 0.6, 0.08, { color: PAL.narraDark, r: 0 }, { pos: [x, 0.15, s * 0.45], rot: [s * 0.2, 0, 0] });
  }
}

/** Rope & plank hanging bridge spanning len along -Z, deck top y ≈ 0.15. */
export function buildHangingBridge(b: ModelBuilder, len = 18, w = 1.8) {
  const n = Math.round(len / 0.5);
  for (let i = 0; i < n; i++) {
    const z = -(i + 0.5) * (len / n);
    const sag = -Math.sin((i / (n - 1)) * Math.PI) * 0.15;
    b.box(w, 0.1, len / n - 0.06, { color: i % 2 ? PAL.bamboo : PAL.narra, r: 0.02 }, { pos: [0, 0.1 + sag, z] });
  }
  b.box(w, 0.05, len, { color: PAL.narraDark, r: 0, outline: false }, { pos: [0, 0.03, -len / 2] }); // under-planks (walkable continuity)
  for (const s of [-1, 1]) {
    b.box(0.05, 0.05, len, { color: 0xd8c08a, r: 0, collide: false }, { pos: [s * (w / 2 + 0.05), 1.0, -len / 2] });
    for (const z of [0, -len]) b.box(0.25, 1.6, 0.25, { color: PAL.narraDark, r: 0.05 }, { pos: [s * (w / 2 + 0.15), 0.8, z] });
    for (let i = 1; i < 8; i++) b.box(0.03, 0.9, 0.03, { color: 0xd8c08a, r: 0, collide: false }, { pos: [s * (w / 2 + 0.05), 0.55, -(i * len) / 8] });
  }
}

/** Carabao (water buffalo): chunky body, curved horns, mud-grey hide. Faces +Z. */
export function buildCarabao(b: ModelBuilder) {
  const hide = 0x5b5a5e;
  b.box(1.1, 1.0, 2.2, { color: hide, r: 0.3 }, { pos: [0, 1.25, 0] });
  b.box(0.7, 0.65, 0.7, { color: hide, r: 0.2 }, { pos: [0, 1.35, 1.35], rot: [0.3, 0, 0] });
  b.box(0.5, 0.35, 0.35, { color: 0x6e6c70, r: 0.12 }, { pos: [0, 1.15, 1.7] });
  for (const s of [-1, 1]) {
    b.add(S.torus(0.38, 0.07, 6, 14, Math.PI * 0.9), { color: 0x2a2622 }, { pos: [s * 0.32, 1.7, 1.2], rot: [Math.PI / 2, 0, s > 0 ? 0 : Math.PI] });
    b.add(S.sphere(0.06, 6, 4), { color: PAL.ink }, { pos: [s * 0.25, 1.5, 1.66] });
    b.box(0.2, 0.1, 0.12, { color: hide, r: 0.04 }, { pos: [s * 0.42, 1.55, 1.25] });
    for (const z of [0.75, -0.75]) b.box(0.26, 0.9, 0.26, { color: hide, r: 0.08 }, { pos: [s * 0.34, 0.45, z] });
  }
  b.box(0.08, 0.6, 0.08, { color: hide, r: 0.03, sway: [0, 0.6], collide: false }, { pos: [0, 1.2, -1.15], rot: [0.3, 0, 0] });
  b.box(1.15, 0.15, 0.9, { color: PAL.jeepRed, r: 0.04 }, { pos: [0, 1.78, -0.1] }); // saddle blanket
}

/** A Chocolate Hill: rounded cone of grass browned by the dry season. Base on y = 0. */
export function buildChocolateHill(b: ModelBuilder, r = 7, h = 6, seed = 1) {
  b.add(S.cone(r, h * 0.8, 20), { color: 0x8a6a3a, pattern: Pattern.grass }, { pos: [0, h * 0.4, 0] });
  b.add(S.sphere(r * 0.36, 16, 10), { color: 0x9a7642, pattern: Pattern.grass }, { pos: [0, h * 0.74, 0], scale: [1, 0.62, 1] });
  const rr = rng(seed);
  for (let i = 0; i < 6; i++) {
    const a = rr() * Math.PI * 2;
    const d = r * (0.55 + rr() * 0.3);
    b.add(S.blob(0.5, 1, 0.2, seed + i), { color: 0x6d7a3a, sway: 0.2, collide: false }, { pos: [Math.cos(a) * d, h * 0.8 * (1 - d / r) + 0.3, Math.sin(a) * d] });
  }
}

/** Ranger hut on stilts with a porch staircase (4 steps up to 1.8 m) facing +Z. */
export function buildRangerHut(b: ModelBuilder) {
  for (const x of [-2.5, 2.5]) for (const z of [-2, 2]) b.cyl(0.15, 1.8, { color: PAL.narraDark, bevel: 0.03, radial: 8 }, { pos: [x, 0.9, z] });
  b.box(6, 0.2, 5, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 1.9, 0] });
  b.box(5.4, 2.6, 4.2, { color: PAL.jeepGreen, pattern: Pattern.planks, r: 0.06 }, { pos: [0, 3.3, -0.3] });
  b.box(1.2, 2, 0.1, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 3.0, 1.82] });
  closedGable(b, 6.6, 5.6, 2, { color: PAL.thatch, pattern: Pattern.thatch }, PAL.jeepGreen, { pos: [0, 4.6, -0.3] }, { thick: 0.25 });
  b.stairs(1.6, 0.45, 0.5, 4, { color: PAL.narra }, { pos: [0, 0, 4.5], rot: [0, Math.PI, 0] });
  b.box(1.6, 0.2, 0.8, { color: PAL.narra, r: 0.04 }, { pos: [0, 1.8, 2.7] });
}

/**
 * Long work table along Z (length len). Top surface at `top`.
 * At 1.0 m, things on it land at ground level when placed with the Zoom lens at 3×.
 */
export function buildTable(b: ModelBuilder, len = 4, w = 1.2, top = 0.9) {
  b.box(w, 0.1, len, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, top - 0.05, 0] });
  for (const x of [-w / 2 + 0.15, w / 2 - 0.15]) for (const z of [-len / 2 + 0.2, len / 2 - 0.2]) b.box(0.1, top - 0.1, 0.1, { color: PAL.narraDark, r: 0.02 }, { pos: [x, (top - 0.1) / 2, z] });
}

/** Toy wooden bridge model (3 m long along -Z), deck top at y = 0.12. */
export function buildToyBridge(b: ModelBuilder, len = 3) {
  b.box(0.7, 0.08, len, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.02 }, { pos: [0, 0.08, -len / 2] });
  for (const s of [-1, 1]) {
    b.box(0.04, 0.2, len, { color: PAL.narraDark, r: 0.01 }, { pos: [s * 0.33, 0.22, -len / 2] });
    for (let i = 0; i <= 6; i++) b.box(0.05, 0.25, 0.05, { color: PAL.narra, r: 0 }, { pos: [s * 0.33, 0.12, -(i * len) / 6] });
  }
}

/** Bangkito: little wooden step stool (3 steps, 0.9 m tall) rising toward -Z. */
export function buildBangkito(b: ModelBuilder) {
  for (let i = 0; i < 3; i++) {
    const h = 0.3 * (i + 1);
    b.box(0.8, h, 0.3, { color: i % 2 ? PAL.narra : 0xa86d3b, pattern: Pattern.planks, r: 0.03 }, { pos: [0, h / 2, -0.15 - i * 0.3] });
  }
}

/** Static baby tarsier (decor-sized, photographable). */
export function buildBabyTarsier(b: ModelBuilder) {
  b.add(S.blob(0.16, 1, 0.05, 4), { color: 0xa7825f }, { pos: [0, 0.16, 0] });
  b.add(S.sphere(0.13, 12, 10), { color: 0xa7825f }, { pos: [0, 0.38, 0.02] });
  for (const s of [-1, 1]) {
    b.add(S.sphere(0.06, 10, 8), { color: 0xfff8e6 }, { pos: [s * 0.055, 0.39, 0.11] });
    b.add(S.sphere(0.045, 10, 8), { color: 0x3b2418, collide: false }, { pos: [s * 0.055, 0.385, 0.145] });
    b.add(S.roundedCylinder(0.065, 0.02, 0.006, 12), { color: 0xa7825f, collide: false }, { pos: [s * 0.12, 0.48, 0], rot: [Math.PI / 2, 0, s * 0.5] });
  }
}

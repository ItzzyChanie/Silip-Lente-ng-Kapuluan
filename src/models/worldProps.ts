/**
 * Props for worlds 5–8: Mayon village (kamalig, punso, evacuation hall),
 * the Underground River (balete tree, firefly bushes, dock), Boracay (lifeguard
 * tower) and Manila (city blocks, barricade, Arko ng Alaala, giant parol).
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

/** Raised bamboo storehouse deck (top at h), w along X, d along Z, centered. */
export function buildKamalig(b: ModelBuilder, w = 8, d = 10, h = 3.2) {
  b.box(w, 0.25, d, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.05 }, { pos: [0, h - 0.125, 0] });
  for (const [x, z] of [[-w / 2 + 0.4, -d / 2 + 0.4], [w / 2 - 0.4, -d / 2 + 0.4], [-w / 2 + 0.4, d / 2 - 0.4], [w / 2 - 0.4, d / 2 - 0.4], [0, 0]] as const) {
    b.cyl(0.18, h - 0.2, { color: PAL.narraDark, bevel: 0.04, radial: 8 }, { pos: [x, (h - 0.2) / 2, z] });
  }
  // Rice sacks and a little nipa shelter at the back.
  for (let i = 0; i < 4; i++) b.add(S.blob(0.45, 1, 0.1, i + 3), { color: 0xe0d2b0 }, { pos: [-w / 2 + 1.2 + (i % 2) * 0.9, h + 0.35, -d / 2 + 1 + Math.floor(i / 2) * 0.9], scale: [1, 0.8, 1] });
  b.box(w * 0.5, 0.15, d * 0.45, { color: PAL.thatch, pattern: Pattern.thatch, r: 0.04 }, { pos: [-w * 0.2, h + 2.4, -d * 0.2] });
  for (const [x, z] of [[-w * 0.43, -d * 0.4], [w * 0.03, -d * 0.4], [-w * 0.43, d * 0.0], [w * 0.03, d * 0.0]] as const) b.cyl(0.08, 2.3, { color: PAL.bamboo, bevel: 0.02, radial: 6 }, { pos: [x, h + 1.15, z] });
}

/** Nuno sa Punso: an earthen termite mound with little doors. */
export function buildPunso(b: ModelBuilder) {
  b.add(S.blob(1.1, 2, 0.18, 11), { color: 0x9a6a44 }, { pos: [0, 0.55, 0], scale: [1, 0.85, 1] });
  b.add(S.blob(0.6, 1, 0.15, 12), { color: 0x8a5a3b }, { pos: [0.15, 1.25, 0.05], scale: [1, 1.1, 1] });
  b.add(S.cone(0.32, 0.6, 8), { color: 0x7a4a2e }, { pos: [0.2, 1.75, 0] });
  for (const a of [0.3, 2.2, 4.1]) b.box(0.22, 0.3, 0.08, { color: 0x3a2418, r: 0.05 }, { pos: [Math.sin(a) * 1.0, 0.2, Math.cos(a) * 1.0], rot: [0, a, 0] });
  for (const [x, z] of [[1.4, 0.5], [-1.2, 0.9], [0.6, -1.3]] as const) b.add(S.blob(0.2, 1, 0.1, 13), { color: 0xffffff, collide: false }, { pos: [x, 0.12, z] }); // offerings
}

/** Evacuation hall (on the plateau). Front faces +Z. */
export function buildEvacHall(b: ModelBuilder) {
  b.box(8, 3.2, 6, { color: PAL.plaster, r: 0.08 }, { pos: [0, 1.6, 0] });
  closedGable(b, 8.8, 6.8, 1.8, { color: PAL.jeepBlue }, PAL.plaster, { pos: [0, 3.2, 0] }, { thick: 0.3 });
  b.box(1.6, 2.2, 0.15, { color: PAL.narra, r: 0.04 }, { pos: [0, 1.1, 3.05] });
  b.box(4.2, 0.7, 0.12, { color: PAL.jeepRed, r: 0.05 }, { pos: [0, 3.0, 3.1] });
  for (const x of [-2.7, 2.7]) b.box(1.3, 1, 0.12, { color: PAL.capiz, mat: 'glass', r: 0.03 }, { pos: [x, 1.8, 3.05] });
}

/** Giant balete tree (the Kapre's home): trunk, hanging roots, wide crown. */
export function buildBalete(b: ModelBuilder) {
  b.cyl(2.2, 9, { color: 0x6a4a36, bevel: 0.3, radial: 14 }, { pos: [0, 4.5, 0] });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    b.cyl(0.25, 8 + (i % 3), { color: 0x7a5a42, bevel: 0.05, radial: 6 }, { pos: [Math.sin(a) * 2.6, 4.4, Math.cos(a) * 2.6], rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12] });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    b.add(S.blob(3.6, 1, 0.2, 20 + i), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.15, collide: false }, { pos: [Math.sin(a) * 4, 10 + (i % 2), Math.cos(a) * 4] });
  }
  b.add(S.blob(4.5, 1, 0.2, 30), { color: PAL.grassDark, sway: 0.1, collide: false }, { pos: [0, 12, 0] });
}

/** Mangrove bush full of fireflies (alitaptap). */
export function buildFireflyBush(b: ModelBuilder, seed = 1) {
  b.add(S.blob(1.3, 1, 0.2, seed), { color: 0x2f5a3a, sway: 0.2 }, { pos: [0, 1.1, 0] });
  for (let i = 0; i < 4; i++) b.cyl(0.08, 1.2, { color: 0x4a3a2a, bevel: 0.02, radial: 5 }, { pos: [Math.sin(i * 1.6) * 0.6, 0.3, Math.cos(i * 1.6) * 0.6], rot: [Math.cos(i) * 0.4, 0, Math.sin(i) * 0.4] });
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + seed;
    b.add(S.sphere(0.07, 6, 4), { color: 0xd8ff6a, mat: 'glow', collide: false, jitter: 0 }, { pos: [Math.sin(a) * (1 + (i % 3) * 0.3), 0.8 + (i % 5) * 0.35, Math.cos(a) * (1 + (i % 2) * 0.4)] });
  }
}

/** Wooden dock (top y = 0.15), along -Z from the origin. */
export function buildDock(b: ModelBuilder, len = 6, w = 3) {
  b.box(w, 0.2, len, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.05, -len / 2] });
  for (const z of [-0.3, -len / 2, -len + 0.3]) for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) b.cyl(0.14, 2.4, { color: PAL.narraDark, bevel: 0.03, radial: 6 }, { pos: [x, -0.9, z] });
}

/**
 * Lifeguard tower: platform (top 6) at x∈[-5,-1], stairs along its front face
 * rising toward -X from x = +5 to x = -1, z∈[19,21] (relative to the origin
 * being the beach center line, see boracay.ts). Built in local space.
 */
export function buildLifeguardTower(b: ModelBuilder) {
  b.box(4, 0.3, 4, { color: PAL.offWhite, pattern: Pattern.planks, r: 0.04 }, { pos: [-3, 5.85, 19] });
  for (const [x, z] of [[-4.8, 17.2], [-1.2, 17.2], [-4.8, 20.8], [-1.2, 20.8]] as const) b.cyl(0.14, 6, { color: PAL.jeepRed, bevel: 0.03, radial: 8 }, { pos: [x, 3, z] });
  // Little hut + flag at the far (left) end of the platform.
  b.box(2, 1.6, 2, { color: PAL.jeepYellow, r: 0.06 }, { pos: [-3.9, 6.8, 18.3] });
  closedGable(b, 2.4, 2.4, 0.7, { color: PAL.jeepRed }, PAL.jeepYellow, { pos: [-3.9, 7.6, 18.3] }, { thick: 0.15 });
  b.cyl(0.04, 2, { color: PAL.chrome, bevel: 0.01, radial: 6 }, { pos: [-4.8, 8.2, 17.4] });
  b.box(0.8, 0.5, 0.03, { color: PAL.jeepRed, r: 0.01 }, { pos: [-4.4, 8.9, 17.4] });
  // Stairs: 15 steps of 0.4 m rising toward -X (x = 5 → -1), z∈[19,21].
  b.stairs(2, 0.4, 0.4, 15, { color: PAL.narra, pattern: Pattern.planks }, { pos: [5, 0, 20], rot: [0, -Math.PI / 2, 0] });
}

const WIN = 0x9fd3f0;

/** City building block (w × d footprint, h tall) with window bands. Front +Z. */
export function buildCityBlock(b: ModelBuilder, w: number, d: number, h: number, color: number, seed = 1) {
  b.box(w, h, d, { color, r: 0.1 }, { pos: [0, h / 2, 0] });
  const floors = Math.floor((h - 1.5) / 3);
  for (let f = 0; f < floors; f++) {
    for (const s of [1, -1]) b.box(w * 0.86, 1.1, 0.08, { color: (seed + f) % 4 === 0 ? PAL.glowWarm : WIN, mat: (seed + f) % 4 === 0 ? 'glow' : 'glass', r: 0.02, collide: false }, { pos: [0, 2.2 + f * 3, s * (d / 2 + 0.03)] });
  }
  b.box(w + 0.3, 0.4, d + 0.3, { color: PAL.stoneDark, r: 0.05 }, { pos: [0, h + 0.2, 0] });
  b.box(w * 0.7, 0.9, 0.12, { color: [PAL.jeepRed, PAL.jeepBlue, PAL.jeepYellow][seed % 3], r: 0.04 }, { pos: [0, 4.4, d / 2 + 0.1] }); // shop sign
}

/** Stalled-traffic barricade across the road (8 m wide, 4 m tall). */
export function buildBarricade(b: ModelBuilder) {
  b.box(8, 2.6, 1.2, { color: PAL.jeepYellow, r: 0.08 }, { pos: [0, 1.3, 0] });
  for (let i = 0; i < 5; i++) b.box(0.8, 2.62, 1.22, { color: PAL.ink, r: 0.02 }, { pos: [-3.2 + i * 1.6, 1.3, 0], rot: [0, 0, 0.5] });
  b.box(7, 1.4, 2.4, { color: 0x5a6a7a, r: 0.1 }, { pos: [0.4, 3.3, 0.2] }); // a stalled truck's box on top
  for (const x of [-3, 3]) b.box(0.4, 0.4, 0.4, { color: 0xff4f1f, mat: 'glow', r: 0.08, collide: false, jitter: 0 }, { pos: [x, 2.8, 0.7] });
}

/** Arko ng Alaala: a grand old stone arch (front +Z). */
export function buildArko(b: ModelBuilder) {
  b.add(S.archWall(9, 8, 1.6, 4.2, 6), { color: PAL.stone, pattern: Pattern.brick }, {});
  b.box(9.6, 0.6, 2, { color: PAL.stoneDark, r: 0.08 }, { pos: [0, 8.3, 0] });
  b.add(S.prism(6, 1.4, 2.2), { color: PAL.stone }, { pos: [0, 8.6, 0] });
  for (const s of [-1, 1]) b.add(S.sphere(0.5, 12, 8), { color: PAL.stone }, { pos: [s * 4.4, 9.1, 0] });
}

/** A giant parol (star lantern) on a bamboo pole: glows. */
export function buildGiantParol(b: ModelBuilder) {
  b.cyl(0.14, 5, { color: PAL.bamboo, bevel: 0.03, radial: 8 }, { pos: [0, 2.5, 0] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.add(S.cone(0.45, 1.3, 4), { color: i % 2 ? PAL.jeepRed : PAL.jeepYellow, mat: 'glow', collide: false, jitter: 0 }, { pos: [Math.sin(a) * 0.65, 5.6 + Math.cos(a) * 0.65, 0], rot: [0, 0, -a] });
  }
  b.add(S.sphere(0.5, 12, 8), { color: PAL.glowParol, mat: 'glow', collide: false, jitter: 0 }, { pos: [0, 5.6, 0] });
  for (let i = 0; i < 4; i++) b.box(0.06, 1.2 + i * 0.2, 0.02, { color: PAL.pink, collide: false, sway: 0.6 }, { pos: [-0.3 + i * 0.2, 4.4 - i * 0.1, 0] });
}

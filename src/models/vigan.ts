/**
 * Vigan (present day), stylized: the "earthquake baroque" cathedral with its
 * massive buttresses, the separate octagonal belfry, the brick Bantay bell
 * tower, a burnay pottery kiln with jars, the long dancing fountain of Plaza
 * Salcedo and an empanada kiosk. Front faces +Z unless noted; ground at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';
import { pediment } from './colonial';

const WHITE = 0xf2ece0;
const BRICK = 0xb0603e;
const BRICK_DARK = 0x8a4a30;

/** St. Paul Cathedral: wide white facade in tiers, thick buttresses, tile roof. W wide, D deep. */
export function buildViganCathedral(b: ModelBuilder, W = 24, D = 30) {
  b.box(W, 12, D, { color: WHITE, pattern: Pattern.brick, r: 0.14 }, { pos: [0, 6, -D / 2] });
  closedGable(b, W + 1.4, D + 1, 5, { color: PAL.roofTile, pattern: Pattern.tiles }, WHITE, { pos: [0, 12, -D / 2] }, { thick: 0.4, overhang: 0.6 });
  // Earthquake-baroque buttresses along both sides.
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) b.add(S.wedge(2.2, 9, 3.2), { color: 0xe6dccb, pattern: Pattern.brick }, { pos: [s * (W / 2 + 1.1), 0, -4 - i * 6], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
  // Facade: three tiers, the middle one with paired columns and a niche.
  b.box(W + 2, 10, 1.6, { color: WHITE, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 5, 0.8] });
  b.box(W + 2.6, 0.7, 2.2, { color: 0xd8ccb8, r: 0.06 }, { pos: [0, 10.2, 1] });
  b.box(W - 6, 6, 1.6, { color: WHITE, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 13.4, 0.8] });
  b.box(W - 5.4, 0.6, 2.1, { color: 0xd8ccb8, r: 0.06 }, { pos: [0, 16.6, 1] });
  b.at({ pos: [0, 16.9, 1.2] }, () => pediment(b, W - 8, 3.4, WHITE));
  for (const x of [-8.5, -6, 6, 8.5]) b.cyl(0.5, 9.4, { color: 0xfaf6ee, bevel: 0.06, radial: 12 }, { pos: [x, 4.8, 1.8] });
  for (const x of [-4.2, 4.2]) b.box(0.7, 5.6, 0.5, { color: 0xfaf6ee, r: 0.05 }, { pos: [x, 13.4, 1.8] });
  b.add(S.archWall(6, 7.5, 0.6, 3.6, 6), { color: 0xd8ccb8 }, { pos: [0, 0, 1.75] });
  b.box(3.4, 5.8, 0.15, { color: 0x5e3a24, r: 0.03 }, { pos: [0, 2.9, 1.65] });
  b.add(S.archWall(2.2, 3.4, 0.4, 1.4, 2.8), { color: 0xd8ccb8 }, { pos: [0, 11.4, 1.75] });
  b.add(S.capsule(0.35, 1, 3, 8), { color: 0xfaf6ee }, { pos: [0, 12.6, 1.8] });
  b.add(S.cone(0.35, 1.3, 8), { color: 0xfaf6ee }, { pos: [0, 21.2, 1] });
  for (const s of [-1, 1]) {
    b.add(S.wedge(1.6, 4, 4.4), { color: WHITE, pattern: Pattern.brick }, { pos: [s * (W / 2 - 2.5), 10.6, 0.8], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
    b.add(S.sphere(0.5, 10, 8), { color: 0xfaf6ee }, { pos: [s * (W / 2 + 0.5), 11.1, 1] });
  }
  for (let i = 0; i < 3; i++) b.box(12 - i * 1.2, 0.2, 2.4 - i * 0.6, { color: 0xc9bfae, r: 0.03 }, { pos: [0, 0.1 + i * 0.2, 2.8 - i * 0.3] });
}

/** The cathedral's separate octagonal belfry (three tiers, dome, cross). */
export function buildOctBelfry(b: ModelBuilder, h = 24) {
  const tiers = 3;
  const th = h / tiers;
  for (let i = 0; i < tiers; i++) {
    const r = 4.2 - i * 0.7;
    b.add(S.cylinder(r, r, th, 8), { color: WHITE, pattern: Pattern.brick }, { pos: [0, th * i + th / 2, 0], rot: [0, Math.PI / 8, 0] });
    b.add(S.cylinder(r + 0.4, r + 0.4, 0.5, 8), { color: 0xd8ccb8 }, { pos: [0, th * (i + 1), 0], rot: [0, Math.PI / 8, 0] });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      b.add(S.archWall(1.6, 2.6, 0.2, 1, 2.1), { color: i === tiers - 1 ? 0x2a2018 : 0xd8ccb8 }, { pos: [Math.sin(a) * (r - 0.05), th * i + th * 0.35, Math.cos(a) * (r - 0.05)], rot: [0, a, 0] });
    }
  }
  b.add(S.sphere(2.9, 16, 10), { color: 0xc9bfae }, { pos: [0, h + 0.2, 0], scale: [1, 0.7, 1] });
  b.box(0.2, 1.6, 0.2, { color: 0xc9962e, r: 0.03 }, { pos: [0, h + 3, 0] });
  b.box(0.9, 0.2, 0.2, { color: 0xc9962e, r: 0.03 }, { pos: [0, h + 3.3, 0] });
}

/** The Bantay bell tower: a tapering square brick tower with arched openings, on its hill. */
export function buildBantayTower(b: ModelBuilder, h = 20) {
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = 7 - i * 1.1;
    const th = h / tiers;
    b.box(w, th, w, { color: i % 2 ? BRICK : BRICK_DARK, pattern: Pattern.brick, r: 0.1 }, { pos: [0, th * i + th / 2, 0] });
    b.box(w + 0.6, 0.45, w + 0.6, { color: 0x6e3a24, r: 0.05 }, { pos: [0, th * (i + 1), 0] });
    for (const [x, z, ry] of [[0, w / 2, 0], [0, -w / 2, Math.PI], [w / 2, 0, Math.PI / 2], [-w / 2, 0, -Math.PI / 2]] as const) b.add(S.archWall(Math.min(2, w * 0.4), 2.6, 0.2, Math.min(1.3, w * 0.25), 2.1), { color: 0x2a1a12 }, { pos: [x, th * i + th * 0.3, z], rot: [0, ry, 0] });
  }
  b.add(S.hipRoof(3.6, 3.6, 2.4), { color: 0x6e3a24 }, { pos: [0, h, 0] });
  b.add(S.roundedCylinder(0.7, 0.9, 0.08, 12), { color: 0x8a6a3a }, { pos: [0, h - 3.4, 0] }); // the bell
}

/** A burnay "dragon" kiln: a long brick tunnel mound with a fire mouth. Along Z. */
export function buildBurnayKiln(b: ModelBuilder, len = 14) {
  for (let i = 0; i < len / 2; i++) b.add(S.sphere(2.2, 12, 8), { color: i % 2 ? BRICK : BRICK_DARK, pattern: Pattern.brick }, { pos: [0, 0.6, -i * 2], scale: [1, 0.75, 1] });
  b.add(S.archWall(2.4, 2, 0.6, 1.2, 1.4), { color: BRICK_DARK }, { pos: [0, 0, 1.9] });
  b.box(1, 0.8, 0.4, { color: 0xff7a2a, mat: 'glow', r: 0.1, jitter: 0, collide: false }, { pos: [0, 0.45, 1.7] });
  b.cyl(0.45, 4, { color: BRICK_DARK, bevel: 0.05, radial: 10 }, { pos: [0, 2, -len + 0.8] });
}

/** Burnay jars (dark earthenware), n in a cluster. */
export function buildBurnayJars(b: ModelBuilder, n = 6, seed = 1) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39 + seed;
    const r = 0.5 + (i % 3) * 0.55;
    const s = 0.6 + ((i * 7 + seed) % 5) * 0.12;
    b.add(S.sphere(0.5 * s, 12, 9), { color: i % 2 ? 0x4a3a30 : 0x5a4636 }, { pos: [Math.cos(a) * r, 0.45 * s, Math.sin(a) * r], scale: [1, 1.15, 1] });
    b.add(S.roundedCylinder(0.22 * s, 0.25 * s, 0.03, 10), { color: 0x3a2e26 }, { pos: [Math.cos(a) * r, 0.98 * s, Math.sin(a) * r] });
  }
}

/** Plaza Salcedo's long "dancing" fountain pool (along X, length len). */
export function buildLongFountain(b: ModelBuilder, len = 34) {
  b.box(len + 1.2, 0.7, 5.2, { color: 0xd8ccb8, r: 0.1 }, { pos: [0, 0.35, 0] });
  b.box(len, 0.15, 4.4, { color: PAL.water, mat: 'water', r: 0.02, collide: false }, { pos: [0, 0.62, 0] });
  for (let x = -len / 2 + 2; x <= len / 2 - 2; x += 4) {
    b.cyl(0.18, 0.6, { color: 0x9a9a9a, bevel: 0.03, radial: 8 }, { pos: [x, 0.8, 0] });
    b.add(S.cone(0.35, 1.8, 10), { color: 0xd8f0ff, mat: 'glass', jitter: 0, collide: false }, { pos: [x, 1.9, 0] });
  }
}

/** Empanada kiosk: a small counter with a hot wok and an orange awning. Front +Z. */
export function buildEmpanadaKiosk(b: ModelBuilder) {
  b.box(3, 1, 1.6, { color: 0xe8a040, r: 0.08 }, { pos: [0, 0.5, 0] });
  b.box(3.1, 0.08, 1.7, { color: 0xf4f0e8, r: 0.02 }, { pos: [0, 1.04, 0] });
  b.add(S.roundedCylinder(0.5, 0.2, 0.05, 14), { color: 0x2a2a30 }, { pos: [-0.7, 1.18, 0] });
  for (let i = 0; i < 4; i++) b.add(S.blob(0.16, 1, 0.1, i), { color: 0xe8902a }, { pos: [0.4 + (i % 2) * 0.35, 1.2, -0.25 + Math.floor(i / 2) * 0.4], scale: [1.4, 0.6, 1] });
  for (const x of [-1.4, 1.4]) b.box(0.1, 2.4, 0.1, { color: PAL.narraDark, r: 0.02 }, { pos: [x, 1.2, -0.7] });
  b.box(3.4, 0.1, 2, { color: 0xff8a3d, r: 0.02 }, { pos: [0, 2.45, 0.1], rot: [0.12, 0, 0] });
  b.box(2.6, 0.5, 0.06, { color: 0xffffff, r: 0, collide: false }, { pos: [0, 2.0, -0.72] });
}

/** An abel (Ilocano woven cloth) loom: a wooden frame, warp threads and a striped cloth roll. Front +Z. */
export function buildAbelLoom(b: ModelBuilder) {
  const wood = { color: 0x7a5232, r: 0.03 } as const;
  for (const x of [-1, 1]) for (const z of [-0.9, 0.9]) b.box(0.12, 1.5, 0.12, wood, { pos: [x, 0.75, z] });
  for (const z of [-0.9, 0.9]) b.box(2.2, 0.1, 0.12, wood, { pos: [0, 1.45, z] });
  for (const y of [0.9, 0.45]) b.box(2.2, 0.08, 0.1, wood, { pos: [0, y, -0.9] });
  b.box(1.9, 0.02, 1.6, { color: 0xf4ead2, r: 0, collide: false }, { pos: [0, 0.92, 0] }); // warp threads
  const stripes = [0xc9362e, 0xf4ead2, 0x2f6fdb, 0xf4ead2, 0x2a2a30, 0xc9362e];
  stripes.forEach((c, i) => b.cyl(0.14, 0.3, { color: c, bevel: 0.01, radial: 10, collide: false }, { pos: [-0.75 + i * 0.3, 0.92, 0.95], rot: [0, 0, Math.PI / 2] }));
  b.box(1.9, 0.22, 0.18, wood, { pos: [0, 0.6, 1.05] }); // bench
}

/** Woven abel blankets hung on a bamboo rail to show off. */
export function buildAbelRack(b: ModelBuilder) {
  for (const x of [-1.6, 1.6]) b.cyl(0.05, 2, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x, 1, 0] });
  b.cyl(0.05, 3.4, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [0, 1.95, 0], rot: [0, 0, Math.PI / 2] });
  [[0xc9362e, 0xf4ead2], [0x2f6fdb, 0xffffff], [0x2a2a30, 0xf0c020]].forEach(([a, c], i) => {
    b.box(0.95, 1.3, 0.04, { color: a, r: 0.01, collide: false, sway: [0, 0.3] }, { pos: [-1.05 + i * 1.05, 1.25, 0] });
    for (let k = 0; k < 3; k++) b.box(0.96, 0.08, 0.05, { color: c, r: 0, collide: false, sway: [0, 0.3] }, { pos: [-1.05 + i * 1.05, 0.8 + k * 0.4, 0.005] });
  });
}

/** Tobacco drying barn (camarin): tall, open-slatted walls, steep thatch roof. */
export function buildTobaccoBarn(b: ModelBuilder) {
  const W = 8;
  const D = 6;
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) b.box(0.25, 5, 0.25, { color: 0x6a4a32, r: 0.03 }, { pos: [x, 2.5, z] });
  for (let y = 0.6; y < 5; y += 0.55) {
    for (const z of [-D / 2, D / 2]) b.box(W, 0.3, 0.08, { color: 0x8a6a48, r: 0.01 }, { pos: [0, y, z] });
    for (const x of [-W / 2, W / 2]) b.box(0.08, 0.3, D, { color: 0x8a6a48, r: 0.01 }, { pos: [x, y, 0] });
  }
  // Leaves hung to dry inside.
  for (let i = 0; i < 12; i++) b.box(0.3, 0.7, 0.04, { color: [0xb08a3a, 0x9a7030, 0xc8a050][i % 3], r: 0.01, collide: false }, { pos: [-3.3 + i * 0.6, 3.4, 0] });
  b.add(S.hipRoof(W + 1.4, D + 1.4, 2.6), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 5, 0] });
}

/** Mirador: a brick-and-wood riverside viewing tower (stairs up one side, toward −Z). Top deck at y = 6. */
export function buildMirador(b: ModelBuilder) {
  const top = 6;
  b.box(4.4, top, 4.4, { color: BRICK, pattern: Pattern.brick, r: 0.08 }, { pos: [0, top / 2, 0] });
  b.box(5, 0.3, 5, { color: 0x8a6a48, pattern: Pattern.planks, r: 0.04 }, { pos: [0, top + 0.15, 0] });
  for (const [x, z, w, d] of [[2.4, 0, 0.15, 5], [-2.4, 0, 0.15, 5], [0, -2.4, 5, 0.15]] as const) b.box(w, 1, d, { color: 0x6a4a32, r: 0.02 }, { pos: [x, top + 0.8, z] });
  b.box(2.2, 1, 0.15, { color: 0x6a4a32, r: 0.02 }, { pos: [1.4, top + 0.8, 2.4] });
  for (const [x, z] of [[2.3, 2.3], [-2.3, 2.3], [2.3, -2.3], [-2.3, -2.3]] as const) b.box(0.15, 2.6, 0.15, { color: 0x6a4a32, r: 0.02 }, { pos: [x, top + 1.3, z] });
  b.add(S.hipRoof(5.6, 5.6, 1.6), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, top + 2.6, 0] });
  // Stairs along the +Z face, rising toward −X; the top step meets the deck's open part (x < 0.3).
  const n = 20;
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * (top / n);
    b.box(0.45, h, 1.3, { color: 0x9a8466, pattern: Pattern.cobble, r: 0.02 }, { pos: [-1.3 + (n - 1 - i) * 0.45, h / 2, 2.85] });
  }
}

/** A farm footbridge of lashed bamboo poles with a rail on each side, spanning along X (centered). */
export function buildBambooBridge(b: ModelBuilder, len = 9, w = 1.8) {
  for (let i = 0; i < 7; i++) b.cyl(0.11, len, { color: i % 2 ? PAL.bamboo : 0xc8b060, bevel: 0.02, radial: 7 }, { pos: [0, 0.12, -w / 2 + 0.13 + i * ((w - 0.26) / 6)], rot: [0, 0, Math.PI / 2] });
  for (const x of [-len / 2 + 0.4, 0, len / 2 - 0.4]) b.box(0.12, 0.08, w + 0.3, { color: 0x8a6a3a, r: 0.02 }, { pos: [x, 0.24, 0] });
  for (const s of [-1, 1]) {
    b.cyl(0.05, len, { color: PAL.bamboo, bevel: 0.01, radial: 6, collide: false }, { pos: [0, 1.05, s * (w / 2 + 0.05)], rot: [0, 0, Math.PI / 2] });
    for (const x of [-len / 2 + 0.4, -len / 6, len / 6, len / 2 - 0.4]) b.cyl(0.05, 1, { color: PAL.bamboo, bevel: 0.01, radial: 6, collide: false }, { pos: [x, 0.55, s * (w / 2 + 0.05)] });
  }
}

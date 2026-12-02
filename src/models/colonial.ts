/**
 * Spanish-colonial Manila (1880s), stylized: city walls with walkways and
 * merlons, bastions, garitas (sentry boxes), gates (puertas), ramps, the
 * Rizal-era cathedral, San Agustin (twin towers) and its cloister, the
 * Fort Santiago gate, the Rizal shrine, the ayuntamiento, a colegio,
 * period shops, wells, troughs, carts, barrels, a moored barko, brass footprints.
 * Front faces +Z unless noted; ground at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

const STONE = 0xc9b48e;
const STONE_DARK = 0x9a8466;
const ADOBE = PAL.adobe;
const WHITE = 0xf4ecd8;

/**
 * A straight wall segment along +X (length len, thickness t, walkway top at h),
 * with merlons on the outer (−Z) edge; the inner edge is open so ramps can reach the walkway.
 */
export function buildCityWall(b: ModelBuilder, len: number, t = 8, h = 7) {
  b.box(len, h, t, { color: STONE, pattern: Pattern.brick, r: 0.1 }, { pos: [len / 2, h / 2, 0] });
  b.box(len, 0.15, t - 0.4, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.02 }, { pos: [len / 2, h + 0.07, 0] });
  for (let x = 0.8; x < len - 0.4; x += 2.4) b.box(1.3, 1.1, 0.8, { color: STONE, pattern: Pattern.brick, r: 0.06 }, { pos: [x, h + 0.55, -t / 2 + 0.4] });
  // Moss and weathering streaks.
  for (let x = 3; x < len; x += 7) b.box(1.2, 2.5, 0.05, { color: 0x7a8a5a, r: 0, collide: false }, { pos: [x, h - 2, -t / 2 - 0.02] });
}

/** Garita: round sentry box with a little dome, standing at its base. */
export function buildGarita(b: ModelBuilder) {
  b.add(S.roundedCylinder(0.9, 2.2, 0.08, 14), { color: STONE, pattern: Pattern.brick }, { pos: [0, 1.1, 0] });
  b.box(0.5, 0.7, 0.4, { color: 0x2a2018, r: 0.02 }, { pos: [0, 1.4, 0.75] });
  b.add(S.sphere(1.0, 14, 8), { color: STONE_DARK }, { pos: [0, 2.2, 0], scale: [1, 0.55, 1] });
  b.add(S.cone(0.15, 0.5, 6), { color: STONE_DARK }, { pos: [0, 2.9, 0] });
}

/** A ruined garita (rubble) — restored by a photo in the side mission. */
export function buildRuinedGarita(b: ModelBuilder) {
  b.add(S.roundedCylinder(0.9, 0.6, 0.08, 14), { color: STONE, pattern: Pattern.brick }, { pos: [0, 0.3, 0] });
  for (let i = 0; i < 6; i++) b.add(S.blob(0.3, 0, 0.2, i), { color: i % 2 ? STONE : STONE_DARK }, { pos: [Math.sin(i * 1.3) * 1.3, 0.15, Math.cos(i * 1.7) * 1.2] });
}

/** Grand city gate (puerta) at its center: archway through a thick wall block (passage along Z). */
export function buildPuerta(b: ModelBuilder, w = 14, t = 8, h = 9, open = 6) {
  b.add(S.archWall(w, h, t, open, 6.2), { color: STONE, pattern: Pattern.brick }, {});
  b.box(w + 0.6, 0.6, t + 0.4, { color: STONE_DARK, r: 0.08 }, { pos: [0, h + 0.3, 0] });
  for (const s of [-1, 1]) {
    b.box(1.2, h + 0.4, 0.6, { color: WHITE, r: 0.1 }, { pos: [s * (open / 2 + 1.0), (h + 0.4) / 2, t / 2 + 0.3] });
    b.add(S.sphere(0.5, 10, 8), { color: WHITE }, { pos: [s * (open / 2 + 1.0), h + 1.1, t / 2 + 0.3] });
  }
  // Carved crest above the arch.
  b.add(S.roundedCylinder(1.1, 0.3, 0.06, 16), { color: 0xc9962e }, { pos: [0, 7.4, t / 2 + 0.2], rot: [Math.PI / 2, 0, 0] });
  b.add(S.prism(open + 1, 1.3, 1.2), { color: WHITE }, { pos: [0, h + 0.6, t / 2 + 0.1] });
}

/** Rampa: a sloped stone ramp along +Z from the origin, rising `h` over `len`, width w. */
/**
 * Wall access ramp ("Akyatan papuntang Pader") rising along +Z beside a wall:
 * one smooth walking surface (no gaps), a flush top landing to step onto the
 * wall walk, and a curb + post-and-handrail railing that follow the slope on
 * the OPEN side only (`open` = +1 → railing at +X, −1 → at −X); the wall side
 * stays clear. The landing's far end is closed so nobody walks off it.
 */
export function buildRamp(b: ModelBuilder, len: number, h: number, w = 4, open: 1 | -1 = 1, landing = 3) {
  const top = { color: 0xb8a47e, pattern: Pattern.cobble };
  b.add(S.wedge(w, h, len), top, { pos: [0, 0, len / 2] });
  b.box(w, h, landing, { ...top, r: 0.03 }, { pos: [0, h / 2, len + landing / 2] });
  const slope = Math.atan2(h, len);
  const sl = Math.hypot(len, h);
  const rx = open * (w / 2 - 0.12);
  // Curb + handrail along the slope (open side).
  b.box(0.24, 0.22, sl, { color: STONE, r: 0.03 }, { pos: [rx, h / 2 + 0.11, len / 2], rot: [-slope, 0, 0] });
  b.box(0.12, 0.1, sl, { color: STONE_DARK, r: 0.02, collide: false }, { pos: [rx, h / 2 + 1, len / 2], rot: [-slope, 0, 0] });
  for (let z = 0.6; z < len; z += 2.2) b.box(0.14, 1, 0.14, { color: STONE, r: 0.03 }, { pos: [rx, (h * z) / len + 0.5, z] });
  // Landing: railing on the open side and across the far end.
  b.box(0.24, 1, landing, { color: STONE, r: 0.03 }, { pos: [rx, h + 0.5, len + landing / 2] });
  b.box(w, 1, 0.24, { color: STONE, r: 0.03 }, { pos: [0, h + 0.5, len + landing - 0.12] });
}

/**
 * A pitched tile roof over a w×d hall (ridge along Z): an overhanging tile
 * shell plus solid stone gable walls under it, so the gable ends look closed.
 */
export function pitchedRoof(b: ModelBuilder, w: number, d: number, h: number, wall = STONE) {
  closedGable(b, w + 1.2, d + 1, h, { color: PAL.roofTile, pattern: Pattern.tiles }, wall, {}, { thick: 0.4, overhang: 0.6 });
}

/** A solid classical pediment with a darker cornice frame. Base at y = 0, front face at z = 0. */
export function pediment(b: ModelBuilder, w: number, h: number, color = 0xd8c8a4) {
  b.add(S.prism(w + 1, h + 0.5, 0.8), { color: STONE_DARK }, { pos: [0, -0.1, -0.5] });
  b.add(S.prism(w, h, 1.2), { color }, { pos: [0, 0, -0.3] });
  b.add(S.roundedCylinder(0.7, 0.2, 0.05, 16), { color: WHITE }, { pos: [0, h * 0.38, 0.32], rot: [Math.PI / 2, 0, 0] });
}

/** Rizal-era Manila Cathedral: a two-tier carved stone facade with volutes and a pediment, nave, central dome. Front +Z. */
export function buildManilaCathedral(b: ModelBuilder) {
  const W = 26;
  const D = 34;
  const FACE = 0xd8c8a4;
  b.box(W, 13, D, { color: STONE, pattern: Pattern.brick, r: 0.15 }, { pos: [0, 6.5, -D / 2] });
  b.at({ pos: [0, 13, -D / 2] }, () => pitchedRoof(b, W, D, 5));
  // Side buttresses and clerestory windows along the nave.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    b.box(1.2, 11, 1.6, { color: STONE_DARK, r: 0.08 }, { pos: [s * (W / 2 + 0.5), 5.5, -4 - i * 7] });
    b.box(0.2, 3.2, 1.8, { color: 0x6aa8d8, mat: 'glass', r: 0.02 }, { pos: [s * (W / 2 + 0.05), 9, -7.5 - i * 7] });
  }
  // Lower tier of the facade with four columns, the great portal and two side portals.
  b.box(W + 2, 12, 1.4, { color: FACE, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 6, 0.7] });
  b.box(W + 2.8, 0.7, 2.2, { color: STONE_DARK, r: 0.08 }, { pos: [0, 12.2, 0.9] });
  for (const x of [-11, -6.5, 6.5, 11]) {
    b.cyl(0.55, 11.4, { color: WHITE, bevel: 0.08, radial: 12 }, { pos: [x, 5.9, 1.6] });
    b.box(1.5, 0.5, 1.5, { color: WHITE, r: 0.05 }, { pos: [x, 11.6, 1.6] });
  }
  b.add(S.archWall(6, 8, 0.6, 4, 6.4), { color: 0xb8a47e }, { pos: [0, 0, 1.45] });
  b.box(3.8, 6.2, 0.2, { color: 0x5e3a24, r: 0.05 }, { pos: [0, 3.1, 1.35] });
  for (const s of [-1, 1]) {
    b.add(S.archWall(3, 5, 0.5, 1.8, 3.8), { color: 0xb8a47e }, { pos: [s * 8.8, 0, 1.45] });
    b.box(1.6, 3.6, 0.15, { color: 0x5e3a24, r: 0.03 }, { pos: [s * 8.8, 1.8, 1.4] });
    b.add(S.archWall(1.8, 3.2, 0.4, 1.2, 2.6), { color: 0xb8a47e }, { pos: [s * 8.8, 6.4, 1.5] }); // niche
    b.add(S.capsule(0.35, 0.9, 3, 8), { color: WHITE }, { pos: [s * 8.8, 7.6, 1.5] }); // saint in the niche
  }
  // Upper tier: narrower, with pilasters, the rose window, and volutes sweeping down to the lower tier.
  b.box(15, 7, 1.4, { color: FACE, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 16, 0.7] });
  for (const x of [-6.8, -3.4, 3.4, 6.8]) b.box(0.9, 7, 0.5, { color: WHITE, r: 0.05 }, { pos: [x, 16, 1.55] });
  b.add(S.roundedCylinder(2.1, 0.5, 0.1, 24), { color: WHITE }, { pos: [0, 16.2, 1.45], rot: [Math.PI / 2, 0, 0] });
  b.add(S.roundedCylinder(1.6, 0.3, 0.08, 20), { color: 0x6aa8d8, mat: 'glass' }, { pos: [0, 16.2, 1.6], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) {
    b.add(S.wedge(1.2, 4.6, 5.2), { color: FACE, pattern: Pattern.brick }, { pos: [s * 10.1, 12.5, 0.7], rot: [0, -s * Math.PI / 2, 0] });
    b.add(S.sphere(0.55, 10, 8), { color: WHITE }, { pos: [s * 12.9, 13.4, 0.9] });
    b.add(S.cone(0.35, 1.4, 8), { color: WHITE }, { pos: [s * 12.9, 13.9, 0.9] });
  }
  b.box(16, 0.6, 2, { color: STONE_DARK, r: 0.06 }, { pos: [0, 19.7, 0.9] });
  b.at({ pos: [0, 20, 1.3] }, () => pediment(b, 15, 4.2, FACE));
  for (const s of [-1, 1]) b.add(S.cone(0.4, 1.6, 8), { color: WHITE }, { pos: [s * 7.8, 20.8, 0.9] });
  // Cross on the apex.
  b.box(0.22, 2, 0.22, { color: 0xc9962e, r: 0.03 }, { pos: [0, 25.2, 0.9] });
  b.box(1.1, 0.22, 0.22, { color: 0xc9962e, r: 0.03 }, { pos: [0, 25.6, 0.9] });
  // Dome over the crossing with a lantern.
  b.add(S.roundedCylinder(5.4, 3.5, 0.2, 20), { color: STONE }, { pos: [0, 14.7, -22] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(1.1, 1.8, 0.2, { color: 0x6aa8d8, mat: 'glass', r: 0.02 }, { pos: [Math.sin(a) * 5.45, 15, -22 + Math.cos(a) * 5.45], rot: [0, a, 0] });
  }
  b.add(S.sphere(5.4, 20, 12), { color: 0x7a9aa8 }, { pos: [0, 16.4, -22], scale: [1, 0.85, 1] });
  b.add(S.roundedCylinder(0.9, 2, 0.1, 10), { color: WHITE }, { pos: [0, 21.4, -22] });
  b.add(S.cone(0.6, 1.4, 8), { color: 0x7a9aa8 }, { pos: [0, 23.1, -22] });
  b.box(0.15, 1.2, 0.15, { color: 0xc9962e, r: 0.02 }, { pos: [0, 24.4, -22] });
  b.box(0.7, 0.15, 0.15, { color: 0xc9962e, r: 0.02 }, { pos: [0, 24.6, -22] });
  // Steps (atrio).
  for (let i = 0; i < 3; i++) b.box(16 - i * 1.4, 0.2, 2.4 - i * 0.6, { color: 0xb8a47e, r: 0.03 }, { pos: [0, 0.1 + i * 0.2, 2.6 - i * 0.3] });
}

/** Free-standing square bell tower (campanario). */
export function buildBelfry(b: ModelBuilder, h = 22) {
  b.box(6, h, 6, { color: STONE, pattern: Pattern.brick, r: 0.12 }, { pos: [0, h / 2, 0] });
  for (let k = 0; k < 3; k++) b.box(6.4, 0.4, 6.4, { color: STONE_DARK, r: 0.05 }, { pos: [0, (h / 3) * (k + 1), 0] });
  for (const [x, z, ry] of [[0, 3.05, 0], [0, -3.05, Math.PI], [3.05, 0, Math.PI / 2], [-3.05, 0, -Math.PI / 2]] as const) b.add(S.archWall(3, 4, 0.2, 2, 3), { color: 0x2a2018 }, { pos: [x, h - 6, z], rot: [0, ry, 0] });
  b.add(S.roundedCylinder(0.9, 1.2, 0.1, 14), { color: 0xc9962e }, { pos: [0, h - 4.6, 0] });
  b.add(S.hipRoof(7, 7, 4), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, h, 0] });
}

/** San Agustin: flat facade with twin square towers and carved doors. Front +Z. */
export function buildSanAgustin(b: ModelBuilder) {
  const W = 22;
  const D = 40;
  b.box(W, 14, D, { color: 0xd8c4a0, pattern: Pattern.brick, r: 0.15 }, { pos: [0, 7, -D / 2] });
  b.at({ pos: [0, 14, -D / 2] }, () => pitchedRoof(b, W, D, 4.5, 0xd8c4a0));
  b.box(W, 16, 1.2, { color: 0xe4d4b0, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 8, 0.6] });
  b.box(W - 10, 0.5, 1.8, { color: STONE_DARK, r: 0.05 }, { pos: [0, 16.2, 0.8] });
  b.at({ pos: [0, 16.4, 1.1] }, () => pediment(b, 10, 3.5, 0xe4d4b0));
  for (const s of [-1, 1]) {
    b.box(6, 22, 6, { color: 0xe4d4b0, pattern: Pattern.brick, r: 0.12 }, { pos: [s * (W / 2 - 1), 11, -1.6] });
    b.add(S.archWall(3, 4, 0.2, 2, 3), { color: 0x2a2018 }, { pos: [s * (W / 2 - 1), 16, 1.42] });
    b.add(S.hipRoof(6.6, 6.6, 3), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [s * (W / 2 - 1), 22, -1.6] });
    for (const x of [-1.8, 1.8]) b.cyl(0.4, 13, { color: WHITE, bevel: 0.06, radial: 10 }, { pos: [s * 4.2 + x * 0.6, 6.5, 1.4] });
  }
  b.add(S.archWall(5, 7, 0.5, 3.4, 5.6), { color: 0xb8a47e }, { pos: [0, 0, 1.3] });
  // Carved wooden doors (panels).
  b.box(3.2, 5.4, 0.2, { color: 0x5e3a24, r: 0.04 }, { pos: [0, 2.7, 1.2] });
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(1.1, 1.4, 0.06, { color: 0x7a4a2a, r: 0.02 }, { pos: [s * 0.8, 1 + i * 1.7, 1.33] });
  // Lions guarding the steps.
  for (const s of [-1, 1]) {
    b.box(1.2, 1.2, 1.6, { color: STONE_DARK, r: 0.1 }, { pos: [s * 4, 0.6, 3.2] });
    b.add(S.blob(0.6, 1, 0.1, 3), { color: 0xc8c0b0 }, { pos: [s * 4, 1.6, 3.4] });
  }
  for (let i = 0; i < 3; i++) b.box(12 - i, 0.2, 2.4 - i * 0.5, { color: 0xb8a47e, r: 0.03 }, { pos: [0, 0.1 + i * 0.2, 2.6 - i * 0.25] });
}

/** Cloister: square arcade around a garden courtyard (open side toward +Z). Size n×n. */
export function buildCloister(b: ModelBuilder, n = 28) {
  const h = 5;
  const half = n / 2;
  for (const side of [0, 1, 2, 3]) {
    if (side === 3) continue; // entrance side (+Z) left open
    for (let i = 0; i < 7; i++) {
      const t = -half + (i + 0.5) * (n / 7);
      const [x, z, ry] = side === 0 ? [t, -half, 0] : side === 1 ? [half, t, Math.PI / 2] : [-half, t, Math.PI / 2];
      b.add(S.archWall(n / 7, h, 0.6, n / 7 - 1.2, h - 1.4), { color: WHITE }, { pos: [x, 0, z], rot: [0, ry, 0] });
    }
  }
  closedGable(b, 4, n + 1, 1.2, { color: PAL.roofTile, pattern: Pattern.tiles }, WHITE, { pos: [0, h, -half - 1.6], rot: [0, Math.PI / 2, 0] }, { thick: 0.2 });
  for (const s of [-1, 1]) closedGable(b, 4, n + 1, 1.2, { color: PAL.roofTile, pattern: Pattern.tiles }, WHITE, { pos: [s * (half + 1.6), h, 0] }, { thick: 0.2 });
  for (const s of [-1, 1]) b.box(0.6, h, n, { color: 0xe4d4b0, r: 0.08 }, { pos: [s * (half + 3.4), h / 2, 0] });
  b.box(n + 7.4, h, 0.6, { color: 0xe4d4b0, r: 0.08 }, { pos: [0, h / 2, -half - 3.4] });
}

/** Fort Santiago gate facade (carved, with the saint on horseback relief). Passage along Z. */
export function buildFortGate(b: ModelBuilder) {
  b.add(S.archWall(14, 11, 6, 5, 6), { color: 0xd8c8a4, pattern: Pattern.brick }, {});
  b.box(15, 1, 6.6, { color: STONE_DARK, r: 0.08 }, { pos: [0, 11.5, 0] });
  b.at({ pos: [0, 12, 3.4] }, () => pediment(b, 10, 3.2, 0xd8c8a4));
  b.add(S.roundedCylinder(1.6, 0.4, 0.08, 18), { color: 0xc9b48e }, { pos: [0, 8.4, 3.2], rot: [Math.PI / 2, 0, 0] });
  b.add(S.capsule(0.4, 1.2, 3, 8), { color: 0xa89878 }, { pos: [0, 8.6, 3.5], rot: [0, 0, 1.2] }); // rider relief
  for (const s of [-1, 1]) {
    b.box(1.4, 9, 0.8, { color: WHITE, r: 0.1 }, { pos: [s * 3.8, 4.5, 3.3] });
    b.add(S.sphere(0.6, 10, 8), { color: WHITE }, { pos: [s * 3.8, 9.6, 3.3] });
  }
  for (const s of [-1, 1]) b.box(0.3, 5.4, 2.4, { color: 0x4a3020, r: 0.04 }, { pos: [s * 2.3, 2.7, 1.6] }); // gate leaves swung open against the jambs
}

/** Rizal shrine: a modest colonial building with an arcade. Front +Z. */
export function buildRizalShrine(b: ModelBuilder) {
  b.box(16, 5, 9, { color: WHITE, r: 0.1 }, { pos: [0, 2.5, 0] });
  b.add(S.hipRoof(17.5, 10.5, 2.6), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 5, 0] });
  for (let i = 0; i < 5; i++) b.add(S.archWall(3.2, 4, 0.4, 2.2, 3.2), { color: 0xe4d4b0 }, { pos: [-6.4 + i * 3.2, 0, 4.7] });
  b.box(16.4, 0.3, 2, { color: 0xb8a47e, r: 0.04 }, { pos: [0, 0.15, 5.2] });
}

/** Ayuntamiento: two storeys, arcaded ground floor, clock in the pediment. Front +Z. */
export function buildAyuntamiento(b: ModelBuilder) {
  const W = 24;
  b.box(W, 11, 14, { color: WHITE, r: 0.12 }, { pos: [0, 5.5, -7] });
  for (let i = 0; i < 6; i++) b.add(S.archWall(W / 6, 4.6, 0.6, W / 6 - 1.2, 3.6), { color: 0xe4d4b0 }, { pos: [-W / 2 + (i + 0.5) * (W / 6), 0, 0.2] });
  for (let i = 0; i < 6; i++) {
    const x = -W / 2 + (i + 0.5) * (W / 6);
    b.box(1.8, 2.4, 0.15, { color: PAL.capiz, r: 0.02 }, { pos: [x, 7.4, 0.08] });
    b.box(2.2, 0.15, 0.6, { color: 0x5e3a24, r: 0.03 }, { pos: [x, 6.1, 0.4] }); // balcony
  }
  b.at({ pos: [0, 11, 0.6] }, () => pediment(b, 9, 3, WHITE));
  b.add(S.roundedCylinder(1.1, 0.2, 0.05, 18), { color: 0xfff8e8 }, { pos: [0, 12.4, 0.6], rot: [Math.PI / 2, 0, 0] });
  b.box(0.08, 0.8, 0.05, { color: 0x2a2a30, r: 0 }, { pos: [0, 12.6, 0.72] });
  b.box(0.6, 0.08, 0.05, { color: 0x2a2a30, r: 0 }, { pos: [0.25, 12.4, 0.72] });
  b.add(S.hipRoof(W + 1, 15, 2.4), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 11, -7] });
}

/** Colegio: long two-storey school with an arcade and a small belfry. Front +Z. */
export function buildColegio(b: ModelBuilder, w = 30) {
  b.box(w, 9, 12, { color: 0xe8dcc0, r: 0.12 }, { pos: [0, 4.5, -6] });
  const n = Math.round(w / 3.4);
  for (let i = 0; i < n; i++) b.add(S.archWall(w / n, 4, 0.5, w / n - 1, 3), { color: 0xf4ecd8 }, { pos: [-w / 2 + (i + 0.5) * (w / n), 0, 0.25] });
  for (let i = 0; i < n; i++) b.box(1.4, 2, 0.12, { color: PAL.capiz, r: 0.02 }, { pos: [-w / 2 + (i + 0.5) * (w / n), 6.4, 0.06] });
  b.add(S.hipRoof(w + 1, 13, 2.4), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 9, -6] });
  b.box(2.6, 3, 2.6, { color: 0xf4ecd8, r: 0.06 }, { pos: [0, 12.2, -1] });
  b.add(S.hipRoof(3.2, 3.2, 1.6), { color: PAL.roofTile }, { pos: [0, 13.7, -1] });
}

/** Period shop on a bahay-na-bato ground floor (botica, imprenta...). Front +Z. */
export function buildColonialShop(b: ModelBuilder, seed = 0) {
  b.box(10, 3.2, 9, { color: ADOBE, pattern: Pattern.brick, r: 0.08 }, { pos: [0, 1.6, 0] });
  b.box(11, 3.4, 9.6, { color: [0xf4e6c8, 0xe8d8f0, 0xd8e8e0][seed % 3], r: 0.08 }, { pos: [0, 4.9, 0.3] });
  for (let i = 0; i < 4; i++) {
    const x = -3.9 + i * 2.6;
    b.box(1.8, 2, 0.1, { color: PAL.capiz, r: 0.02 }, { pos: [x, 5.1, 5.12] });
    b.box(1.9, 0.12, 0.5, { color: PAL.narraDark, r: 0.02 }, { pos: [x, 3.95, 5.3] });
  }
  for (let i = 0; i < 2; i++) b.box(2.6, 2.6, 0.12, { color: 0x5e3a24, r: 0.03 }, { pos: [-2.4 + i * 4.8, 1.3, 4.52] });
  b.add(S.hipRoof(12, 11, 2.4), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 6.6, 0.3] });
  b.box(5, 0.9, 0.12, { color: 0x5e3a24, r: 0.03 }, { pos: [0, 3.6, 4.7] }); // signboard
}

export function buildWell(b: ModelBuilder) {
  b.add(S.roundedCylinder(1.0, 0.9, 0.08, 16), { color: STONE, pattern: Pattern.brick }, { pos: [0, 0.45, 0] });
  b.add(S.roundedCylinder(0.8, 0.05, 0.01, 16), { color: 0x2f5a6a }, { pos: [0, 0.85, 0] });
  for (const s of [-1, 1]) b.box(0.15, 2, 0.15, { color: PAL.narraDark, r: 0.03 }, { pos: [s * 0.9, 1.4, 0] });
  b.box(2.1, 0.15, 0.15, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 2.35, 0] });
  b.add(S.roundedCylinder(0.18, 0.3, 0.03, 8), { color: 0x6a5040 }, { pos: [0, 1.7, 0] });
}

export function buildTrough(b: ModelBuilder) {
  b.box(2.6, 0.7, 0.9, { color: STONE, r: 0.06 }, { pos: [0, 0.35, 0] });
  b.box(2.3, 0.05, 0.6, { color: 0x2f6a7a, mat: 'water', r: 0, collide: false }, { pos: [0, 0.62, 0] });
}

export function buildBarrels(b: ModelBuilder, n = 3) {
  for (let i = 0; i < n; i++) {
    b.add(S.roundedCylinder(0.42, 1.0, 0.08, 12), { color: 0x8a5a3a, pattern: Pattern.planks }, { pos: [(i % 2) * 0.9, 0.5 + Math.floor(i / 2) * 1.0, (i % 3) * 0.3] });
  }
  for (let i = 0; i < 2; i++) b.box(0.9, 0.7, 0.9, { color: 0xc8a06a, pattern: Pattern.planks, r: 0.04 }, { pos: [1.6 + i * 0.95, 0.35, 0.4] });
}

export function buildCart(b: ModelBuilder) {
  b.box(1.6, 0.15, 2.4, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.75, 0] });
  for (const s of [-1, 1]) b.box(0.1, 0.5, 2.4, { color: PAL.narra, r: 0.02 }, { pos: [s * 0.8, 1.0, 0] });
  for (const s of [-1, 1]) b.add(S.torus(0.55, 0.06, 6, 18), { color: PAL.narraDark }, { pos: [s * 0.9, 0.55, 0], rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) b.box(0.06, 0.06, 1.6, { color: PAL.narraDark, r: 0.02 }, { pos: [s * 0.35, 0.7, 1.9] });
  for (let i = 0; i < 3; i++) b.add(S.blob(0.3, 1, 0.1, i), { color: [0xe0d2b0, 0x7cc04b, 0xffc93c][i] }, { pos: [-0.4 + i * 0.4, 1.0, (i - 1) * 0.6] });
}

/** Saint statue on a stone pedestal. */
export function buildStatue(b: ModelBuilder) {
  b.box(1.6, 1.6, 1.6, { color: STONE, r: 0.08 }, { pos: [0, 0.8, 0] });
  b.add(S.capsule(0.35, 1.2, 4, 10), { color: 0xd8d0c0 }, { pos: [0, 2.5, 0] });
  b.add(S.sphere(0.28, 10, 8), { color: 0xd8d0c0 }, { pos: [0, 3.5, 0] });
}

/** A Spanish-era two-masted barko moored on the river (photographable). Front +Z, waterline y = 0. */
export function buildBarko(b: ModelBuilder) {
  b.box(3.4, 1.6, 14, { color: 0x6a4a2e, pattern: Pattern.planks, r: 0.4 }, { pos: [0, 0.4, 0] });
  b.box(3.5, 0.3, 14.1, { color: 0x2a2a30, r: 0.05 }, { pos: [0, 1.25, 0] });
  b.box(3, 1.4, 3, { color: 0x8a5a3a, r: 0.1 }, { pos: [0, 1.9, -5] });
  for (const [z, h] of [[2.5, 11], [-2, 9]] as const) {
    b.cyl(0.14, h, { color: 0x5e3a24, bevel: 0.03, radial: 8 }, { pos: [0, h / 2 + 1, z] });
    b.box(0.08, h * 0.55, 3.8, { color: 0xf4ead2, r: 0.02, collide: false, sway: 0.2 }, { pos: [0.1, h * 0.6, z] });
  }
  b.box(0.08, 0.6, 1, { color: 0xc9362e, r: 0, collide: false, sway: 0.6 }, { pos: [0, 12.2, 2.5] });
}

/** Brass footprints set into the pavement (a pair), facing +Z. */
export function buildFootprints(b: ModelBuilder) {
  for (const [x, z] of [[-0.14, 0], [0.14, 0.45]] as const) {
    b.box(0.13, 0.02, 0.3, { color: 0xd8a83a, mat: 'glow', r: 0.01, jitter: 0, collide: false }, { pos: [x, 0.012, z] });
  }
}

/**
 * Bicol (Albay) models: abaca and its drying racks, pili trees, sili plants,
 * a pili-nut stall and a Bicol food stall (sili ice cream, laing), a carabao
 * pulling a kariton, a Daraga-style baroque church of volcanic stone, the
 * volcano observatory, ATVs for the lava-rock trail, cooled lava rocks.
 * Ground at y = 0; fronts face +Z unless noted.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';
import { buildCarabao } from './countryside';

const LEAF = [0x4f9a3e, 0x3f8a3a, 0x5ea444];

/** Abaca (Manila hemp): a slender banana-like plant with upright, narrow leaves. */
export function buildAbaca(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  const h = 3.4 + r() * 1.4;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + r();
    const d = k === 0 ? 0 : 0.35;
    const hh = h * (k === 0 ? 1 : 0.7);
    b.cyl(0.11, hh, { color: k ? 0x6a8a3a : 0x5a7a34, bevel: 0.03, radial: 7 }, { pos: [Math.sin(a) * d, hh / 2, Math.cos(a) * d] });
    for (let i = 0; i < 5; i++) {
      const la = (i / 5) * Math.PI * 2 + r() + k;
      b.box(0.42, 0.04, 1.9, { color: LEAF[(i + k) % 3], r: 0.02, collide: false, sway: [0.3, 1] }, { pos: [Math.sin(a) * d + Math.sin(la) * 0.6, hh + 0.35, Math.cos(a) * d + Math.cos(la) * 0.6], rot: [0.95, la, 0] });
    }
  }
}

/** Abaca fiber drying on a bamboo rack (pale gold strands), spanning along X. */
export function buildAbacaRack(b: ModelBuilder, len = 4) {
  for (const x of [-len / 2, len / 2]) {
    for (const s of [-1, 1]) b.cyl(0.06, 1.9, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x, 0.95, s * 0.35], rot: [s * 0.2, 0, 0] });
  }
  b.cyl(0.05, len + 0.4, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [0, 1.8, 0], rot: [0, 0, Math.PI / 2] });
  const n = Math.round(len * 4);
  for (let i = 0; i < n; i++) b.box(0.14, 1.3, 0.04, { color: i % 3 ? 0xe8d8a0 : 0xd8c488, r: 0.01, collide: false, sway: [0, 0.4] }, { pos: [-len / 2 + 0.2 + (i * (len - 0.4)) / (n - 1), 1.15, (i % 2) * 0.05] });
}

/** Pili tree: a straight grey trunk, dense dark crown, clusters of dark-purple pili fruit. */
export function buildPili(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  const h = 3.6 + r() * 1.2;
  b.cyl(0.32, h, { color: 0x8a8478, bevel: 0.08, radial: 9 }, { pos: [0, h / 2, 0] });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    const d = i === 0 ? 0 : 1.6;
    b.add(S.blob(1.6, 1, 0.16, seed + i), { color: [0x2a5a2a, 0x356a30, 0x2f6230][i % 3], collide: false, sway: 0.1 }, { pos: [Math.sin(a) * d, h + 1.1 + r() * 0.7, Math.cos(a) * d], scale: [1, 0.8, 1] });
  }
  for (let i = 0; i < 8; i++) b.add(S.sphere(0.11, 6, 4), { color: 0x4a2a4a, collide: false }, { pos: [Math.sin(i * 2.3) * 1.9, h + 0.2 + (i % 3) * 0.3, Math.cos(i * 2.3) * 1.9], scale: [1, 1.4, 1] });
}

/** Sili (chili) plant: a small leafy bush with red and green chilies. Pass x/z to batch a row. */
export function buildSili(b: ModelBuilder, seed = 1, x = 0, z = 0) {
  const r = rng(seed);
  b.add(S.blob(0.32, 1, 0.2, seed), { color: LEAF[seed % 3], collide: false, sway: 0.3 }, { pos: [x, 0.4, z], scale: [1, 0.8, 1] });
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    b.add(S.capsule(0.03, 0.12, 2, 5), { color: i % 3 ? 0xd8281e : 0x4a9a2a, collide: false }, { pos: [x + Math.sin(a) * 0.3, 0.3 + r() * 0.25, z + Math.cos(a) * 0.3], rot: [0.4, a, 0] });
  }
}

function stallFrame(b: ModelBuilder, roof: number, counter: number) {
  for (const [x, z] of [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]] as const) b.box(0.12, 2.4, 0.12, { color: PAL.narraDark, r: 0.02 }, { pos: [x, 1.2, z] });
  b.box(3.4, 0.12, 2.4, { color: roof, r: 0.03 }, { pos: [0, 2.45, 0], rot: [-0.12, 0, 0] });
  b.box(3, 0.95, 1, { color: counter, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.48, 0.6] });
  b.box(3.1, 0.06, 1.1, { color: PAL.narra, r: 0.02 }, { pos: [0, 0.98, 0.6] });
}

/** Pili-nut stall: jars and bags of pili candy and roasted nuts. */
export function buildPiliStall(b: ModelBuilder) {
  stallFrame(b, 0x2fae66, PAL.narra);
  for (let i = 0; i < 5; i++) {
    b.cyl(0.14, 0.34, { color: 0xd8eef0, mat: 'glass', bevel: 0.03, radial: 10 }, { pos: [-1.1 + i * 0.55, 1.18, 0.45] });
    b.cyl(0.11, 0.2, { color: [0xc8964a, 0xe0b870, 0x8a5a2a][i % 3], bevel: 0.02, radial: 8, collide: false }, { pos: [-1.1 + i * 0.55, 1.12, 0.45] });
  }
  for (let i = 0; i < 4; i++) b.box(0.3, 0.4, 0.2, { color: [0xffc93c, 0xe85a4a, 0xf4ead2][i % 3], r: 0.06 }, { pos: [-0.9 + i * 0.6, 1.21, 0.85] });
  // A basket of unshelled pili.
  b.cyl(0.4, 0.3, { color: PAL.bamboo, bevel: 0.05, radial: 10 }, { pos: [1.9, 0.15, 0.9] });
  b.add(S.blob(0.36, 1, 0.3, 5), { color: 0x3a2a2a, collide: false }, { pos: [1.9, 0.32, 0.9], scale: [1, 0.4, 1] });
}

/** Bicol food stall: a chest freezer of sili ice cream and a pot of laing. */
export function buildBicolFoodStall(b: ModelBuilder) {
  stallFrame(b, PAL.jeepRed, 0xf4ead2);
  b.box(1.2, 0.3, 0.7, { color: 0xffffff, r: 0.08 }, { pos: [-0.8, 1.16, 0.55] });
  b.box(1.1, 0.05, 0.6, { color: 0x9fd3f0, mat: 'glass', r: 0.02 }, { pos: [-0.8, 1.33, 0.55] });
  for (let i = 0; i < 4; i++) {
    b.cyl(0.07, 0.14, { color: 0xf4ead2, bevel: 0.01, radial: 8 }, { pos: [-1.2 + i * 0.25, 1.42, 0.92] });
    b.add(S.sphere(0.075, 8, 6), { color: i % 2 ? 0xe8503a : 0xf08a5a, collide: false }, { pos: [-1.2 + i * 0.25, 1.52, 0.92] });
  }
  b.cyl(0.3, 0.32, { color: 0x3a3a3a, bevel: 0.04, radial: 12 }, { pos: [0.8, 1.17, 0.55] });
  b.cyl(0.27, 0.05, { color: 0x3f5a2a, bevel: 0.01, radial: 12, collide: false }, { pos: [0.8, 1.32, 0.55] });
  // Hanging chilies.
  for (let i = 0; i < 7; i++) b.add(S.capsule(0.04, 0.16, 2, 5), { color: 0xd8281e, collide: false, sway: [0, 0.5] }, { pos: [-1.3 + i * 0.43, 2.1, 1.05] });
}

/** A carabao pulling a kariton (two big wooden wheels, sacks of pili and abaca). Front +Z. */
export function buildCarabaoCart(b: ModelBuilder) {
  b.at({ pos: [0, 0, 1.6] }, () => buildCarabao(b));
  // Yoke + shafts.
  b.box(1.4, 0.12, 0.14, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 1.85, 2.2] });
  for (const s of [-1, 1]) b.box(0.1, 0.1, 3.2, { color: PAL.narraDark, r: 0.02 }, { pos: [s * 0.6, 1.0, 0.4], rot: [-0.12, 0, 0] });
  // The kariton bed + sides.
  b.box(1.7, 0.14, 2.4, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.95, -1.6] });
  for (const s of [-1, 1]) b.box(0.08, 0.5, 2.4, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [s * 0.85, 1.25, -1.6] });
  for (const s of [-1, 1]) {
    b.add(S.torus(0.62, 0.07, 6, 18), { color: PAL.narraDark }, { pos: [s * 1.0, 0.65, -1.6], rot: [0, Math.PI / 2, 0] });
    for (let k = 0; k < 4; k++) b.box(0.05, 1.2, 0.07, { color: PAL.narraDark, r: 0.01, collide: false }, { pos: [s * 1.0, 0.65, -1.6], rot: [(k * Math.PI) / 4, 0, 0] });
  }
  for (let i = 0; i < 3; i++) b.add(S.blob(0.36, 1, 0.12, i + 3), { color: [0xc8b07a, 0xe8d8a0, 0x8a6a4a][i] }, { pos: [-0.35 + (i % 2) * 0.6, 1.3, -2.3 + i * 0.6], scale: [1, 0.75, 1.2] });
}

/**
 * Daraga-style church on the hill: a baroque façade of pale volcanic stone,
 * twisted (Solomonic) columns, saints in niches, a scalloped pediment and a
 * square bell tower on the left. Front faces +Z.
 */
export function buildDaragaChurch(b: ModelBuilder) {
  const W = 14;
  const D = 20;
  const H = 9;
  const stone = { color: 0xd8d0bc, pattern: Pattern.brick } as const;
  const dark = 0xa89c84;
  b.box(W + 2, 0.6, D + 2, { color: dark, r: 0.08 }, { pos: [0, 0.3, 0] });
  b.stairs(8, 0.2, 0.5, 3, { color: dark }, { pos: [0, 0, D / 2 + 2.5], rot: [0, Math.PI, 0] });
  for (const s of [-1, 1]) {
    b.box(1, H, D, { ...stone, r: 0.1 }, { pos: [s * (W / 2 - 0.5), 0.6 + H / 2, 0] });
    for (let i = 0; i < 4; i++) {
      const z = -D / 2 + 3 + i * 4.6;
      b.box(1, H - 1.5, 1.2, { color: dark, pattern: Pattern.brick, r: 0.12 }, { pos: [s * (W / 2 + 0.3), 0.6 + (H - 1.5) / 2, z] });
      b.add(S.archWall(1.4, 2.8, 0.2, 1, 2.4), { color: PAL.glass, mat: 'glass', jitter: 0 }, { pos: [s * (W / 2 + 0.02), 3.4, z + 2.3], rot: [0, Math.PI / 2, 0] });
    }
  }
  b.box(W, H, 1, { ...stone, r: 0.1 }, { pos: [0, 0.6 + H / 2, -D / 2 + 0.5] });
  b.add(S.archWall(W, H, 1.2, 3.2, 5), { ...stone }, { pos: [0, 0.6, D / 2 - 0.6] });
  for (const s of [-1, 1]) b.box(1.5, 3.4, 0.15, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.04 }, { pos: [s * 0.78, 0.6 + 1.7, D / 2 - 1.1] });
  b.add(S.arch(4, 5.4, 0.5, 0.4), { color: 0xf0e8d8 }, { pos: [0, 0.6, D / 2 + 0.05] });
  // Twisted columns: stacked, turning octagonal drums with a spiral ridge.
  for (const x of [-5.6, -3, 3, 5.6]) {
    for (let k = 0; k < 14; k++) {
      const y = 0.9 + k * 0.6;
      b.cyl(0.32, 0.6, { color: 0xe4dcc8, bevel: 0.08, radial: 8 }, { pos: [x, y + 0.3, D / 2 + 0.3] });
      b.box(0.14, 0.18, 0.14, { color: dark, r: 0.04, collide: false }, { pos: [x + Math.sin(k * 1.2) * 0.32, y + 0.3, D / 2 + 0.3 + Math.cos(k * 1.2) * 0.32] });
    }
    b.box(0.9, 0.3, 0.9, { color: 0xf0e8d8, r: 0.06 }, { pos: [x, 9.55, D / 2 + 0.3] });
  }
  // Saints in niches between the outer columns.
  for (const x of [-4.3, 4.3]) for (const y of [2.6, 6.2]) {
    b.add(S.archWall(1.2, 2.2, 0.15, 0.8, 1.8), { color: 0x6a6050 }, { pos: [x, y, D / 2 + 0.06] });
    b.add(S.capsule(0.2, 0.8, 4, 8), { color: 0xf4ead2, collide: false }, { pos: [x, y + 0.7, D / 2 + 0.05] });
    b.add(S.sphere(0.16, 8, 6), { color: 0xf4ead2, collide: false }, { pos: [x, y + 1.35, D / 2 + 0.05] });
  }
  b.box(W + 0.8, 0.5, 0.8, { color: 0xf0e8d8, r: 0.1 }, { pos: [0, 0.6 + H + 0.2, D / 2 + 0.1] });
  // Scalloped pediment: a wide tier, volutes, a narrow tier with an oculus, a crowning arch.
  b.box(10, 2.4, 1, { ...stone, r: 0.12 }, { pos: [0, 0.6 + H + 1.6, D / 2 - 0.5] });
  for (const s of [-1, 1]) b.add(S.torus(0.8, 0.22, 6, 14, Math.PI), { color: 0xf0e8d8 }, { pos: [s * 5.6, 0.6 + H + 0.9, D / 2 - 0.2], rot: [0, 0, s > 0 ? 0 : Math.PI / 2] });
  b.box(5.6, 2, 1, { ...stone, r: 0.12 }, { pos: [0, 0.6 + H + 3.8, D / 2 - 0.5] });
  b.add(S.roundedCylinder(0.75, 0.3, 0.06, 18), { color: PAL.glass, mat: 'glass', jitter: 0 }, { pos: [0, 0.6 + H + 1.8, D / 2 + 0.05], rot: [Math.PI / 2, 0, 0] });
  b.add(S.arch(4.4, 2.2, 1, 0.6), { ...stone }, { pos: [0, 0.6 + H + 4.8, D / 2 - 0.5] });
  b.box(0.22, 1.2, 0.22, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, 0.6 + H + 7.6, D / 2 - 0.5] });
  b.box(0.7, 0.22, 0.22, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, 0.6 + H + 7.8, D / 2 - 0.5] });
  closedGable(b, W + 1.6, D + 0.2, 4.2, { color: 0x8a4a3a, pattern: Pattern.tiles }, stone.color, { pos: [0, 0.6 + H, -0.4] }, { thick: 0.4 });
  // Square bell tower on the left, three tiers with arched openings and a small dome.
  b.at({ pos: [-(W / 2 + 3.4), 0, D / 2 - 4] }, () => {
    let y = 0;
    [
      { w: 4.6, h: 8 },
      { w: 3.8, h: 4 },
      { w: 3.0, h: 3 },
    ].forEach((t, i) => {
      b.box(t.w, t.h, t.w, { ...stone, r: 0.12 }, { pos: [0, y + t.h / 2, 0] });
      b.box(t.w + 0.5, 0.35, t.w + 0.5, { color: 0xf0e8d8, r: 0.08 }, { pos: [0, y + t.h, 0] });
      if (i > 0) {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          b.add(S.archWall(t.w * 0.55, t.h * 0.7, 0.12, t.w * 0.4, t.h * 0.6), { color: 0x6a6050 }, { pos: [Math.sin(a) * (t.w / 2 + 0.02), y + 0.3, Math.cos(a) * (t.w / 2 + 0.02)], rot: [0, a, 0] });
        }
        b.add(S.cone(0.5, 0.8, 12), { color: 0xc9a24a }, { pos: [0, y + t.h * 0.55, 0] });
      }
      y += t.h + 0.35;
    });
    b.add(S.sphere(1.4, 14, 8), { color: 0xd8d0bc }, { pos: [0, y, 0], scale: [1, 0.8, 1] });
    b.box(0.2, 1.2, 0.2, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, y + 1.6, 0] });
    b.box(0.7, 0.2, 0.2, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, y + 1.8, 0] });
  });
}

/** Volcano observatory: a round white station with a dome, antenna and a seismograph window. Door +Z. */
export function buildObservatory(b: ModelBuilder) {
  b.cyl(3.6, 3.4, { color: 0xf4f4ee, bevel: 0.1, radial: 20 }, { pos: [0, 1.7, 0] });
  b.cyl(3.75, 0.35, { color: PAL.jeepBlue, bevel: 0.05, radial: 20 }, { pos: [0, 3.5, 0] });
  b.add(S.sphere(3.3, 18, 10), { color: 0xffffff }, { pos: [0, 3.5, 0], scale: [1, 0.7, 1] });
  b.box(0.7, 1.6, 0.2, { color: 0x3a4a5a, r: 0.03 }, { pos: [0, 5.2, 2.0], rot: [0.6, 0, 0] });
  b.box(1.5, 2.4, 0.2, { color: PAL.narra, r: 0.04 }, { pos: [0, 1.2, 3.58] });
  for (const a of [0.9, -0.9]) b.box(1.4, 0.9, 0.12, { color: 0x9fd3f0, mat: 'glass', r: 0.03, collide: false }, { pos: [Math.sin(a) * 3.6, 2, Math.cos(a) * 3.6], rot: [0, a, 0] });
  // Antenna mast + dish.
  b.cyl(0.08, 6, { color: 0xb0b0b0, bevel: 0.01, radial: 6 }, { pos: [-2.6, 6, -1.6] });
  b.add(S.cone(0.7, 0.35, 14), { color: 0xffffff }, { pos: [-2.6, 8.4, -1.6], rot: [Math.PI / 2 + 0.4, 0, 0] });
  for (const s of [-1, 1]) b.box(0.25, 0.25, 0.25, { color: 0xe23b3b, mat: 'glow', r: 0.05, collide: false }, { pos: [-2.6 + s * 0.05, 9.05, -1.6] });
}

/** ATV (quad bike) for the lava-rock trail. Front +Z. */
export function buildATV(b: ModelBuilder, color: number = PAL.jeepRed) {
  for (const [x, z] of [[-0.62, 0.62], [0.62, 0.62], [-0.62, -0.62], [0.62, -0.62]] as const) {
    b.cyl(0.34, 0.32, { color: 0x2a2a2a, bevel: 0.08, radial: 12 }, { pos: [x, 0.34, z], rot: [0, 0, Math.PI / 2] });
    b.cyl(0.14, 0.34, { color: 0xb0b0b0, bevel: 0.02, radial: 8, collide: false }, { pos: [x, 0.34, z], rot: [0, 0, Math.PI / 2] });
  }
  b.box(0.9, 0.35, 1.7, { color, r: 0.12 }, { pos: [0, 0.65, 0] });
  b.box(1.3, 0.12, 0.6, { color, r: 0.05 }, { pos: [0, 0.85, 0.7] });
  b.box(1.3, 0.12, 0.6, { color, r: 0.05 }, { pos: [0, 0.85, -0.7] });
  b.box(0.45, 0.2, 0.8, { color: 0x2a2a2a, r: 0.08 }, { pos: [0, 0.95, -0.1] });
  b.cyl(0.04, 0.4, { color: 0x3a3a3a, radial: 6 }, { pos: [0, 1.0, 0.5] });
  b.box(0.8, 0.05, 0.05, { color: 0x2a2a2a, r: 0.02 }, { pos: [0, 1.2, 0.5] });
  b.box(0.25, 0.12, 0.05, { color: 0xffffee, mat: 'glow', r: 0.03, collide: false }, { pos: [0, 0.78, 0.86] });
}

/** A cooled lava rock: dark, rough and porous-looking. */
export function buildLavaRock(b: ModelBuilder, size = 1, seed = 1) {
  b.add(S.blob(size, 1, 0.32, seed), { color: [0x3a3532, 0x2e2a28, 0x46403a][seed % 3] }, { pos: [0, size * 0.45, 0], scale: [1.2, 0.75, 1] });
  for (let i = 0; i < 3; i++) b.add(S.sphere(size * 0.12, 5, 4), { color: 0x1e1a18, collide: false }, { pos: [Math.sin(i * 2 + seed) * size * 0.9, size * 0.55, Math.cos(i * 2 + seed) * size * 0.75] });
}

/**
 * Philippine flora (ground at y = 0): banana, acacia, mango, narra, bamboo
 * grove, pine, gumamela, bougainvillea, sampaguita, cogon clump, mangrove,
 * lily pads, logs, boulders. Leaves sway in the wind (sway attribute).
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';

const LEAF = [0x5ea444, 0x4f9a3e, 0x6fb84a, 0x3f8a3a];

export function buildBanana(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  const h = 2.4 + r() * 1.2;
  b.cyl(0.16, h, { color: 0x8aa04a, bevel: 0.04, radial: 8 }, { pos: [0, h / 2, 0] });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    b.box(0.6, 0.04, 2.0, { color: LEAF[i % 4], r: 0.02, collide: false, sway: [0.3, 1] }, { pos: [Math.sin(a) * 0.8, h + 0.1, Math.cos(a) * 0.8], rot: [0.5, a, 0] });
  }
  if (r() < 0.6) b.add(S.blob(0.25, 1, 0.1, seed), { color: 0x9ac83a, collide: false }, { pos: [0.25, h - 0.4, 0] });
}

/** Acacia (rain tree): short trunk, huge flat umbrella crown. */
export function buildAcacia(b: ModelBuilder, seed = 1, size = 1) {
  const r = rng(seed);
  const h = 4 * size;
  b.cyl(0.45 * size, h, { color: 0x6a5040, bevel: 0.1, radial: 10 }, { pos: [0, h / 2, 0] });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r();
    b.cyl(0.18 * size, 3 * size, { color: 0x6a5040, bevel: 0.05, radial: 7 }, { pos: [Math.sin(a) * 1.2 * size, h + 0.6 * size, Math.cos(a) * 1.2 * size], rot: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9] });
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const d = i === 0 ? 0 : 3.2 * size;
    b.add(S.blob(2.6 * size, 1, 0.15, seed + i), { color: LEAF[i % 4], collide: false, sway: 0.15 }, { pos: [Math.sin(a) * d, h + 1.8 * size + r() * 0.6, Math.cos(a) * d], scale: [1.3, 0.55, 1.3] });
  }
}

export function buildMango(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  b.cyl(0.35, 3, { color: 0x5a4434, bevel: 0.08, radial: 9 }, { pos: [0, 1.5, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(S.blob(1.9, 1, 0.18, seed + i), { color: [0x2f6a2a, 0x3a7a32, 0x2a5a28][i % 3], collide: false, sway: 0.12 }, { pos: [Math.sin(a) * 1.4, 4 + r() * 1.2, Math.cos(a) * 1.4] });
  }
  b.add(S.blob(2.2, 1, 0.18, seed + 9), { color: 0x2f6a2a, collide: false, sway: 0.1 }, { pos: [0, 5.6, 0] });
  for (let i = 0; i < 6; i++) b.add(S.sphere(0.12, 6, 5), { color: 0xffc93c, collide: false }, { pos: [Math.sin(i * 2.1) * 2, 3.4 + (i % 3) * 0.5, Math.cos(i * 2.1) * 2], scale: [1, 1.3, 1] });
}

/** Narra: tall, buttressed trunk, layered crown with yellow blossoms. */
export function buildNarra(b: ModelBuilder, seed = 1) {
  b.cyl(0.5, 6, { color: 0x7a5038, bevel: 0.1, radial: 10 }, { pos: [0, 3, 0] });
  for (let i = 0; i < 4; i++) b.box(0.2, 1.4, 1.1, { color: 0x7a5038, r: 0.08 }, { pos: [Math.sin(i * 1.57) * 0.55, 0.7, Math.cos(i * 1.57) * 0.55], rot: [0, i * 1.57, 0] });
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + k;
      b.add(S.blob(1.8 - k * 0.3, 1, 0.15, seed + i + k * 5), { color: LEAF[(i + k) % 4], collide: false, sway: 0.12 }, { pos: [Math.sin(a) * (2.6 - k * 0.6), 6 + k * 1.4, Math.cos(a) * (2.6 - k * 0.6)], scale: [1, 0.6, 1] });
    }
  for (let i = 0; i < 10; i++) b.add(S.sphere(0.14, 5, 4), { color: 0xffd23c, collide: false }, { pos: [Math.sin(i * 2.4) * 2.6, 7.4 + (i % 3) * 0.6, Math.cos(i * 2.4) * 2.6] });
}

export function buildBambooGrove(b: ModelBuilder, seed = 1, n = 12) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 2.2;
    const h = 6 + r() * 4;
    const lean = (r() - 0.5) * 0.3;
    b.cyl(0.09, h, { color: i % 3 ? 0x8ab04a : 0xc8b45a, bevel: 0.02, radial: 6, sway: [0, 0.5] }, { pos: [Math.sin(a) * d, h / 2, Math.cos(a) * d], rot: [lean, 0, lean] });
    for (let k = 0; k < 3; k++) b.add(S.blob(0.8, 0, 0.2, i * 3 + k), { color: LEAF[(i + k) % 4], collide: false, sway: 1 }, { pos: [Math.sin(a) * d + lean * h * 0.5, h * (0.6 + k * 0.15), Math.cos(a) * d + lean * h * 0.5], scale: [1, 0.4, 1] });
  }
}

export function buildPine(b: ModelBuilder, seed = 1, h = 9) {
  b.cyl(0.25, h * 0.6, { color: 0x6a4a36, bevel: 0.05, radial: 8 }, { pos: [0, h * 0.3, 0] });
  for (let k = 0; k < 4; k++) b.add(S.cone(2.2 - k * 0.45, 2.6, 8), { color: k % 2 ? 0x2f6a4a : 0x3a7a52, collide: false, sway: 0.08 + k * 0.04 }, { pos: [0, h * 0.35 + k * 1.5, 0], rot: [0, seed + k, 0] });
}

/** Flowering shrubs: gumamela (red hibiscus), bougainvillea (magenta), sampaguita (white). */
export function buildFlowerShrub(b: ModelBuilder, kind: 'gumamela' | 'bougainvillea' | 'sampaguita', seed = 1, size = 1) {
  const flower = kind === 'gumamela' ? 0xe23b3b : kind === 'bougainvillea' ? 0xd83aa8 : 0xffffff;
  const r = rng(seed);
  for (let i = 0; i < 4; i++) b.add(S.blob(0.6 * size, 1, 0.2, seed + i), { color: LEAF[i % 4], sway: 0.25 }, { pos: [(r() - 0.5) * size, 0.5 * size + r() * 0.3, (r() - 0.5) * size] });
  const n = kind === 'bougainvillea' ? 18 : 10;
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    b.add(S.sphere((kind === 'gumamela' ? 0.12 : 0.08) * size, 6, 4), { color: flower, collide: false, sway: 0.3, jitter: 0.08 }, { pos: [Math.sin(a) * 0.65 * size, 0.4 * size + r() * 0.7 * size, Math.cos(a) * 0.65 * size] });
  }
}

export function buildCogon(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) b.add(S.cone(0.06, 1.3 + r() * 0.5, 3), { color: i % 2 ? 0xc8c46a : 0xa8b45a, collide: false, sway: [0, 1.4] }, { pos: [(r() - 0.5) * 0.6, 0.65, (r() - 0.5) * 0.6], rot: [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4] });
}

export function buildMangrove(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.cyl(0.06, 1.6, { color: 0x5a4a3a, bevel: 0.02, radial: 5 }, { pos: [Math.sin(a) * 0.7, 0.6, Math.cos(a) * 0.7], rot: [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6] });
  }
  b.cyl(0.16, 2.4, { color: 0x5a4a3a, bevel: 0.04, radial: 7 }, { pos: [0, 2.0, 0] });
  for (let i = 0; i < 4; i++) b.add(S.blob(1.3, 1, 0.18, seed + i), { color: LEAF[i % 4], collide: false, sway: 0.15 }, { pos: [(r() - 0.5) * 1.6, 3.4 + r() * 0.6, (r() - 0.5) * 1.6], scale: [1, 0.7, 1] });
}

export function buildLilyPads(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    b.add(S.roundedCylinder(0.25 + r() * 0.15, 0.02, 0.005, 10), { color: 0x4f9a3e, collide: false }, { pos: [(r() - 0.5) * 2.5, 0.01, (r() - 0.5) * 2.5] });
    if (i % 3 === 0) b.add(S.sphere(0.07, 6, 4), { color: 0xffb8d8, collide: false }, { pos: [(r() - 0.5) * 2.5, 0.07, (r() - 0.5) * 2.5] });
  }
}

export function buildLog(b: ModelBuilder, len = 3) {
  b.cyl(0.3, len, { color: 0x6a5040, bevel: 0.06, radial: 8 }, { pos: [0, 0.3, 0], rot: [0, 0, Math.PI / 2] });
  for (const x of [-len / 2, len / 2]) b.add(S.roundedCylinder(0.27, 0.02, 0.005, 10), { color: 0xc8a06a }, { pos: [x, 0.3, 0], rot: [0, 0, Math.PI / 2] });
  b.add(S.blob(0.25, 0, 0.2, 3), { color: 0x6a9a4a, collide: false }, { pos: [0.3, 0.55, 0.05], scale: [1.4, 0.3, 1] });
}

export function buildBoulder(b: ModelBuilder, size = 1.5, seed = 1, mossy = false) {
  b.add(S.blob(size, 1, 0.22, seed), { color: [PAL.rock, 0x9a958c, 0x7d7870][seed % 3] }, { pos: [0, size * 0.55, 0], scale: [1.2, 0.85, 1] });
  if (mossy) b.add(S.blob(size * 0.7, 1, 0.3, seed + 1), { color: 0x6a9a4a, collide: false }, { pos: [0, size * 1.1, 0], scale: [1.1, 0.3, 1] });
}

/** Rice paddy dike (pilapil) segment along +X: low grassy mud wall. */
export function buildPilapil(b: ModelBuilder, len: number) {
  b.box(len, 0.35, 0.6, { color: 0x7a6a4a, pattern: Pattern.grass, r: 0.12 }, { pos: [len / 2, 0.17, 0] });
}

/** Kalachuchi (frangipani): a short, forking grey trunk with clusters of white-and-yellow blossoms. */
export function buildKalachuchi(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  b.cyl(0.22, 1.8, { color: 0x9a8f80, bevel: 0.06, radial: 8 }, { pos: [0, 0.9, 0] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + r();
    const tip: [number, number, number] = [Math.sin(a) * 1.1, 2.9 + r() * 0.4, Math.cos(a) * 1.1];
    b.cyl(0.1, 1.6, { color: 0x9a8f80, bevel: 0.03, radial: 6 }, { pos: [tip[0] / 2, 2.2, tip[2] / 2], rot: [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7] });
    b.add(S.blob(0.7, 1, 0.15, seed + i), { color: LEAF[i % 4], collide: false, sway: 0.15 }, { pos: tip, scale: [1, 0.55, 1] });
    for (let k = 0; k < 4; k++) b.add(S.sphere(0.13, 6, 4), { color: k % 2 ? 0xfff6d8 : 0xffffff, collide: false }, { pos: [tip[0] + Math.sin(k * 1.6) * 0.4, tip[1] + 0.35, tip[2] + Math.cos(k * 1.6) * 0.4], scale: [1, 0.5, 1] });
    b.add(S.sphere(0.06, 5, 4), { color: 0xffd23c, collide: false }, { pos: [tip[0], tip[1] + 0.42, tip[2]] });
  }
}

/** Tobacco: a stalk with big pale-green leaves and a few pink flowers on top. */
export function buildTobacco(b: ModelBuilder, seed = 1, x = 0, z = 0) {
  const r = rng(seed);
  const h = 1.3 + r() * 0.5;
  b.cyl(0.04, h, { color: 0x7aa04a, bevel: 0, radial: 5, collide: false }, { pos: [x, h / 2, z] });
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + r();
    const y = 0.25 + (i / 6) * (h - 0.3);
    b.box(0.34, 0.03, 0.7 - i * 0.06, { color: i % 2 ? 0x8cc05a : 0x7ab04a, r: 0.01, collide: false, sway: [0.2, 0.6] }, { pos: [x + Math.sin(a) * 0.3, y, z + Math.cos(a) * 0.3], rot: [0.35, a, 0] });
  }
  for (let k = 0; k < 3; k++) b.add(S.sphere(0.06, 5, 4), { color: 0xf0a0c0, collide: false }, { pos: [x + (k - 1) * 0.08, h + 0.08, z], scale: [1, 1.4, 1] });
}

/** A big tree-fern clump: arching fronds from a short dark stem. */
export function buildFern(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  b.cyl(0.12, 0.6 + r() * 0.5, { color: 0x4a3a2a, bevel: 0.03, radial: 6 }, { pos: [0, 0.3, 0] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.3;
    b.box(0.32, 0.03, 1.6, { color: LEAF[i % 4], r: 0.01, collide: false, sway: [0.2, 0.9] }, { pos: [Math.sin(a) * 0.7, 0.9, Math.cos(a) * 0.7], rot: [-0.5, a, 0] });
  }
}

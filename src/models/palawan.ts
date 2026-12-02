/**
 * Palawan models: jagged limestone karst (towers, cliff faces) draped in
 * jungle, giant leaves, orchids, hanging vines, a buttressed rainforest tree,
 * roots across a trail, cave stalactites/stalagmites, the named rock
 * formations of the Underground River (Katedral, Kandila, Kabute, Kabayo,
 * Mais), glowing mineral crystals, and a hornbill. Ground at y = 0.
 */
import { ModelBuilder } from '@/art/builder';
import { rng } from '@/art/palette';
import * as S from '@/art/shapes';

const LIME = [0x9a9890, 0x8a8880, 0xa8a49a, 0x7e7c76];
const JUNGLE = [0x3f8a3a, 0x2f7a3a, 0x4f9a3e, 0x2a6a32];

/** A jagged limestone pinnacle with jungle on its ledges and crown. */
export function buildKarstTower(b: ModelBuilder, h = 14, seed = 1, w = 1) {
  const r = rng(seed);
  // The main spire stands straight (so everything attached to it sits on its surface), side spires lean.
  const mainRad = (2.2 + r() * 2) * w * 1.3;
  b.add(S.cone(mainRad, h, 7), { color: LIME[seed % 4], jitter: 0.1 }, { pos: [0, h / 2, 0], rot: [0, r() * 3, 0] });
  /** Radius of the main spire's surface at height y (a little inside it, so nothing hovers). */
  const surf = (y: number) => mainRad * (1 - y / h) * 0.86;
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = (1.2 + r() * 1.6) * w;
    const hh = h * (0.45 + r() * 0.45);
    const rad = (2 + r() * 1.6) * w;
    b.add(S.cone(rad, hh, 5 + Math.floor(r() * 3)), { color: LIME[(i + seed + 1) % 4], jitter: 0.12 }, { pos: [Math.cos(a) * d, hh / 2, Math.sin(a) * d], rot: [(r() - 0.5) * 0.14, r() * 3, (r() - 0.5) * 0.14] });
  }
  // Fluted streaks (dark vertical ribs) on the main spire's surface.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + r();
    const y = h * 0.28;
    b.box(0.25 * w, h * 0.4, 0.4 * w, { color: 0x5e5c58, r: 0.1, collide: false }, { pos: [Math.cos(a) * surf(y), y, Math.sin(a) * surf(y)], rot: [0, -a, 0] });
  }
  // Jungle tufts growing out of the surface, vines hanging from them along the rock.
  for (let i = 0; i < 6; i++) {
    const t = 0.25 + r() * 0.55;
    const a = r() * Math.PI * 2;
    const y = h * t;
    const rr = surf(y);
    const size = Math.min(0.9 + r() * 0.6, 0.4 + rr * 0.5);
    b.add(S.blob(size, 1, 0.3, seed + i), { color: JUNGLE[i % 4], collide: false, sway: 0.1 }, { pos: [Math.cos(a) * rr, y, Math.sin(a) * rr], scale: [1.2, 0.6, 1.2] });
    if (i % 2 === 0) {
      const len = Math.min(h * 0.2, y - 0.2);
      const vr = surf(y - len / 2) + 0.15;
      b.box(0.05, len, 0.05, { color: 0x3a6a2a, r: 0, collide: false, sway: [0, 0.4] }, { pos: [Math.cos(a) * vr, y - len / 2, Math.sin(a) * vr] });
    }
  }
  // A crown of jungle on the tip.
  b.add(S.blob(Math.max(0.6, 1.1 * w), 1, 0.3, seed + 20), { color: JUNGLE[seed % 4], collide: false, sway: 0.08 }, { pos: [0, h * 0.9, 0], scale: [1, 0.55, 1] });
}

/**
 * A jagged karst cliff face along +X (length `w`, height `h`, facing +Z), its foot at y = 0:
 * a solid core with irregular vertical slabs, overhangs, ledges of jungle and hanging vines.
 */
export function buildKarstFace(b: ModelBuilder, w: number, h: number, seed = 1, core = true) {
  const r = rng(seed);
  if (core) b.box(w, h, 4, { color: LIME[1], r: 0.4 }, { pos: [0, h / 2, -2] });
  const n = Math.max(3, Math.round(w / 3));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n) + (r() - 0.5) * 1.2;
    const hh = h * (0.55 + r() * 0.6);
    const dd = 1 + r() * 1.6;
    // Upright slabs (only a slight twist), so ledges and tops sit exactly where computed.
    const zc = dd / 2 - 0.4 + r() * 0.4;
    const front = zc + dd / 2;
    b.box(w / n + 0.8, hh, dd, { color: LIME[(i + seed) % 4], r: 0.35, jitter: 0.1 }, { pos: [x, hh / 2, zc], rot: [0, (r() - 0.5) * 0.12, 0] });
    if (r() < 0.5) b.add(S.cone(1.1 + r() * 0.5, 2.5 + r() * 2, 5), { color: LIME[(i + 1) % 4], jitter: 0.1 }, { pos: [x, hh + 0.9, zc], rot: [0, r() * 3, 0] });
    // A jungle tuft growing on this slab's own top.
    b.add(S.blob(Math.min(1.2, (w / n) * 0.45), 1, 0.3, seed + 60 + i), { color: JUNGLE[(i + 2) % 4], collide: false, sway: 0.08 }, { pos: [x + 0.4, hh + 0.15, zc], scale: [1.3, 0.5, 1] });
    // A ledge of jungle sunk into the slab's face, vines hanging down against the rock below it.
    const ly = hh * (0.4 + r() * 0.5);
    b.add(S.blob(1 + r() * 0.6, 1, 0.3, seed + i), { color: JUNGLE[i % 4], collide: false, sway: 0.1 }, { pos: [x, ly, front - 0.45], scale: [1.3, 0.75, 0.55] });
    for (let k = 0; k < 2; k++) {
      const len = Math.min(2 + r() * 3, ly - 0.3);
      b.box(0.05, len, 0.05, { color: 0x3a6a2a, r: 0, collide: false, sway: [0, 0.5] }, { pos: [x + (k - 0.5) * 0.8, ly - len / 2, front + 0.03] });
    }
    // Dark drip streak on the face.
    b.box(0.3, hh * 0.5, 0.06, { color: 0x5e5c58, r: 0, collide: false }, { pos: [x + 0.6, hh * 0.55, front + 0.01] });
  }
}

/** Giant-leaf plant (alocasia / gabi): big heart-shaped leaves on long stems. */
export function buildGiantLeaf(b: ModelBuilder, seed = 1, size = 1) {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + r();
    const h = (0.9 + r() * 0.7) * size;
    b.cyl(0.04 * size, h, { color: 0x5a8a3a, bevel: 0, radial: 5, collide: false }, { pos: [Math.cos(a) * 0.25 * size, h / 2, Math.sin(a) * 0.25 * size], rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4] });
    b.add(S.sphere(0.6 * size, 10, 6), { color: JUNGLE[i % 4], collide: false, sway: 0.4 }, { pos: [Math.cos(a) * 0.7 * size, h + 0.15 * size, Math.sin(a) * 0.7 * size], scale: [1, 0.08, 1.4], rot: [0.5, -a + Math.PI / 2, 0] });
  }
}

/** Wild orchids: a little clump of leaves with sprays of pink/purple/white flowers (on a trunk or rock). */
export function buildOrchid(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  const col = [0xd86aa8, 0xb24ac8, 0xffffff, 0xff9ac8][seed % 4];
  for (let i = 0; i < 3; i++) b.box(0.08, 0.02, 0.4, { color: JUNGLE[i % 4], r: 0.01, collide: false }, { pos: [0, 0.05, 0], rot: [0.3, i * 2.1, 0] });
  b.cyl(0.012, 0.5, { color: 0x5a7a3a, radial: 4, collide: false }, { pos: [0, 0.25, 0.05], rot: [0.3, 0, 0] });
  for (let i = 0; i < 5; i++) b.add(S.sphere(0.06, 6, 4), { color: col, collide: false, sway: 0.3 }, { pos: [(r() - 0.5) * 0.15, 0.3 + i * 0.07, 0.12 + i * 0.03], scale: [1.4, 1, 0.5] });
}

/** Hanging vines (lianas) from a height h down toward the ground, with small leaves. */
export function buildVines(b: ModelBuilder, h = 6, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const x = (r() - 0.5) * 1.6;
    const z = (r() - 0.5) * 1.6;
    const len = h * (0.5 + r() * 0.45);
    b.cyl(0.03, len, { color: 0x5a6a2a, radial: 4, collide: false, sway: [0, 0.5] }, { pos: [x, h - len / 2, z] });
    for (let k = 0; k < 4; k++) b.box(0.18, 0.02, 0.12, { color: JUNGLE[k % 4], r: 0, collide: false, sway: [0, 0.6] }, { pos: [x + 0.08, h - len * (k + 0.5) / 4, z], rot: [0, r() * 3, 0.4] });
  }
}

/** Rainforest giant (dipterocarp): tall pale trunk, buttress roots, a high layered crown, vines and orchids. */
export function buildJungleTree(b: ModelBuilder, seed = 1, h = 13) {
  const r = rng(seed);
  b.cyl(0.55, h, { color: 0xa89a84, bevel: 0.1, radial: 10 }, { pos: [0, h / 2, 0] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + r();
    b.add(S.wedge(0.25, 2.2, 1.6), { color: 0x9a8c76 }, { pos: [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9], rot: [0, -a + Math.PI / 2, 0] });
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + k;
      b.add(S.blob(2.4 - k * 0.5, 1, 0.15, seed + i + k * 6), { color: JUNGLE[(i + k) % 4], collide: false, sway: 0.1 }, { pos: [Math.cos(a) * (3 - k), h + k * 1.6 + r() * 0.6, Math.sin(a) * (3 - k)], scale: [1, 0.55, 1] });
    }
  b.at({ pos: [1.6, 0, 0.4] }, () => buildVines(b, h - 1, seed + 3));
  b.at({ pos: [0, h * 0.4, 0.5] }, () => buildOrchid(b, seed)); // on the trunk's surface (radius 0.55)
}

/** Exposed roots snaking across a trail (step over them; they don't block). Along X, length len. */
export function buildTrailRoots(b: ModelBuilder, len = 4, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 3; i++) {
    const z = (r() - 0.5) * 1.5;
    for (let k = 0; k < 4; k++) b.cyl(0.09 - i * 0.015, len / 4 + 0.2, { color: 0x6a4a32, bevel: 0.03, radial: 6, collide: false }, { pos: [-len / 2 + (k + 0.5) * (len / 4), 0.05 + Math.sin(k * 1.7 + i) * 0.04, z + Math.sin(k + i) * 0.25], rot: [0, (r() - 0.5) * 0.5, Math.PI / 2] });
  }
}

export function buildStalactite(b: ModelBuilder, len = 2, seed = 1) {
  b.add(S.cone(0.35 + (seed % 3) * 0.12, len, 6), { color: [0xb8b0a0, 0xa8a090, 0xc8c0b0][seed % 3], jitter: 0.1 }, { pos: [0, -len / 2, 0], rot: [Math.PI, seed, 0] });
}

export function buildStalagmite(b: ModelBuilder, h = 2, seed = 1) {
  b.add(S.cone(0.45 + (seed % 3) * 0.15, h, 7), { color: [0xb8b0a0, 0xa8a090, 0xc8c0b0][seed % 3], jitter: 0.1 }, { pos: [0, h / 2, 0], rot: [0, seed, 0] });
  b.add(S.sphere(0.25, 6, 4), { color: 0xd8d0c0 }, { pos: [0, 0.1, 0], scale: [2.4, 0.4, 2.4] });
}

const FLOW = [0xd8d0bc, 0xc8bea8, 0xe4dccc];

/** "Ang Katedral": a cluster of flowstone columns rising like the spires and nave of a church. */
export function buildKatedral(b: ModelBuilder) {
  const spires: [number, number, number, number][] = [
    [0, 0, 1.4, 11], [-2.4, 0.3, 1, 7.5], [2.4, 0.3, 1, 7.5], [-4.2, 0.8, 0.8, 5], [4.2, 0.8, 0.8, 5], [-1.2, -1.6, 0.9, 8.5], [1.2, -1.6, 0.9, 8.5],
  ];
  spires.forEach(([x, z, r, h], i) => {
    b.cyl(r, h * 0.7, { color: FLOW[i % 3], bevel: 0.2, radial: 9 }, { pos: [x, h * 0.35, z] });
    b.add(S.cone(r * 1.05, h * 0.4, 9), { color: FLOW[(i + 1) % 3] }, { pos: [x, h * 0.7 + h * 0.2, z] });
    for (let k = 0; k < 4; k++) b.add(S.torus(r * 1.02, 0.08, 5, 14), { color: 0xa89c86, collide: false }, { pos: [x, 0.6 + k * h * 0.16, z], rot: [Math.PI / 2, 0, 0] });
  });
  // A "doorway" arch of flowstone at its foot.
  b.add(S.archWall(3.2, 3.6, 0.8, 1.6, 2.6), { color: FLOW[2] }, { pos: [0, 0, 1.6] });
}

/** "Ang Kandila": a tall, slim white stalagmite with wax-like drips and a glowing "flame" of crystal. */
export function buildKandila(b: ModelBuilder) {
  b.cyl(0.45, 5, { color: 0xf0ead8, bevel: 0.15, radial: 10 }, { pos: [0, 2.5, 0] });
  for (let i = 0; i < 6; i++) b.box(0.14, 0.8 + (i % 3) * 0.5, 0.14, { color: 0xe4dccc, r: 0.06 }, { pos: [Math.cos(i) * 0.45, 4.2 - (i % 3) * 0.6, Math.sin(i) * 0.45] });
  b.add(S.sphere(0.3, 8, 6), { color: 0xfff1a8, mat: 'glow', jitter: 0 }, { pos: [0, 5.35, 0], scale: [0.8, 1.4, 0.8] });
  b.add(S.sphere(0.6, 8, 6), { color: 0xe4dccc }, { pos: [0, 0.2, 0], scale: [1.6, 0.4, 1.6] });
}

/** "Ang Kabute": a mushroom-shaped formation. */
export function buildKabute(b: ModelBuilder) {
  b.cyl(0.6, 2.4, { color: FLOW[0], bevel: 0.15, radial: 9 }, { pos: [0, 1.2, 0] });
  b.add(S.sphere(1.8, 14, 8), { color: FLOW[1] }, { pos: [0, 2.6, 0], scale: [1, 0.45, 1] });
}

/** "Ang Kabayo": a rock shaped like a horse's head and neck rising out of the wall. */
export function buildKabayo(b: ModelBuilder) {
  b.add(S.blob(1.4, 1, 0.2, 3), { color: FLOW[1] }, { pos: [0, 1, 0], scale: [1, 0.8, 1.4] });
  b.cyl(0.55, 2.2, { color: FLOW[0], bevel: 0.15, radial: 8 }, { pos: [0, 2.4, 0.8], rot: [0.5, 0, 0] });
  b.box(0.8, 0.8, 1.6, { color: FLOW[2], r: 0.3 }, { pos: [0, 3.5, 1.7], rot: [0.3, 0, 0] });
  for (const s of [-1, 1]) b.add(S.cone(0.15, 0.5, 5), { color: FLOW[1] }, { pos: [s * 0.25, 4.1, 1.2] });
  b.box(0.2, 1.2, 0.5, { color: 0xa89c86, r: 0.08 }, { pos: [0, 2.9, 0.35], rot: [0.5, 0, 0] }); // mane
}

/** "Ang Mais": a corn-cob shaped column with rows of kernels. */
export function buildMais(b: ModelBuilder) {
  b.add(S.capsule(0.55, 2.6, 4, 10), { color: 0xe8d8a0 }, { pos: [0, 1.9, 0] });
  for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) b.add(S.sphere(0.14, 5, 4), { color: 0xd8c488, collide: false }, { pos: [Math.cos((i / 6) * Math.PI * 2 + k * 0.4) * 0.55, 0.9 + k * 0.33, Math.sin((i / 6) * Math.PI * 2 + k * 0.4) * 0.55] });
  for (let i = 0; i < 3; i++) b.box(0.4, 2, 0.06, { color: 0xc8c08a, r: 0.04 }, { pos: [Math.cos(i * 2.1) * 0.6, 1.1, Math.sin(i * 2.1) * 0.6], rot: [0, -i * 2.1, 0.25] });
}

/** A cluster of glowing mineral crystals (cyan, violet or gold). */
export function buildGlowCrystals(b: ModelBuilder, seed = 1, color = 0x7ae8ff) {
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    const h = 0.4 + r() * 0.9;
    b.add(S.cone(0.12 + r() * 0.1, h, 5), { color, mat: 'glow', jitter: 0 }, { pos: [Math.cos(a) * 0.3, h / 2, Math.sin(a) * 0.3], rot: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4] });
  }
}

/** A rhinoceros hornbill perched on a branch (for Ranger Joy's photo). Faces +Z. */
export function buildHornbill(b: ModelBuilder) {
  b.cyl(0.12, 3, { color: 0x6a4a32, bevel: 0.03, radial: 6 }, { pos: [0, 1.6, 0], rot: [0, 0, Math.PI / 2] });
  b.add(S.blob(0.42, 1, 0.1, 4), { color: 0x1e1e22 }, { pos: [0, 2.15, 0], scale: [0.9, 1, 1.3] });
  b.add(S.sphere(0.24, 10, 8), { color: 0x1e1e22 }, { pos: [0, 2.6, 0.42] });
  b.add(S.cone(0.12, 0.8, 8), { color: 0xffc93c }, { pos: [0, 2.55, 0.95], rot: [Math.PI / 2 + 0.25, 0, 0] });
  b.box(0.12, 0.2, 0.5, { color: 0xe8502a, r: 0.06 }, { pos: [0, 2.82, 0.72], rot: [0.2, 0, 0] }); // casque
  b.box(0.36, 0.12, 0.7, { color: 0xffffff, r: 0.04 }, { pos: [0, 1.95, -0.6], rot: [-0.5, 0, 0] }); // tail band
  for (const s of [-1, 1]) b.add(S.sphere(0.05, 6, 4), { color: 0xffffff }, { pos: [s * 0.16, 2.66, 0.56] });
}

/**
 * Boracay builds: the beach resort (start) and its cliff deck around the ridge
 * (gap 1), White Beach with Ate Joy's shop, the lifeguard tower (its stairs
 * are the mirror puzzle's key), the paraw sailboats, the sandbar and stone path
 * to Willy's Rock (gap 2), the rock itself, and the viewpoint hill's trail with
 * its gully bridge (gap 3). Gap pieces are staged by their old photos.
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPalm, buildRock } from '@/models/nature';
import { buildPosterStand, buildBench } from '@/models/props';
import { buildSariSari, buildGazebo } from '@/models/buildings';
import { buildBahayKubo, buildLookoutTower } from '@/models/houses';
import { buildLifeguardTower } from '@/models/worldProps';
import { buildBangka } from '@/models/vehicles';
import { buildFlowerShrub } from '@/models/flora';
import { DECK, GULLY, HILL, RIDGE, SEA, TRAIL, bH, trailY } from './terrain';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const on = (x: number, z: number, dy = 0): V3 => [x, bH(x, z) + dy, z];
const WOOD = 0xb08a5a;
const WOOD_DARK = 0x6a5238;

/** The sandbar (top just under water at high tide) and the washed-out stretch (gap 2). */
export const SANDBAR = { x: 0, w: 5, top: -0.3, z0: 10, gap0: -6, gap1: -12, z1: -14 };

// ---- Gap 1: the resort deck (segment along z = DECK.zN, x from xW to xE) ----
export function deckRun(b: B, x0: number, z0: number, x1: number, z1: number) {
  const { y, w } = DECK;
  const len = Math.hypot(x1 - x0, z1 - z0);
  const yaw = Math.atan2(x1 - x0, z1 - z0);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  b.box(w, 0.16, len, { color: WOOD, pattern: Pattern.planks, r: 0.02 }, { pos: [cx, y - 0.08, cz], rot: [0, yaw, 0] });
  const px = Math.cos(yaw);
  const pz = -Math.sin(yaw);
  for (const s of [-1, 1]) b.box(0.08, 0.08, len, { color: WOOD_DARK, r: 0, collide: false }, { pos: [cx + px * s * (w / 2), y + 0.95, cz + pz * s * (w / 2)], rot: [0, yaw, 0] });
  const n = Math.max(1, Math.round(len / 2.6));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    const z = z0 + (z1 - z0) * t;
    for (const s of [-1, 1]) {
      const qx = x + px * s * (w / 2 - 0.15);
      const qz = z + pz * s * (w / 2 - 0.15);
      const g = Math.min(bH(qx, qz), SEA.floor + 0.2);
      b.cyl(0.13, y - g, { color: WOOD_DARK, bevel: 0.03, radial: 6 }, { pos: [qx, (y + g) / 2, qz] });
      b.box(0.07, 0.95, 0.07, { color: WOOD_DARK, r: 0, collide: false }, { pos: [x + px * s * (w / 2), y + 0.47, z + pz * s * (w / 2)] });
    }
  }
}

// ---- Gap 2: the stone path over the washed-out channel ----
export function causeway(b: B, z0: number, z1: number) {
  const { x, w, top } = SANDBAR;
  b.box(w, 2.6, z0 - z1, { color: 0xd8c8a0, r: 0, outline: false }, { pos: [x, top - 1.3, (z0 + z1) / 2] });
  for (let z = z1 + 0.6; z < z0; z += 1.1) b.add(S.blob(0.5, 1, 0.12, Math.round(z * 10)), { color: 0xb8b0a0 }, { pos: [x + ((Math.round(z * 3) % 3) - 1) * 0.8, top + 0.02, z], scale: [1.4, 0.25, 1] });
}

// ---- Gap 3: the plank bridge over the gully ----
export function gullyBridge(b: B) {
  const x0 = GULLY.x1 + 0.6;
  const x1 = GULLY.x0 - 0.6;
  const y = trailY((x0 + x1) / 2);
  b.box(x0 - x1, 0.16, TRAIL.w - 0.6, { color: WOOD, pattern: Pattern.planks, r: 0.02 }, { pos: [(x0 + x1) / 2, y - 0.08, TRAIL.z] });
  for (const s of [-1, 1]) {
    b.box(x0 - x1, 0.08, 0.08, { color: 0xc8b88a, r: 0, collide: false }, { pos: [(x0 + x1) / 2, y + 0.9, TRAIL.z + s * (TRAIL.w / 2 - 0.3)] });
    for (const x of [x1 + 0.2, (x0 + x1) / 2, x0 - 0.2]) b.box(0.1, 1, 0.1, { color: WOOD_DARK, r: 0, collide: false }, { pos: [x, y + 0.45, TRAIL.z + s * (TRAIL.w / 2 - 0.3)] });
  }
  b.box(0.5, 2.4, TRAIL.w - 1, { color: WOOD_DARK, r: 0.03 }, { pos: [(x0 + x1) / 2, y - 1.3, TRAIL.z] });
}

function cottage(b: B, color: number) {
  b.box(5, 0.4, 5, { color: WOOD_DARK, r: 0.04 }, { pos: [0, 0.6, 0] });
  for (const [x, z] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]] as const) b.cyl(0.12, 0.8, { color: WOOD_DARK, radial: 6 }, { pos: [x, 0.4, z] });
  b.box(4.4, 2.6, 4.4, { color, r: 0.06 }, { pos: [0, 2.1, 0] });
  b.box(1.1, 2, 0.1, { color: WOOD, r: 0.03 }, { pos: [0, 1.8, 2.22] });
  b.add(S.hipRoof(6, 6, 2.2), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 3.4, 0] });
}

function resort(L: LevelBuilder, r: () => number) {
  L.spawn('lobby', (b) => {
    b.box(14, 0.4, 10, { color: 0xe8dcc0, r: 0.04 }, { pos: [0, 0.2, 0] });
    for (const [x, z] of [[-6.5, -4.5], [6.5, -4.5], [-6.5, 4.5], [6.5, 4.5], [0, -4.5], [0, 4.5]] as const) b.cyl(0.22, 3.6, { color: WOOD_DARK, radial: 8 }, { pos: [x, 2.2, z] });
    b.add(S.hipRoof(16, 12, 3.4), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 4, 0] });
    b.box(6, 1.1, 1, { color: WOOD, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.95, -2] });
  }, { pos: on(80, 46) }, { ...FIXED, tags: ['resort', 'lobby'] });
  const colors = [0xf4ead2, 0xd8f0e8, 0xf0d8c8, 0xe8e0f4];
  [[56, 58], [66, 64], [96, 60], [106, 54], [116, 46], [60, 30], [100, 30]].forEach(([x, z], i) => L.spawn('cottage', (b) => cottage(b, colors[i % 4]), { pos: on(x, z), rot: [0, z > 40 ? Math.PI : 0, 0] }, { ...FIXED, group: 'resort', tags: ['cottage', 'resort'] }));
  // The pool.
  L.spawn('pool', (b) => {
    b.box(12, 0.5, 7, { color: 0xf0f0e8, r: 0.04 }, { pos: [0, 0.25, 0] });
    b.box(11, 0.06, 6, { color: 0x5fd3e6, r: 0, outline: false, collide: false }, { pos: [0, 0.52, 0] });
  }, { pos: on(82, 32) }, { ...FIXED, tags: ['pool'] });
  // Beach bar at the start of the deck, with the deck's old photo.
  L.spawn('beach-bar', (b) => buildGazebo(b, 3), { pos: on(52, 18) }, { ...FIXED, tags: ['bar'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(48.5, 14), rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (let i = 0; i < 10; i++) {
    const x = 46 + r() * 86;
    const z = 20 + r() * 100;
    if (Math.abs(x - 80) < 10 && Math.abs(z - 46) < 8) continue;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 21), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  for (const [x, z] of [[72, 52], [90, 52], [60, 42]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'bougainvillea', Math.abs(x), 1.1), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
}

function resortDeck(L: LevelBuilder) {
  const { xE, xW, zN, zS, gap0, gap1, y } = DECK;
  L.spawn('resort-deck', (b) => {
    deckRun(b, xE, zS, xE, zN);
    deckRun(b, xE, zN, gap1, zN);
    deckRun(b, gap0, zN, xW, zN);
    deckRun(b, xW, zN, xW, zS);
    // Steps down to the sand at both ends.
    for (const x of [xE, xW]) b.add(S.wedge(DECK.w, y + 0.02, 4), { color: WOOD, pattern: Pattern.planks }, { pos: [x, 0, zS + 2], rot: [0, Math.PI, 0] });
  }, {}, { ...FIXED, tags: ['deck', 'boardwalk'] });
  // Rocks along the ridge's tip.
  const r = rng(31);
  for (let i = 0; i < 8; i++) L.spawn('rock', (b) => buildRock(b, 1.2 + r(), i + 40), { pos: [RIDGE.x0 + r() * (RIDGE.x1 - RIDGE.x0), SEA.floor + 0.5, RIDGE.z0 + 1 + r() * 3] }, { ...FIXED, group: 'rocks', tags: ['rock', 'floats'] });
}

function whiteBeach(L: LevelBuilder, r: () => number) {
  L.spawn('lifeguard-tower', (b) => buildLifeguardTower(b), {}, { tags: ['tower', 'stairs'] });
  L.spawn('shop', (b) => buildSariSari(b), { pos: on(-22, 36), rot: [0, Math.PI / 2, 0] }, { tags: ['tindahan'] });
  L.spawn('postcard-stand', (b) => buildPosterStand(b), { pos: on(-14, 30) });
  // Kuya Paolo's board with the old photo of the stone path.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(14, 36), rot: [0, Math.PI, 0] }, FIXED);
  for (const [x, z, h] of [[-32, 24, 7], [24, 28, 6], [-40, 48, 6], [14, 54, 7], [-54, 30, 7], [-8, 58, 6], [10, 40, 7]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x * z)), { pos: on(x, z) }, { tags: ['tree', 'palm'] });
  L.spawn('umbrellas', (b) => {
    for (const [x, z, c] of [[-28, 22, PAL.jeepRed], [-44, 20, PAL.jeepBlue], [-36, 26, PAL.jeepYellow], [-50, 24, 0x2bc4b4]] as const) {
      b.cyl(0.05, 2.6, { color: PAL.offWhite, bevel: 0.01, radial: 6 }, { pos: [x, 1.3, z] });
      b.add(S.cone(1.6, 0.6, 12), { color: c, collide: false }, { pos: [x, 2.7, z] });
    }
  }, {}, { group: 'props' });
  // Paraw sailboats pulled up on the sand (the side mission's subject).
  for (const [x, z, ry] of [[-36, 14, 0.2], [-48, 15, -0.1]] as const) L.spawn('paraw', (b) => {
    buildBangka(b);
    b.cyl(0.08, 6, { color: WOOD_DARK, radial: 6 }, { pos: [0, 3.4, 0.6] });
    b.add(S.prism(0.06, 4.6, 3.2), { color: 0xffffff, collide: false }, { pos: [0, 1.2, 0.2], rot: [0, Math.PI / 2, 0] });
  }, { pos: on(x, z), rot: [0, ry, 0] }, { group: 'boats', tags: ['paraw', 'bangka', 'boat'] });
  for (let i = 0; i < 2; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-30 + i * 4, 40) }, { group: 'props' });
  L.spawn('kubo', (b) => buildBahayKubo(b, 9), { pos: on(-56, 52), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['house', 'boatbuilder'] });
  void r;
}

function willysRock(L: LevelBuilder) {
  const { x, w, top, z0, gap0, gap1, z1 } = SANDBAR;
  L.spawn('sandbar', (b) => {
    b.box(w, 2, z0 - gap0, { color: 0xeadcb8, r: 0, outline: false }, { pos: [x, top - 1, (z0 + gap0) / 2] });
    b.box(w, 2, gap1 - z1, { color: 0xeadcb8, r: 0, outline: false }, { pos: [x, top - 1, (gap1 + z1) / 2] });
  }, {}, { ...FIXED, tags: ['floats', 'sandbar'] });
  L.spawn('landing', (b) => b.box(22, 2, 16, { color: 0xeadcb8, r: 0, outline: false }, { pos: [-1, -1.3, -22] }), {}, { ...FIXED, tags: ['floats'] });
  // The islet: tall pillars left and right, a notch (top 6) between them.
  L.spawn('islet', (b) => {
    b.box(18, 14, 16, { color: PAL.rock, r: 0.4 }, { pos: [-3, 5, -38] }); // pillar 1: x∈[-12,6], top 12
    b.box(4, 8, 16, { color: PAL.rock, r: 0.3 }, { pos: [8, 2, -38] }); // notch: x∈[6,10], top 6
    b.box(10.5, 14, 24, { color: PAL.rockDark, r: 0.4 }, { pos: [14.75, 5, -34] }); // pillar 2 + protrusion
    b.box(3, 2, 0.6, { color: PAL.rock, r: 0.1 }, { pos: [8.5, 7, -30.3] }); // parapet: notch opening only at x∈[6,7]
    b.box(4.2, 0.25, 16.2, { color: PAL.grass, r: 0.05 }, { pos: [8, 6, -38] });
    for (let i = 0; i < 5; i++) b.add(S.blob(1.6, 1, 0.2, i + 60), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.15, collide: false }, { pos: [-10 + i * 6, 12.4, -40 + (i % 2) * 4] });
    // A small white grotto statue at the back of the notch.
    b.box(1, 0.8, 1, { color: 0xd8d0c0, r: 0.05 }, { pos: [8, 6.5, -45] });
    b.cyl(0.25, 1.3, { color: 0xffffff, radial: 10 }, { pos: [8, 7.55, -45] });
    b.add(S.sphere(0.22, 10), { color: 0xffffff }, { pos: [8, 8.4, -45] });
  }, {}, { ...FIXED, tags: ['willys_rock', 'landmark'] });
  L.spawn('palm', (b) => buildPalm(b, 6, 9), { pos: [-6, 12, -40] }, { ...FIXED, tags: ['tree', 'palm'] });
  // The viewpoint trail's old photo, kept up on the rock.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [8, 6.1, -42.5] }, FIXED);
}

function viewpointHill(L: LevelBuilder, r: () => number) {
  L.spawn('trail-posts', (b) => {
    for (const x of [TRAIL.xs[0] - 1, GULLY.x1 + 0.4, GULLY.x0 - 0.4]) for (const s of [-1, 1]) b.box(0.18, 1.2, 0.18, { color: WOOD_DARK, r: 0.02 }, { pos: [x, trailY(x) + 0.6, TRAIL.z + s * (TRAIL.w / 2 - 0.2)] });
  }, {}, { ...FIXED, tags: ['trail'] });
  // The viewpoint on top: a lookout tower and a deck over the beach.
  L.spawn('lookout', (b) => buildLookoutTower(b, 8), { pos: [HILL.x1 - 10, HILL.h, HILL.z0 + 12] }, { ...FIXED, tags: ['viewpoint', 'tower'] });
  L.spawn('view-deck', (b) => {
    b.box(10, 0.3, 6, { color: WOOD, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.15, 0] });
    for (let i = 0; i < 6; i++) b.box(0.08, 1, 0.08, { color: WOOD_DARK, r: 0, collide: false }, { pos: [-4.8 + i * 1.9, 0.8, -2.9] });
    b.box(10, 0.08, 0.08, { color: WOOD_DARK, r: 0, collide: false }, { pos: [0, 1.3, -2.9] });
  }, { pos: [HILL.x1 - 6, HILL.h, HILL.z0 + 4] }, { ...FIXED, tags: ['viewpoint'] });
  for (let i = 0; i < 24; i++) {
    const x = HILL.x0 + 4 + r() * (HILL.x1 - HILL.x0 - 8);
    const z = HILL.z0 + 4 + r() * (HILL.z1 - HILL.z0 - 8);
    if (Math.abs(z - TRAIL.z) < 5 || (x > HILL.x1 - 20 && z < HILL.z0 + 22)) continue;
    L.spawn('palm', (b) => buildPalm(b, 6 + r() * 3, i + 61), { pos: [x, HILL.h, z] }, { group: 'flora', tags: ['tree', 'palm'] });
  }
}

export function buildBoracay() {
  const L = new LevelBuilder();
  const r = rng(1970);
  resort(L, r);
  resortDeck(L);
  whiteBeach(L, r);
  willysRock(L);
  viewpointHill(L, r);
  return L.pieces;
}

// ---- Staged old photos ----
/** Ate Joy's postcard: a sunset beach, photographed long ago. */
export function stageSunset(L: LevelBuilder) {
  L.spawn('sand', (b) => b.box(16, 2, 14, { color: PAL.sand, r: 0, outline: false }, { pos: [0, -1, -5] }));
  L.spawn('palm', (b) => buildPalm(b, 6, 3), { pos: [-4, 0, -8] }, { tags: ['tree', 'palm'] });
  L.spawn('bangka-sign', (b) => b.box(1.6, 0.8, 0.1, { color: PAL.jeepBlue, r: 0.03 }, { pos: [3, 1.2, -6] }));
}
export function stageDeck(L: LevelBuilder) {
  L.spawn('deck-span', (b) => deckRun(b, DECK.gap1 + 0.3, DECK.zN, DECK.gap0 - 0.3, DECK.zN), {}, { tags: ['deck', 'boardwalk'] });
}
export function stageCauseway(L: LevelBuilder) {
  L.spawn('stone-path', (b) => causeway(b, SANDBAR.gap0 + 0.3, SANDBAR.gap1 - 0.3), {}, { tags: ['sandbar', 'path'] });
}
export function stageGully(L: LevelBuilder) {
  L.spawn('gully-bridge', (b) => gullyBridge(b), {}, { tags: ['bridge', 'trail'] });
}

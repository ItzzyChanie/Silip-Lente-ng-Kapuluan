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
import * as THREE from 'three';
import { buildLightString, buildMarketStall, buildPlasticTable } from '@/models/streetProps';
import { buildKarstFace } from '@/models/palawan';
import { buildAlleyArch, buildBeachResort, buildBeachShade, buildLounger, buildMorningGlory, buildRockDressing, buildSandcastle, buildSeaGrapes, buildStarfish, buildTalisay, buildTidePoolRock } from '@/models/beach';
import { ALLEY, DECK, GULLY, HILL, PUKA, RIDGE, ROW_Z, SEA, TOWER_LIFT, TRAIL, bH, trailY } from './terrain';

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
  // Raised with the beach (the model is in absolute coordinates), so its photo still fits Willy's Rock's notch.
  L.spawn('lifeguard-tower', (b) => buildLifeguardTower(b), { pos: [0, TOWER_LIFT, 0] }, { tags: ['tower', 'stairs'] });
  L.spawn('shop', (b) => buildSariSari(b), { pos: on(-22, 36), rot: [0, Math.PI / 2, 0] }, { tags: ['tindahan'] });
  L.spawn('postcard-stand', (b) => buildPosterStand(b), { pos: on(-14, 30) });
  // Kuya Paolo's board with the old photo of the stone path.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(14, 36), rot: [0, Math.PI, 0] }, FIXED);
  // Coconut palms leaning out over the sand toward the sea (north).
  for (const [x, z, h] of [[-32, 24, 7], [24, 28, 6], [-58, 32, 8], [-46, 33, 7], [-29, 31, 8], [-10, 34, 7], [10, 40, 7], [20, 32, 8], [-70, 30, 7], [-88, 26, 8], [-110, 25, 7], [-128, 27, 8]] as const)
    L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x * z), { lean: 1.6 + (Math.abs(x) % 3) * 0.5, dir: -Math.PI / 2 + ((x % 5) - 2) * 0.08 }), { pos: on(x, z) }, { tags: ['tree', 'palm', 'niyog'] });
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
  // Loungers, a sandcastle, beach flora behind the sand.
  [[-42, 27], [-39, 27], [-20, 28], [-17, 28], [16, 27]].forEach(([x, z], i) => L.spawn('lounger', (b) => buildLounger(b, [0x2bc4b4, 0xff7aa8, 0xffc93c][i % 3]), { pos: on(x, z), rot: [0, Math.PI, 0] }, { group: 'props', tags: ['lounger'] }));
  L.spawn('sandcastle', (b) => buildSandcastle(b), { pos: on(-12, 22) }, { tags: ['sandcastle'] });
  for (const [x, z] of [[-52, 40.5], [-36, 40], [3, 41], [24, 40.5]] as const) L.spawn('talisay', (b) => buildTalisay(b, Math.abs(x)), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'talisay'] });
  for (const [x, z] of [[-44, 37], [-6, 37], [16, 38], [-64, 34]] as const) L.spawn('sea-grapes', (b) => buildSeaGrapes(b, Math.abs(x) + 2), { pos: on(x, z) }, { group: 'flora', tags: ['sea_grapes', 'plant'] });
  for (const [x, z] of [[-48, 35], [-30, 36], [0, 36], [22, 36], [-74, 32]] as const) L.spawn('morning-glory', (b) => buildMorningGlory(b, Math.abs(x) + 5, 3.5), { pos: on(x, z) }, { group: 'flora', tags: ['morning_glory', 'flowers'] });
  void r;
}

/** The beachfront row: resorts and restaurants facing White Beach, string lights over the path. */
function beachfront(L: LevelBuilder) {
  const row: [number, number, number][] = [[-44, 0xf4ead2, 0x2bc4b4], [-30, 0xe8f4f0, 0xff7aa8], [-16, 0xf8e8d0, 0xffc93c], [0, 0xf0e4f4, 0x2f6fdb], [14, 0xf4f0dc, 0xe85a4a]];
  row.forEach(([x, wall, accent], i) => L.spawn('resort-row', (b) => buildBeachResort(b, 10, wall, accent, i + 3), { pos: on(x, ROW_Z), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['resort', 'restaurant', 'beachfront'] }));
  L.spawn('string-lights', (b) => {
    const posts: THREE.Vector3[] = [];
    for (let x = -47; x <= 22; x += 9.8) {
      const y = bH(x, 50.5);
      b.cyl(0.08, 3.4, { color: 0x6a5238, radial: 6 }, { pos: [x, y + 1.7, 50.5] });
      posts.push(new THREE.Vector3(x, y + 3.3, 50.5));
    }
    for (let i = 0; i < posts.length - 1; i++) buildLightString(b, posts[i], posts[i + 1], 12);
  }, {}, { ...FIXED, tags: ['string_lights', 'beachfront'] });
  for (let i = 0; i < 4; i++) L.spawn('table', (b) => buildPlasticTable(b, i), { pos: on(-34 + i * 14, 53), rot: [0, i, 0] }, { group: 'props' });
}

/** The market alley (inspired by a famous mall-of-stalls): stalls on both sides under string lights. */
function marketAlley(L: LevelBuilder) {
  const { x, z0, z1 } = ALLEY;
  L.spawn('alley-arch', (b) => buildAlleyArch(b, 6), { pos: on(x, z0) }, { ...FIXED, tags: ['merkado', 'alley'] });
  const kinds = ['goods', 'fruit', 'goods', 'veg', 'goods', 'fish'] as const;
  for (let z = z0 + 5, i = 0; z < z1 - 2; z += 6, i++) {
    L.spawn('alley-stall', (b) => buildMarketStall(b, kinds[i % 6], i), { pos: on(x - 4.6, z), rot: [0, Math.PI / 2, 0] }, { group: 'alley', tags: ['merkado', 'market_stall'] });
    L.spawn('alley-stall', (b) => buildMarketStall(b, kinds[(i + 3) % 6], i + 9), { pos: on(x + 4.6, z), rot: [0, -Math.PI / 2, 0] }, { group: 'alley', tags: ['merkado', 'market_stall'] });
  }
  L.spawn('alley-lights', (b) => {
    for (let z = z0 + 3; z < z1 - 4; z += 6) {
      const a = new THREE.Vector3(x - 3.2, bH(x - 3.2, z) + 3.3, z);
      const c = new THREE.Vector3(x + 3.2, bH(x + 3.2, z + 3) + 3.3, z + 3);
      for (const p of [a, c]) b.cyl(0.06, 3.3, { color: 0x6a5238, radial: 6 }, { pos: [p.x, p.y - 1.65, p.z] });
      buildLightString(b, a, c, 8);
    }
  }, {}, { ...FIXED, tags: ['merkado', 'string_lights'] });
}

/** The quiet shell beach under the hill: shades, talisay, and tide pools with starfish (dry at low tide). */
function pukaBeach(L: LevelBuilder, r: () => number) {
  for (const [x, z] of [[-130, 20], [-112, 21], [-94, 22]] as const) L.spawn('shade', (b) => buildBeachShade(b), { pos: on(x, z) }, { group: 'puka', tags: ['puka_beach'] });
  for (const [x, z] of [[-120, 27], [-86, 27]] as const) L.spawn('talisay', (b) => buildTalisay(b, Math.abs(x) + 1), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'talisay', 'puka_beach'] });
  for (const [x, z] of [[-104, 25], [-132, 25], [-80, 26]] as const) L.spawn('sea-grapes', (b) => buildSeaGrapes(b, Math.abs(x)), { pos: on(x, z) }, { group: 'flora', tags: ['sea_grapes', 'puka_beach'] });
  // Tide-pool rocks in the shallows: underwater at high tide, out of the water at low tide.
  for (let i = 0; i < 9; i++) {
    const x = PUKA.x0 + 6 + i * 6 + r() * 2;
    const z = 9.4 + r() * 1.8;
    L.spawn('tide-pool', (b) => buildTidePoolRock(b, i + 3), { pos: on(x, z, -0.15) }, { ...FIXED, group: 'tidepools', tags: ['tide_pool', 'rock'] });
  }
  STARFISH.forEach(([x, z, c]) => L.spawn('starfish', (b) => buildStarfish(b, c), { pos: on(x, z), rot: [0, x, 0] }, { ...FIXED, tags: ['starfish', 'bituin_dagat'] }));
}

/** Starfish in the tide pools (x, z, color). */
export const STARFISH: [number, number, number][] = [[-126, 10.2, 0xff7a3a], [-112, 10.6, 0xff4f6d], [-98, 10, 0x3ab8ff], [-90, 10.8, 0xffc93c]];

/** Rock faces on the ridge and the viewpoint hill (their solid cores stay the terrain's). */
function rockFaces(L: LevelBuilder) {
  L.spawn('ridge-faces', (b) => {
    for (let z = -16; z < 130; z += 18) {
      b.at({ pos: [RIDGE.x0 + 0.6, bH(RIDGE.x0 - 1, z + 9) - 0.5, z + 9], rot: [0, -Math.PI / 2, 0] }, () => buildKarstFace(b, 18.5, 12, Math.abs(z) + 3, false));
      b.at({ pos: [RIDGE.x1 - 0.6, bH(RIDGE.x1 + 1, z + 9) - 0.5, z + 9], rot: [0, Math.PI / 2, 0] }, () => buildKarstFace(b, 18.5, 12, Math.abs(z) + 7, false));
    }
  }, {}, { ...FIXED, tags: ['rock', 'cliff'], flags: { anchored: true, photographable: false } });
  L.spawn('hill-faces', (b) => {
    for (let x = HILL.x0 + 2; x < HILL.x1 - 2; x += 16) b.at({ pos: [x + 8, bH(x + 8, HILL.z0 - 2) - 0.5, HILL.z0 + 0.6], rot: [0, Math.PI, 0] }, () => buildKarstFace(b, 16.5, 20, Math.abs(x) + 11, false));
    for (let z = HILL.z0 + 2; z < HILL.z1 - 2; z += 16) {
      if (z + 16 > TRAIL.z - 4 && z < TRAIL.z + 4) continue; // the trail's cutting
      b.at({ pos: [HILL.x1 - 0.6, bH(HILL.x1 + 2, z + 8) - 0.5, z + 8], rot: [0, Math.PI / 2, 0] }, () => buildKarstFace(b, 16.5, 20, Math.abs(z) + 13, false));
    }
  }, {}, { ...FIXED, tags: ['rock', 'cliff'], flags: { anchored: true, photographable: false } });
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
  // Natural rock over the islet's boxes (the notch, where the mirrored stairs go, stays clear).
  L.spawn('islet-rock', (b) => {
    b.at({ pos: [-3, -2, -38] }, () => buildRockDressing(b, 18, 14, 16, 5, 0x8a847a, [true, true, true, false]));
    b.at({ pos: [14.75, -2, -34] }, () => buildRockDressing(b, 10.5, 14, 24, 9, 0x7a746a, [true, true, false, true]));
  }, {}, { flags: { anchored: true, photographable: true }, tags: ['willys_rock'] });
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
  beachfront(L);
  marketAlley(L);
  pukaBeach(L, r);
  rockFaces(L);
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

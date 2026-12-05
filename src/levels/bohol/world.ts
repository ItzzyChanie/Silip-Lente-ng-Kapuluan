/**
 * Bohol's builds: Ranger Liza's station with the toy bridge (Zoom puzzle),
 * the Tarsier Sanctuary boardwalk over the ravine (missing its span: gap 1),
 * the long stairway up the big hill (missing its middle: gap 2) and the
 * viewing deck, the boulder-sealed cave (side mission), the forest, the
 * roadside stalls. Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPosterStand, buildBench } from '@/models/props';
import { buildBabyTarsier, buildRangerHut, buildTable, buildToyBridge } from '@/models/countryside';
import { buildAcacia, buildMango, buildNarra, buildBanana, buildBoulder, buildBambooGrove, buildFlowerShrub } from '@/models/flora';
import { buildMarketStall } from '@/models/streetProps';
import { buildBahayKubo } from '@/models/houses';
import { ALL_HILLS, BIG_HILL, BOARDWALK, CHURCH, CREEK, CROSSING, DECK_Y, GARDEN, HILL_FOOT_Y, HILL_GAP, HILL_STAIRS, HILL_STEPS, LOG_TABLE, MAHOGANY, WATER_Y, hH, hillStepZ } from './terrain';
import { buildChurch } from '@/models/church';
import { buildKalachuchi } from '@/models/flora';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const on = (x: number, z: number, dy = 0): V3 => [x, hH(x, z) + dy, z];

/** Ranger Liza's table with the toy bridge (the Zoom puzzle's subject). */
export const TABLE = { x: CROSSING.x, z: CROSSING.zS + 9 };

// ---- The hill stairway (steps solid from the foot level, set in the cutting) ----
export { HILL_STEPS, HILL_GAP, hillStepZ };
export const hillFootY = () => HILL_FOOT_Y;

export function hillStep(b: B, i: number, y0: number) {
  const top = y0 + (i + 1) * HILL_STAIRS.stepH;
  const z = hillStepZ(i);
  b.box(HILL_STAIRS.w, top - y0, HILL_STAIRS.stepD + 0.02, { color: 0xc8bfa8, pattern: Pattern.cobble, r: 0.02 }, { pos: [HILL_STAIRS.x, y0 + (top - y0) / 2, z] });
  for (const s of [-1, 1]) {
    b.box(0.25, top - y0 + 0.2, HILL_STAIRS.stepD + 0.02, { color: 0x8a8070, r: 0.02 }, { pos: [HILL_STAIRS.x + s * (HILL_STAIRS.w / 2 + 0.12), y0 + (top - y0 + 0.2) / 2, z] });
    if (i % 3 === 0) b.box(0.06, 1, 0.06, { color: 0x2f8a5a, r: 0, collide: false }, { pos: [HILL_STAIRS.x + s * (HILL_STAIRS.w / 2 + 0.12), top + 0.7, z] }); // railing posts
  }
}

// ---- The boardwalk ----
export function boardwalkSpan(b: B, x0: number, x1: number) {
  const { z, y } = BOARDWALK;
  b.box(x1 - x0, 0.14, 2.2, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [(x0 + x1) / 2, y, z] });
  for (const s of [-1, 1]) b.box(x1 - x0, 0.08, 0.08, { color: PAL.narraDark, r: 0, collide: false }, { pos: [(x0 + x1) / 2, y + 0.95, z + s * 1.05] });
  for (let x = x0 + 0.5; x < x1; x += 2.4) {
    for (const s of [-1, 1]) {
      const g = hH(x, z + s * 0.95);
      b.box(0.16, y - g + 0.1, 0.16, { color: PAL.narraDark, r: 0.02 }, { pos: [x, (y + g) / 2, z + s * 0.95] });
      b.box(0.06, 0.95, 0.06, { color: PAL.narraDark, r: 0, collide: false }, { pos: [x, y + 0.5, z + s * 1.05] });
    }
  }
}

function station(L: LevelBuilder) {
  L.spawn('ranger-hut', (b) => buildRangerHut(b), { pos: on(TABLE.x + 16, TABLE.z + 4), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['hut', 'ranger_station'] });
  L.spawn('table-toy', (b) => {
    // At 3×, the 8 m toy becomes a 24 m bridge, leaving enough overlap on both banks despite placement offsets.
    buildTable(b, 8, 1.4, 1.2);
    b.at({ pos: [0, 1.2, 3.6] }, () => buildToyBridge(b, 8));
  }, { pos: on(TABLE.x, TABLE.z) }, { tags: ['toy_bridge', 'bridge'] });
  L.spawn('stall', (b) => buildMarketStall(b, 'goods', 4), { pos: on(CROSSING.x - 14, CROSSING.zS + 20), rot: [0, Math.PI / 2, 0] }, { tags: ['market', 'souvenir'] });
}

function sanctuary(L: LevelBuilder, r: () => number) {
  const { x0, x1, gap0, gap1, z, y } = BOARDWALK;
  L.spawn('boardwalk', (b) => {
    boardwalkSpan(b, x0, gap0);
    boardwalkSpan(b, gap1, x1);
    // Ramps down to the forest floor at both ends.
    for (const [x, dir] of [[x0, -1], [x1, 1]] as const) b.add(S.wedge(2.2, y - hH(x, z) + 0.08, 6), { color: PAL.narra, pattern: Pattern.planks }, { pos: [x + dir * 3, hH(x, z), z], rot: [0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
  }, {}, { ...FIXED, tags: ['boardwalk'] });
  // The sanctuary kiosk + the boardwalk's old photo.
  L.spawn('kiosk', (b) => {
    b.box(3.4, 2.6, 2.6, { color: 0x2f8a5a, r: 0.08 }, { pos: [0, 1.3, 0] });
    b.add(S.hipRoof(4.4, 3.6, 1.4), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 2.6, 0] });
  }, { pos: on(x1 + 10, z - 6) }, { ...FIXED, tags: ['kiosk', 'tarsier_sanctuary'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(x1 + 8, z + 4), rot: [0, Math.PI, 0] }, FIXED);
  // Baby tarsier 1 in a tree fork in the forest (west of the ravine).
  L.spawn('tarsier-tree', (b) => {
    b.cyl(0.35, 3, { color: 0x5a3e28, bevel: 0.05, radial: 10 }, { pos: [0, 1.5, 0] });
    b.add(S.blob(2.2, 1, 0.2, 5), { color: 0x3a7a3a, sway: 0.3, collide: false }, { pos: [0, 4.2, 0] });
    b.box(1.4, 0.2, 0.3, { color: 0x5a3e28, r: 0.04 }, { pos: [0, 1.5, 0.3] });
    b.at({ pos: [0.3, 1.6, 0.35] }, () => buildBabyTarsier(b));
  }, { pos: on(-98, -18) }, { ...FIXED, tags: ['tarsier'] });
  // The forest: tall trees both sides of the ravine, denser in the west.
  for (let i = 0; i < 40; i++) {
    const x = -140 + r() * 92;
    const zz = -50 + r() * 90;
    if (Math.abs(zz - z) < 4 || Math.abs(x + 60) < 9 || Math.hypot(x + 98, zz + 18) < 4) continue;
    L.spawn('tree', (b) => (i % 3 ? buildNarra(b, i + 3) : buildMango(b, i + 3)), { pos: on(x, zz) }, { ...FIXED, group: 'forest', tags: ['tree'] });
  }
  for (let i = 0; i < 8; i++) L.spawn('bamboo', (b) => buildBambooGrove(b, i + 21, 9), { pos: on(-130 + i * 9, 38) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  // Swimmers' steps out of the ravine creek (east side only).
  for (const zz of [-20, 24]) L.spawn('ravine-steps', (b) => {
    b.box(1.4, 3, 2.4, { color: 0x6e665a, pattern: Pattern.brick, r: 0.04 }, { pos: [0, -1.5, 1.2] });
    b.stairs(1.4, 0.32, 0.45, 18, { color: 0x8a8070, pattern: Pattern.cobble });
  }, { pos: [-55.6 + (zz > 0 ? -0.8 : 0.6), -3.9, zz], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, group: 'steps', tags: ['stairs'] });
}

function bigHill(L: LevelBuilder) {
  const y0 = hillFootY();
  L.spawn('hill-stairs', (b) => {
    for (let i = 0; i < HILL_STEPS; i++) if (i < HILL_GAP.from || i > HILL_GAP.to) hillStep(b, i, y0);
  }, {}, { ...FIXED, tags: ['stairs', 'hill_stairs'] });
  // The viewing deck on top.
  L.spawn('deck', (b) => {
    b.box(12, 0.3, 12, { color: 0xd8ccb8, pattern: Pattern.cobble, r: 0.04 }, { pos: [0, 0.15, 0] });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      for (let t = -5.6; t <= 5.6; t += 1.4) if (!(k === 1 && Math.abs(t) < 2.2)) b.box(0.08, 1, 0.08, { color: 0x2f8a5a, r: 0, collide: false }, { pos: [Math.cos(a) * 5.9 - Math.sin(a) * t, 0.8, Math.sin(a) * 5.9 + Math.cos(a) * t] });
    }
    b.cyl(0.2, 3, { color: 0x2f8a5a, bevel: 0.03, radial: 8 }, { pos: [3, 1.6, -3] });
    b.add(S.hipRoof(4, 4, 1.2), { color: 0xc8553d }, { pos: [3, 3.1, -3] });
    b.at({ pos: [-3, 0.3, -3] }, () => buildBabyTarsier(b));
  }, { pos: [BIG_HILL.x, DECK_Y - 0.3, BIG_HILL.z] }, { ...FIXED, tags: ['viewing_deck', 'tarsier'] });
  // Souvenir shop + the stairway postcard at the foot.
  L.spawn('shop', (b) => buildMarketStall(b, 'goods', 6), { pos: on(HILL_STAIRS.x + 9, HILL_STAIRS.z0 + 6), rot: [0, -Math.PI / 2, 0] }, { tags: ['market', 'souvenir'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(HILL_STAIRS.x + 4.6, HILL_STAIRS.z0 + 3), rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-6 + i * 4, HILL_STAIRS.z0 + 8) }, { group: 'props' });
}

function cave(L: LevelBuilder) {
  // A rock outcrop at the foot of a hill, its cave sealed by a boulder (side mission).
  L.spawn('outcrop', (b) => {
    b.box(4, 7, 10, { color: PAL.rock, r: 0.3 }, { pos: [-4, 3.5, 0] });
    b.box(4, 7, 10, { color: PAL.rock, r: 0.3 }, { pos: [4, 3.5, 0] });
    b.box(4.4, 4, 10, { color: PAL.rockDark, r: 0.3 }, { pos: [0, 5, 0] });
    b.box(12, 7, 2, { color: PAL.rock, r: 0.3 }, { pos: [0, 3.5, -6] });
    b.at({ pos: [0, 0, -3] }, () => buildBabyTarsier(b));
  }, { pos: on(60, -12) }, { ...FIXED, tags: ['cave', 'tarsier'] });
  L.spawn('boulder', (b) => b.add(S.blob(1.9, 1, 0.15, 9), { color: PAL.rockDark }, { pos: [0, 1.6, 0], scale: [1.15, 1, 1] }), { pos: on(60, -6.4) }, { tags: ['boulder'] });
}

function countryside(L: LevelBuilder, r: () => number) {
  for (const [x, z] of [[-10, 96], [44, 104], [70, 70]] as const) L.spawn('house', (b) => buildBahayKubo(b, Math.abs(x)), { pos: on(x, z), rot: [0, r() * 3, 0] }, { ...FIXED, group: 'farm', tags: ['house', 'bahay_kubo'] });
  for (let i = 0; i < 12; i++) L.spawn('banana', (b) => buildBanana(b, i + 4), { pos: on(-120 + i * 22, 120 + (i % 2) * 10) }, { group: 'flora', tags: ['tree', 'banana'] });
  for (let i = 0; i < 16; i++) {
    const x = -150 + r() * 300;
    const z = -150 + r() * 300;
    if (ALL_HILLS.some(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) < hr + 3) || (z > MAHOGANY.z - 10 && z < MAHOGANY.z + 10 && x > 18) || x > CREEK.x - 6 || Math.hypot(x - BIG_HILL.x, z - BIG_HILL.z) < BIG_HILL.r + 4 || (x > -70 && x < -50) || Math.abs(z - 44) < 14 || Math.abs(x - CROSSING.x) < 16) continue;
    L.spawn('tree', (b) => buildAcacia(b, i + 9, 0.8), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  }
  for (const [x, z] of [[30, 70], [-4, 60], [36, -30]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'bougainvillea', Math.abs(x), 1.1), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
  for (const [x, z] of [[10, 80], [-20, 20], [30, -40]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.2, Math.abs(x + z), true), { pos: on(x, z) }, { group: 'flora' });
  // Hill name posts (every Chocolate Hill is photographable as 'chocolate_hill').
  ALL_HILLS.forEach(([x, z, rr, h]) => L.spawn('hill-marker', (b) => b.add(S.cone(rr * 0.12, h * 0.05, 6), { color: 0x8a6a3a, collide: false }, { pos: [0, 0, 0] }), { pos: [x, hH(x, z) - 0.3, z] }, { ...FIXED, group: 'hills', tags: ['chocolate_hill'] }));
}

/** A tall, straight mahogany: a clean grey-brown trunk and a high dark crown (they meet over the road). */
function mahogany(b: B, seed: number) {
  const h = 11 + (seed % 3);
  b.cyl(0.38, h, { color: 0x6a5446, bevel: 0.08, radial: 10 }, { pos: [0, h / 2, 0] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + seed;
    b.add(S.blob(2.4, 1, 0.15, seed + i), { color: [0x2f5a28, 0x3a6a30, 0x2a5024][i % 3], collide: false, sway: 0.1 }, { pos: [Math.sin(a) * 2.2, h + 0.4, Math.cos(a) * 2.2], scale: [1.3, 0.6, 1.3] });
  }
}

/** The east: the mahogany tree tunnel, the butterfly garden with the log sample, the creek and the stone church. */
function east(L: LevelBuilder, r: () => number) {
  for (let x = MAHOGANY.x0 + 4; x < MAHOGANY.x1 - 2; x += 5) for (const s of [-1, 1]) L.spawn('mahogany', (b) => mahogany(b, Math.round(x * 7 + s)), { pos: on(x, MAHOGANY.z + s * 4.2) }, { ...FIXED, group: 'mahogany', tags: ['mahogany', 'tree'] });
  // The butterfly garden: a netted frame, flowering shrubs, a sign post.
  L.spawn('garden-frame', (b) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.box(0.14, 3.2, 0.14, { color: 0x3a6a3a, r: 0.02 }, { pos: [Math.sin(a) * 8, 1.6, Math.cos(a) * 8] });
      const a2 = ((i + 1) / 8) * Math.PI * 2;
      const mx = (Math.sin(a) + Math.sin(a2)) * 4;
      const mz = (Math.cos(a) + Math.cos(a2)) * 4;
      b.box(0.06, 0.06, 6.2, { color: 0x3a6a3a, r: 0, collide: false }, { pos: [mx, 3.2, mz], rot: [0, Math.atan2(Math.sin(a2) - Math.sin(a), Math.cos(a2) - Math.cos(a)), 0] });
    }
  }, { pos: on(GARDEN.x, GARDEN.z) }, { ...FIXED, tags: ['butterfly_garden'] });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.3;
    const d = 2 + (i % 3) * 1.8;
    L.spawn('garden-shrub', (b) => (i % 3 === 2 ? buildKalachuchi(b, i + 3) : buildFlowerShrub(b, i % 2 ? 'gumamela' : 'bougainvillea', i + 7, 1.1)), { pos: on(GARDEN.x + Math.sin(a) * d, GARDEN.z + Math.cos(a) * d) }, { group: 'garden', tags: ['flowers', 'butterfly_garden'] });
  }
  // The mahogany log sample on its little rack (photograph it at 3× with the Zoom lens).
  L.spawn('log-sample', (b) => {
    // Flat-topped half log (placed at 3× its top lands just above the ground: a 10.8 m log bridge).
    const L2 = LOG_TABLE.len / 2;
    b.box(LOG_TABLE.len, 0.32, 0.55, { color: 0x8a5a3a, r: 0.12 }, { pos: [0, 0.95, 0] });
    for (const x of [-L2 - 0.005, L2 + 0.005]) b.box(0.02, 0.26, 0.48, { color: 0xc89a6a, r: 0.01, collide: false }, { pos: [x, 0.95, 0] }); // cut ends, flush
    for (const x of [-L2 + 0.4, L2 - 0.4]) b.box(0.14, 0.79, 0.5, { color: 0x5a3e28, r: 0.02 }, { pos: [x, 0.395, 0] });
  }, { pos: [LOG_TABLE.x, 1.0, LOG_TABLE.z] }, { tags: ['mahogany_log', 'log'] });
  // The weir at the creek's mouth (no way round between the river and the creek).
  L.spawn('weir', (b) => {
    b.box(1.6, 8, 18, { color: 0x9a9488, pattern: Pattern.brick, r: 0.06 }, { pos: [0, -1.4, 0] });
  }, { pos: [CREEK.x, 0, CREEK.z0 + 8] }, { ...FIXED, tags: ['weir'] });
  // Broken posts where the creek's old log bridge was.
  for (const s of [-1, 1]) L.spawn('creek-posts', (b) => { for (const z of [-0.8, 0.8]) b.box(0.18, 0.9, 0.18, { color: 0x5a3e28, r: 0.02 }, { pos: [0, 0.45, z] }); }, { pos: on(CREEK.x + s * 4.2, MAHOGANY.z) }, { group: 'props' });
  // The stone church (Baclayon-style) in its yard, coral-stone wall and old trees.
  L.spawn('church', (b) => buildChurch(b), { pos: on(CHURCH.x, CHURCH.z), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['baclayon_church', 'church', 'simbahan'] });
  L.spawn('church-wall', (b) => {
    for (const [x0, z0, x1, z1] of [[128, -4, 154, -4], [128, 32, 154, 32]] as const) b.box(x1 - x0, 1.2, 0.6, { color: 0xd8c8a0, pattern: Pattern.brick, r: 0.06 }, { pos: [(x0 + x1) / 2, 1.6, (z0 + z1) / 2] });
  }, {}, { ...FIXED, tags: ['wall'] });
  for (const [x, z] of [[132, 28], [150, 28], [132, 0]] as const) L.spawn('tree', (b) => buildMango(b, Math.abs(x + z)), { pos: on(x, z) }, { ...FIXED, group: 'churchyard', tags: ['tree'] });
  void r;
}

/** The Loboc floating restaurant raft, moored on the river. */
function lobocRaft(L: LevelBuilder) {
  L.spawn('floating-restaurant', (b) => {
    b.box(12, 0.5, 5, { color: 0x6a5a4a, r: 0.06 }, { pos: [0, 0.25, 0] });
    for (const s of [-1, 1]) b.cyl(0.5, 12, { color: 0x3a6a8a, bevel: 0.06, radial: 10 }, { pos: [0, -0.1, s * 2.1], rot: [0, 0, Math.PI / 2] });
    b.box(11.6, 0.1, 4.6, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [0, 0.55, 0] });
    for (const [x, z] of [[-5.6, -2.2], [5.6, -2.2], [-5.6, 2.2], [5.6, 2.2], [0, -2.2], [0, 2.2]] as const) b.cyl(0.09, 2.4, { color: PAL.bamboo, bevel: 0.02, radial: 6 }, { pos: [x, 1.8, z] });
    b.add(S.hipRoof(12.6, 5.4, 1.4), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 3, 0] });
    for (let i = 0; i < 4; i++) {
      b.box(1.2, 0.08, 0.8, { color: 0xf4ead2, r: 0.02 }, { pos: [-4 + i * 2.6, 1.3, -0.8] });
      b.box(0.1, 0.7, 0.1, { color: PAL.narraDark, r: 0.01 }, { pos: [-4 + i * 2.6, 0.95, -0.8] });
    }
  }, { pos: [-24, WATER_Y, 43.5] }, { ...FIXED, tags: ['floating_restaurant', 'floats', 'loboc'] });
}

/** Tarsi's three hidden relatives (a side mission): baby tarsiers in tree forks around the map. */
function relatives(L: LevelBuilder) {
  for (const [x, z] of [[-72, -32], [58, MAHOGANY.z + 9], [146, 4]] as const)
    L.spawn('relative-tree', (b) => {
      b.cyl(0.32, 3.2, { color: 0x5a3e28, bevel: 0.05, radial: 9 }, { pos: [0, 1.6, 0] });
      b.add(S.blob(2, 1, 0.2, Math.abs(x)), { color: 0x3a7a3a, sway: 0.3, collide: false }, { pos: [0, 4.4, 0] });
      b.box(1.2, 0.18, 0.28, { color: 0x5a3e28, r: 0.04 }, { pos: [0, 1.7, 0.28] });
      b.at({ pos: [0.25, 1.8, 0.33] }, () => buildBabyTarsier(b));
    }, { pos: on(x, z) }, { ...FIXED, tags: ['tarsier_relative', 'tarsier'] });
}

export function buildBohol() {
  const L = new LevelBuilder();
  const r = rng(1988);
  station(L);
  sanctuary(L, r);
  bigHill(L);
  cave(L);
  countryside(L, r);
  east(L, r);
  lobocRaft(L);
  relatives(L);
  return L.pieces;
}

// ---- Staged old photos ----
export function stageBoardwalk(L: LevelBuilder) {
  L.spawn('boardwalk-span', (b) => boardwalkSpan(b, BOARDWALK.gap0 - 0.3, BOARDWALK.gap1 + 0.3), {}, { tags: ['boardwalk'] });
}
export function stageHillStairs(L: LevelBuilder) {
  const y0 = hillFootY();
  L.spawn('hill-stairs-mid', (b) => {
    for (let i = HILL_GAP.from; i <= HILL_GAP.to; i++) hillStep(b, i, y0);
  }, {}, { tags: ['stairs', 'hill_stairs'] });
}

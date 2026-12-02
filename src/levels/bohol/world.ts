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
import { BIG_HILL, BOARDWALK, CROSSING, DECK_Y, HILLS, HILL_FOOT_Y, HILL_GAP, HILL_STAIRS, HILL_STEPS, hH, hillStepZ } from './terrain';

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
    // At 3× from the bank edge, the 6 m toy becomes an 18 m bridge whose deck lies level with the banks.
    buildTable(b, 8, 1.4, 1.2);
    b.at({ pos: [0, 1.2, 3.6] }, () => buildToyBridge(b, 6));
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
    if (HILLS.some(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) < hr + 3) || Math.hypot(x - BIG_HILL.x, z - BIG_HILL.z) < BIG_HILL.r + 4 || (x > -70 && x < -50) || Math.abs(z - 44) < 14 || Math.abs(x - CROSSING.x) < 16) continue;
    L.spawn('tree', (b) => buildAcacia(b, i + 9, 0.8), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  }
  for (const [x, z] of [[30, 70], [-4, 60], [36, -30]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'bougainvillea', Math.abs(x), 1.1), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
  for (const [x, z] of [[10, 80], [-20, 20], [30, -40]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.2, Math.abs(x + z), true), { pos: on(x, z) }, { group: 'flora' });
  // Hill name posts (every Chocolate Hill is photographable as 'chocolate_hill').
  HILLS.forEach(([x, z, rr, h]) => L.spawn('hill-marker', (b) => b.add(S.cone(rr * 0.12, h * 0.05, 6), { color: 0x8a6a3a, collide: false }, { pos: [0, 0, 0] }), { pos: [x, hH(x, z) - 0.3, z] }, { ...FIXED, group: 'hills', tags: ['chocolate_hill'] }));
}

export function buildBohol() {
  const L = new LevelBuilder();
  const r = rng(1988);
  station(L);
  sanctuary(L, r);
  bigHill(L);
  cave(L);
  countryside(L, r);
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

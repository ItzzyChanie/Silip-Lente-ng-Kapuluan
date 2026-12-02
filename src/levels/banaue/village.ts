/**
 * Banaue's builds: the main stone stairway (a flight at every tier riser up
 * the terraces at x = 0, except the two torn out by the landslide), the
 * broken hanging bridge stumps, the irrigation channel's ledge along the
 * cliff (missing a segment), the ridge village of bale houses with its
 * viewpoint and waterfall, farm huts, bulul figures and the pine edges.
 * Gap pieces are staged by the old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPosterStand, buildBench } from '@/models/props';
import { buildBahayKubo } from '@/models/houses';
import { buildPine, buildBambooGrove, buildBoulder, buildBanana } from '@/models/flora';
import { buildHangingBridge } from '@/models/countryside';
import { buildBale, buildBrokenHangingBridge, buildBulul, buildWaterfall } from '@/models/banaue';
import { buildMarketStall } from '@/models/streetProps';
import { FALLS, LEDGE, NOTCH, PLATEAU_Y, SPINE_RISERS, SPINE_X, STEP, TOP, TOP_Y, WATER_Y, YARD, bH, ledgeY, tierY } from './terrain';
import { buildFern } from '@/models/flora';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const on = (x: number, z: number, dy = 0): V3 => [x, bH(x, z) + dy, z];

/** The hanging bridge's span (gap 1): from the south rim to the north rim at x = BRIDGE_X. */
export const BRIDGE = { x: 10, z0: 114, z1: 86 };
export const bridgeY = () => Math.max(bH(BRIDGE.x, BRIDGE.z0 + 1), bH(BRIDGE.x, BRIDGE.z1 - 1)) + 0.02;

/** One stone flight climbing a riser (tier `from` → `from+1`) at z, toward −Z. */
export function riserFlight(b: B, x: number, z: number, from: number, w = 2.6) {
  flightAt(b, x, z, tierY(from) - 0.05, w);
}
/** The same tier-high stone flight with its foot at height y0 (base at z + 3.1, top edge at z − 0.7). */
export function flightAt(b: B, x: number, z: number, y0: number, w = 2.6) {
  const n = 9;
  const rise = STEP / n;
  const run = 0.42;
  for (let i = 0; i < n; i++) {
    const top = y0 + (i + 1) * rise + 0.05;
    const cz = z - 0.7 + (n - 1 - i + 0.5) * run;
    b.box(w, top - y0 + 0.3, run + 0.02, { color: 0x8a8070, pattern: Pattern.cobble, r: 0.02 }, { pos: [x, (top + y0 - 0.3) / 2, cz] });
  }
  for (const s of [-1, 1]) b.add(S.wedge(0.35, STEP + 0.6, n * run + 0.4), { color: 0x6e665a, pattern: Pattern.brick }, { pos: [x + s * (w / 2 + 0.17), y0, z - 0.7 + (n * run) / 2], rot: [0, Math.PI, 0] });
}

/** A ledge segment of the irrigation channel from x0 to x1 (walkway + its support + the water groove). */
export function ledgeSegment(b: B, x0: number, x1: number) {
  for (let x = x0; x < x1 - 1e-6; x += 1) {
    const top = ledgeY(x + 0.5);
    b.box(1, top - TOP_Y + 0.3, LEDGE.w, { color: 0x7a7266, pattern: Pattern.brick, r: 0.02 }, { pos: [x + 0.5, (top + TOP_Y - 0.3) / 2, LEDGE.z] });
    b.box(1, 0.08, 0.35, { color: PAL.water, mat: 'water', r: 0, collide: false, swayFn: () => 0.3 }, { pos: [x + 0.5, top + 0.05, LEDGE.z - LEDGE.w / 2 + 0.2] });
    b.box(1, 0.35, 0.18, { color: 0x6e665a, r: 0.02 }, { pos: [x + 0.5, top + 0.17, LEDGE.z + LEDGE.w / 2 - 0.09] }); // low curb on the drop side
  }
}

function stairway(L: LevelBuilder) {
  // The landslide took the second flight; the first one still climbs, ending in the air (a clear sign of what's missing).
  const skip = new Set([NOTCH.r2.z]);
  L.spawn('stairway', (b) => {
    for (const r of SPINE_RISERS) if (!skip.has(r.z) && r.z > TOP.z1 - 1.5) riserFlight(b, SPINE_X, r.z, r.from);
  }, {}, { ...FIXED, tags: ['stairs', 'hagdan', 'terraces'] });
  // Landslide rubble in the torn-out block.
  L.spawn('landslide', (b) => {
    for (let i = 0; i < 12; i++) b.add(S.blob(0.5 + (i % 3) * 0.3, 0, 0.35, i + 2), { color: i % 2 ? PAL.soil : 0x6e665a }, { pos: [NOTCH.x0 + 1 + (i % 6) * 2.2, tierY(NOTCH.floorTier) + 0.2, NOTCH.z0 + 1 + Math.floor(i / 6) * 2.5] });
  }, {}, { group: 'props', tags: ['landslide'] });
}

function bridge(L: LevelBuilder) {
  L.spawn('bridge-stumps', (b) => buildBrokenHangingBridge(b, BRIDGE.z0 - BRIDGE.z1, 1.8), { pos: [BRIDGE.x, bridgeY(), BRIDGE.z0] }, { ...FIXED, tags: ['ruins'] });
  // The old photo of the bridge at the carver's stall by the path.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(15, 122), rot: [0, -Math.PI / 2, 0] }, FIXED);
  L.spawn('carver-stall', (b) => buildMarketStall(b, 'goods', 5), { pos: on(18, 128), rot: [0, -Math.PI / 2, 0] }, { tags: ['market', 'souvenir'] });
  // Swimmers' steps out of the gorge on the south side only.
  L.spawn('gorge-steps', (b) => {
    b.box(1.6, 7, 4, { color: 0x6e665a, pattern: Pattern.brick, r: 0.04 }, { pos: [0, WATER_Y - 3, 2] });
    b.stairs(1.6, 0.33, 0.45, 20, { color: 0x8a8070, pattern: Pattern.cobble });
  }, { pos: [-24, WATER_Y - 0.6, 107.5] }, { ...FIXED, tags: ['stairs'] });
}

function ledge(L: LevelBuilder) {
  L.spawn('ledge', (b) => {
    ledgeSegment(b, LEDGE.x0, LEDGE.gap0);
    ledgeSegment(b, LEDGE.gap1, LEDGE.x1);
    // Landing on the plateau edge.
    b.box(5, PLATEAU_Y - TOP_Y + 0.3, 4, { color: 0x7a7266, pattern: Pattern.brick, r: 0.04 }, { pos: [LEDGE.x1 + 2.4, (PLATEAU_Y + TOP_Y - 0.3) / 2, LEDGE.z - 1] });
  }, {}, { ...FIXED, tags: ['patubig', 'channel', 'ledge'] });
  // The elder's hut and the channel's old photo on the top tier.
  L.spawn('hut', (b) => buildBale(b, 4), { pos: [-24, TOP_Y, -59], rot: [0, 0, 0] }, { ...FIXED, tags: ['bale', 'house'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [-16, TOP_Y, -58], rot: [0, -Math.PI / 2, 0] }, FIXED);
}

function village(L: LevelBuilder, r: () => number) {
  const P = PLATEAU_Y;
  const bales: [number, number][] = [[-50, -86], [-38, -92], [-24, -88], [-10, -96], [6, -90], [22, -96], [-44, -108], [-28, -112], [-12, -116], [12, -112]];
  bales.forEach(([x, z], i) => L.spawn('bale', (b) => buildBale(b, i), { pos: [x, P, z], rot: [0, r() * 0.6 - 0.3, 0] }, { ...FIXED, group: 'bales', tags: ['bale', 'house', 'ifugao'] }));
  // The viewpoint over the terraces (benches + rail).
  L.spawn('viewpoint', (b) => {
    b.box(14, 0.25, 4, { color: 0x9a8a72, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.12, 0] });
    for (let x = -6.6; x <= 6.6; x += 1.1) b.box(0.08, 1, 0.08, { color: PAL.narraDark, r: 0.01 }, { pos: [x, 0.6, 1.9] });
    b.box(14, 0.08, 0.1, { color: PAL.narraDark, r: 0.01 }, { pos: [0, 1.1, 1.9] });
  }, { pos: [-10, P, -71] }, { ...FIXED, tags: ['viewpoint'] });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: [-15 + i * 5, P + 0.25, -72.2] }, { group: 'props' });
  // The waterfall down the cliff band (west).
  L.spawn('waterfall', (b) => buildWaterfall(b, 5, PLATEAU_Y - TOP_Y), { pos: [-52, TOP_Y, -66.2] }, { ...FIXED, tags: ['waterfall', 'talon', 'has_water'] });
  // Pines on the ridge and down the far edges.
  for (let i = 0; i < 22; i++) L.spawn('pine', (b) => buildPine(b, Math.abs(i * 7), 8 + r() * 5), { pos: [-150 + i * 14 + r() * 6, P, -140 - r() * 60] }, { group: 'flora', tags: ['tree', 'pine'] });
  for (let i = 0; i < 10; i++) L.spawn('pine', (b) => buildPine(b, i + 50, 7 + r() * 4), { pos: on(-148 + (i % 2) * 6, -60 + i * 16) }, { group: 'flora', tags: ['tree', 'pine'] });
  for (let i = 0; i < 10; i++) L.spawn('pine', (b) => buildPine(b, i + 70, 7 + r() * 4), { pos: on(148 - (i % 2) * 6, -60 + i * 16) }, { group: 'flora', tags: ['tree', 'pine'] });
}

function farm(L: LevelBuilder, r: () => number) {
  // Huts on a few tiers, and the terrace photo at Aling Pining's hut (the tier below the landslide).
  const zHut = NOTCH.viewZ - 1.6;
  L.spawn('hut', (b) => buildBahayKubo(b, 3), { pos: on(16, zHut), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['bahay_kubo', 'house'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [6, bH(6, zHut), zHut], rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (const [x, z] of [[-40, 60], [44, 30], [-30, -10], [50, -30]] as const) L.spawn('hut', (b) => buildBale(b, Math.abs(x)), { pos: on(x, z), rot: [0, r() * 3, 0] }, { ...FIXED, group: 'huts', tags: ['bale', 'house'] });
  // Bulul guardians watching over the fields (side mission).
  for (const [x, z] of [[-12, 70], [30, 4], [-22, -40]] as const) L.spawn('bulul', (b) => buildBulul(b), { pos: on(x, z), rot: [0, Math.PI, 0] }, { tags: ['bulul'] });
  // South bank: village of the start, bamboo, bananas.
  for (const [x, z] of [[-30, 130], [40, 136], [-60, 140]] as const) L.spawn('house', (b) => buildBahayKubo(b, Math.abs(x)), { pos: on(x, z), rot: [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, { ...FIXED, group: 'farm', tags: ['house', 'bahay_kubo'] });
  for (let i = 0; i < 8; i++) L.spawn('banana', (b) => buildBanana(b, i + 2), { pos: on(-120 + i * 32, 124 + (i % 2) * 8) }, { group: 'flora', tags: ['tree', 'banana'] });
  for (let i = 0; i < 6; i++) if (-140 + i * 56 < 96) L.spawn('bamboo', (b) => buildBambooGrove(b, i + 4, 10), { pos: on(-140 + i * 56, 152) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (const [x, z] of [[-30, 118], [50, 120], [-90, 116]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.3, Math.abs(x), true), { pos: on(x, z) }, { group: 'flora' });
}

/** Manong Lito's raised woodcarving workshop, the hidden falls valley, and the crafts market. */
function southExtras(L: LevelBuilder, r: () => number) {
  // The workshop on a stone platform one tier high; its stair is the same as the terraces' flights.
  const top = YARD.y + STEP;
  L.spawn('ukitan', (b) => {
    b.box(8, STEP, 6, { color: 0x7a7266, pattern: Pattern.brick, r: 0.06 }, { pos: [0, YARD.y + STEP / 2, YARD.face - 3] });
    for (const [x, z] of [[-3.6, -0.4], [3.6, -0.4], [-3.6, -5.6], [3.6, -5.6]] as const) b.cyl(0.14, 2.8, { color: 0x5a3e28, bevel: 0.03, radial: 8 }, { pos: [x, top + 1.4, YARD.face + z] });
    b.add(S.hipRoof(9, 7, 2.2), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, top + 2.8, YARD.face - 3] });
    b.box(3, 0.9, 1.1, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [1.5, top + 0.45, YARD.face - 3.6] });
  }, { pos: [YARD.x, 0, 0] }, { ...FIXED, tags: ['ukitan', 'woodcarving'] });
  L.spawn('ukitan-stairs', (b) => flightAt(b, YARD.x, YARD.face + 0.7, YARD.y - 0.05), {}, { ...FIXED, tags: ['stairs', 'carver_stairs', 'hagdang_bato'] });
  for (const [dx, dz] of [[-2.5, -1.2], [-1.6, -1.2], [2.6, -4.6]] as const) L.spawn('bulul-carving', (b) => buildBulul(b), { pos: [YARD.x + dx, top, YARD.face + dz], rot: [0, Math.PI, 0] }, { group: 'carvings', tags: ['bulul_carving', 'woodcarving'] });

  // The crafts market (baskets, woven cloth, carvings) by the start.
  for (let i = 0; i < 3; i++) L.spawn('stall', (b) => buildMarketStall(b, 'goods', i + 7), { pos: on(-22 - i * 8, 138), rot: [0, Math.PI, 0] }, { tags: ['market', 'basket', 'souvenir'] });
  L.spawn('baskets', (b) => {
    for (let i = 0; i < 8; i++) {
      const x = (i % 4) * 1.1;
      const z = Math.floor(i / 4) * 1.1;
      b.cyl(0.42 - (i % 3) * 0.06, 0.55 + (i % 2) * 0.25, { color: [0xc8a060, 0xa88048, 0xd8b878][i % 3], bevel: 0.05, radial: 12 }, { pos: [x, 0.3, z] });
      b.cyl(0.44 - (i % 3) * 0.06, 0.06, { color: 0x6a4a2a, bevel: 0.02, radial: 12 }, { pos: [x, 0.6 + (i % 2) * 0.25, z] });
    }
  }, { pos: on(-40, 134) }, { tags: ['basket', 'market'] });

  // The hidden falls: a cliff-walled valley above a tier-high face, the falls and the plunge pool.
  const { x0, x1, z0, z1, shelfY } = FALLS;
  L.spawn('falls-cliffs', (b) => {
    const h = shelfY + 12;
    b.box(3, h, z1 - z0 + 6, { color: 0x6e665a, r: 0.4 }, { pos: [x0 - 1.5, h / 2 - 1, (z0 + z1) / 2 + 1] });
    b.box(3, h, z1 - z0 + 6, { color: 0x6e665a, r: 0.4 }, { pos: [x1 + 1.5, h / 2 - 1, (z0 + z1) / 2 + 1] });
    b.box(x1 - x0 + 6, h + 4, 4, { color: 0x5e584e, r: 0.4 }, { pos: [(x0 + x1) / 2, (h + 4) / 2 - 1, z1 + 2] });
    for (let i = 0; i < 10; i++) b.add(S.blob(1.6, 1, 0.3, i + 80), { color: i % 2 ? 0x4f8a3a : 0x3f7a32, sway: 0.1, collide: false }, { pos: [x0 - 1.5 + (i % 2) * (x1 - x0 + 3), h - 0.5, z0 + 2 + Math.floor(i / 2) * 5] });
  }, {}, { flags: { anchored: true, photographable: false }, tags: ['cliff'] });
  L.spawn('hidden-falls', (b) => buildWaterfall(b, 4, 15.4, false), { pos: [FALLS.pool.x, FALLS.waterY - 0.3, z1 - 0.1] }, { ...FIXED, tags: ['hidden_falls', 'waterfall', 'talon', 'has_water'] });
  for (let i = 0; i < 9; i++) L.spawn('fern', (b) => buildFern(b, i + 3), { pos: [x0 + 3 + r() * (x1 - x0 - 6), shelfY, z0 + 2 + r() * 6] }, { group: 'falls-flora', tags: ['fern'] });
  for (const [x, z] of [[x0 + 4, z1 - 5], [x1 - 4, z1 - 4], [x0 + 6, z0 + 4]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.4, Math.abs(x + z), true), { pos: [x, shelfY, z] }, { group: 'falls-flora' });
}

export function buildBanaue() {
  const L = new LevelBuilder();
  const r = rng(2000);
  stairway(L);
  bridge(L);
  ledge(L);
  village(L, r);
  farm(L, r);
  southExtras(L, r);
  return L.pieces;
}

// ---- Staged old photos (WORLD coordinates) ----

/** The hanging bridge across the gorge, as it hung before the storm. */
export function stageHangingBridge(L: LevelBuilder) {
  L.spawn('hanging-bridge', (b) => buildHangingBridge(b, BRIDGE.z0 - BRIDGE.z1, 1.8), { pos: [BRIDGE.x, bridgeY(), BRIDGE.z0] }, { tags: ['hanging_bridge', 'has_bridge', 'bridge'] });
}

/** The block of two tiers the landslide took (both paddies + their stone flights). */
export function stageTerrace(L: LevelBuilder) {
  const { x0, x1, z0, z1, r1, r2 } = NOTCH;
  L.spawn('terrace-block', (b) => {
    const floor = tierY(NOTCH.floorTier) - 3;
    // Tier r1.to between the two risers, tier r2.to beyond the second one.
    const midTop = tierY(r1.to);
    const hiTop = tierY(r2.to);
    b.box(x1 - x0, midTop - floor, r1.z - r2.z + 0.2, { color: 0x7a6248, pattern: Pattern.brick, r: 0.02 }, { pos: [(x0 + x1) / 2, (midTop + floor) / 2, (r1.z + r2.z) / 2] });
    b.box(x1 - x0, hiTop - floor, r2.z - z0 + 0.2, { color: 0x7a6248, pattern: Pattern.brick, r: 0.02 }, { pos: [(x0 + x1) / 2, (hiTop + floor) / 2, (r2.z + z0) / 2] });
    b.box(x1 - x0, 0.06, r1.z - r2.z, { color: 0x8aa84a, pattern: Pattern.grass, r: 0, collide: false }, { pos: [(x0 + x1) / 2, midTop + 0.03, (r1.z + r2.z) / 2] });
    riserFlight(b, SPINE_X, r2.z, r2.from);
    void z1;
  }, {}, { tags: ['terraces', 'palayan'] });
}

/** The missing segment of the irrigation channel's ledge. */
export function stageLedge(L: LevelBuilder) {
  L.spawn('ledge-mid', (b) => ledgeSegment(b, LEDGE.gap0, LEDGE.gap1), {}, { tags: ['patubig', 'channel', 'ledge'] });
}

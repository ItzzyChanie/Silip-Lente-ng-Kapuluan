/**
 * Vigan's buildings and props. Calle Crisologo is the only way from the river
 * to the plaza: two closed blocks of attached bahay na bato line it, walled
 * off from the river bank at both ends. Gap pieces (the kalesa bridge, the
 * torn-out stretch of street, the middle of the Bantay stairway) are NOT built
 * here: their old photos stage them (see stage* below) and the player restores them.
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildRowHouses, buildCasaManila } from '@/models/colonialTown';
import { buildBahayKubo, buildConcreteHouse, buildBahayNaBato } from '@/models/houses';
import { buildMarketStall, buildGasLamp, buildFoodCart, buildBambooFence, buildWaitingShed } from '@/models/streetProps';
import { buildAcacia, buildBambooGrove, buildBanana, buildBoulder, buildFlowerShrub, buildKalachuchi, buildMango, buildTobacco } from '@/models/flora';
import { buildBench, buildPosterStand } from '@/models/props';
import { buildPalm } from '@/models/nature';
import { buildParkedKalesa, buildStoneBridge } from '@/models/heritage';
import { buildWall } from '@/models/structures';
import { buildAbelLoom, buildAbelRack, buildBantayTower, buildBurnayJars, buildBurnayKiln, buildBambooBridge, buildEmpanadaKiosk, buildLongFountain, buildMirador, buildOctBelfry, buildTobaccoBarn, buildViganCathedral } from '@/models/vigan';
import { CANAL, CRISOLOGO, DITCH, HILL, HILL_TOP, STAIRS, STREET_GAP, vH } from './terrain';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
const on = (x: number, z: number, dy = 0): V3 => [x, vH(x, z) + dy, z];

/** Bantay stairway: step i (0 = bottom) and which steps are missing (gap 3). */
export const STAIR_STEPS = Math.ceil((HILL_TOP - 0.05) / STAIRS.stepH);
export const STAIR_GAP = { from: 18, to: 31 };
export const stairFootY = () => vH(STAIRS.x, STAIRS.z0);
export const stepZ = (i: number) => STAIRS.z0 - (i + 0.5) * STAIRS.stepD;

/** Rows of attached houses: [A, B, depth] (fronts along A→B, facing (−uz, ux)). */
const ROWS: [[number, number], [number, number], number][] = [
  // West block.
  [[-46, 56], [-6.5, 56], 10],
  [[-6.5, 46], [-6.5, -26], 10],
  [[-6.5, -36], [-46, -36], 10],
  [[-46, -26], [-46, 46], 9],
  // East block.
  [[6.5, 56], [46, 56], 10],
  [[6.5, -26], [6.5, 46], 10],
  [[46, -36], [6.5, -36], 10],
  [[46, 46], [46, -26], 9],
];

function rows(L: LevelBuilder) {
  ROWS.forEach(([[ax, az], [bx, bz], d], i) => {
    const len = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / len;
    const uz = (bz - az) / len;
    const yaw = Math.atan2(-uz, ux);
    let y = Infinity;
    for (let t = 0; t <= len; t += 4) for (const k of [0, d]) y = Math.min(y, vH(ax + ux * t + uz * k, az + uz * t - ux * k));
    // Crisologo's own rows get a strong ground; the torn stretch leaves their fronts on the edge of the void.
    L.spawn('row', (b) => buildRowHouses(b, len, d, i + 41), { pos: [ax, Math.max(y, -0.4) - 0.05, az], rot: [0, yaw, 0] }, { ...FIXED, group: 'rows', tags: ['bahay_na_bato', 'house', 'crisologo'] });
  });
  // Stone walls closing the river bank at both ends of the town (old warehouses' walls).
  for (const s of [-1, 1]) L.spawn('bodega-wall', (b) => buildWall(b, 18, 8, 1), { pos: [s * 47, -3.5, 45], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['wall'] });
}

function crisologo(L: LevelBuilder) {
  // Cobbled street (the terrain paints cobbles; a slightly raised walk + gas lamps + kalesas).
  for (const z of [-30, -14, 18, 34, 50]) for (const s of [-1, 1]) L.spawn('lamp', (b) => buildGasLamp(b), { pos: on(s * 5.6, z) }, { group: 'lamps', tags: ['has_light'] });
  L.spawn('kalesa', (b) => buildParkedKalesa(b), { pos: on(-2.6, 30), rot: [0, Math.PI, 0] }, { group: 'kalesas', tags: ['kalesa'] });
  // The street's old photo, on a stand by the antique shop.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(5.6, 22), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // Rubble at the edges of the torn-out stretch.
  for (const z of [STREET_GAP.z0 - 0.6, STREET_GAP.z1 + 0.6])
    L.spawn('rubble', (b) => {
      for (let i = 0; i < 7; i++) b.add(S.blob(0.35 + (i % 3) * 0.15, 0, 0.25, i + z), { color: i % 2 ? PAL.cobble : PAL.stoneDark }, { pos: [-4 + i * 1.3, 0.1, 0] });
    }, { pos: [0, 0.05, z] }, { group: 'props' });
}

function plaza(L: LevelBuilder) {
  // Plaza Salcedo: the long fountain, trees, benches, lamps.
  L.spawn('fountain', (b) => buildLongFountain(b, 34), { pos: on(0, -60, 0.05) }, { ...FIXED, tags: ['fountain', 'plaza_salcedo', 'has_water'] });
  for (const x of [-26, -14, 14, 26]) for (const z of [-50, -70]) L.spawn('tree', (b) => buildAcacia(b, Math.abs(x * z), 0.65), { pos: on(x, z) }, { ...FIXED, group: 'flora', tags: ['tree'] });
  for (let i = 0; i < 6; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-20 + i * 8, -54), rot: [0, Math.PI, 0] }, { group: 'plaza-props' });
  for (let i = 0; i < 6; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-20 + i * 8, -66) }, { group: 'plaza-props' });
  for (const [x, z] of [[-32, -46], [32, -46], [-32, -74], [32, -74], [0, -46], [0, -74]] as const) L.spawn('lamp', (b) => buildGasLamp(b), { pos: on(x, z) }, { group: 'lamps', tags: ['has_light'] });
  // Kalesa stand (the tour starts here).
  for (const [x, z] of [[-30, -52], [-30, -57]] as const) L.spawn('kalesa', (b) => buildParkedKalesa(b), { pos: on(x, z), rot: [0, Math.PI / 2, 0] }, { group: 'kalesas', tags: ['kalesa'] });
  // St. Paul Cathedral + its belfry, across the road.
  L.spawn('cathedral', (b) => buildViganCathedral(b, 24, 30), { pos: on(-10, -84) }, { ...FIXED, tags: ['cathedral', 'church', 'simbahan'] });
  L.spawn('belfry', (b) => buildOctBelfry(b, 24), { pos: on(18, -92) }, { ...FIXED, tags: ['belfry', 'kampanaryo'] });
  // Plaza Burgos: the empanadahan.
  for (let i = 0; i < 4; i++) L.spawn('kiosk', (b) => buildEmpanadaKiosk(b), { pos: on(-106 + i * 7, -54) , rot: [0, Math.PI, 0] }, { group: 'kiosks', tags: ['empanada', 'market'] });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-104 + i * 9, -66) }, { group: 'plaza-props' });
  L.spawn('food-cart', (b) => buildFoodCart(b, 'sorbetes'), { pos: on(-86, -70), rot: [0, -0.6, 0] }, { group: 'plaza-props', tags: ['street_food'] });
  for (const [x, z] of [[-110, -74], [-82, -74]] as const) L.spawn('tree', (b) => buildMango(b, Math.abs(x)), { pos: on(x, z) }, { ...FIXED, group: 'flora', tags: ['tree'] });
}

function bantay(L: LevelBuilder) {
  // The mesa top: the brick bell tower, a little chapel bell, flowers.
  L.spawn('bantay-tower', (b) => buildBantayTower(b, 20), { pos: [HILL.x - 7, HILL_TOP, HILL.z - 4] }, { ...FIXED, tags: ['bantay_tower', 'tower'] });
  for (const [x, z] of [[HILL.x + 9, HILL.z - 8], [HILL.x - 12, HILL.z + 6]] as const) L.spawn('tree', (b) => buildAcacia(b, Math.abs(z), 0.6), { pos: [x, HILL_TOP, z] }, { ...FIXED, group: 'flora', tags: ['tree'] });
  for (const [x, z] of [[HILL.x + 4, HILL.z + 10], [HILL.x - 4, HILL.z + 11]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'bougainvillea', Math.abs(x), 1.1), { pos: [x, HILL_TOP, z] }, { group: 'flora', tags: ['flowers'] });
  // The stairway: each step a solid block from the ground; the middle is missing (gap 3).
  const y0 = stairFootY();
  L.spawn('bantay-stairs', (b) => {
    for (let i = 0; i < STAIR_STEPS; i++) {
      if (i >= STAIR_GAP.from && i <= STAIR_GAP.to) continue;
      stairStep(b, i, y0);
    }
    // The landing at the top, flush with the mesa.
    b.box(STAIRS.w + 1.6, HILL_TOP - y0, 4, { color: 0x9a8466, pattern: Pattern.brick, r: 0.04 }, { pos: [STAIRS.x, y0 + (HILL_TOP - y0) / 2 - 0.02, stepZ(STAIR_STEPS - 1) - 2.2] });
  }, {}, { ...FIXED, tags: ['stairs', 'bantay_stairs'] });
  // Rubble where the middle collapsed.
  L.spawn('stair-rubble', (b) => {
    for (let i = 0; i < 9; i++) b.add(S.blob(0.45 + (i % 3) * 0.2, 0, 0.3, i + 3), { color: i % 2 ? 0x9a8466 : 0x7a6a56 }, { pos: [STAIRS.x - 1.6 + (i % 4), y0 + 0.3, stepZ(STAIR_GAP.from) - 1 - (i % 5) * 1.2] });
  }, {}, { group: 'props' });
  // Souvenir stall + the postcard at the foot of the stairs.
  L.spawn('stall', (b) => buildMarketStall(b, 'goods', 3), { pos: on(54, -104), rot: [0, -Math.PI / 2, 0] }, { tags: ['market', 'souvenir'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(50.6, -108), rot: [0, -Math.PI / 2, 0] }, FIXED);
}

/** One stair step (with its side parapets), solid down to the ground. Steps rise toward −Z. */
export function stairStep(b: ModelBuilder2, i: number, y0: number) {
  const top = y0 + (i + 1) * STAIRS.stepH;
  const z = stepZ(i);
  b.box(STAIRS.w, top - y0, STAIRS.stepD + 0.02, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.02 }, { pos: [STAIRS.x, y0 + (top - y0) / 2, z] });
  for (const s of [-1, 1]) b.box(0.45, top - y0 + 0.9, STAIRS.stepD + 0.02, { color: 0x9a8466, pattern: Pattern.brick, r: 0.02 }, { pos: [STAIRS.x + s * (STAIRS.w / 2 + 0.22), y0 + (top - y0 + 0.9) / 2, z] });
}
type ModelBuilder2 = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];

function outskirts(L: LevelBuilder, r: () => number) {
  // The Pagburnayan (pottery yard) west of town.
  L.spawn('kiln', (b) => buildBurnayKiln(b, 14), { pos: on(-100, 10), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['burnay_kiln', 'pagburnayan'] });
  for (const [x, z, n] of [[-88, -4, 7], [-92, 18, 6], [-104, -10, 8], [-84, 8, 5]] as const) L.spawn('jars', (b) => buildBurnayJars(b, n, Math.abs(x + z)), { pos: on(x, z) }, { ...FIXED, group: 'jars', tags: ['burnay'] });
  L.spawn('shed', (b) => {
    for (const [x, z] of [[-3, -2], [3, -2], [-3, 2], [3, 2]] as const) b.cyl(0.12, 3, { color: PAL.bamboo, bevel: 0.03, radial: 8 }, { pos: [x, 1.5, z] });
    b.add(S.hipRoof(7.4, 5.4, 1.2), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 3, 0] });
    b.box(3, 0.9, 1.2, { color: PAL.narra, r: 0.04 }, { pos: [0, 0.45, 0] });
  }, { pos: on(-88, 18) }, { ...FIXED, tags: ['pagburnayan'] });
  // The mansion east of town (Syquia-style) and its garden.
  L.spawn('mansion', (b) => buildCasaManila(b, 20, 11), { pos: on(92, 10), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['mansion', 'syquia_mansion', 'bahay_na_bato'] });
  for (const [x, z] of [[84, -2], [84, 22]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'gumamela', Math.abs(z), 1.2), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
  // Houses along the outer lanes (outside the closed blocks).
  for (let i = 0; i < 6; i++) L.spawn('house', (b) => buildBahayNaBato(b, i + 5, 9, 8), { pos: on(-62, -28 + i * 12), rot: [0, Math.PI / 2, 0] }, { ...FIXED, group: 'outer', tags: ['house', 'bahay_na_bato'] });
  for (let i = 0; i < 4; i++) L.spawn('house', (b) => buildConcreteHouse(b, i + 9, 2, 7, 7), { pos: on(62, -26 + i * 11), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, group: 'outer', tags: ['house'] });
  // South of the river: farmhouses, banana and palms, the tricycle shed, the poster of Lola's photo.
  for (const [x, z, k] of [[-40, 100, 0], [-60, 124, 1], [40, 102, 0], [64, 128, 1], [-24, 136, 1], [28, 140, 0]] as const) L.spawn('farmhouse', (b) => (k ? buildBahayKubo(b, Math.abs(x)) : buildConcreteHouse(b, Math.abs(z), 1, 6, 6)), { pos: on(x, z), rot: [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, { ...FIXED, group: 'farm', tags: ['house'] });
  L.spawn('waiting-shed', (b) => buildWaitingShed(b), { pos: on(8, 118), rot: [0, -Math.PI / 2, 0] }, { tags: ['waiting_shed'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(7, 94), rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (let i = 0; i < 16; i++) {
    const x = -150 + i * 20 + r() * 6;
    const z = 150 + r() * 14;
    L.spawn('palm', (b) => buildPalm(b, 6 + r() * 3, i + 7), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  for (let i = 0; i < 10; i++) L.spawn('banana', (b) => buildBanana(b, i + 3), { pos: on(-120 + i * 26, 92 + (i % 2) * 6) }, { group: 'flora', tags: ['tree', 'banana'] });
  // Edges: bamboo groves and fences (the town's outer limits).
  for (let i = 0; i < 14; i++) L.spawn('bamboo', (b) => buildBambooGrove(b, i + 11, 10), { pos: on(-150 + (i % 2) * 6, -180 + i * 25) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (let i = 0; i < 14; i++) L.spawn('bamboo', (b) => buildBambooGrove(b, i + 31, 10), { pos: on(150 - (i % 2) * 6, -180 + i * 25) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (let i = 0; i < 12; i++) L.spawn('fence', (b) => buildBambooFence(b, 12), { pos: on(-150 + i * 26, -192, -0.25) }, { group: 'fences' });
  for (const [x, z] of [[-30, 104], [30, 112], [-100, 130], [110, 120]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.2, Math.abs(x), true), { pos: on(x, z) }, { group: 'flora' });
}

/** The new areas: the abel weaving house, kalachuchi trees, the tobacco fields and barn, the riverside mirador. */
export const ABELAN = { x: -80, z: 40 };
export const MIRADOR = { x: 66, z: 50, top: 6 };
export const TOBACCO = { x0: -150, x1: -98, z0: 88, z1: 112 };
function heritageExtras(L: LevelBuilder, r: () => number) {
  // Abelan ni Manang Loleng: an open weaving shed with two looms and blankets on display.
  L.spawn('abelan', (b) => {
    for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3]] as const) b.cyl(0.14, 3.2, { color: 0x6a4a32, bevel: 0.03, radial: 8 }, { pos: [x, 1.6, z] });
    b.add(S.hipRoof(9.6, 7.6, 1.8), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 3.2, 0] });
    b.box(8.4, 0.12, 6.4, { color: 0xb89a6a, pattern: Pattern.planks, r: 0.02 }, { pos: [0, 0.06, 0] });
  }, { pos: on(ABELAN.x, ABELAN.z) }, { ...FIXED, tags: ['abelan', 'weaving'] });
  for (const [dx, dz] of [[-2, -0.5], [2, -0.5]] as const) L.spawn('loom', (b) => buildAbelLoom(b), { pos: on(ABELAN.x + dx, ABELAN.z + dz, 0.12) }, { ...FIXED, tags: ['abel_loom', 'abel'] });
  L.spawn('abel-rack', (b) => buildAbelRack(b), { pos: on(ABELAN.x, ABELAN.z + 5.6), rot: [0, 0, 0] }, { ...FIXED, tags: ['abel'] });
  // Kalachuchi trees around the plazas, the cathedral yard and the mansion.
  for (const [x, z] of [[-38, -48], [38, -48], [-38, -72], [38, -72], [-114, -58], [-80, -56], [84, 34], [-28, -96], [8, -100]] as const)
    L.spawn('kalachuchi', (b) => buildKalachuchi(b, Math.abs(x * 3 + z)), { pos: on(x, z) }, { group: 'flora', tags: ['kalachuchi', 'tree', 'flowers'] });
  // Tobacco fields across the river (west) and the drying barn.
  for (let fx = TOBACCO.x0; fx + 12 <= TOBACCO.x1; fx += 13) for (let fz = TOBACCO.z0; fz + 11 <= TOBACCO.z1; fz += 12) {
    const cx = fx + 6;
    const cz = fz + 5.5;
    L.spawn('tobacco', (b) => {
      for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) buildTobacco(b, Math.round(cx * 10 + i * 7 + k), -5 + i * 2.5 + (r() - 0.5) * 0.3, -4.5 + k * 3 + (r() - 0.5) * 0.3);
    }, { pos: on(cx, cz) }, { group: 'tobacco', tags: ['tobacco', 'tabako'] });
  }
  L.spawn('tobacco-barn', (b) => buildTobaccoBarn(b), { pos: on(-122, 122), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['tobacco_barn', 'tabako'] });
  // The farm ditch's intact bamboo footbridge (photograph it to cross the canal), and the canal's broken bridge posts.
  const dy = Math.max(vH(DITCH.x - 4, DITCH.crossZ), vH(DITCH.x + 4, DITCH.crossZ));
  L.spawn('bamboo-bridge', (b) => buildBambooBridge(b, 9, 1.8), { pos: [DITCH.x, dy, DITCH.crossZ] }, { ...FIXED, tags: ['bamboo_bridge', 'bridge'] });
  // The canal's intake (a concrete sluice gate between the river bank and the canal: no way round).
  L.spawn('sluice-gate', (b) => {
    const gy = Math.min(vH(CANAL.x - 6, CANAL.gateZ), vH(CANAL.x + 6, CANAL.gateZ), vH(CANAL.x, CANAL.gateZ)) - 1.5;
    const top = 3.2;
    // A solid headwork block over the canal's end (hides the channel's end and the water's end).
    b.box(14, top - gy, 5, { color: 0xb0aca4, r: 0.06 }, { pos: [0, (top + gy) / 2, -1.9] });
    b.add(S.prism(14.4, 0.8, 5.4), { color: 0x8a8680 }, { pos: [0, top, -1.9] });
    for (const x of [-2.4, 2.4]) b.box(0.4, 1.4, 1.3, { color: 0x6a6a72, r: 0.04 }, { pos: [x, top + 0.2, 0] });
    b.cyl(0.35, 0.18, { color: 0x6a4a32, bevel: 0.03, radial: 12 }, { pos: [0, top + 0.9, 0.75], rot: [Math.PI / 2, 0, 0] });
    // Wing wall from the gate down the bank into the river (closes the bank path round the canal).
    b.box(1.2, top + 5.5, 10, { color: 0xb0aca4, r: 0.06 }, { pos: [0, (top - 5.5) / 2, -5.4] });
  }, { pos: [CANAL.x, 0, CANAL.gateZ] }, { ...FIXED, tags: ['sluice_gate', 'canal'] });
  for (const s of [-1, 1]) L.spawn('canal-posts', (b) => {
    for (const z of [-0.9, 0.9]) b.cyl(0.07, 0.8, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [0, 0.4, z] });
  }, { pos: on(CANAL.x + s * (CANAL.w / 2 + 1.4), CANAL.crossZ) }, { group: 'props', tags: ['bamboo'] });
  // The riverside mirador (a viewpoint over the river and Calle Crisologo).
  L.spawn('mirador', (b) => buildMirador(b), { pos: on(MIRADOR.x, MIRADOR.z) }, { ...FIXED, tags: ['mirador', 'tower'] });
}

export function buildVigan() {
  const L = new LevelBuilder();
  const r = rng(1572);
  rows(L);
  crisologo(L);
  plaza(L);
  bantay(L);
  outskirts(L, r);
  heritageExtras(L, r);
  return L.pieces;
}

// ---- Staged old photos for the three gaps (staged in WORLD coordinates) ----

/** Lola's photo (1958): the kalesa bridge over the river, as it stood. */
export function stageViganBridge(L: LevelBuilder) {
  const y = Math.max(vH(0, 86), vH(0, 54)) + 0.05;
  L.spawn('kalesa-bridge', (b) => buildStoneBridge(b, 32, 9), { pos: [0, y, 86] }, { tags: ['kalesa_bridge', 'has_bridge', 'bridge'] });
}

/** The torn-out stretch of Calle Crisologo (cobbles and sidewalks, solid down into the void). */
export function stageCrisologo(L: LevelBuilder) {
  const w = CRISOLOGO.x1 - CRISOLOGO.x0 + 4;
  const d = STREET_GAP.z1 - STREET_GAP.z0 + 3.2; // overlap the void's rasterized edges (1.25 m terrain cells)
  L.spawn('calle', (b) => {
    b.box(w, 2, d, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.02 }, { pos: [0, -0.95, (STREET_GAP.z0 + STREET_GAP.z1) / 2] });
    b.box(w, 8, d, { color: 0x8a7a66, pattern: Pattern.brick, r: 0.02 }, { pos: [0, -6, (STREET_GAP.z0 + STREET_GAP.z1) / 2] });
  }, {}, { tags: ['calle_crisologo', 'street'] });
}

/** The middle of the Bantay stairway (steps + parapets), as it stood. */
export function stageBantayStairs(L: LevelBuilder) {
  const y0 = stairFootY();
  L.spawn('bantay-stairs-mid', (b) => {
    for (let i = STAIR_GAP.from; i <= STAIR_GAP.to; i++) stairStep(b, i, y0);
  }, {}, { tags: ['stairs', 'bantay_stairs'] });
}

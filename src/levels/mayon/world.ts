/**
 * Mayon's builds: the barrio on Daang Rizal (start: square, palengke with the
 * pili and Bicol food stalls, school, houses, tricycle terminal, carabao cart),
 * the rice paddies and sili garden, the lahar channel's bridge (swept away:
 * gap 1) and Mang Tonyo's farm crossing (swept away too: rebuilt with a photo
 * of the restored bridge), the pasture and the livestock corral, the abaca and
 * coconut plantation, the road causeway the lava buried (gap 2), the Cagsawa
 * ruins with the Nuno's mound in front of the belfry, the lava-rock ATV trail
 * up Burol Tanawan to the volcano observatory, the creek with its bamboo bridge
 * to the pili orchard, and the Daraga-style church on the hill (the evacuation
 * center) with its long stairway (missing its middle: gap 3).
 * Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPosterStand, buildBench, buildFlagPole, buildBasketballHoop } from '@/models/props';
import { buildBahayKubo, buildBarangayHall, buildChapel, buildConcreteHouse, buildLookoutTower, buildSchool } from '@/models/houses';
import { buildNipaHut, buildSariSari } from '@/models/buildings';
import { buildEvacHall, buildPunso } from '@/models/worldProps';
import { buildBanana, buildBoulder, buildMango, buildAcacia, buildFlowerShrub, buildBambooGrove, buildPilapil, buildFern, buildCogon } from '@/models/flora';
import { buildPalm } from '@/models/nature';
import { buildBambooFence, buildElectricPost, buildMarketStall, buildPlasticTable, buildRoadSign, buildRoosterCage, buildClothesline, buildWaitingShed, buildWaterDrum } from '@/models/streetProps';
import { buildTricycle } from '@/models/vehicles';
import { buildBambooBridge } from '@/models/vigan';
import { buildAbaca, buildAbacaRack, buildATV, buildBicolFoodStall, buildCarabaoCart, buildDaragaChurch, buildLavaRock, buildObservatory, buildPili, buildPiliStall, buildSili } from '@/models/bicol';
import {
  ATV_HUT,
  CAGSAWA,
  CHURCH_HILL,
  CORRAL,
  CREEK_BRIDGE,
  CROSSING,
  FARM,
  LAVA,
  MARKET,
  PADDIES,
  PASTURE,
  PHOTO_SPOT,
  PLANTATION,
  PUNSO,
  ROAD_Z,
  SCHOOL,
  STAIRS,
  STAIRS_Z0,
  STAIR_GAP,
  STEPS,
  TANAW,
  TOP_Y,
  TRAIL_LINE,
  TRAIL_SPIRAL,
  mH,
  stepZ,
} from './terrain';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const on = (x: number, z: number, dy = 0): V3 => [x, mH(x, z) + dy, z];

const STONE = 0x9a9488;
const STONE_DARK = 0x6e6a62;
const RUIN = 0xb8a890;

// ---- Gap 1: the lahar bridge ----
export const BRIDGE = { w: 6, y: CROSSING.y + 0.25, z0: CROSSING.zN - 0.3, z1: CROSSING.zS + 0.3 };
export function bridgeSpan(b: B, z0: number, z1: number) {
  const { w, y } = BRIDGE;
  const len = z1 - z0;
  const zc = (z0 + z1) / 2;
  b.box(w, 0.5, len, { color: 0xb0aca4, r: 0.04 }, { pos: [CROSSING.x, y - 0.25, zc] });
  b.box(w - 1.2, 0.04, len, { color: 0x4a4a50, r: 0, outline: false }, { pos: [CROSSING.x, y + 0.02, zc] });
  for (const s of [-1, 1]) {
    b.box(0.3, 0.9, len, { color: 0xd8d4cc, r: 0.04 }, { pos: [CROSSING.x + s * (w / 2 - 0.15), y + 0.45, zc] });
    b.box(0.4, 0.12, len, { color: 0xf0c020, r: 0.02, collide: false }, { pos: [CROSSING.x + s * (w / 2 - 0.15), y + 0.96, zc] });
  }
  // Two piers down into the channel.
  for (const t of [0.33, 0.67]) {
    const z = z0 + len * t;
    b.box(w - 1, Math.max(0.5, y - 0.5 - mH(CROSSING.x, z)), 1.2, { color: 0x9a968e, r: 0.06 }, { pos: [CROSSING.x, (y - 0.5 + mH(CROSSING.x, z)) / 2, z] });
  }
}

// ---- Gap 2: the road causeway over the lava ----
export function causeway(b: B, z0: number, z1: number) {
  const len = z1 - z0;
  const zc = (z0 + z1) / 2;
  const top = LAVA.roadY;
  b.box(8, top - LAVA.bed + 0.3, len, { color: 0x6a645c, pattern: Pattern.cobble, r: 0.1 }, { pos: [0, (top + LAVA.bed - 0.3) / 2, zc] });
  b.box(6, 0.06, len, { color: 0x4a4a50, r: 0, outline: false }, { pos: [0, top + 0.03, zc] });
  for (let z = z0 + 1; z < z1; z += 3) b.box(0.15, 0.02, 1.4, { color: 0xffffff, r: 0, outline: false, collide: false }, { pos: [0, top + 0.07, z] });
  for (const s of [-1, 1]) for (let z = z0 + 1.5; z < z1; z += 4) b.box(0.25, 0.7, 0.25, { color: 0xffffff, r: 0.04 }, { pos: [s * 3.7, top + 0.35, z] });
}

// ---- Gap 3: the church hill stairway ----
export function churchStep(b: B, i: number) {
  const y0 = STAIRS.footY;
  const top = y0 + (i + 1) * STAIRS.stepH;
  const z = stepZ(i);
  b.box(STAIRS.w, top - y0, STAIRS.stepD + 0.02, { color: 0xc8c0b0, pattern: Pattern.cobble, r: 0.02 }, { pos: [STAIRS.x, y0 + (top - y0) / 2, z] });
  for (const s of [-1, 1]) {
    b.box(0.3, top - y0 + 0.25, STAIRS.stepD + 0.02, { color: 0x8a8070, pattern: Pattern.brick, r: 0.02 }, { pos: [STAIRS.x + s * (STAIRS.w / 2 + 0.15), y0 + (top - y0 + 0.25) / 2, z] });
    if (i % 4 === 0) b.box(0.08, 1, 0.08, { color: 0x3a3a3a, r: 0, collide: false }, { pos: [STAIRS.x + s * (STAIRS.w / 2 + 0.15), top + 0.75, z] });
  }
}

function tent(b: B, color: number) {
  b.add(S.prism(3.4, 2, 4), { color }, { pos: [0, 0, 0] });
  b.box(3.6, 0.05, 4.2, { color: 0x7a7a6a, r: 0, outline: false }, { pos: [0, 0.03, 0] });
}

/** A rectangle of bamboo fence (x0..x1, z0..z1) with an opening on one side. */
function fenceRect(b: B, x0: number, z0: number, x1: number, z1: number, gap: { side: 'n' | 's' | 'e' | 'w'; at: number; w: number }) {
  const seg = (ax: number, az: number, bx: number, bz: number) => {
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.4) return;
    b.at({ pos: [ax, 0, az], rot: [0, -Math.atan2(bz - az, bx - ax), 0] }, () => buildBambooFence(b, len));
  };
  const side = (s: 'n' | 's' | 'e' | 'w', ax: number, az: number, bx: number, bz: number) => {
    if (gap.side !== s) return seg(ax, az, bx, bz);
    const horiz = az === bz;
    if (horiz) {
      seg(ax, az, gap.at - gap.w / 2, bz);
      seg(gap.at + gap.w / 2, az, bx, bz);
    } else {
      seg(ax, az, bx, gap.at - gap.w / 2);
      seg(ax, gap.at + gap.w / 2, bx, bz);
    }
  };
  side('n', x0, z0, x1, z0);
  side('s', x0, z1, x1, z1);
  side('w', x0, z0, x0, z1);
  side('e', x1, z0, x1, z1);
}

function barangay(L: LevelBuilder) {
  L.spawn('brgy-hall', (b) => buildBarangayHall(b), { pos: on(-14, 124), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['barangay_hall'] });
  L.spawn('sari-sari', (b) => buildSariSari(b), { pos: on(14, 118), rot: [0, -Math.PI / 2, 0] }, { tags: ['sari_sari'] });
  L.spawn('chapel', (b) => buildChapel(b), { pos: on(16, 136), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['chapel'] });
  L.spawn('court', (b) => {
    b.box(12, 0.08, 18, { color: 0x6a8aa8, r: 0, outline: false }, { pos: [0, 0.04, 0] });
    b.at({ pos: [0, 0, -8.6] }, () => buildBasketballHoop(b));
    b.at({ pos: [0, 0, 8.6], rot: [0, Math.PI, 0] }, () => buildBasketballHoop(b));
  }, { pos: on(-30, 132) }, { ...FIXED, tags: ['basketball_court'] });
  // Houses: around the square and in a row along Daang Rizal (facing the road).
  const houses: [number, number, number, number][] = [
    [-46, 116, 1, Math.PI / 2], [-58, 119, 0, Math.PI / 2], [-48, 132, 1, Math.PI / 2], [-48, 148, 1, Math.PI / 2], [-60, 146, 0, Math.PI / 2],
    [-16, 148, 1, Math.PI], [30, 147, 0, Math.PI], [44, 148, 1, Math.PI], [58, 150, 0, Math.PI],
    [70, 116, 1, Math.PI], [82, 118, 0, Math.PI], [96, 116, 1, Math.PI], [110, 118, 0, Math.PI], [124, 116, 1, Math.PI], [138, 118, 0, Math.PI],
  ];
  houses.forEach(([x, z, k, ry], i) => L.spawn('house', (b) => (k ? buildConcreteHouse(b, i + 3, i % 3 === 0 ? 2 : 1) : buildBahayKubo(b, i + 3)), { pos: on(x, z), rot: [0, ry, 0] }, { ...FIXED, group: 'barangay', tags: ['house'] }));
  // Yards: clotheslines, rooster cages, water drums.
  for (const [x, z, ry] of [[-52, 124, 0.2], [76, 124, 0], [104, 124, 0.1], [36, 154, 0]] as const) L.spawn('clothesline', (b) => buildClothesline(b, 4), { pos: on(x, z), rot: [0, ry, 0] }, { group: 'props' });
  for (const [x, z] of [[-40, 120], [88, 124], [118, 124], [-54, 140]] as const) L.spawn('rooster', (b) => buildRoosterCage(b), { pos: on(x, z) }, { group: 'props', tags: ['rooster'] });
  for (const [x, z] of [[-24, 116], [26, 114], [-2, 130], [64, 120], [130, 122]] as const) L.spawn('drum', (b) => buildWaterDrum(b), { pos: on(x, z) }, { group: 'props' });
  // Daang Rizal: electric posts, the waiting shed and tricycle terminal at the junction.
  for (let x = -126; x <= 126; x += 21) if (Math.abs(x) > 6) L.spawn('post', (b) => buildElectricPost(b), { pos: on(x, ROAD_Z + 4.6) }, { group: 'posts' });
  for (const [x, z] of [[-8, 144], [8, 144]] as const) L.spawn('post', (b) => buildElectricPost(b), { pos: on(x, z) }, { group: 'posts' });
  L.spawn('waiting-shed', (b) => buildWaitingShed(b), { pos: on(8, ROAD_Z + 5.4), rot: [0, Math.PI, 0] }, { group: 'props', tags: ['waiting_shed'] });
  L.spawn('tricycles', (b) => {
    [PAL.jeepBlue, PAL.jeepRed, PAL.jeepGreen].forEach((c, i) => b.at({ pos: [i * 2.6, 0, 0], rot: [0, Math.PI / 2, 0] }, () => buildTricycle(b, c)));
  }, { pos: on(-20, ROAD_Z + 6.2) }, { tags: ['tricycle', 'tricycle_terminal'] });
  // Bananas along the lahar side of the road.
  for (const x of [-40, -30, -22, 22, 32, 44, 56, 70, 84]) L.spawn('banana', (b) => buildBanana(b, Math.abs(x) + 7), { pos: on(x, 97 + (x % 3)) }, { group: 'flora', tags: ['tree', 'banana'] });
  // Coconut palms on the hill behind the school and along the east edge.
  const r = rng(77);
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const d = 6 + r() * 18;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 31), { pos: on(126 + Math.cos(a) * d, 140 + Math.sin(a) * d * 0.6) }, { group: 'flora', tags: ['tree', 'palm', 'niyog'] });
  }
  // The bridge's old photo, by the road down to the channel.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(6.5, CROSSING.zS + 7), rot: [0, -Math.PI / 2, 0] }, FIXED);
  L.spawn('sign', (b) => buildRoadSign(b), { pos: on(-4.2, CROSSING.zS + 4) }, { group: 'props' });
}

function palengke(L: LevelBuilder) {
  const { x0, z0, x1, z1 } = MARKET;
  const aisle = (z0 + z1) / 2;
  // Two rows of stalls facing the aisle: fruit, veg, fish / goods...; the pili and Bicol food stalls at the end.
  const kinds = ['fruit', 'veg', 'fish', 'goods', 'veg', 'fruit'] as const;
  kinds.forEach((k, i) => {
    const row = i < 3 ? -1 : 1;
    const x = x0 + 5 + (i % 3) * 5.5;
    L.spawn('stall', (b) => buildMarketStall(b, k, i), { pos: on(x, aisle + row * 4), rot: [0, row < 0 ? 0 : Math.PI, 0] }, { group: 'market', tags: ['palengke', 'market_stall'] });
  });
  L.spawn('pili-stall', (b) => buildPiliStall(b), { pos: on(x1 - 5, aisle - 4) }, { ...FIXED, tags: ['pili_stall', 'pili', 'palengke'] });
  L.spawn('bicol-stall', (b) => buildBicolFoodStall(b), { pos: on(x1 - 5, aisle + 4), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['sili_ice_cream', 'bicol_food', 'palengke'] });
  for (let i = 0; i < 3; i++) L.spawn('table', (b) => buildPlasticTable(b, i), { pos: on(x1 - 11 + i * 3, aisle), rot: [0, i, 0] }, { group: 'market' });
  // Tarp roof over the aisle.
  L.spawn('market-roof', (b) => {
    for (const x of [x0 + 2, (x0 + x1) / 2, x1 - 2]) for (const s of [-1, 1]) b.box(0.15, 3.4, 0.15, { color: 0x8a8a8a, r: 0.03 }, { pos: [x, 1.7, s * 6.5] });
    b.box(x1 - x0 - 2, 0.08, 13.6, { color: 0x2f6fdb, r: 0.02, collide: false }, { pos: [(x0 + x1) / 2, 3.45, 0] });
  }, { pos: [0, mH((x0 + x1) / 2, aisle), aisle] }, { ...FIXED, tags: ['palengke'] });
  // A carabao with its kariton of pili and abaca, waiting by the market.
  L.spawn('carabao-cart', (b) => buildCarabaoCart(b), { pos: on(x1 + 4, aisle + 2), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['carabao_cart', 'kalabaw', 'carabao', 'kariton'] });
}

function school(L: LevelBuilder) {
  L.spawn('school', (b) => buildSchool(b, 4), { pos: on(SCHOOL.x, SCHOOL.z), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['school', 'paaralan'] });
  L.spawn('school-flag', (b) => buildFlagPole(b, 8), { pos: on(SCHOOL.x, SCHOOL.z - 12) }, { ...FIXED, tags: ['flag'] });
  L.spawn('school-fence', (b) => fenceRect(b, -17, -16, 17, 8, { side: 'n', at: 0, w: 5 }), { pos: [SCHOOL.x, mH(SCHOOL.x, SCHOOL.z) - 0.05, SCHOOL.z] }, { group: 'props' });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(SCHOOL.x - 8 + i * 8, SCHOOL.z - 6), rot: [0, Math.PI, 0] }, { group: 'props' });
  for (const x of [SCHOOL.x - 14, SCHOOL.x + 14]) L.spawn('acacia', (b) => buildAcacia(b, x, 0.8), { pos: on(x, SCHOOL.z - 10) }, { group: 'flora', tags: ['tree', 'acacia'] });
}

function farmland(L: LevelBuilder) {
  // Pilapil dikes around each paddy.
  L.spawn('pilapil', (b) => {
    for (const p of PADDIES) {
      const y = p.h;
      b.at({ pos: [p.x0, y, p.z0] }, () => buildPilapil(b, p.x1 - p.x0));
      b.at({ pos: [p.x0, y, p.z1] }, () => buildPilapil(b, p.x1 - p.x0));
      b.at({ pos: [p.x0, y, p.z0], rot: [0, -Math.PI / 2, 0] }, () => buildPilapil(b, p.z1 - p.z0));
      b.at({ pos: [p.x1, y, p.z0], rot: [0, -Math.PI / 2, 0] }, () => buildPilapil(b, p.z1 - p.z0));
    }
  }, {}, { ...FIXED, tags: ['rice_field', 'palayan'] });
  L.spawn('farm-hut', (b) => buildNipaHut(b), { pos: on(-126, 96), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['bahay_kubo', 'farm'] });
  // The sili garden between the paddies and the houses.
  L.spawn('sili-garden', (b) => {
    let k = 0;
    for (const x of [-1.5, 0, 1.5]) for (let z = 0; z < 15; z += 1.3) buildSili(b, k++, x, z);
  }, { pos: on(-70.5, 137) }, { ...FIXED, tags: ['sili', 'garden'] });
  // Bamboo along the west edge, behind the paddies (the boundary).
  for (let z = -150; z <= 150; z += 30) L.spawn('bamboo', (b) => buildBambooGrove(b, Math.abs(z) + 3, 14), { pos: on(-145, z) }, { group: 'flora', tags: ['bamboo', 'tree'] });
}

function laharChannel(L: LevelBuilder) {
  // The bridge's abutments survived on both banks.
  L.spawn('abutments', (b) => {
    for (const [z, d] of [[CROSSING.zN - 1.6, -1], [CROSSING.zS + 1.6, 1]] as const) {
      b.box(BRIDGE.w + 1, 2.4, 3.2, { color: 0x9a968e, r: 0.08 }, { pos: [CROSSING.x, BRIDGE.y - 1.2, z] });
      for (const s of [-1, 1]) b.box(0.3, 0.9, 3.2, { color: 0xd8d4cc, r: 0.04 }, { pos: [CROSSING.x + s * (BRIDGE.w / 2 - 0.15), BRIDGE.y + 0.45, z] });
      // Twisted rebar where the span tore off.
      for (let k = -2; k <= 2; k++) b.box(0.06, 0.06, 0.9, { color: 0x6a4a3a, r: 0, collide: false }, { pos: [CROSSING.x + k * 1.1, BRIDGE.y - 0.3, z - d * 2], rot: [0.3 * k, 0, 0] });
    }
  }, {}, { ...FIXED, tags: ['bridge'] });
  // Boulders the lahar carried, along both banks (grey lahar sand).
  const r = rng(51);
  for (let i = 0; i < 22; i++) {
    const t = r();
    const x = -140 + t * 280;
    if (Math.abs(x) < 16 || Math.abs(x - FARM.x) < 16) continue;
    const zc = x < 0 ? 77 + (x / 60) * 3 : 80 + (x / 60) * 3;
    const z = zc + (r() > 0.5 ? 12 : -12) + r() * 3;
    if (mH(x, z) < 0) continue;
    L.spawn('boulder', (b) => buildBoulder(b, 1 + r(), i + 3), { pos: on(x, z) }, { group: 'boulders', tags: ['rock'] });
  }
}

function farmCrossing(L: LevelBuilder) {
  // What's left of Mang Tonyo's bamboo crossing: broken posts and a dangling rope on both banks.
  L.spawn('farm-crossing-ruin', (b) => {
    for (const [z, d] of [[FARM.zN - 0.8, -1], [FARM.zS + 0.8, 1]] as const) {
      for (const s of [-1, 1]) {
        b.cyl(0.12, 1.6, { color: PAL.bamboo, bevel: 0.02, radial: 7 }, { pos: [FARM.x + s * 1.1, FARM.y + 0.6, z] });
        b.cyl(0.1, 1.4, { color: 0xc8b060, bevel: 0.02, radial: 7 }, { pos: [FARM.x + s * 1.1, FARM.y + 0.4, z - d * 1.1], rot: [d * 1.1, 0, s * 0.2] });
      }
      b.box(2.4, 0.12, 0.6, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.02 }, { pos: [FARM.x, FARM.y + 0.06, z + d * 0.4] });
    }
  }, {}, { ...FIXED, tags: ['farm_crossing'] });
  L.spawn('farm-sign', (b) => buildRoadSign(b), { pos: on(FARM.x + 4, FARM.zS + 5) }, { group: 'props' });
  // The livestock corral (evacuation pen) by the crossing, open toward the lane.
  L.spawn('corral', (b) => {
    fenceRect(b, -8, -5, 8, 4.5, { side: 'e', at: 0, w: 3.2 });
    b.box(2.4, 0.5, 0.7, { color: PAL.narra, pattern: Pattern.planks, r: 0.05 }, { pos: [-5.5, 0.25, -3.5] });
    b.box(2.2, 0.08, 0.5, { color: 0x5a8ab8, r: 0, collide: false }, { pos: [-5.5, 0.48, -3.5] });
    b.add(S.blob(1, 1, 0.3, 4), { color: 0xd8c070, collide: false }, { pos: [5.4, 0.4, -3.4], scale: [1.3, 0.6, 1] });
  }, { pos: [CORRAL.x, FARM.y, CORRAL.z] }, { ...FIXED, tags: ['corral', 'livestock_pen'] });
}

function pasture(L: LevelBuilder) {
  // Mang Tonyo's pen on the pasture, gate toward the farm crossing.
  L.spawn('pasture-pen', (b) => fenceRect(b, -12, -10, 12, 10, { side: 's', at: 6, w: 4 }), { pos: on(PASTURE.x, PASTURE.z) }, { ...FIXED, tags: ['pastulan'] });
  L.spawn('pasture-hut', (b) => buildNipaHut(b), { pos: on(PASTURE.x - 20, PASTURE.z - 4), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['bahay_kubo', 'farm'] });
  for (const [x, z] of [[PASTURE.x - 14, PASTURE.z + 14], [PASTURE.x + 18, PASTURE.z - 8], [PASTURE.x - 30, PASTURE.z + 10]] as const) L.spawn('mango', (b) => buildMango(b, Math.abs(x)), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'mango'] });
  for (let i = 0; i < 8; i++) L.spawn('cogon', (b) => buildCogon(b, i + 40), { pos: on(PASTURE.x - 36 + i * 3, PASTURE.z - 12 + (i % 3) * 2) }, { group: 'flora', tags: ['cogon'] });
}

function plantation(L: LevelBuilder) {
  const r = rng(91);
  const nearLane = (x: number, z: number) => Math.abs(z - (x < 50 ? 50 - (x - 4) * 0.04 : x < 80 ? 48 + (x - 50) * 0.13 : 52 - (x - 80) * 0.15)) < 3;
  // Abaca rows on the west half, coconut rows on the east half of the rise.
  L.spawn('abaca-field', (b) => {
    let k = 0;
    for (let x = 46; x <= 76; x += 4.2) for (let z = 38; z <= 66; z += 4.2) {
      const jx = x + (r() - 0.5) * 1.2;
      const jz = z + (r() - 0.5) * 1.2;
      if (nearLane(jx, jz) || Math.abs(jx) < 8) continue;
      b.at({ pos: [jx, mH(jx, jz), jz] }, () => buildAbaca(b, k++));
    }
  }, {}, { ...FIXED, tags: ['abaca', 'plantation'] });
  for (let x = 88; x <= 138; x += 9) for (let z = 36; z <= 66; z += 9) {
    const jx = x + (r() - 0.5) * 3;
    const jz = z + (r() - 0.5) * 3;
    if (nearLane(jx, jz)) continue;
    L.spawn('palm', (b) => buildPalm(b, 8 + r() * 3, Math.round(jx * 3 + jz)), { pos: on(jx, jz) }, { group: 'flora', tags: ['tree', 'palm', 'niyog', 'plantation'] });
  }
  for (const [x, z, ry] of [[62, 70, 0], [70, 70, 0], [80, 43, 0.3]] as const) L.spawn('abaca-rack', (b) => buildAbacaRack(b, 4), { pos: on(x, z), rot: [0, ry, 0] }, { ...FIXED, tags: ['abaca', 'abaca_rack'] });
  L.spawn('abaca-shed', (b) => buildNipaHut(b), { pos: on(PLANTATION.x - 6, PLANTATION.z + 4), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['bahay_kubo', 'farm'] });
}

function lavaRoad(L: LevelBuilder) {
  // The ends of the road that survived, and a tanod post with the road's postcard.
  L.spawn('road-ends', (b) => {
    for (const [z0, z1] of [[LAVA.z0 - 3, LAVA.z0 + 0.6], [LAVA.z1 - 0.6, LAVA.z1 + 3]] as const) causeway(b, z0, z1);
  }, {}, { ...FIXED, tags: ['road'] });
  L.spawn('tanod-post', (b) => {
    for (const [x, z] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]] as const) b.cyl(0.08, 2.4, { color: 0x8a8a8a, radial: 6 }, { pos: [x, 1.2, z] });
    b.box(3.4, 0.1, 3, { color: 0x2f6fdb, r: 0.02 }, { pos: [0, 2.45, 0] });
    b.box(2, 0.8, 0.8, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.4, -0.6] });
  }, { pos: on(-8, LAVA.z1 + 8) }, { ...FIXED, tags: ['tanod_post'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(6.5, LAVA.z1 + 7), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // Cooling lava boulders (volcanic bombs) on both sides.
  const r = rng(77);
  for (let i = 0; i < 12; i++) {
    const x = (r() > 0.5 ? 1 : -1) * (14 + r() * 110);
    const z = LAVA.z0 - 4 - r() * 20;
    if (Math.hypot(x - CAGSAWA.x, z - CAGSAWA.z) < 20 || Math.hypot(x - ATV_HUT.x, z - ATV_HUT.z) < 10) continue;
    L.spawn('bomb', (b) => buildLavaRock(b, 0.8 + r() * 0.8, i + 60), { pos: on(x, z) }, { group: 'boulders', tags: ['rock', 'lava_rock'] });
  }
}

function cagsawaRuins(L: LevelBuilder) {
  // The belfry: a roofless stone tower, ferns on top, arches open to the sky.
  L.spawn('belfry', (b) => {
    const h = 15;
    b.box(6, h, 6, { color: RUIN, pattern: Pattern.brick, r: 0.15 }, { pos: [0, h / 2, 0] });
    for (let k = 0; k < 3; k++) b.box(6.4, 0.4, 6.4, { color: STONE_DARK, r: 0.06 }, { pos: [0, 3 + k * 4.2, 0] });
    for (const [x, z, ry] of [[0, 3.05, 0], [0, -3.05, Math.PI], [3.05, 0, Math.PI / 2], [-3.05, 0, -Math.PI / 2]] as const) {
      b.add(S.archWall(2.6, 3.6, 0.2, 1.8, 2.8), { color: 0x2a2018 }, { pos: [x, h - 5, z], rot: [0, ry, 0] });
      b.add(S.archWall(2, 2.8, 0.2, 1.4, 2.2), { color: 0x2a2018 }, { pos: [x, h - 10, z], rot: [0, ry, 0] });
    }
    // Ragged top + greenery.
    for (let i = 0; i < 6; i++) b.box(1 + (i % 3) * 0.5, 0.6 + (i % 2) * 0.8, 1, { color: RUIN, pattern: Pattern.brick, r: 0.1 }, { pos: [-2.4 + i * 1, h + 0.3, (i % 2 ? 2.5 : -2.5)] });
    for (let i = 0; i < 5; i++) b.add(S.blob(0.8, 1, 0.3, i + 5), { color: 0x4a8a3a, sway: 0.2, collide: false }, { pos: [-2 + i, h + 0.6, (i % 2) - 0.5] });
    for (let i = 0; i < 4; i++) b.add(S.blob(0.5, 1, 0.3, i + 9), { color: 0x5a9a4a, collide: false }, { pos: [3.1, 4 + i * 2.6, -1 + i * 0.6] });
  }, { pos: on(CAGSAWA.x, CAGSAWA.z) }, { ...FIXED, tags: ['cagsawa_ruins', 'ruins', 'belfry', 'landmark'] });
  // What's left of the church: the façade fragment and the side walls.
  L.spawn('church-ruin', (b) => {
    b.box(14, 9, 1.4, { color: RUIN, pattern: Pattern.brick, r: 0.2 }, { pos: [0, 4.5, 0] });
    b.add(S.archWall(4, 6, 1.5, 3, 5), { color: RUIN, pattern: Pattern.brick }, { pos: [0, 0, 0.05] });
    for (let i = 0; i < 5; i++) b.box(2.4, 1 + (i % 3), 1.4, { color: RUIN, pattern: Pattern.brick, r: 0.15 }, { pos: [-5.6 + i * 2.8, 9 + (1 + (i % 3)) / 2, 0] });
    for (const s of [-1, 1]) {
      b.box(1.2, 5 - s, 16, { color: RUIN, pattern: Pattern.brick, r: 0.2 }, { pos: [s * 6.4, (5 - s) / 2, -8.6] });
      b.add(S.blob(0.9, 1, 0.3, s + 20), { color: 0x4a8a3a, collide: false }, { pos: [s * 6.4, 5 - s + 0.3, -6] });
    }
    for (let i = 0; i < 6; i++) b.add(S.blob(0.5 + (i % 3) * 0.2, 1, 0.3, i + 30), { color: STONE }, { pos: [-4 + i * 1.6, 0.3, -4 - (i % 2) * 5] });
  }, { pos: on(CAGSAWA.x + 14, CAGSAWA.z - 4), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['cagsawa_ruins', 'ruins'] });
  // The Nuno's mound, right in front of the belfry (any photo of the belfry from the road shows it).
  L.spawn('punso', (b) => buildPunso(b), { pos: on(PUNSO.x, PUNSO.z) }, { ...FIXED, tags: ['punso'] });
  L.spawn('marker', (b) => {
    b.box(1.6, 1.1, 0.25, { color: 0x3a3a3a, r: 0.05 }, { pos: [0, 0.8, 0] });
    b.box(0.3, 0.4, 0.3, { color: 0x3a3a3a, r: 0.04 }, { pos: [0, 0.2, 0] });
  }, { pos: on(CAGSAWA.x - 9, CAGSAWA.z + 8), rot: [0, -0.6, 0] }, { ...FIXED, tags: ['marker'] });
  for (const [x, z] of [[CAGSAWA.x - 12, CAGSAWA.z - 6], [CAGSAWA.x + 6, CAGSAWA.z + 10], [CAGSAWA.x + 24, CAGSAWA.z + 6]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'gumamela', Math.abs(x), 1.1), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(CAGSAWA.x - 12 + i * 3, CAGSAWA.z + 12) }, { group: 'props' });
  // Souvenir stalls on the east side of the grounds (lava-rock trinkets, abaca bags).
  for (const [i, k] of (['goods', 'goods'] as const).entries()) L.spawn('souvenir', (b) => buildMarketStall(b, k, i + 7), { pos: on(CAGSAWA.x + 22, CAGSAWA.z + 4 + i * 5), rot: [0, -Math.PI / 2, 0] }, { group: 'props', tags: ['souvenir_stall'] });
  // The classic photo spot: footprints where Mayon stands right behind the belfry, and a wooden frame beside it.
  L.spawn('photo-spot', (b) => {
    for (const s of [-1, 1]) b.box(0.22, 0.03, 0.5, { color: 0xffc93c, r: 0.02, collide: false, outline: false }, { pos: [s * 0.2, 0.02, 0] });
    b.at({ pos: [1.8, 0, 0.2] }, () => {
      for (const s of [-1, 1]) b.box(0.12, 2.2, 0.12, { color: PAL.narraDark, r: 0.02 }, { pos: [s * 0.7, 1.1, 0] });
      b.box(1.6, 1.1, 0.08, { color: PAL.narra, r: 0.02, collide: false }, { pos: [0, 1.75, 0] });
      b.box(1.3, 0.85, 0.09, { color: 0x2a2a30, r: 0.01, collide: false }, { pos: [0, 1.75, 0] });
    });
  }, { pos: on(PHOTO_SPOT.x, PHOTO_SPOT.z) }, { ...FIXED, tags: ['photo_spot'] });
}

function atvTrail(L: LevelBuilder) {
  // ATV rental at the trailhead.
  L.spawn('atv-hut', (b) => buildNipaHut(b), { pos: on(ATV_HUT.x - 3, ATV_HUT.z - 2), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['atv_rental'] });
  [PAL.jeepRed, PAL.jeepYellow, PAL.jeepGreen].forEach((c, i) => L.spawn('atv', (b) => buildATV(b, c), { pos: on(ATV_HUT.x + 2 + i * 1.9, ATV_HUT.z + 2), rot: [0, Math.PI + 0.2, 0] }, { tags: ['atv'] }));
  // Lava rocks along the trail (both sides) and a few marker posts.
  const r = rng(303);
  const pts = [...TRAIL_LINE, ...TRAIL_SPIRAL.slice(1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const nx = -(bz - az) / len;
    const nz = (bx - ax) / len;
    for (let k = 0; k < Math.ceil(len / 7); k++) {
      const t = (k + r()) / Math.ceil(len / 7);
      const side = r() > 0.5 ? 1 : -1;
      const off = 3.5 + r() * 4;
      const x = ax + (bx - ax) * t + nx * side * off;
      const z = az + (bz - az) * t + nz * side * off;
      if (Math.hypot(x - ATV_HUT.x, z - ATV_HUT.z) < 9) continue;
      L.spawn('lava-rock', (b) => buildLavaRock(b, 0.5 + r() * 0.9, i * 7 + k), { pos: on(x, z) }, { group: 'boulders', tags: ['rock', 'lava_rock'] });
    }
    if (i % 3 === 1) L.spawn('trail-post', (b) => {
      b.box(0.18, 1.1, 0.18, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 0.55, 0] });
      b.box(0.24, 0.24, 0.05, { color: 0xff8a3d, r: 0.02 }, { pos: [0, 0.95, 0.12] });
    }, { pos: on(ax + nx * 2.6, az + nz * 2.6) }, { group: 'props' });
  }
}

function observatory(L: LevelBuilder) {
  const top = TANAW.h;
  L.spawn('observatory', (b) => buildObservatory(b), { pos: [TANAW.x - 3.5, top, TANAW.z - 3.5], rot: [0, Math.PI * 0.75, 0] }, { ...FIXED, tags: ['observatory', 'phivolcs', 'landmark'] });
  L.spawn('tanaw-tower', (b) => buildLookoutTower(b, 8), { pos: [TANAW.x + 3.5, top, TANAW.z + 3.5], rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['lookout_tower', 'viewpoint'] });
  // Benches + a coin binocular viewer at the edge facing the volcano.
  for (let i = 0; i < 2; i++) L.spawn('bench', (b) => buildBench(b), { pos: [TANAW.x + 1.5 + i * 3, top, TANAW.z - 8], rot: [0, Math.PI, 0] }, { group: 'props' });
  L.spawn('viewer', (b) => {
    b.cyl(0.08, 1.1, { color: 0x3a3a3a, radial: 8 }, { pos: [0, 0.55, 0] });
    b.box(0.5, 0.25, 0.35, { color: PAL.jeepBlue, r: 0.08 }, { pos: [0, 1.25, 0] });
    for (const s of [-1, 1]) b.cyl(0.07, 0.25, { color: 0x2a2a2a, radial: 8 }, { pos: [s * 0.12, 1.25, -0.25], rot: [Math.PI / 2, 0, 0] });
  }, { pos: [TANAW.x - 2, top, TANAW.z - 9.5] }, { group: 'props', tags: ['binoculars'] });
  // Cogon and wild grass on the hillside.
  const r = rng(404);
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const d = TANAW.top + 6 + r() * 18;
    L.spawn('cogon', (b) => buildCogon(b, i + 70), { pos: on(TANAW.x + Math.cos(a) * d, TANAW.z + Math.sin(a) * d) }, { group: 'flora', tags: ['cogon'] });
  }
}

const ORCHARD_PATH: [number, number][] = [[CREEK_BRIDGE.x + CREEK_BRIDGE.len / 2 + 1, CREEK_BRIDGE.z], [122, -86], [130, -110]];
function distToLine(x: number, z: number, line: [number, number][]) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i];
    const [bx, bz] = line[i + 1];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t));
  }
  return best;
}

function creekAndOrchard(L: LevelBuilder) {
  const { x, z, len } = CREEK_BRIDGE;
  L.spawn('creek-bridge', (b) => buildBambooBridge(b, len, 1.8), { pos: [x, 1.45, z] }, { ...FIXED, tags: ['bamboo_bridge', 'bridge'] });
  // The pili orchard on the slope east of the creek.
  const r = rng(505);
  for (let px = 114; px <= 142; px += 8) for (let pz = -78; pz >= -150; pz -= 8) {
    const jx = px + (r() - 0.5) * 3;
    const jz = pz + (r() - 0.5) * 3;
    if (distToLine(jx, jz, ORCHARD_PATH) < 3.5) continue;
    L.spawn('pili', (b) => buildPili(b, Math.round(jx + jz * 3)), { pos: on(jx, jz) }, { group: 'flora', tags: ['tree', 'pili', 'pili_tree'] });
  }
  // Pili nuts drying on mats, a sorting table.
  L.spawn('pili-drying', (b) => {
    for (let i = 0; i < 3; i++) {
      b.box(1.8, 0.04, 1.4, { color: 0xd8c08a, pattern: Pattern.planks, r: 0.01, outline: false }, { pos: [i * 2.1, 0.02, 0] });
      for (let k = 0; k < 10; k++) b.add(S.sphere(0.07, 5, 4), { color: 0x4a2a2a, collide: false }, { pos: [i * 2.1 + Math.sin(k * 1.7) * 0.6, 0.07, Math.cos(k * 2.3) * 0.45], scale: [1, 1.4, 1] });
    }
    b.box(1.6, 0.8, 0.8, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [2.1, 0.4, -1.6] });
  }, { pos: on(118, -96) }, { ...FIXED, tags: ['pili'] });
  // Ferns and bamboo along the creek banks.
  for (let i = 0; i < 10; i++) {
    const zz = -160 + i * 13;
    const xx = zz < -110 ? 104 : 98 + (zz + 110) * -0.15;
    L.spawn('fern', (b) => buildFern(b, i + 3), { pos: on(xx + (i % 2 ? 6 : -6), zz) }, { group: 'flora', tags: ['fern'] });
  }
  for (const [bx, bz] of [[92, -140], [112, -130], [88, -96]] as const) L.spawn('bamboo', (b) => buildBambooGrove(b, Math.abs(bz), 10), { pos: on(bx, bz) }, { group: 'flora', tags: ['bamboo', 'tree'] });
}

function churchHill(L: LevelBuilder) {
  L.spawn('church-stairs', (b) => {
    for (let i = 0; i < STEPS; i++) if (i < STAIR_GAP.from || i > STAIR_GAP.to) churchStep(b, i);
  }, {}, { ...FIXED, tags: ['stairs', 'church_stairs'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(STAIRS.x + 5, STAIRS_Z0 + 4), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // The Daraga-style church (evacuation center) on top, its yard full of tents.
  const cz = CHURCH_HILL.z - 7;
  L.spawn('church', (b) => buildDaragaChurch(b), { pos: [CHURCH_HILL.x, TOP_Y, cz] }, { ...FIXED, tags: ['church', 'daraga_church', 'evacuation', 'landmark'] });
  L.spawn('evac-hall', (b) => buildEvacHall(b), { pos: [CHURCH_HILL.x - 12, TOP_Y, CHURCH_HILL.z + 6], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['evacuation'] });
  [[10, 8, 0x2f6fdb], [13, 2, 0xd8d4cc], [-12, -4, 0x2f6fdb], [12, -6, 0xe85a4a]].forEach(([x, z, c], i) => L.spawn('tent', (b) => tent(b, c), { pos: [CHURCH_HILL.x + x, TOP_Y, CHURCH_HILL.z + z], rot: [0, i * 0.4, 0] }, { group: 'tents', tags: ['tent'] }));
  L.spawn('flag', (b) => buildFlagPole(b), { pos: [CHURCH_HILL.x - 6, TOP_Y, CHURCH_HILL.z + 14] }, { group: 'props' });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-6 + i * 4, STAIRS_Z0 + 9) }, { group: 'props' });
}

/** Places the countryside trees must leave alone. */
function busy(x: number, z: number) {
  return (
    Math.abs(x) < 10 ||
    (z > LAVA.z0 - 3 && z < LAVA.z1 + 3) ||
    (z > 62 && z < 100) ||
    z > 100 ||
    Math.hypot(x - CHURCH_HILL.x, z - CHURCH_HILL.z) < CHURCH_HILL.r + 3 ||
    Math.hypot(x - CAGSAWA.x - 7, z - CAGSAWA.z) < 24 ||
    Math.hypot(x - TANAW.x, z - TANAW.z) < TANAW.r + 4 ||
    Math.hypot(x - PLANTATION.x, z - PLANTATION.z) < PLANTATION.r + 8 ||
    Math.hypot(x - PASTURE.x, z - PASTURE.z) < 16 ||
    (x > 86 && z < -40) ||
    (x < -14 && x > -64 && z < -4 && z > -64)
  );
}

function countryside(L: LevelBuilder, r: () => number) {
  for (let i = 0; i < 60; i++) {
    const x = -140 + r() * 280;
    const z = -150 + r() * 210;
    if (busy(x, z)) continue;
    L.spawn('tree', (b) => (i % 4 === 0 ? buildMango(b, i + 5) : i % 4 === 1 ? buildAcacia(b, i + 5, 0.8) : i % 4 === 2 ? buildPili(b, i + 5) : buildPalm(b, 7 + r() * 2, i + 5)), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  }
  for (const [x, z] of [[-40, 40], [44, -60], [70, -30]] as const) L.spawn('kubo', (b) => buildBahayKubo(b, Math.abs(x)), { pos: on(x, z), rot: [0, r() * 3, 0] }, { ...FIXED, group: 'farm', tags: ['house', 'bahay_kubo'] });
}

export function buildMayon() {
  const L = new LevelBuilder();
  const r = rng(1814);
  barangay(L);
  palengke(L);
  school(L);
  farmland(L);
  laharChannel(L);
  farmCrossing(L);
  pasture(L);
  plantation(L);
  lavaRoad(L);
  cagsawaRuins(L);
  atvTrail(L);
  observatory(L);
  creekAndOrchard(L);
  churchHill(L);
  countryside(L, r);
  return L.pieces;
}

// ---- Staged old photos ----
export function stageBridge(L: LevelBuilder) {
  L.spawn('lahar-bridge', (b) => bridgeSpan(b, BRIDGE.z0, BRIDGE.z1), {}, { tags: ['bridge'] });
}
export function stageCauseway(L: LevelBuilder) {
  L.spawn('causeway', (b) => causeway(b, LAVA.z0 - 0.3, LAVA.z1 + 0.3), {}, { tags: ['road'] });
}
export function stageChurchStairs(L: LevelBuilder) {
  L.spawn('church-stairs-mid', (b) => {
    for (let i = STAIR_GAP.from; i <= STAIR_GAP.to; i++) churchStep(b, i);
  }, {}, { tags: ['stairs', 'church_stairs'] });
}

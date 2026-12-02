/**
 * Underground River builds: Sabang town and its broken pier (gap 1), the
 * mangrove boardwalk (gap 2), the jungle trail and the lagoon dock, the cave
 * mouth and the river tunnel (bangka ride), and the balete chamber with the
 * footbridge over the fissure (gap 3), the Diwata pool, the firefly grotto and
 * the Kapre's roots. Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPosterStand, buildBench, buildKarinderya } from '@/models/props';
import { buildBahayKubo, buildConcreteHouse, buildBarangayHall } from '@/models/houses';
import { buildSariSari } from '@/models/buildings';
import { buildPalm, buildRock } from '@/models/nature';
import { buildMangrove, buildNarra, buildMango, buildBambooGrove, buildBanana } from '@/models/flora';
import { buildBalete, buildDock, buildFireflyBush } from '@/models/worldProps';
import { buildBangka } from '@/models/vehicles';
import { buildFishingNet, buildPlasticTable } from '@/models/streetProps';
import { buildFern } from '@/models/flora';
import { buildGiantLeaf, buildGlowCrystals, buildHornbill, buildJungleTree, buildKabayo, buildKabute, buildKandila, buildKarstFace, buildKarstTower, buildKatedral, buildMais, buildStalactite, buildStalagmite, buildTrailRoots, buildVines } from '@/models/palawan';
import { BEACH, BOARDWALK, BW_STAIRS, DOCK, FISSURE, FOOTBRIDGE, KATEDRAL, MONKEY_ROCK, PIER, RIVER, SEA_Y, SHELF_Y, SWAMP, uH } from './terrain';

const ROCK = { flags: { anchored: true, photographable: false } };
const FLOOR = { flags: { anchored: true } };
const FIXED = FLOOR;
type V3 = [number, number, number];
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const on = (x: number, z: number, dy = 0): V3 => [x, uH(x, z) + dy, z];

/** The bangka's route: lagoon → tunnel → balete chamber. */
export const RIDE_PATH: [number, number, number][] = [
  [0, -0.3, 37.5],
  [0, -0.3, -6],
  [-12, -0.3, -26],
  [-12, -0.3, -48],
  [0, -0.3, -64],
];
const TUNNEL: [number, number][] = [[0, 14], [0, -6], [-12, -26], [-12, -48], [0, -64]];

// ---- Gap 1: the Sabang pier ----
export function pierSpan(b: B, z0: number, z1: number) {
  const { x, y, w } = PIER;
  b.box(w, 0.16, z1 - z0, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [x, y - 0.08, (z0 + z1) / 2] });
  for (const s of [-1, 1]) b.box(0.08, 0.08, z1 - z0, { color: PAL.narraDark, r: 0, collide: false }, { pos: [x + s * (w / 2 - 0.05), y + 0.9, (z0 + z1) / 2] });
  for (let z = z0 + 0.4; z < z1; z += 2.5) {
    for (const s of [-1, 1]) {
      const g = uH(x + s * (w / 2 - 0.15), z);
      b.cyl(0.13, y - g + 0.2, { color: PAL.narraDark, bevel: 0.03, radial: 6 }, { pos: [x + s * (w / 2 - 0.15), (y + g) / 2, z] });
      b.box(0.07, 0.9, 0.07, { color: PAL.narraDark, r: 0, collide: false }, { pos: [x + s * (w / 2 - 0.05), y + 0.45, z] });
    }
  }
}

// ---- Gap 2: the mangrove boardwalk ----
export function boardwalkSpan(b: B, z0: number, z1: number) {
  const { x, y, w } = BOARDWALK;
  b.box(w, 0.14, z1 - z0, { color: 0x9a7a52, pattern: Pattern.planks, r: 0.02 }, { pos: [x, y - 0.07, (z0 + z1) / 2] });
  for (let z = z0 + 0.3; z < z1; z += 2.2) {
    for (const s of [-1, 1]) {
      b.box(0.15, y - SWAMP.bed + 0.1, 0.15, { color: 0x6a5238, r: 0.02 }, { pos: [x + s * (w / 2 - 0.1), (y + SWAMP.bed) / 2, z] });
      b.box(0.06, 0.95, 0.06, { color: 0x6a5238, r: 0, collide: false }, { pos: [x + s * (w / 2 + 0.02), y + 0.47, z] });
    }
  }
  for (const s of [-1, 1]) b.box(0.07, 0.07, z1 - z0, { color: 0x6a5238, r: 0, collide: false }, { pos: [x + s * (w / 2 + 0.02), y + 0.95, (z0 + z1) / 2] });
}

// ---- Gap 3: the cave footbridge over the fissure ----
export function footbridge(b: B) {
  const { x, w } = FOOTBRIDGE;
  const z0 = FISSURE.z0 - 0.6;
  const z1 = FISSURE.z1 + 0.6;
  b.box(w, 0.16, z1 - z0, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [x, -0.08, (z0 + z1) / 2] });
  for (const s of [-1, 1]) {
    b.box(0.08, 0.08, z1 - z0, { color: 0xc8b88a, r: 0, collide: false }, { pos: [x + s * (w / 2), 0.9, (z0 + z1) / 2] });
    for (const z of [z0 + 0.2, (z0 + z1) / 2, z1 - 0.2]) b.box(0.1, 1, 0.1, { color: PAL.narraDark, r: 0, collide: false }, { pos: [x + s * (w / 2), 0.45, z] });
  }
  b.box(w - 0.4, 2.2, 0.4, { color: PAL.narraDark, r: 0.03 }, { pos: [x, -1.2, (z0 + z1) / 2] });
}

function town(L: LevelBuilder, r: () => number) {
  L.spawn('office', (b) => buildBarangayHall(b), { pos: on(-12, 152), rot: [0, 0, 0] }, { ...FIXED, tags: ['tourist_office'] });
  L.spawn('sari-sari', (b) => buildSariSari(b), { pos: on(26, 168), rot: [0, -Math.PI / 2, 0] }, { tags: ['sari_sari'] });
  L.spawn('karinderya', (b) => buildKarinderya(b), { pos: on(-28, 170), rot: [0, Math.PI / 2, 0] }, { tags: ['karinderya'] });
  const houses: [number, number][] = [[-44, 156], [-40, 176], [36, 154], [44, 178], [-18, 182], [24, 184], [-56, 170], [56, 166]];
  houses.forEach(([x, z], i) => L.spawn('house', (b) => (i % 2 ? buildConcreteHouse(b, i + 2, 1) : buildBahayKubo(b, i + 2)), { pos: on(x, z), rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }, { ...FIXED, group: 'town', tags: ['house'] }));
  for (let i = 0; i < 18; i++) {
    const x = (i % 2 ? 1 : -1) * (30 + r() * 80);
    const z = 142 + r() * 44;
    if (Math.abs(x - PIER.x) < 8 || uH(x, z) < SEA_Y + 0.6) continue;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 11), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  // Bangkas pulled up on the river bank.
  for (const [x, z, ry] of [[-40, 144, 0.3], [-26, 143, -0.2], [52, 144, 0.1]] as const) L.spawn('bangka', (b) => buildBangka(b), { pos: on(x, z), rot: [0, Math.PI / 2 + ry, 0] }, { group: 'boats', tags: ['bangka', 'boat'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(PIER.x + 5.5, PIER.z1 - 3), rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (let i = 0; i < 2; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(PIER.x - 5 - i * 3, PIER.z1 - 2) }, { group: 'props' });
  beach(L, r);
}

/** Sabang beach: sand sloping into the sea east of town, tour bangkas on the sand and at anchor. */
function beach(L: LevelBuilder, r: () => number) {
  // The waterline: where the sand meets the sea.
  const shore = (z: number) => {
    for (let x = BEACH.x0; x < 116; x += 0.5) if (uH(x, z) < SEA_Y) return x;
    return 116;
  };
  [150, 158, 166, 174, 182].forEach((z, i) => {
    const x = shore(z);
    // One pulled up on the sand, one at anchor in the shallows (all facing the sea).
    L.spawn('bangka-beach', (b) => buildBangka(b), { pos: on(x - 6, z), rot: [0, Math.PI / 2 + (r() - 0.5) * 0.3, 0] }, { group: 'beach', tags: ['bangka', 'boat', 'sabang_beach'] });
    if (i % 2 === 0) L.spawn('bangka-moored', (b) => buildBangka(b), { pos: [x + 7 + r() * 3, SEA_Y, z + 3], rot: [0, Math.PI / 2 + (r() - 0.5) * 0.5, 0] }, { group: 'beach', tags: ['bangka', 'boat', 'sabang_beach', 'floats'] });
  });
  for (const [x, z] of [[72, 156], [74, 176]] as const) L.spawn('net', (b) => buildFishingNet(b), { pos: on(x, z), rot: [0, Math.PI / 2, 0] }, { group: 'beach', tags: ['sabang_beach'] });
  for (let i = 0; i < 3; i++) L.spawn('table', (b) => buildPlasticTable(b, i), { pos: on(66 + i * 2.5, 162 + i), rot: [0, i, 0] }, { group: 'beach' });
  // A beach hut with tour signs.
  L.spawn('beach-hut', (b) => buildBahayKubo(b, 91), { pos: on(64, 168), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['sabang_beach', 'bahay_kubo'] });
}

function pier(L: LevelBuilder) {
  L.spawn('pier', (b) => {
    pierSpan(b, PIER.z0, PIER.gap0);
    pierSpan(b, PIER.gap1, PIER.z1);
    for (const [z, d] of [[PIER.z0, -1], [PIER.z1, 1]] as const) b.add(S.wedge(PIER.w, PIER.y - 1.0 + 0.02, 2.4), { color: PAL.narra, pattern: Pattern.planks }, { pos: [PIER.x, 1.0, z + d * 1.2], rot: [0, d > 0 ? Math.PI : 0, 0] });
  }, {}, { ...FIXED, tags: ['pier'] });
  void RIVER;
}

function mangroves(L: LevelBuilder, r: () => number) {
  L.spawn('boardwalk', (b) => {
    boardwalkSpan(b, BOARDWALK.z0, BOARDWALK.gap0);
    boardwalkSpan(b, BOARDWALK.gap1, BOARDWALK.z1);
    // Stairs up the karst face to the shelf.
    const { n, rise, run } = BW_STAIRS;
    for (let i = 0; i < n; i++) {
      const top = BOARDWALK.y + (i + 1) * rise;
      const z = BOARDWALK.z0 - (i + 0.5) * run;
      b.box(BOARDWALK.w, top - SWAMP.bed, run + 0.02, { color: 0x9a8a72, pattern: Pattern.cobble, r: 0.02 }, { pos: [BOARDWALK.x, (top + SWAMP.bed) / 2, z] });
    }
    // Ramp up from the strip.
    b.add(S.wedge(BOARDWALK.w, BOARDWALK.y - 1.0 + 0.02, 2), { color: 0x9a7a52, pattern: Pattern.planks }, { pos: [BOARDWALK.x, 1.0, BOARDWALK.z1 + 1], rot: [0, Math.PI, 0] });
  }, {}, { ...FIXED, tags: ['boardwalk'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(BOARDWALK.x + 5.5, 117.5), rot: [0, -Math.PI / 2, 0] }, FIXED);
  L.spawn('sign-post', (b) => {
    b.box(0.15, 2.2, 0.15, { color: PAL.narraDark, r: 0.02 }, { pos: [0, 1.1, 0] });
  }, { pos: on(BOARDWALK.x - 2, 116) }, { group: 'props' });
  for (let i = 0; i < 95; i++) {
    const x = -115 + r() * 230;
    const z = SWAMP.z0 + 1 + r() * (SWAMP.z1 - SWAMP.z0 - 2);
    if (Math.abs(x - BOARDWALK.x) < 4) continue;
    L.spawn('mangrove', (b) => buildMangrove(b, i + 4), { pos: [x, SWAMP.bed + 1.6, z] }, { group: 'mangroves', tags: ['tree', 'mangrove', 'floats'] });
  }
}

function jungle(L: LevelBuilder, r: () => number) {
  for (let i = 0; i < 46; i++) {
    const x = -115 + r() * 230;
    const z = 50 + r() * 38;
    if (Math.abs(x) < 6 || (x < -2 && x > -14 && z > 74)) continue;
    L.spawn('tree', (b) => (i % 3 === 0 ? buildMango(b, i + 2) : buildNarra(b, i + 2)), { pos: on(x, z) }, { ...FIXED, group: 'jungle', tags: ['tree'] });
  }
  for (let i = 0; i < 6; i++) L.spawn('bamboo', (b) => buildBambooGrove(b, i + 40, 8), { pos: on(-60 + i * 22, 60 + (i % 2) * 18) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (let i = 0; i < 6; i++) L.spawn('banana', (b) => buildBanana(b, i + 50), { pos: on(20 + i * 6, 84 - (i % 2) * 3) }, { group: 'flora', tags: ['tree', 'banana', 'saging'] });
  // Ranger hut by the trail, with Ranger Joy's hornbill photo on its stand.
  L.spawn('ranger', (b) => buildBahayKubo(b, 77), { pos: on(14, 70), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['ranger_station'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(JOY_STAND.x, JOY_STAND.z), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // Rainforest giants with vines and orchids, the understory of giant leaves and ferns.
  const clear = (x: number, z: number) => Math.abs(x) < 7 || (x < 0 && x > -16 && z > 72) || Math.hypot(x - MONKEY_ROCK.x, z - MONKEY_ROCK.z) < 7 || Math.hypot(x - 14, z - 70) < 7;
  for (let i = 0; i < 22; i++) {
    const x = -112 + r() * 224;
    const z = 51 + r() * 38;
    if (clear(x, z)) continue;
    L.spawn('jungle-giant', (b) => buildJungleTree(b, i + 60, 11 + r() * 5), { pos: on(x, z) }, { ...FIXED, group: 'jungle', tags: ['tree', 'rainforest'] });
  }
  for (let i = 0; i < 40; i++) {
    const x = -112 + r() * 224;
    const z = 50 + r() * 40;
    if (clear(x, z)) continue;
    L.spawn('understory', (b) => (i % 3 === 0 ? buildFern(b, i + 3) : buildGiantLeaf(b, i + 3, 0.8 + r() * 0.6)), { pos: on(x, z) }, { group: 'understory', tags: ['plant', 'giant_leaf'] });
  }
  // Roots and rocks across the trail (step over them).
  for (const [x, z, ry] of [[-9, 85, 0.3], [-6, 78, -0.4], [-2, 70, 0.1], [0, 58, 0.2], [0, 51, -0.2]] as const) L.spawn('roots', (b) => buildTrailRoots(b, 5, Math.abs(z)), { pos: on(x, z), rot: [0, ry, 0] }, { group: 'trail', tags: ['roots'] });
  for (const [x, z, s] of [[-12, 80, 0.7], [4, 64, 0.6], [-4, 54, 0.8], [6, 76, 0.5]] as const) L.spawn('trail-rock', (b) => buildRock(b, s, Math.abs(x + z)), { pos: on(x, z) }, { group: 'trail', tags: ['rock'] });
  // Bato ng Unggoy: the karst pillar where the cheeky macaque sits, orchids on its face.
  L.spawn('monkey-rock', (b) => buildKarstTower(b, MONKEY_ROCK.h, 7, 0.45), { pos: on(MONKEY_ROCK.x, MONKEY_ROCK.z) }, { ...FIXED, tags: ['bato_ng_unggoy', 'karst'] });
  void SHELF_Y;
}

/** Where Ranger Joy's hornbill photo stands. */
export const JOY_STAND = { x: 19, z: 64 };

function lagoon(L: LevelBuilder) {
  L.spawn('dock', (b) => buildDock(b, 4.5, 3), { pos: [DOCK.x, DOCK.y, DOCK.z] }, { ...FIXED, tags: ['floats', 'dock'] });
  for (const [x, z] of [[-14, 46], [16, 47]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x)), { pos: on(x, z) }, { tags: ['tree', 'palm'] });
  // Karst cliff with the cave mouth (x∈[-5,5], 6 m tall): solid cores, a jagged limestone face in front.
  L.spawn('cliff', (b) => {
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [-17.5, 9, 10] });
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [17.5, 9, 10] });
    b.box(10, 14, 8, { color: PAL.rock, r: 0.4 }, { pos: [0, 13, 10] });
  }, {}, { ...ROCK, tags: ['cave_mouth'] });
  L.spawn('cliff-face', (b) => {
    b.at({ pos: [-17.75, -3, 14.1] }, () => buildKarstFace(b, 24.5, 24, 31, false));
    b.at({ pos: [17.75, -3, 14.1] }, () => buildKarstFace(b, 24.5, 23, 32, false));
    b.at({ pos: [0, 6.6, 14.1] }, () => buildKarstFace(b, 10, 14, 33, false));
    // Vines curtain over the mouth, a few swiftlet nests (dark dots) under the lip.
    // (Hanging from the underside of the lintel over the opening, which starts at y = 6.)
    b.at({ pos: [-3.2, 0, 13.2] }, () => buildVines(b, 6, 3));
    b.at({ pos: [3.2, 0, 13.2] }, () => buildVines(b, 6, 4));
  }, {}, { ...ROCK, tags: ['cave_mouth', 'karst'] });
  // The lagoon's flank towers: limestone faces toward the lagoon and the jungle shelf.
  L.spawn('flank-faces', (b) => {
    b.at({ pos: [-31.3, -3, 30], rot: [0, Math.PI / 2, 0] }, () => buildKarstFace(b, 32, 18, 41, false));
    b.at({ pos: [31.3, -3, 30], rot: [0, -Math.PI / 2, 0] }, () => buildKarstFace(b, 32, 18, 42, false));
    for (let i = 0; i < 4; i++) {
      b.at({ pos: [-52 - i * 20, SHELF_Y - 0.3, 46.3] }, () => buildKarstFace(b, 20.5, 11, 50 + i, false));
      b.at({ pos: [52 + i * 20, SHELF_Y - 0.3, 46.3] }, () => buildKarstFace(b, 20.5, 11, 60 + i, false));
    }
  }, {}, { ...ROCK, tags: ['karst'] });
  // Hero karst towers on the massif and the flanks (the skyline above the jungle).
  for (const [x, z, h, s] of [[-22, 2, 18, 1], [24, 0, 16, 2], [-46, 30, 14, 3], [50, 28, 15, 4], [-80, 24, 12, 5], [84, 20, 13, 6], [-34, -18, 20, 7], [40, -30, 17, 8]] as const)
    L.spawn('karst-tower', (b) => buildKarstTower(b, h, s + 70, 1.1), { pos: on(x, z, -0.5) }, { ...ROCK, tags: ['karst'] });
}

function cave(L: LevelBuilder) {
  L.spawn('riverbed', (b) => b.box(50, 1, 90, { color: 0x2a3a3a, r: 0 }, { pos: [-6, -3.5, -25] }), {}, ROCK);
  // The river tunnel: walls + ceiling along every segment.
  L.spawn('tunnel', (b) => {
    for (let i = 0; i < TUNNEL.length - 1; i++) {
      const [ax, az] = TUNNEL[i];
      const [bx, bz] = TUNNEL[i + 1];
      const len = Math.hypot(bx - ax, bz - az) + (i === 0 ? 0 : 6);
      const yaw = Math.atan2(bx - ax, bz - az);
      const cx = (ax + bx) / 2;
      const cz = (az + bz) / 2;
      const px = Math.cos(yaw);
      const pz = -Math.sin(yaw);
      for (const s of [-1, 1]) b.box(2, 10, len, { color: i % 2 ? PAL.rockDark : PAL.rock, r: 0.4 }, { pos: [cx + px * s * 5, 3, cz + pz * s * 5], rot: [0, yaw, 0] });
      b.box(12, 2, len, { color: PAL.rockDark, r: 0.4 }, { pos: [cx, 7, cz], rot: [0, yaw, 0] });
      for (let k = 0; k < 4; k++) b.add(S.cone(0.4, 1.8, 6), { color: 0x6a6a72 }, { pos: [cx + px * (k - 1.5) * 2 + Math.sin(yaw) * (k * 3 - 4), 5.2, cz + pz * (k - 1.5) * 2 + Math.cos(yaw) * (k * 3 - 4)], rot: [Math.PI, 0, 0] });
    }
  }, {}, ROCK);

  // The balete chamber: south landing, the fissure, the north floor.
  L.spawn('chamber-floor', (b) => {
    b.box(42, 2, 10, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [1, -1, -71] }); // landing (z -76..-66)
    b.box(42, 2, 23, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [1, -1, -93.5] }); // north floor (z -105..-82)
    b.box(20, 2, 36, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [-48, -1, -86] }); // firefly grotto
    b.box(12, 2, 18, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -114] }); // portal room
    // A rock lip between the pool and the fissure's lower water (the pool's edge never hangs over it).
    b.box(1.6, 5, FISSURE.z1 - FISSURE.z0 + 0.4, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [FISSURE.x0 - 0.4, -2.5, (FISSURE.z0 + FISSURE.z1) / 2] });
  }, {}, { ...FLOOR, tags: ['cave_floor'] });
  L.spawn('fissure', (b) => {
    b.box(FISSURE.x1 - FISSURE.x0, 1, FISSURE.z1 - FISSURE.z0 + 0.2, { color: 0x1e2a2c, r: 0 }, { pos: [(FISSURE.x0 + FISSURE.x1) / 2, -4.5, (FISSURE.z0 + FISSURE.z1) / 2] });
    for (let i = 0; i < 8; i++) b.add(S.blob(0.6, 1, 0.3, i + 70), { color: 0x4a4a50 }, { pos: [FISSURE.x0 + 3 + i * 5, -3.6, (FISSURE.z0 + FISSURE.z1) / 2 + ((i % 3) - 1)] });
  }, {}, ROCK);
  for (const z of [FISSURE.z0 - 0.4, FISSURE.z1 + 0.4]) L.spawn('bridge-posts', (b) => {
    for (const s of [-1, 1]) b.box(0.16, 1.2, 0.16, { color: PAL.narraDark, r: 0.02 }, { pos: [FOOTBRIDGE.x + s * (FOOTBRIDGE.w / 2 + 0.2), 0.6, z] });
  }, {}, { ...FIXED, tags: ['footbridge'] });
  L.spawn('chamber-rock', (b) => {
    b.box(57, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [-31.5, 5, -106] }); // north wall, west of the opening
    b.box(21, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [13.5, 5, -106] }); // ...and east of it (opening x∈[-3,3])
    b.box(34, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [-41, 5, -66] });
    b.box(16, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [14, 5, -66] });
    b.box(2, 14, 42, { color: PAL.rockDark, r: 0.4 }, { pos: [23, 5, -86] });
    // West wall, with a low opening (z -84..-79) into the dark Silid ng Katedral.
    b.box(2, 14, 23, { color: PAL.rockDark, r: 0.4 }, { pos: [-59, 5, -95.5] });
    b.box(2, 14, 14, { color: PAL.rockDark, r: 0.4 }, { pos: [-59, 5, -72] });
    b.box(2, 8, 5, { color: PAL.rockDark, r: 0.4 }, { pos: [-59, 8, -81.5] });
    // Ceiling with a hole for the sunbeam at (-12, -92).
    b.box(44, 2, 40, { color: PAL.rock, r: 0.4 }, { pos: [-36, 11, -86] });
    b.box(33, 2, 40, { color: PAL.rock, r: 0.4 }, { pos: [6.5, 11, -86] });
    b.box(4, 2, 23, { color: PAL.rock, r: 0.4 }, { pos: [-12, 11, -77.5] });
    b.box(4, 2, 11, { color: PAL.rock, r: 0.4 }, { pos: [-12, 11, -100.5] });
    // Portal room.
    for (const x of [-7, 7]) b.box(2, 8, 18, { color: PAL.rockDark, r: 0.4 }, { pos: [x, 3, -115] });
    b.box(16, 8, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [0, 3, -124] });
    b.box(16, 2, 20, { color: PAL.rock, r: 0.4 }, { pos: [0, 7, -115] });
    for (let i = 0; i < 10; i++) b.add(S.cone(0.5, 2.2, 6), { color: 0x6a6a72 }, { pos: [-50 + i * 7, 8.9, -70 - (i % 3) * 12], rot: [Math.PI, 0, 0] });
  }, {}, ROCK);
  L.spawn('north-wall-gap', (b) => b.box(6, 6, 2, { color: PAL.rockDark, r: 0.3 }, { pos: [0, 9, -106] }), {}, ROCK);
  L.spawn('pool-bed', (b) => b.box(18, 1, 40, { color: 0x1f3a40, r: 0 }, { pos: [-29, -6.5, -86] }), {}, ROCK);
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [5.5, 0, -70], rot: [0, -Math.PI / 2, 0] }, FIXED);

  // The Kapre's balete, its roots sealing the passage to the portal.
  L.spawn('balete', (b) => buildBalete(b), { pos: [13, 0, -98] }, ROCK);
  L.spawn('roots', (b) => {
    for (let i = 0; i < 7; i++) b.cyl(0.35, 6, { color: 0x7a5a42, bevel: 0.08, radial: 8 }, { pos: [-2.6 + i * 0.86, 3, -105], rot: [0, 0, i % 2 ? 0.12 : -0.12] });
    b.box(7, 0.8, 1.2, { color: 0x6a4a36, r: 0.2 }, { pos: [0, 0.4, -104.6] });
  }, {}, { flags: { anchored: true, photographable: false }, tags: ['kapre_roots'] });
  for (const [x, z, sd] of [[-48, -84, 1], [-51, -91, 2], [-45, -79, 3], [-53, -80, 4]] as const) L.spawn('fireflies', (b) => buildFireflyBush(b, sd), { pos: [x, 0, z] }, { flags: { anchored: true }, tags: ['fireflies'] });
  L.spawn('lanterns', (b) => {
    for (const [x, z] of [[-16, -70], [16, -72], [-16, -100], [4, -102], [-40, -94], [-3, -110], [3, -120], [3.5, -84]] as const) {
      b.cyl(0.06, 1.4, { color: PAL.narraDark, bevel: 0.02, radial: 6 }, { pos: [x, 0.7, z] });
      b.box(0.35, 0.45, 0.35, { color: PAL.glowWarm, mat: 'glow', r: 0.08, jitter: 0, collide: false }, { pos: [x, 1.6, z] });
    }
  }, {}, FLOOR);
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[18, -88, 1.4], [-6, -98, 1.0], [12, -70, 0.9]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  }, {}, FLOOR);
  formations(L);
  katedralChamber(L);
}

const FORMATION = { flags: { anchored: true } };

/** Named rock formations along the bangka ride, stalagmites, stalactites and glowing minerals. */
function formations(L: LevelBuilder) {
  // Each stands on a low rock ledge at the water's edge, facing the passing bangka.
  const ledge = (b: B) => {
    b.add(S.blob(1.4, 1, 0.3, 5), { color: 0x5e5c58 }, { pos: [0, -0.9, 0], scale: [1.2, 0.5, 1.2] });
    b.box(1.8, 3.2, 1.8, { color: 0x4e4c48, r: 0.4 }, { pos: [0, -2.6, 0] }); // its root down to the riverbed
  };
  const spots: [string, (b: B) => void, number, number, number][] = [
    ['kabute', buildKabute, 3.3, 4, -Math.PI / 2],
    ['kabayo', buildKabayo, -3.4, -1, Math.PI / 2],
    ['mais', buildMais, -3.2, -17.7, -2.1],
    ['kandila', buildKandila, -8.7, -38, -Math.PI / 2],
  ];
  for (const [name, fn, x, z, ry] of spots)
    L.spawn(`formation-${name}`, (b) => {
      ledge(b);
      b.at({ pos: [0, -0.5, 0] }, () => fn(b));
    }, { pos: [x, 0, z], rot: [0, ry, 0] }, { ...FORMATION, tags: ['pormasyon', name, 'cave_formation'] });
  // Glowing minerals growing out of the tunnel walls (on the walls' inner faces) and on the chamber floors.
  const crystals: [number, number, number, number][] = [
    [-4, 1.2, 8, 0x7ae8ff], [4, 0.8, -3, 0xc89aff], [-16, 1, -34, 0x7ae8ff], [-8, 1.4, -44, 0xffd27a], [1.6, 1, -59.5, 0xc89aff],
    [21.5, 0, -80, 0x7ae8ff], [21.5, 0, -100, 0xc89aff], [-57, 0, -100, 0x7ae8ff], [-57, 0, -70, 0xc89aff], [-16, 0, -103, 0xffd27a],
  ];
  crystals.forEach(([x, y, z, c], i) => L.spawn('crystals', (b) => buildGlowCrystals(b, i + 3, c), { pos: [x, y, z] }, { flags: { anchored: true, photographable: false }, tags: ['crystal'] }));
  // Stalagmites on the chamber floors, stalactites from the ceilings.
  L.spawn('stalagmites', (b) => {
    for (const [x, z, h] of [[18, -74, 2.4], [-16, -100, 1.8], [19, -103, 3], [-17, -79, 1.6], [20, -94, 2], [-54, -102, 2.6], [-55, -69, 1.8], [-40, -103, 1.4]] as const) b.at({ pos: [x, 0, z] }, () => buildStalagmite(b, h, Math.abs(Math.round(x + z))));
  }, {}, { flags: { anchored: true }, tags: ['stalagmite'] });
  L.spawn('stalactites', (b) => {
    for (let i = 0; i < 26; i++) {
      const x = -56 + ((i * 37) % 76);
      const z = -70 - ((i * 13) % 34);
      if (Math.abs(x + 12) < 4 && z < -76 && z > -102) continue; // the sunbeam
      b.at({ pos: [x, 10, z] }, () => buildStalactite(b, 1.2 + (i % 4) * 0.6, i));
    }
  }, {}, ROCK);
}

/** The dark Silid ng Katedral: entry landing, the black chasm crossed by Diwata stones, the Katedral. */
function katedralChamber(L: LevelBuilder) {
  const K = KATEDRAL;
  const W = K.x1 - K.x0 + 4;
  const cx = (K.x0 + K.x1) / 2;
  const cz = (K.z0 + K.z1) / 2;
  const D = K.z1 - K.z0;
  L.spawn('katedral-floor', (b) => {
    b.box(K.x1 + 2 - K.entryX, 2, D, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [(K.entryX + K.x1 + 2) / 2, -1, cz] }); // entry landing (through the wall)
    b.box(K.farX - K.x0, 2, D, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [(K.x0 + K.farX) / 2, -1, cz] }); // far landing
  }, {}, { ...FLOOR, tags: ['cave_floor'] });
  L.spawn('katedral-chasm', (b) => b.box(K.entryX - K.farX, 1, D, { color: 0x0e1418, r: 0 }, { pos: [(K.entryX + K.farX) / 2, -6.5, cz] }), {}, ROCK);
  L.spawn('katedral-rock', (b) => {
    b.box(W, 18, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [cx, 7, K.z0 - 1] });
    b.box(W, 18, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [cx, 7, K.z1 + 1] });
    b.box(2, 18, D + 4, { color: PAL.rockDark, r: 0.4 }, { pos: [K.x0 - 1, 7, cz] });
    b.box(W, 2, D + 4, { color: PAL.rock, r: 0.4 }, { pos: [cx, 15, cz] });
    for (let i = 0; i < 18; i++) b.at({ pos: [K.x0 + 3 + ((i * 7) % (W - 6)), 14, K.z0 + 2 + ((i * 11) % (D - 4))] }, () => buildStalactite(b, 1.5 + (i % 4) * 0.8, i + 40));
  }, {}, ROCK);
  // The Katedral faces the chasm (+X); the Kandila glows beside it; crystals light the far wall a little.
  L.spawn('katedral', (b) => buildKatedral(b), { pos: [K.x0 + 2.4, 0, K.stoneZ], rot: [0, Math.PI / 2, 0] }, { ...FORMATION, tags: ['katedral', 'pormasyon', 'cave_formation'] });
  L.spawn('katedral-kandila', (b) => buildKandila(b), { pos: [K.x0 + 3, 0, K.stoneZ + 9] }, { ...FORMATION, tags: ['kandila', 'pormasyon', 'cave_formation'] });
  for (const [x, z, c] of [[K.x0 + 1.5, K.stoneZ - 10, 0xc89aff], [K.x0 + 1.5, K.stoneZ + 13, 0x7ae8ff], [K.entryX + 2, K.z0 + 1.5, 0x7ae8ff]] as const)
    L.spawn('crystals', (b) => buildGlowCrystals(b, Math.abs(z), c), { pos: [x, 0, z] }, { flags: { anchored: true, photographable: false }, tags: ['crystal'] });
  // A rope post and a warning sign at the edge of the chasm.
  L.spawn('chasm-posts', (b) => {
    for (const z of [K.stoneZ - 2, K.stoneZ + 2]) b.box(0.16, 1.1, 0.16, { color: PAL.narraDark, r: 0.02 }, { pos: [K.entryX + 0.4, 0.55, z] });
  }, {}, { ...FIXED, tags: ['katedral_edge'] });
}

export function buildUnderground() {
  const L = new LevelBuilder();
  const r = rng(1999);
  town(L, r);
  pier(L);
  mangroves(L, r);
  jungle(L, r);
  lagoon(L);
  cave(L);
  return L.pieces;
}

// ---- Staged old photos ----
export function stagePier(L: LevelBuilder) {
  L.spawn('pier-span', (b) => pierSpan(b, PIER.gap0 - 0.3, PIER.gap1 + 0.3), {}, { tags: ['pier'] });
}
export function stageBoardwalk(L: LevelBuilder) {
  L.spawn('boardwalk-span', (b) => boardwalkSpan(b, BOARDWALK.gap0 - 0.3, BOARDWALK.gap1 + 0.3), {}, { tags: ['boardwalk'] });
}
/** Ranger Joy's prized photo: a rhinoceros hornbill on a branch in the canopy. */
export function stageHornbill(L: LevelBuilder) {
  L.spawn('hornbill', (b) => buildHornbill(b), { pos: [0, 0, 0] }, { tags: ['larawan_ni_joy', 'hornbill'] });
  L.spawn('canopy', (b) => {
    for (let i = 0; i < 5; i++) b.add(S.blob(1.6, 1, 0.2, i + 3), { color: [0x3f8a3a, 0x2f7a3a, 0x4f9a3e][i % 3] }, { pos: [-3 + i * 1.5, 3.6 + (i % 2), -2.5] });
  }, {}, { tags: ['tree'] });
}
export function stageFootbridge(L: LevelBuilder) {
  L.spawn('footbridge', (b) => footbridge(b), {}, { tags: ['footbridge', 'bridge'] });
}

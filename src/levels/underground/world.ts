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
import { BOARDWALK, BW_STAIRS, DOCK, FISSURE, FOOTBRIDGE, PIER, RIVER, SHELF_Y, SWAMP, uH } from './terrain';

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
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 1 : -1) * (30 + r() * 80);
    const z = 142 + r() * 44;
    if (Math.abs(x - PIER.x) < 8) continue;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 11), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  // Bangkas pulled up on the river bank.
  for (const [x, z, ry] of [[-40, 144, 0.3], [-26, 143, -0.2], [52, 144, 0.1]] as const) L.spawn('bangka', (b) => buildBangka(b), { pos: on(x, z), rot: [0, Math.PI / 2 + ry, 0] }, { group: 'boats', tags: ['bangka', 'boat'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(PIER.x + 5.5, PIER.z1 - 3), rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (let i = 0; i < 2; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(PIER.x - 5 - i * 3, PIER.z1 - 2) }, { group: 'props' });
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
  for (let i = 0; i < 60; i++) {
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
  for (let i = 0; i < 6; i++) L.spawn('banana', (b) => buildBanana(b, i + 50), { pos: on(20 + i * 6, 84 - (i % 2) * 3) }, { group: 'flora', tags: ['tree', 'banana'] });
  // Ranger hut by the trail.
  L.spawn('ranger', (b) => buildBahayKubo(b, 77), { pos: on(14, 70), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['ranger_station'] });
  void SHELF_Y;
}

function lagoon(L: LevelBuilder) {
  L.spawn('dock', (b) => buildDock(b, 4.5, 3), { pos: [DOCK.x, DOCK.y, DOCK.z] }, { ...FIXED, tags: ['floats', 'dock'] });
  for (const [x, z] of [[-14, 46], [16, 47]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x)), { pos: on(x, z) }, { tags: ['tree', 'palm'] });
  // Karst cliff with the cave mouth (x∈[-5,5], 6 m tall).
  L.spawn('cliff', (b) => {
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [-17.5, 9, 10] });
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [17.5, 9, 10] });
    b.box(10, 14, 8, { color: PAL.rock, r: 0.4 }, { pos: [0, 13, 10] });
    for (let i = 0; i < 8; i++) b.add(S.blob(3, 1, 0.3, i + 50), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.1, collide: false }, { pos: [-26 + i * 7.5, 20, 9] });
  }, {}, { ...ROCK, tags: ['cave_mouth'] });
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
    b.box(2, 14, 42, { color: PAL.rockDark, r: 0.4 }, { pos: [-59, 5, -86] });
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
export function stageFootbridge(L: LevelBuilder) {
  L.spawn('footbridge', (b) => footbridge(b), {}, { tags: ['footbridge', 'bridge'] });
}

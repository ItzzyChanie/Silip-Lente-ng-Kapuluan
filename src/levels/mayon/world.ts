/**
 * Mayon's builds: the barangay (start), the lahar channel's bridge (swept
 * away: gap 1), the road causeway the lava buried (gap 2), the Cagsawa ruins
 * with the Nuno's mound in front of the belfry, and the church on the hill
 * (the evacuation center) with its long stairway (missing its middle: gap 3).
 * Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPosterStand, buildBench, buildFlagPole, buildBasketballHoop } from '@/models/props';
import { buildBahayKubo, buildBarangayHall, buildChapel, buildConcreteHouse } from '@/models/houses';
import { buildSariSari } from '@/models/buildings';
import { buildChurch } from '@/models/church';
import { buildEvacHall, buildPunso } from '@/models/worldProps';
import { buildBanana, buildBoulder, buildMango, buildAcacia, buildFlowerShrub } from '@/models/flora';
import { buildPalm } from '@/models/nature';
import { buildElectricPost, buildRoadSign, buildWaterDrum } from '@/models/streetProps';
import { CAGSAWA, CHURCH_HILL, CROSSING, LAVA, LAHAR_LINE, PUNSO, STAIRS, STAIRS_Z0, STAIR_GAP, STEPS, TOP_Y, mH, stepZ } from './terrain';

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

function barangay(L: LevelBuilder, r: () => number) {
  L.spawn('brgy-hall', (b) => buildBarangayHall(b), { pos: on(-14, 124), rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['barangay_hall'] });
  L.spawn('sari-sari', (b) => buildSariSari(b), { pos: on(14, 118), rot: [0, -Math.PI / 2, 0] }, { tags: ['sari_sari'] });
  L.spawn('chapel', (b) => buildChapel(b), { pos: on(16, 136), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['chapel'] });
  L.spawn('court', (b) => {
    b.box(12, 0.08, 18, { color: 0x6a8aa8, r: 0, outline: false }, { pos: [0, 0.04, 0] });
    b.at({ pos: [0, 0, -8.6] }, () => buildBasketballHoop(b));
  }, { pos: on(-30, 132) }, { ...FIXED, tags: ['basketball_court'] });
  const houses: [number, number, number][] = [[-30, 108, 1], [-40, 120, 0], [-44, 140, 1], [30, 106, 0], [36, 124, 1], [42, 142, 0], [-16, 148, 1], [24, 152, 0]];
  houses.forEach(([x, z, k], i) => L.spawn('house', (b) => (k ? buildConcreteHouse(b, i + 3, i % 3 === 0 ? 2 : 1) : buildBahayKubo(b, i + 3)), { pos: on(x, z), rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }, { ...FIXED, group: 'barangay', tags: ['house'] }));
  for (const [x, z] of [[-8, 104], [8, 104], [-8, 144], [8, 144]] as const) L.spawn('post', (b) => buildElectricPost(b), { pos: on(x, z) }, { group: 'posts' });
  for (const [x, z] of [[-24, 116], [26, 114], [-2, 130]] as const) L.spawn('drum', (b) => buildWaterDrum(b), { pos: on(x, z) }, { group: 'props' });
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 1 : -1) * (50 + r() * 50);
    const z = 100 + r() * 50;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 31), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  for (let i = 0; i < 8; i++) L.spawn('banana', (b) => buildBanana(b, i + 7), { pos: on(-60 + i * 16, 98 + (i % 2) * 4) }, { group: 'flora', tags: ['tree', 'banana'] });
  // The bridge's old photo, by the road down to the channel.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(6.5, CROSSING.zS + 7), rot: [0, -Math.PI / 2, 0] }, FIXED);
  L.spawn('sign', (b) => buildRoadSign(b), { pos: on(-4.2, CROSSING.zS + 4) }, { group: 'props' });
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
  // Boulders the lahar carried, along both banks.
  const r = rng(51);
  for (let i = 0; i < 14; i++) {
    const t = r();
    const x = -140 + t * 280;
    if (Math.abs(x) < 12) continue;
    const zc = x < 0 ? 77 + (x / 60) * 3 : 80 + (x / 60) * 3;
    const z = zc + (r() > 0.5 ? 13 : -13) + r() * 3;
    if (mH(x, z) < 0) continue;
    L.spawn('boulder', (b) => buildBoulder(b, 1 + r(), i + 3), { pos: on(x, z) }, { group: 'boulders', tags: ['rock'] });
  }
  void LAHAR_LINE;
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
    L.spawn('bomb', (b) => b.add(S.blob(0.8 + r() * 0.8, 1, 0.3, i + 60), { color: 0x2a2624 }, { pos: [0, 0.5, 0] }), { pos: on(x, z) }, { group: 'boulders', tags: ['rock'] });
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
}

function churchHill(L: LevelBuilder) {
  L.spawn('church-stairs', (b) => {
    for (let i = 0; i < STEPS; i++) if (i < STAIR_GAP.from || i > STAIR_GAP.to) churchStep(b, i);
  }, {}, { ...FIXED, tags: ['stairs', 'church_stairs'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(STAIRS.x + 5, STAIRS_Z0 + 4), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // The church (evacuation center) on top, its yard full of tents.
  const cz = CHURCH_HILL.z - 6;
  L.spawn('church', (b) => buildChurch(b), { pos: [CHURCH_HILL.x, TOP_Y, cz] }, { ...FIXED, tags: ['church', 'evacuation'] });
  L.spawn('evac-hall', (b) => buildEvacHall(b), { pos: [CHURCH_HILL.x - 12, TOP_Y, CHURCH_HILL.z + 6], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['evacuation'] });
  [[10, 8, 0x2f6fdb], [13, 2, 0xd8d4cc], [-12, -4, 0x2f6fdb], [12, -6, 0xe85a4a]].forEach(([x, z, c], i) => L.spawn('tent', (b) => tent(b, c), { pos: [CHURCH_HILL.x + x, TOP_Y, CHURCH_HILL.z + z], rot: [0, i * 0.4, 0] }, { group: 'tents', tags: ['tent'] }));
  L.spawn('flag', (b) => buildFlagPole(b), { pos: [CHURCH_HILL.x - 6, TOP_Y, CHURCH_HILL.z + 14] }, { group: 'props' });
  for (let i = 0; i < 3; i++) L.spawn('bench', (b) => buildBench(b), { pos: on(-6 + i * 4, STAIRS_Z0 + 9) }, { group: 'props' });
}

function countryside(L: LevelBuilder, r: () => number) {
  for (let i = 0; i < 26; i++) {
    const x = -140 + r() * 280;
    const z = -150 + r() * 230;
    if (Math.abs(x) < 10 || (z > LAVA.z0 - 3 && z < LAVA.z1 + 3) || (z > 64 && z < 96) || Math.hypot(x - CHURCH_HILL.x, z - CHURCH_HILL.z) < CHURCH_HILL.r + 3 || Math.hypot(x - CAGSAWA.x - 7, z - CAGSAWA.z) < 22) continue;
    L.spawn('tree', (b) => (i % 3 === 0 ? buildMango(b, i + 5) : i % 3 === 1 ? buildAcacia(b, i + 5, 0.8) : buildPalm(b, 7 + r() * 2, i + 5)), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  }
  for (const [x, z] of [[-40, 50], [44, 46], [-60, -30], [70, -50]] as const) L.spawn('kubo', (b) => buildBahayKubo(b, Math.abs(x)), { pos: on(x, z), rot: [0, r() * 3, 0] }, { ...FIXED, group: 'farm', tags: ['house', 'bahay_kubo'] });
}

export function buildMayon() {
  const L = new LevelBuilder();
  const r = rng(1814);
  barangay(L, r);
  laharChannel(L);
  lavaRoad(L);
  cagsawaRuins(L);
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

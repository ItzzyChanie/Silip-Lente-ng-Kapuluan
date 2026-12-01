/**
 * Manila builds: the quay walls of the Pasig, the Esplanade promenade (gap 1)
 * and its stairs up to the street, Jones Bridge (its middle span is gap 2),
 * the jeepney terminal, city blocks on both banks, the light-rail viaduct and
 * station (its missing segment is the side gap), the stalled-traffic
 * barricade, Plaza Liwanag and the city museum with its entrance staircase
 * (gap 3). Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPalm, buildTree } from '@/models/nature';
import { buildBench, buildFlagPole, buildLampPost, buildPosterStand } from '@/models/props';
import { buildArko, buildBarricade, buildCityBlock, buildGiantParol } from '@/models/worldProps';
import { buildRowHouse } from '@/models/heritage';
import { buildGasLamp } from '@/models/streetProps';
import { BRIDGE, ESPLANADE, ESP_STAIRS, LRT, MUSEUM, PLAZA, RIVER, museumStepZ } from './terrain';

const FIXED = { flags: { anchored: true } };
const WALL = { flags: { anchored: true, photographable: false } };
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const COLORS = [0xf3d6a0, 0xc8d8e8, 0xf0b8a0, 0xd8e8c0, 0xe8d0f0, 0xfff0c0];
const STONE = 0xc8c0b0;
const CONCRETE = 0xb8b4ac;

/** The jeep's route (north terminal → Plaza Liwanag). */
export const JEEP_PATH: [number, number, number][] = [
  [0, 0, 46],
  [0, 0, -132],
];
export const BARRICADE_Z = -80;

// ---- Gap 1: the esplanade deck ----
export function esplanadeSpan(b: B, x0: number, x1: number) {
  const { y, z0, z1 } = ESPLANADE;
  const zc = (z0 + z1) / 2;
  b.box(x1 - x0, 0.3, z1 - z0, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [(x0 + x1) / 2, y - 0.15, zc] });
  b.box(x1 - x0, 0.9, 0.25, { color: STONE, r: 0.04 }, { pos: [(x0 + x1) / 2, y + 0.45, z0 + 0.12] }); // river-side parapet
  for (let x = x0 + 1; x < x1; x += 4) b.box(0.5, y - RIVER.bed, 0.5, { color: CONCRETE, r: 0.04 }, { pos: [x, (y + RIVER.bed) / 2 - 0.15, z0 + 0.8] });
}

// ---- Gap 2: Jones Bridge's middle span (and its pier) ----
export function bridgeSpan(b: B, z0: number, z1: number) {
  const { x, w } = BRIDGE;
  const zc = (z0 + z1) / 2;
  const len = z1 - z0;
  b.box(w, 1.2, len, { color: CONCRETE, r: 0.04 }, { pos: [x, -0.6, zc] });
  b.box(w - 3, 0.04, len, { color: 0x4a4a50, r: 0, outline: false }, { pos: [x, 0.02, zc] });
  for (const s of [-1, 1]) {
    b.box(0.4, 1, len, { color: STONE, pattern: Pattern.brick, r: 0.04 }, { pos: [x + s * (w / 2 - 0.2), 0.5, zc] });
    b.box(0.6, 0.15, len, { color: 0xe8e0d0, r: 0.03 }, { pos: [x + s * (w / 2 - 0.2), 1.07, zc] });
    // Arch facing under the deck.
    b.add(S.archWall(len, 3.6, 0.5, len * 0.4, 2.6), { color: STONE, pattern: Pattern.brick }, { pos: [x + s * (w / 2 - 0.25), -4.8, zc], rot: [0, Math.PI / 2, 0] });
  }
}
function bridgeLamp(b: B, z: number) {
  for (const s of [-1, 1]) b.at({ pos: [BRIDGE.x + s * (BRIDGE.w / 2 - 0.2), 1.1, z] }, () => buildGasLamp(b));
}

// ---- Gap 3: the museum's entrance staircase ----
export function museumStep(b: B, i: number) {
  const top = (i + 1) * MUSEUM.stepH;
  b.box(MUSEUM.w, top, MUSEUM.stepD + 0.02, { color: 0xe8e0d0, r: 0.02 }, { pos: [0, top / 2, museumStepZ(i)] });
}

// ---- Side gap: the light-rail viaduct segment ----
export function viaduct(b: B, z0: number, z1: number) {
  const { x, y } = LRT;
  const zc = (z0 + z1) / 2;
  const len = z1 - z0;
  b.box(8, 1, len, { color: CONCRETE, r: 0.04 }, { pos: [x, y - 0.5, zc] });
  for (const s of [-1, 1]) {
    b.box(0.2, 0.18, len, { color: 0x6a6a72, r: 0.02 }, { pos: [x + s * 0.75, y + 0.09, zc] });
    b.box(0.25, 1, len, { color: 0xd8d4cc, r: 0.03 }, { pos: [x + s * 3.9, y + 0.5, zc] });
  }
  for (let z = z0 + 0.6; z < z1; z += 0.9) b.box(2.2, 0.1, 0.25, { color: 0x5a4a3a, r: 0, outline: false }, { pos: [x, y + 0.03, z] });
}

function river(L: LevelBuilder) {
  L.spawn('quays', (b) => {
    for (const [z, d] of [[RIVER.z1 + 0.5, 1], [RIVER.z0 - 0.5, -1]] as const) {
      b.box(300, -RIVER.bed, 1, { color: STONE, pattern: Pattern.brick, r: 0.05 }, { pos: [0, RIVER.bed / 2, z] });
      void d;
    }
  }, {}, WALL);
  // Street-level parapets along both quays (openings at the bridge and the esplanade stairs).
  L.spawn('parapets', (b) => {
    const runs: [number, number, number][] = [
      [-150, -9.2, RIVER.z1 + 0.6],
      [BRIDGE.w / 2 + 0.2, 150, RIVER.z1 + 0.6],
      [-150, -BRIDGE.w / 2 - 0.2, RIVER.z0 - 0.6],
      [BRIDGE.w / 2 + 0.2, 150, RIVER.z0 - 0.6],
    ];
    for (const [x0, x1, z] of runs) b.box(x1 - x0, 1, 0.5, { color: STONE, r: 0.04 }, { pos: [(x0 + x1) / 2, 0.5, z] });
  }, {}, { ...FIXED, tags: ['parapet'] });
}

function esplanade(L: LevelBuilder) {
  const { x0, x1, gap0, gap1, y, z0, z1 } = ESPLANADE;
  L.spawn('esplanade', (b) => {
    esplanadeSpan(b, x0, gap0);
    esplanadeSpan(b, gap1, x1);
    // West end wall, and the stairs up to the street at the east end (rising toward +X).
    b.box(0.5, 1.6, z1 - z0, { color: STONE, r: 0.04 }, { pos: [x0 - 0.25, y + 0.8, (z0 + z1) / 2] });
    const { n, x0: sx, run } = ESP_STAIRS;
    const rise = -y / n;
    for (let i = 0; i < n; i++) {
      const top = y + (i + 1) * rise;
      b.box(run + 0.02, top - RIVER.bed, z1 - z0 - 1, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [sx + (i + 0.5) * run, (top + RIVER.bed) / 2, (z0 + z1) / 2 + 0.5] });
    }
    const lx0 = sx + n * run;
    b.box(4, -RIVER.bed, RIVER.z1 - z0, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [lx0 + 2, RIVER.bed / 2, (z0 + RIVER.z1) / 2] });
  }, {}, { ...FIXED, tags: ['esplanade'] });
  L.spawn('esp-props', (b) => {
    for (let x = x0 + 6; x < x1 - 4; x += 12) {
      if (x > gap0 - 2 && x < gap1 + 2) continue;
      b.at({ pos: [x, y, z1 - 0.6] }, () => buildLampPost(b));
      b.at({ pos: [x + 5, y, z1 - 1], rot: [0, Math.PI, 0] }, () => buildBench(b));
    }
  }, {}, { ...FIXED, group: 'props' });
  // The esplanade's old photo, on a stand near the start.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [-110, y, z1 - 0.8], rot: [0, Math.PI, 0] }, FIXED);
}

function jonesBridge(L: LevelBuilder) {
  L.spawn('jones-bridge', (b) => {
    bridgeSpan(b, BRIDGE.gap1, RIVER.z1);
    bridgeSpan(b, RIVER.z0, BRIDGE.gap0);
    for (const z of [17, -15]) b.box(BRIDGE.w - 1, -RIVER.bed - 1.2, 3, { color: STONE, pattern: Pattern.brick, r: 0.06 }, { pos: [BRIDGE.x, (RIVER.bed - 1.2) / 2, z] });
    for (const z of [24, 12, -10, -20]) bridgeLamp(b, z);
    // Twisted ends where the span fell.
    for (const z of [BRIDGE.gap1, BRIDGE.gap0]) for (let k = -3; k <= 3; k++) b.box(0.06, 0.06, 0.8, { color: 0x6a4a3a, r: 0, collide: false }, { pos: [BRIDGE.x + k * 1.2, -0.5, z + (z > 0 ? -0.3 : 0.3)], rot: [0.4 * k, 0, 0] });
  }, {}, { ...FIXED, tags: ['jones_bridge', 'bridge', 'landmark'] });
}

function northBank(L: LevelBuilder, r: () => number) {
  // The jeepney terminal (Mang Kanor's last trip), with Jones Bridge's old postcard.
  L.spawn('terminal', (b) => {
    for (const [x, z] of [[5.5, 41], [5.5, 51], [11, 41], [11, 51]] as const) b.cyl(0.12, 3.2, { color: 0x6a6a72, radial: 8 }, { pos: [x, 1.6, z] });
    b.box(7, 0.2, 12, { color: PAL.jeepBlue, r: 0.04 }, { pos: [8.25, 3.3, 46] });
    b.box(4, 0.45, 0.8, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [9.5, 0.45, 46] });
  }, {}, { ...FIXED, tags: ['terminal'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [7, 0, 38], rot: [0, -Math.PI / 2, 0] }, FIXED);
  let seed = 3;
  for (const z of [38, 52, 76, 90, 106, 122]) for (const s of [-1, 1]) {
    if (s > 0 && z < 56) continue;
    const old = seed % 2 === 0;
    L.spawn('building', (b) => (old ? buildRowHouse(b, 10, 10, seed) : buildCityBlock(b, 10, 12, 10 + (seed % 3) * 4, COLORS[seed % 6], seed)), { pos: [s * 18, 0, z], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, { ...FIXED, group: 'north', tags: ['building'] });
    seed++;
  }
  for (let i = 0; i < 8; i++) L.spawn('building', (b) => buildCityBlock(b, 12, 10, 12 + (i % 3) * 6, COLORS[i % 6], i + 30), { pos: [-54 - (i % 4) * 24, 0, 40 + Math.floor(i / 4) * 40] }, { ...FIXED, group: 'north', tags: ['building'] });
  for (const [x, z] of [[-8, 70], [8, 84], [-8, 100], [8, 116]] as const) L.spawn('tree', (b) => buildTree(b, 5, Math.abs(z)), { pos: [x, 0, z] }, { ...FIXED, group: 'trees', tags: ['tree'] });
  void r;
}

function southBank(L: LevelBuilder) {
  let seed = 11;
  for (const z of [-34, -50, -90, -106]) {
    L.spawn('building', (b) => buildCityBlock(b, 10, 8, 9 + (seed % 3) * 3, COLORS[seed % 6], seed), { pos: [-17, 0, z], rot: [0, Math.PI / 2, 0] }, { ...FIXED, group: 'south', tags: ['building'] });
    L.spawn('building', (b) => buildCityBlock(b, 10, 8, 10 + (seed % 3) * 4, COLORS[(seed + 2) % 6], seed + 1), { pos: [38, 0, z], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, group: 'south', tags: ['building'] });
    seed += 2;
  }
  for (let i = 0; i < 6; i++) L.spawn('building', (b) => buildCityBlock(b, 14, 12, 14 + (i % 3) * 6, COLORS[(i + 3) % 6], i + 50), { pos: [-48 - (i % 3) * 30, 0, -42 - Math.floor(i / 3) * 50] }, { ...FIXED, group: 'south', tags: ['building'] });
  // The stalled-traffic barricade (NOT anchored: carve it away with a photo).
  L.spawn('barricade', (b) => buildBarricade(b), { pos: [0, 0, BARRICADE_Z] }, { tags: ['harang'] });
  // The light-rail viaduct (columns, deck) and the station.
  L.spawn('lrt', (b) => {
    viaduct(b, LRT.z1, LRT.gap0);
    viaduct(b, LRT.gap1, LRT.z0);
    for (let z = LRT.z0 - 4; z > LRT.z1; z -= 11) if (z < LRT.gap0 - 1 || z > LRT.gap1 + 1) b.box(1.4, LRT.y - 1, 1.4, { color: CONCRETE, r: 0.06 }, { pos: [LRT.x, (LRT.y - 1) / 2, z] });
  }, {}, { ...FIXED, tags: ['lrt', 'viaduct'] });
  const sz = LRT.stationZ;
  L.spawn('station', (b) => {
    b.box(18, 0.4, 14, { color: 0xd8d4cc, r: 0.04 }, { pos: [LRT.x + 1, LRT.y + 0.2, sz - 3] });
    for (const [x, z] of [[-7, -9], [9, -9], [-7, 3], [9, 3]] as const) b.cyl(0.25, 4, { color: 0x6a6a72, radial: 8 }, { pos: [LRT.x + 1 + x, LRT.y + 2.4, sz + z] });
    b.box(19, 0.3, 15, { color: PAL.jeepBlue, r: 0.04 }, { pos: [LRT.x + 1, LRT.y + 4.5, sz - 3] });
    // Stairs down to the street (east side, toward +Z).
    const n = Math.round(LRT.y / 0.3);
    for (let i = 0; i < n; i++) {
      const top = LRT.y - i * (LRT.y / n);
      b.box(3, top, 0.42, { color: 0xc8c4bc, r: 0.02 }, { pos: [LRT.x + 8.5, top / 2, sz + 4 + (i + 0.5) * 0.4] });
    }
    for (let z = LRT.z0 - 4; z > LRT.z1; z -= 11) void z;
  }, {}, { ...FIXED, tags: ['station', 'lrt'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [LRT.x + 7, LRT.y + 0.4, sz - 6], rot: [0, -Math.PI / 2, 0] }, FIXED);
  for (const [x, z] of [[-8, -40], [8, -56], [-8, -96], [8, -112]] as const) L.spawn('tree', (b) => buildTree(b, 5, Math.abs(z)), { pos: [x, 0, z] }, { ...FIXED, group: 'trees', tags: ['tree'] });
}

function plaza(L: LevelBuilder) {
  L.spawn('arko-site', (b) => {
    for (const x of [-4.5, 4.5]) b.box(1.8, 0.6, 2, { color: PAL.stoneDark, r: 0.1 }, { pos: [x, 0.3, -140] }); // old arch foundations
  }, {}, FIXED);
  L.spawn('giant-parol', (b) => buildGiantParol(b), { pos: [-14, 0, -130] }, { ...FIXED, tags: ['parol'] });
  L.spawn('plaza-props', (b) => {
    for (const [x, z] of [[-18, -134], [18, -134], [-18, -146], [18, -146]] as const) b.at({ pos: [x, 0, z] }, () => buildLampPost(b));
    for (const [x, z] of [[-12, -138], [12, -138]] as const) b.at({ pos: [x, 0, z], rot: [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, () => buildBench(b));
    b.at({ pos: [22, 0, -128] }, () => buildFlagPole(b, 9));
  }, {}, { ...FIXED, group: 'props' });
  for (const [x, z] of [[-26, -146], [26, -146], [-26, -126]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x + z)), { pos: [x, 0, z] }, { ...FIXED, tags: ['tree', 'palm'] });
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 12; i++) b.add(S.cone(0.25, 0.4, 3), { color: [PAL.jeepRed, PAL.jeepYellow, PAL.jeepBlue][i % 3], collide: false, sway: 0.5 }, { pos: [-11 + i * 2, 6.6 - Math.sin((i / 11) * Math.PI) * 0.6, -130], rot: [Math.PI, 0, 0] });
  }, {}, FIXED);
  // The museum staircase's old photo.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [12, 0, -147] }, FIXED);
}

function museum(L: LevelBuilder) {
  const tz0 = museumStepZ(MUSEUM.steps - 1) - MUSEUM.stepD / 2;
  const ty = MUSEUM.terraceY;
  L.spawn('museum', (b) => {
    // The terrace (entrance level) and the building behind it.
    b.box(34, ty, 6, { color: 0xd8d0c0, pattern: Pattern.brick, r: 0.05 }, { pos: [0, ty / 2, tz0 - 3] });
    b.box(48, 18, 24, { color: 0xeae4d6, r: 0.1 }, { pos: [0, 9, tz0 - 18] });
    b.box(49, 1, 25, { color: 0xd8d0c0, r: 0.08 }, { pos: [0, 18.5, tz0 - 18] });
    // Portico: columns, entablature, pediment, doors.
    for (let i = 0; i < 8; i++) b.cyl(0.6, 10, { color: 0xf4efe4, bevel: 0.08, radial: 14 }, { pos: [-12.25 + i * 3.5, ty + 5, tz0 - 4.6] });
    b.box(30, 1.4, 3, { color: 0xeae4d6, r: 0.06 }, { pos: [0, ty + 10.7, tz0 - 5.2] });
    b.add(S.prism(30, 4, 3), { color: 0xf4efe4 }, { pos: [0, ty + 11.4, tz0 - 5.2] });
    b.add(S.archWall(5, 6, 0.4, 3, 4.5), { color: 0x5a4a3a }, { pos: [0, ty, tz0 - 6.05] });
    // Side cheek walls of the staircase.
    for (const s of [-1, 1]) b.box(1, ty, MUSEUM.steps * MUSEUM.stepD + 0.4, { color: 0xd8d0c0, pattern: Pattern.brick, r: 0.05 }, { pos: [s * (MUSEUM.w / 2 + 0.5), ty / 2, MUSEUM.stairsZ0 - (MUSEUM.steps * MUSEUM.stepD) / 2] });
    // The stairs (missing their middle).
    for (let i = 0; i < MUSEUM.steps; i++) if (i < MUSEUM.gap0 || i > MUSEUM.gap1) museumStep(b, i);
  }, {}, { ...FIXED, tags: ['museum', 'landmark'] });
  // Lola's photo of the Arko, kept at the entrance.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [6, ty, tz0 - 2.4] }, FIXED);
}

export function buildManila() {
  const L = new LevelBuilder();
  const r = rng(1965);
  river(L);
  esplanade(L);
  jonesBridge(L);
  northBank(L, r);
  southBank(L);
  plaza(L);
  museum(L);
  return L.pieces;
}

export const MUSEUM_TERRACE_Z = museumStepZ(MUSEUM.steps - 1) - MUSEUM.stepD / 2;

// ---- Staged old photos ----
/** Lola's photo of the plaza when the Arko still stood (1960s). */
export function stageArko(L: LevelBuilder) {
  L.spawn('plaza', (b) => b.box(30, 2, 34, { color: PAL.cobble, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -15] }));
  L.spawn('arko', (b) => buildArko(b), { pos: [0, 0, -14] }, { tags: ['arko'] });
  L.spawn('lamps', (b) => {
    for (const x of [-6, 6]) b.at({ pos: [x, 0, -8] }, () => buildLampPost(b));
  });
}
export function stageEsplanade(L: LevelBuilder) {
  L.spawn('esplanade-span', (b) => esplanadeSpan(b, ESPLANADE.gap0 - 0.3, ESPLANADE.gap1 + 0.3), {}, { tags: ['esplanade'] });
}
export function stageBridge(L: LevelBuilder) {
  L.spawn('bridge-span', (b) => {
    bridgeSpan(b, BRIDGE.gap0 - 0.3, BRIDGE.gap1 + 0.3);
    b.box(BRIDGE.w - 1, -RIVER.bed - 1.2, 3, { color: STONE, pattern: Pattern.brick, r: 0.06 }, { pos: [BRIDGE.x, (RIVER.bed - 1.2) / 2, (BRIDGE.gap0 + BRIDGE.gap1) / 2] });
  }, {}, { tags: ['jones_bridge', 'bridge'] });
}
export function stageViaduct(L: LevelBuilder) {
  L.spawn('lrt-segment', (b) => viaduct(b, LRT.gap0 - 0.3, LRT.gap1 + 0.3), {}, { tags: ['lrt', 'viaduct'] });
}
export function stageMuseumStairs(L: LevelBuilder) {
  L.spawn('museum-steps', (b) => {
    for (let i = MUSEUM.gap0; i <= MUSEUM.gap1; i++) museumStep(b, i);
  }, {}, { tags: ['stairs', 'museum'] });
}
void PLAZA;

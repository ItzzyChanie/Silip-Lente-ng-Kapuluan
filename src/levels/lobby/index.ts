/**
 * Plaza Silip: the hub town. A raised town plaza with the Simbahan up on its
 * platform, a barangay of streets, the palengke, school, barangay hall and gas
 * stop, a river with rapids and rice paddies, a beach with bangkas, and a
 * lookout tower on the hill. See terrain.ts / town.ts / life.ts.
 */
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildPalm } from '@/models/nature';
import { buildConcreteHouse } from '@/models/houses';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { LevelDef } from '../types';
import { buildLobby } from './town';
import { LOBBY_LIFE, LOBBY_TRAFFIC } from './life';
import { LOOKOUT, PADDIES, RIVER_X, SEA_Y, lobbyH, lobbyTerrain, riverWaterY } from './terrain';

export { LOBBY_SPOTS } from './spots';

const inPlaza = (x: number, z: number) => Math.abs(x) < 29 && Math.abs(z) < 27;

const decor: DecorDef[] = [
  { kind: 'tuft', density: 55, on: ['grass', 'grassDark', 'dryGrass'], maxSlope: 0.9, colors: [0xffffff, 0xe8f4c8, 0xd8e8b0] },
  { kind: 'tallGrass', density: 6, on: ['grass', 'dryGrass', 'grassDark'], maxSlope: 0.7, where: (x, z) => z < -70 || x < -95 || x > 120 },
  { kind: 'flower', density: 8, on: ['grass', 'grassDark'], maxSlope: 0.6, colors: [0xffe066, 0xff7aa8, 0xffffff, 0xb87aff, 0xff8a3d] },
  { kind: 'pebble', density: 7, on: ['dirt', 'gravel', 'riverbed', 'dryGrass', 'rock'], scale: [0.7, 1.6] },
  { kind: 'leaves', density: 5, on: ['grass', 'dirt', 'concrete'], where: (x, z) => !inPlaza(x, z) },
  { kind: 'rice', density: 120, on: ['paddy'], scale: [0.9, 1.25] },
  { kind: 'reed', density: 10, on: ['riverbed', 'dirt'], where: (x) => Math.abs(x - RIVER_X) < 13 },
  { kind: 'shell', density: 5, on: ['sand', 'wetSand'], colors: [0xffffff, 0xffd8c8, 0xf4ead2] },
  { kind: 'fern', density: 4, on: ['grassDark'], maxSlope: 0.8 },
];

/** Simplified town, farmland and hills just past the edges (midground). */
function midground(b: ModelBuilder) {
  const r = rng(99);
  // The town continues east past the treeline.
  for (let i = 0; i < 14; i++) {
    const x = 152 + (i % 3) * 14 + r() * 4;
    const z = -60 + Math.floor(i / 3) * 30 + r() * 6;
    b.at({ pos: [x, -2.2, z], rot: [0, -Math.PI / 2, 0] }, () => buildConcreteHouse(b, i + 3, i % 3 === 0 ? 2 : 1));
  }
  // Farmland and huts west of the bamboo line.
  for (let i = 0; i < 6; i++) b.box(28, 0.3, 34, { color: [0x9fd05a, 0x8fc04a, 0xc8c46a][i % 3], pattern: 7, r: 0 }, { pos: [-178 - (i % 2) * 30, 5 + i * 0.6, -110 + Math.floor(i / 2) * 60] });
  for (let i = 0; i < 10; i++) b.at({ pos: [-170 - r() * 50, 6, -150 + i * 30] }, () => buildPalm(b, 7 + r() * 3, i + 200));
  // Coconut-covered hills north.
  for (let i = 0; i < 16; i++) b.at({ pos: [-140 + i * 20 + r() * 8, 18 + r() * 4, -168 - r() * 20] }, () => buildPalm(b, 8 + r() * 3, i + 300));
}

const scenery: SceneryDef = {
  center: [0, 0],
  sea: { y: SEA_Y },
  ridges: [
    { dist: 230, arc: [Math.PI * 1.02, Math.PI * 1.98], height: [16, 34], color: 0x5e9a4a, haze: 0.35, style: 'hills', seed: 4 },
    { dist: 330, arc: [Math.PI * 1.05, Math.PI * 1.95], height: [40, 75], color: 0x5a8a6a, haze: 0.55, style: 'peaks', seed: 9 },
    { dist: 260, arc: [-0.35, 0.25], height: [14, 26], color: 0x5e9a4a, haze: 0.45, style: 'hills', seed: 12 },
    { dist: 260, arc: [Math.PI * 0.75, Math.PI * 1.05], height: [14, 30], color: 0x6aa04a, haze: 0.45, style: 'hills', seed: 15 },
  ],
  islands: [
    { pos: [-120, 330], r: 40, h: 22 },
    { pos: [90, 300], r: 28, h: 14 },
    { pos: [240, 380], r: 60, h: 30, color: 0x4f8a3e },
  ],
  volcano: { pos: [-260, 0, -360], radius: 130, height: 120, smoke: true },
  boats: { center: [0, 220], radius: 120, count: 4 },
  midground,
};

/** Stepped river (little rapids) + flooded paddies (shallow, not deep). */
const fluids: NonNullable<LevelDef['fluids']> = [
  { kind: 'water', min: [-152, 112], max: [142, 300], y: SEA_Y, hazard: true },
  ...Array.from({ length: 19 }, (_, i) => {
    const z0 = -152 + i * 14;
    const z1 = Math.min(112, z0 + 14);
    return { kind: 'water' as const, min: [RIVER_X - 7, z0] as [number, number], max: [RIVER_X + 7, z1] as [number, number], y: riverWaterY((z0 + z1) / 2), hazard: true };
  }),
  ...PADDIES.map((p) => ({ kind: 'water' as const, min: [p.x0 + 0.4, p.z0 + 0.4] as [number, number], max: [p.x1 - 0.4, p.z1 - 0.4] as [number, number], y: p.h + 0.12, hazard: false })),
];

export const lobby: LevelDef = {
  id: 'lobby',
  name: 'Plaza Silip',
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 30], yaw: 0 },
  camera: 'third',
  hub: true,
  build: buildLobby,
  terrain: lobbyTerrain,
  decor,
  scenery,
  fluids,
  life: LOBBY_LIFE,
  traffic: LOBBY_TRAFFIC,
  ambience: ['birds', 'roosters', 'town', 'bells', 'insects', 'waves'],
  signs: [
    { text: 'Plaza Silip', sub: 'Mabuhay! Welcome!', pos: [0, 5.2, 37.6], yaw: Math.PI, w: 5, h: 1.4, style: 'banner', both: true },
    { text: 'Barangay Silip', sub: 'Bulwagang Pambarangay', pos: [79.8, 4.0, -28], yaw: -Math.PI / 2, w: 5.6, h: 0.75, bg: '#2f6fdb', fg: '#ffffff' },
    { text: 'Paaralang Elementarya ng Silip', pos: [87.1, 3.6, 14], yaw: -Math.PI / 2, w: 9, h: 0.7, bg: '#7cc04b', fg: '#ffffff' },
    { text: 'Gasolinahan ni Mang Pido', sub: 'Diesel · Gasolina · Hangin', pos: [112, 5.6, 56.4], yaw: 0, w: 6, h: 0.9, bg: '#2fae66', fg: '#ffffff' },
    { text: 'Palengke ng Silip', pos: [-25, 4.4, 64], yaw: Math.PI, w: 6, h: 1, style: 'banner', both: true },
    { text: 'Karinderya ni Aling Sion', sub: 'Lugaw · Adobo · Sinigang', pos: [-48, 3.2, 67.6], yaw: Math.PI, w: 4.4, h: 0.8, bg: '#ff8a3d', fg: '#2a1f1a' },
    { text: 'Videoke Corner', pos: [-44, 2.6, 66], yaw: Math.PI, w: 2.4, h: 0.5, bg: '#2a2a30', fg: '#ffc93c' },
    { text: 'TANAWAN', sub: 'Lookout · 12 m', pos: [74, 1.6, -76], yaw: -Math.PI / 2, w: 2.2, h: 0.8, style: 'board', bg: '#f4ead2' },
    { text: 'Ilog Silip', pos: [RIVER_X + 14, 2.0, 44], yaw: Math.PI / 2, w: 2.4, h: 0.6, style: 'board', bg: '#f4ead2' },
    { text: 'MALIGAYANG PIYESTA!', pos: [0, 7.4, -22.2], yaw: 0, w: 7, h: 0.9, style: 'banner', both: true },
  ],
  walls: [
    { min: [-160, -20, -160], max: [-151, 60, 140] },
    { min: [141, -20, -160], max: [150, 60, 140] },
    { min: [-160, -20, -160], max: [150, 60, -151] },
    { min: [-160, -20, 150], max: [150, 60, 160] },
  ],
  collectibles: [
    { id: 'l1', kind: 'piso', pos: [-16, 0.8, -10], value: 10 },
    { id: 'l2', kind: 'piso', pos: [0, 4.2, 0], value: 20 },
    { id: 'l3', kind: 'piso', pos: [-46, 0.2, -2], value: 10 },
    { id: 'l4', kind: 'piso', pos: [22, 0.2, 43], value: 10 },
    { id: 'l5', kind: 'piso', pos: [-30, 0.2, 22], value: 10 },
    { id: 'l6', kind: 'piso', pos: [LOOKOUT.x, lobbyH(LOOKOUT.x, LOOKOUT.z) + 12.4, LOOKOUT.z - 2], value: 30 },
    { id: 'l7', kind: 'piso', pos: [60, lobbyH(60, 108) + 1.1, 126], value: 20 },
    { id: 'l8', kind: 'piso', pos: [-123, lobbyH(-123, -45) + 0.4, -45], value: 20 },
    { id: 'l9', kind: 'piso', pos: [0, 3.3, -46], value: 15 },
    { id: 'l10', kind: 'piso', pos: [95, lobbyH(95, 24) + 0.3, 24], value: 15 },
  ],
  backdrop: { hills: true, volcano: true },
};


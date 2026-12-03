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
import type { LevelDef, PlaceDef } from '../types';
import { useSave } from '@/store/saveStore';
import { buildLobby } from './town';
import { LOBBY_LIFE, LOBBY_TRAFFIC } from './life';
import { LOOKOUT, LOOKOUT_TOP, PADDIES, RIVER_X, SEA_Y, lobbyH, lobbyTerrain, riverLine, riverWaterY } from './terrain';

export { LOBBY_SPOTS } from './spots';

const inPlaza = (x: number, z: number) => Math.abs(x) < 29 && Math.abs(z) < 27;

const g = (x: number, z: number, h: number): [number, number, number] => [x, lobbyH(x, z) + h, z];

/** Lobby location registry (labels, map, Gabay). */
const places: PlaceDef[] = [
  { id: 'terminal', name: 'Jeepney Terminal', icon: 'terminal', pos: g(0, 38, 6.5), desc: '[E] Kausapin si Mang Kanor: sumakay papunta sa ibang lugar', view: g(0, 14, 3) },
  { id: 'store', name: 'Sari-sari Store (Shop)', icon: 'shop', pos: g(32, -14, 6), desc: '[E] Mamili ng skins, damit at film' },
  { id: 'studio', name: 'Photo Studio (Customize)', icon: 'photo', pos: g(30, 16, 7), desc: '[E] Ayusin ang itsura mo at ng kamera' },
  { id: 'church', name: 'Simbahan (Save & Story)', icon: 'church', pos: g(0, -54, 20), desc: '[E] Mag-save at basahin ang album ni Lola', view: g(0, -14, 4) },
  { id: 'board', name: 'Bulletin Board (Daily Missions)', icon: 'star', pos: g(-12, 12, 4.5), desc: '[E] Tingnan ang mga gawain ngayong araw' },
  { id: 'gallery', name: 'Album Gallery', icon: 'museum', pos: g(-30, 16, 7), desc: '[E] Tingnan ang mga litrato mo' },
  { id: 'workshop', name: "Lola's Workshop (Upgrades)", icon: 'hall', pos: g(-30, -22, 7), desc: '[E] I-upgrade ang kamera gamit ang Liwanag' },
  { id: 'plaza', name: 'Plaza Silip', icon: 'plaza', pos: g(0, 0, 6), desc: 'Ang gitna ng bayan', view: g(0, 30, 6) },
  { id: 'court', name: 'Basketball Court', icon: 'star', pos: g(-46, -2, 5), minor: true },
  { id: 'palengke', name: 'Palengke', icon: 'market', pos: g(-25, 62, 5.5), desc: 'Palengke ng bayan' },
  { id: 'carinderia', name: 'Carinderia & Videoke', icon: 'shop', pos: g(-48, 70, 5.5), minor: true },
  { id: 'school', name: 'Paaralan', icon: 'school', pos: g(100, 14, 11) },
  { id: 'barangay', name: 'Barangay Hall', icon: 'hall', pos: g(84, -28, 7.5) },
  { id: 'gas', name: 'Gasolinahan', icon: 'shop', pos: g(112, 60, 7), minor: true },
  { id: 'lookout', name: 'Lookout Tower', icon: 'viewpoint', pos: [LOOKOUT.x, LOOKOUT_TOP + 7, LOOKOUT.z], desc: 'Akyatin para matanaw ang buong bayan', travel: [LOOKOUT.x, LOOKOUT_TOP + 3.2, LOOKOUT.z - 2.5], view: g(40, -40, 8) },
  { id: 'river', name: 'Ilog', icon: 'water', pos: g(RIVER_X, 0, 4), desc: 'May tulay na bato at agos' },
  { id: 'bridge', name: 'Tulay na Bato', icon: 'climb', pos: [RIVER_X, lobbyH(RIVER_X - 14, 46) + 5, 46], minor: true },
  { id: 'paddies', name: 'Palayan', icon: 'nature', pos: g(-110, -40, 6), desc: 'Hagdan-hagdang palayan at kalabaw' },
  { id: 'coast', name: 'Dalampasigan', icon: 'water', pos: g(20, 100, 5), desc: 'Mga bangka, lambat at pier', view: g(6, 105, 2.5) },
];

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

/** The sea + flooded paddies (shallow, not deep). The river is a ribbon (see `rivers`). */
const fluids: NonNullable<LevelDef['fluids']> = [
  // Reaches back to the river mouth (the riverbed there is below sea level: it is sea, so it swims as sea).
  { kind: 'water', min: [-152, 90], max: [142, 300], y: SEA_Y, hazard: true },
  ...PADDIES.map((p) => ({ kind: 'water' as const, min: [p.x0 + 0.4, p.z0 + 0.4] as [number, number], max: [p.x1 - 0.4, p.z1 - 0.4] as [number, number], y: p.h + 0.12, hazard: false })),
];

export const lobby: LevelDef = {
  id: 'lobby',
  name: 'Plaza Silip',
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 30], yaw: 0 },
  camera: 'third',
  hub: true,
  rivers: [{ line: riverLine, width: 10, surface: (_x, z) => riverWaterY(z), ground: lobbyH, floor: SEA_Y }],
  places,
  // First-time tutorial (hidden once done, see missions.defaultMissions).
  missions: [
    {
      id: 'main',
      title: 'Unang Hakbang sa Plaza Silip',
      kind: 'main',
      desc: 'Kilalanin ang bayan at sumakay papuntang Intramuros.',
      objectives: [
        { id: 'lola', kind: 'talk', text: 'Mano po kay Lola Remy sa harap ng Simbahan (E)', npc: 'lola-remy', hints: ['Si Lola Remy ay nasa harap ng Simbahan, sa hilaga ng plaza.', 'Lumapit sa kanya; may tandang ! sa ulo niya.', 'Pindutin ang E para kausapin.'] },
        { id: 'kamera', kind: 'photograph', text: 'Subukan ang kamera: kunan ang fountain sa gitna ng Plaza Silip', tag: 'fountain', at: 'plaza', hints: ['Ang fountain ay nasa gitna mismo ng Plaza Silip.', 'Hold Right Click para itaas ang kamera.', 'Habang nakataas, Left Click para kumuha ng litrato.'] },
        { id: 'tindahan', kind: 'reach', text: 'Silipin ang Sari-sari Store: dito ka mamimili ng skins at film', zone: { pos: [32, 0.5, -14], radius: 6 }, at: 'store', hints: ['Ang Sari-sari Store ay nasa silangan ng plaza.', 'Sundan ang ilaw at ang arrow.', 'Lumapit lang sa tindahan.'] },
        { id: 'kanor', kind: 'talk', text: 'Kausapin si Mang Kanor sa Jeepney Terminal para bumiyahe sa Intramuros', npc: 'mang-kanor', hints: ['Ang Jeepney Terminal ay nasa timog ng plaza, sa tabi ng kalsada.', 'Si Mang Kanor ang drayber sa terminal.', 'Pindutin ang E sa kanya at piliin ang Intramuros.'] },
      ],
    },
  ],
  onObjective: (objId) => {
    if (objId === 'kanor') useSave.getState().update((s) => ({ stats: { ...s.stats, lobbyTour: 1 } }));
  },
  welcome: {
    title: 'Nasa LOBBY ka: Plaza Silip',
    subtitle: 'Ang bayan ni Lola Remy',
    about: 'Ito ang Plaza Silip, ang bayan kung saan ka magsisimula at babalik pagkatapos ng bawat paglalakbay. Dito ka mamimili, mag-a-upgrade ng kamera, at sasakay ng jeep papunta sa iba\'t ibang lugar ng Pilipinas. Libutin ang bayan: ang simbahan sa itaas ng hagdan, ang palengke at carinderia, ang paaralan at basketball court, ang ilog na may tulay na bato, ang mga palayan sa burol, ang dalampasigan na may mga bangka, at ang Lookout Tower na tanaw ang buong bayan.',
    goal: 'Pumunta sa Jeepney Terminal at sumakay papuntang Intramuros!',
    steps: ['Maglakad gamit ang WASD, tumingin gamit ang mouse.', 'Kausapin si Lola Remy sa harap ng Simbahan (E).', 'Sundan ang mga pangalan sa ibabaw ng gusali papunta sa Jeepney Terminal. H = Gabay, M = Mapa.'],
    landmarks: ['terminal', 'church', 'plaza', 'lookout', 'coast'],
  },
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


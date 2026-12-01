/**
 * World 1 — Intramuros, the walled city (1880s, José Rizal's time).
 * Enter over the moat with an old drawbridge poster, restore Plaza de Roma's
 * fountain, and climb Fort Santiago's Baluarte de Santa Barbara with a copy of
 * the gate tower's stairs. Side mission: "Mga Yapak ni Rizal".
 * See terrain.ts / city.ts / life.ts.
 */
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildBahayKubo, buildBahayNaBato } from '@/models/houses';
import { buildBelfry } from '@/models/colonial';
import { buildAcacia } from '@/models/flora';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import { stageDrawbridge, stageGarita } from '../stages';
import type { LevelDef } from '../types';
import { buildIntramuros } from './city';
import { INTRAMUROS_LIFE, INTRAMUROS_NPCS } from './life';
import { MOAT_S, WATER_Y, iH, intramurosTerrain } from './terrain';
import { BASTION, FORT_H, WALL_H } from './city';

/** The kalesa tour: Calle del Cabildo → past San Agustin → Casa Manila → Calle Real → back. */
const KALESA_TOUR: [number, number][] = [[-36, 10], [44, 10], [46.5, 13], [46.5, 66], [43.5, 68.5], [1, 68.5], [-1.5, 66], [-1.5, 17], [-4, 14], [-36, 14]];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 45, on: ['grass', 'grassDark', 'dryGrass'], maxSlope: 0.9, colors: [0xffffff, 0xe8f4c8] },
  { kind: 'flower', density: 7, on: ['grass', 'grassDark'], colors: [0xffe066, 0xff7aa8, 0xffffff, 0xd83aa8] },
  { kind: 'tallGrass', density: 5, on: ['dryGrass', 'grass'], where: (_x, z) => z > 104 },
  { kind: 'moss', density: 6, on: ['cobble', 'grass'], where: (x, z) => Math.min(100 - Math.abs(x), 80 - z, z + 98) < 7 },
  { kind: 'pebble', density: 3, on: ['cobble', 'adoquin', 'dirt'], scale: [0.5, 1] },
  { kind: 'leaves', density: 4, on: ['cobble', 'grassDark'], where: (x, z) => (Math.abs(x) < 20 && z > -36 && z < -4) || z < -104 },
  { kind: 'fern', density: 3, on: ['grassDark'] },
  { kind: 'shell', density: 4, on: ['sand', 'wetSand'], colors: [0xffffff, 0xffd8c8] },
];

/** Old Manila beyond the walls: Binondo across the Pasig, the arrabal of Bagumbayan. */
function midground(b: ModelBuilder) {
  const r = rng(1880);
  for (let i = 0; i < 18; i++) b.at({ pos: [-160 + i * 19 + r() * 4, -0.6, -196 - r() * 18], rot: [0, r() * 0.4, 0] }, () => buildBahayNaBato(b, i, 9 + r() * 3, 8));
  b.at({ pos: [30, -0.6, -215] }, () => buildBelfry(b, 26)); // Binondo's church tower across the river
  b.at({ pos: [-90, -0.6, -225] }, () => buildBelfry(b, 20));
  for (let i = 0; i < 14; i++) b.at({ pos: [-150 + i * 22 + r() * 6, 0, 152 + r() * 26] }, () => (i % 3 ? buildBahayKubo(b, i) : buildAcacia(b, i, 0.9)));
  for (let i = 0; i < 6; i++) b.at({ pos: [178 + r() * 20, 0, -120 + i * 45] }, () => buildBahayNaBato(b, i + 30, 9, 8));
}

const scenery: SceneryDef = {
  center: [0, 0],
  sea: { y: WATER_Y },
  ridges: [
    { dist: 460, arc: [-0.7, 0.7], height: [45, 95], color: 0x5a7a6a, haze: 0.65, style: 'peaks', seed: 31 },
    { dist: 340, arc: [Math.PI * 1.25, Math.PI * 1.75], height: [14, 30], color: 0x6a9a5a, haze: 0.5, style: 'hills', seed: 33 },
    { dist: 300, arc: [Math.PI * 0.25, Math.PI * 0.6], height: [12, 22], color: 0x6aa04a, haze: 0.45, style: 'hills', seed: 35 },
  ],
  boats: { center: [-330, 0], radius: 70, count: 5 },
  midground,
};

export const intramuros: LevelDef = {
  id: 'intramuros',
  name: 'Intramuros',
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 130], yaw: 0 },
  build: buildIntramuros,
  terrain: intramurosTerrain,
  decor,
  scenery,
  life: INTRAMUROS_LIFE,
  npcs: INTRAMUROS_NPCS,
  ambience: ['bells', 'town', 'birds', 'crowd', 'waves'],
  kalesa: { center: [0, -19], hx: 23, hz: 16 },
  // Paseo en kalesa: a tour around the old town (board by Mang Andoy's stand on Calle del Cabildo).
  ride: {
    model: 'kalesa',
    path: KALESA_TOUR.map(([x, z]) => [x, iH(x, z) + 0.02, z] as [number, number, number]),
    speed: 3.2,
    seat: [0, 0.8, -0.3],
    exit: { pos: [-38, iH(-38, 12) + 0.4, 12], yaw: Math.PI / 2 },
    prompt: 'Sumakay sa kalesa (Paseo sa Intramuros)',
    repeat: true,
  },
  goal: { pos: [(BASTION.x0 + BASTION.x1) / 2, FORT_H + 0.15, -137], radius: 2.2 },
  tarsiSpot: [-133, iH(-133, 40) + 0.2, 40],
  fluids: [
    { kind: 'water', min: [-120, MOAT_S.z0], max: [120, MOAT_S.z1], y: WATER_Y, hazard: true, hidden: true },
    { kind: 'water', min: [110, -118], max: [120, 100], y: WATER_Y, hazard: true, hidden: true },
    { kind: 'water', min: [-120, -98], max: [-110, 100], y: WATER_Y, hazard: true, hidden: true },
    { kind: 'water', min: [-180, -184], max: [170, -152], y: WATER_Y, hazard: true, hidden: true },
    { kind: 'water', min: [-200, -184], max: [-126, 144], y: WATER_Y, hazard: true, hidden: true },
  ],
  checkpoints: [
    { pos: [0, 0.2, 70], radius: 5, yaw: 0 },
    { pos: [-65, 0.2, -110], radius: 5, yaw: 0 },
  ],
  walls: [
    { min: [168, -20, -190], max: [176, 60, 150] },
    { min: [-190, -20, 142], max: [176, 60, 150] },
    { min: [-190, -20, -190], max: [176, 60, -183] },
    { min: [-190, -20, -190], max: [-180, 60, 150] },
  ],
  posters: [
    {
      id: 'lumang-tulay',
      title: 'Lumang Larawan: Ang Tulay ng Puerta Real',
      position: [8, iH(8, 105) + 1.85, 105.07],
      yaw: 0,
      stage: stageDrawbridge,
      shot: { pos: [0, 1.55, 1.2], yaw: 0, pitch: -0.3 },
      range: 20,
    },
    {
      id: 'lumang-garita',
      title: 'Lumang Larawan: Ang Garita sa Muralla',
      position: [-16, 0.5 + 1.85, -33.93],
      yaw: 0,
      stage: stageGarita,
      shot: { pos: [0, 1.55, 0], yaw: 0, pitch: -0.15 },
      range: 10,
    },
  ],
  signs: [
    { text: 'Puerta Real', pos: [0, 9.8, 88.3], yaw: Math.PI, w: 4.6, h: 0.8, style: 'board', bg: '#f4ead2', both: true },
    { text: 'Plaza de Roma', pos: [0, 2.6, -4.6], yaw: 0, w: 3.6, h: 0.6, style: 'board', bg: '#f4ead2', both: true },
    { text: 'Fuerte de Santiago', pos: [-65, 12.6, -97.7], yaw: 0, w: 6, h: 0.9, style: 'board', bg: '#f4ead2' },
    { text: 'Ayuntamiento de Manila', pos: [-37.6, 9.6, -20], yaw: Math.PI / 2, w: 7, h: 0.8, bg: '#f4ead2', fg: '#5e3a24' },
    { text: 'Botica de Santa Lucia', sub: 'Medicinas · Hierbas', pos: [-5.3, 2.75, 31], yaw: Math.PI / 2, w: 3.6, h: 0.7, bg: '#5e3a24', fg: '#f4ead2' },
    { text: 'Imprenta La Luz', pos: [-5.3, 2.75, 44], yaw: Math.PI / 2, w: 3.6, h: 0.7, bg: '#5e3a24', fg: '#f4ead2' },
    { text: 'Palacio del Gobernador', pos: [25.2, 10.6, -20], yaw: -Math.PI / 2, w: 7, h: 0.8, bg: '#f4ead2', fg: '#5e3a24' },
    { text: 'Museo de Intramuros', pos: [75, iH(75, -53) + 9, -51.45], yaw: 0, w: 5, h: 0.7, bg: '#f4ead2', fg: '#5e3a24' },
    { text: 'Casa Manila', sub: 'Museo', pos: [28.2, 2.95, 66.14], yaw: 0, w: 3.4, h: 0.7, bg: '#5e3a24', fg: '#f4ead2' },
    { text: 'Paseo en Kalesa', sub: 'Libutin ang Intramuros!', pos: [-40.5, 2.2, 8.4], yaw: 0, w: 2.6, h: 0.8, style: 'board', bg: '#f4ead2', both: true },
    { text: 'Calle Real', pos: [4.4, 3.2, 40], yaw: -Math.PI / 2, w: 2.2, h: 0.45, bg: '#2f6fdb', fg: '#ffffff' },
    { text: 'Plaza San Luis', pos: [25, 2.4, 21.7], yaw: Math.PI, w: 3.4, h: 0.55, style: 'board', bg: '#f4ead2', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-40, iH(-40, 120) + 0.3, 120] },
    { id: 'p2', kind: 'piso', pos: [-80, WALL_H + 0.4, 86] },
    { id: 'p3', kind: 'piso', pos: [-10, FORT_H + 0.4, 76] },
    { id: 'p4', kind: 'piso', pos: [70, 0.3, 62] },
    { id: 'p5', kind: 'piso', pos: [-48, 0.3, -130] },
    { id: 'p6', kind: 'piso', pos: [104, WALL_H + 0.4, -60] },
    { id: 'p7', kind: 'piso', pos: [-134, iH(-134, -60) + 0.3, -60] },
    { id: 'p8', kind: 'piso', pos: [25, 0.6, 52] },
    { id: 'orb', kind: 'liwanag', pos: [-12, FORT_H + 0.6, 78] },
    { id: 'orb2', kind: 'liwanag', pos: [104, WALL_H + 0.6, -94] },
    { id: 'film', kind: 'film', pos: [12, iH(12, 118) + 0.3, 118] },
  ],
  hints: [
    'Walang tulay sa moat! Kunin ang lumang larawan sa poster stand malapit sa Puerta Real, at ilagay ito nang nakaharap sa pintuan.',
    'Ang fuente na kapareho ng nawala ay nasa Plaza San Luis (malapit sa San Agustin). Kunan mula sa malayo nang kaunti, tapos ilagay mula sa ganoon ding layo sa harap ng pedestal.',
    'Ang Baluarte de Santa Barbara ay 9 metro ang taas — kasing-taas ng tore sa tabi ng Puerta Real. Kunan ang hagdan nito nang diretso, tapos ilagay nang nakaharap sa baluarte.',
    'Tip: umakyat sa muralla gamit ang mga rampa. Maganda ang tanaw sa Look ng Maynila at sa Ilog Pasig!',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Nawawalang Landmark',
      kind: 'main',
      desc: 'Ibalik ang mga nawawalang landmark ng lumang Maynila.',
      objectives: [
        { id: 'enter', kind: 'reach', text: 'Tumawid sa moat at pumasok sa Puerta Real', zone: { pos: [0, 0.5, 70], radius: 6 } },
        { id: 'tomas', kind: 'talk', text: 'Kausapin si Don Tomas sa Plaza de Roma', npc: 'tomas' },
        { id: 'fountain', kind: 'placeInZone', text: 'Ibalik ang fuente sa pedestal ng Plaza de Roma', tag: 'fountain', zone: { pos: [0, 1.2, -20], radius: 3 } },
        { id: 'bastion', kind: 'reach', text: 'Umakyat sa Baluarte de Santa Barbara', zone: { pos: [(BASTION.x0 + BASTION.x1) / 2, FORT_H + 0.6, -135], radius: 6 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    {
      id: 'yapak',
      title: 'Mga Yapak ni Rizal',
      kind: 'side',
      desc: 'Sundan ang mga gintong yapak mula sa Fuerte de Santiago at kunan ang mga lugar na dinaanan ni Rizal.',
      reward: { piso: 150 },
      objectives: [
        { id: 'shrine', kind: 'photograph', text: 'Kunan ang dambana ni Rizal sa Fuerte', tag: 'rizal_shrine' },
        { id: 'gate', kind: 'photograph', text: 'Kunan ang pintuan ng Fuerte de Santiago', tag: 'fort_gate' },
        { id: 'cathedral', kind: 'photograph', text: 'Kunan ang Katedral ng Maynila', tag: 'cathedral' },
        { id: 'agustin', kind: 'photograph', text: 'Kunan ang Simbahan ng San Agustin', tag: 'san_agustin' },
        { id: 'garita', kind: 'placeInZone', text: 'Ibalik ang gumuhong garita sa silangang muralla (lumang larawan sa Plaza de Roma)', tag: 'garita', zone: { pos: [106, WALL_H + 1, 10], radius: 3 } },
      ],
    },
    { id: 'kabayo', title: 'Kabayo ng Kalesa', kind: 'challenge', objectives: [{ id: 'k', kind: 'photograph', text: 'Kunan ang kabayo ng kalesa', tag: 'horse' }] },
    { id: 'barko', title: 'Barko sa Pasig', kind: 'challenge', objectives: [{ id: 'b', kind: 'photograph', text: 'Kunan ang barko sa Ilog Pasig mula sa muralla', tag: 'barko' }] },
    { id: 'paseo', title: 'Paseo en Kalesa', kind: 'challenge', objectives: [{ id: 'p', kind: 'flag', text: 'Sumakay sa kalesa at libutin ang Intramuros', flag: 'ride_done' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
  ],
};

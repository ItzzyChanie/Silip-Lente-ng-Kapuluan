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
import { stageDrawbridge, stageFortBridge, stageGarita, stageTowerStairs } from '../stages';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LevelDef, PlaceDef } from '../types';
import { buildIntramuros } from './city';
import { INTRAMUROS_LIFE, INTRAMUROS_NPCS } from './life';
import { MOAT_F, MOAT_S, WATER_Y, iH, intramurosTerrain } from './terrain';
import { YAPAK_STOPS } from './yapak';
import { useDialogue } from '@/game/dialogue';
import { BASTION, FORT_H, WALL_H } from './city';

/** The kalesa tour: Calle del Cabildo → past San Agustin → Casa Manila → Calle Real → back. */
const KALESA_TOUR: [number, number][] = [[-36, 10], [44, 10], [46.5, 13], [46.5, 66], [43.5, 68.5], [1, 68.5], [-1.5, 66], [-1.5, 17], [-4, 14], [-36, 14]];

/** The location registry: every name NPCs, missions, labels and the map use. */
const places: PlaceDef[] = [
  { id: 'bagumbayan', name: 'Bagumbayan', icon: 'nature', pos: [-30, 6, 122], desc: 'Ang malawak na bukid sa labas ng muralla' },
  { id: 'poster_tulay', name: 'Lumang Larawan ng Tulay', icon: 'photo', pos: [8, iH(8, 105) + 4.2, 105], desc: '[E] Kunin ang lumang larawan ng drawbridge' },
  { id: 'moat', name: 'Foso (Moat)', icon: 'water', pos: [45, 3, 95], minor: true },
  { id: 'puerta_real', name: 'Puerta Real', icon: 'gate', pos: [0, 13, 88], desc: 'Ang pintuan ng Intramuros' , view: [0, 6, 124] },
  { id: 'gate_tower', name: 'Torre ng Puerta Real', icon: 'tower', pos: [-10, 13.5, 76], desc: 'May 9 m na hagdan, kasing-taas ng Baluarte de Santa Barbara' },
  { id: 'tower_stairs', name: 'Hagdan ng Torre', icon: 'climb', pos: [-10, 4, 64], minor: true, desc: 'Akyatan papuntang tore' },
  { id: 'rampa_w', name: 'Akyatan papuntang Pader', icon: 'climb', pos: [-98, 4, 44], minor: true },
  { id: 'rampa_e', name: 'Akyatan papuntang Pader', icon: 'climb', pos: [98, 4, -36], minor: true },
  { id: 'rampa_s', name: 'Akyatan papuntang Pader', icon: 'climb', pos: [-54, 4, 77.5], minor: true },
  { id: 'tanaw_muralla', name: 'Tanaw sa Muralla', icon: 'viewpoint', pos: [-80, 10.5, 84], desc: 'Tanaw ang Bagumbayan at ang Look ng Maynila', travel: [-80, WALL_H + 0.2, 82] },
  { id: 'tanaw_pasig', name: 'Tanaw sa Ilog Pasig', icon: 'viewpoint', pos: [30, 10.5, -95], desc: 'Kita ang barko sa Ilog Pasig', travel: [30, WALL_H + 0.2, -94] },
  { id: 'baluarte_sd', name: 'Baluarte de San Diego', icon: 'fort', pos: [-104, 12, 84], minor: true },
  { id: 'baluarte_sa', name: 'Baluarte de San Andres', icon: 'fort', pos: [104, 12, 84], minor: true },
  { id: 'baluarte_sg', name: 'Baluarte de San Gabriel', icon: 'fort', pos: [104, 12, -94], minor: true },
  { id: 'poster_garita', name: 'Lumang Larawan ng Garita', icon: 'photo', pos: [106.5, WALL_H + 3.2, -4], minor: true, desc: '[E] Kunin ang lumang litrato ni Lola' },
  ...YAPAK_STOPS.map((y): PlaceDef => ({ id: `yapak${y.n}`, name: `Yapak ${y.n}/6: ${y.title}`, icon: 'star', pos: [y.pos[0], (y.pos[1] > 1 ? y.pos[1] : iH(y.pos[0], y.pos[2])) + 2.6, y.pos[2]], minor: true })),
  { id: 'calle_real', name: 'Calle Real', icon: 'star', pos: [0, 4.5, 36], minor: true },
  { id: 'botica', name: 'Botica de Santa Lucia', icon: 'shop', pos: [-8, 7.5, 31], minor: true },
  { id: 'imprenta', name: 'Imprenta La Luz', icon: 'shop', pos: [-8, 7.5, 44], minor: true },
  { id: 'kalesa', name: 'Paseo en Kalesa', icon: 'terminal', pos: [-38, 4.5, 9], desc: '[E] Sumakay sa kalesa at libutin ang Intramuros' },
  { id: 'plaza_san_luis', name: 'Plaza San Luis', icon: 'plaza', pos: [25, 5.5, 30], desc: 'Nandito ang fuente na kapareho ng nawala' , view: [25, 6, 48] },
  { id: 'casa_manila', name: 'Casa Manila (Museo)', icon: 'museum', pos: [25, 11, 62] , view: [25, 4, 80] },
  { id: 'san_agustin', name: 'San Agustin Church', icon: 'church', pos: [68, 26, 30], desc: 'Ang pinakamatandang simbahang bato sa Maynila' , view: [30, 6, 30] },
  { id: 'cloister', name: 'Claustro ng San Agustin', icon: 'nature', pos: [70, 8, 62], minor: true },
  { id: 'plaza_de_roma', name: 'Plaza de Roma', icon: 'plaza', pos: [0, 6.5, -8], desc: 'Nawawala ang fuente sa gitna ng plaza!' },
  { id: 'cathedral', name: 'Manila Cathedral', icon: 'church', pos: [0, 28, -45] , view: [0, 5, -8] },
  { id: 'belfry', name: 'Kampanaryo', icon: 'tower', pos: [24, 27, -64], minor: true },
  { id: 'palacio', name: 'Palacio del Gobernador', icon: 'hall', pos: [36, 19, -20] , view: [2, 5, -20] },
  { id: 'ayuntamiento', name: 'Ayuntamiento', icon: 'hall', pos: [-45, 15, -20] },
  { id: 'museo', name: 'Museo de Intramuros', icon: 'museum', pos: [75, iH(75, -53) + 22, -62] },
  { id: 'colegio', name: 'Colegio', icon: 'school', pos: [-30, 15, -84], minor: true },
  { id: 'fort_santiago', name: 'Fort Santiago', icon: 'fort', pos: [-55, 17, -128], desc: 'Fuerte de Santiago, kung saan ikinulong si Rizal' , view: [-66, 6, -86] },
  { id: 'poster_fuerte', name: 'Lumang Larawan ng Tulay ng Fuerte', icon: 'photo', pos: [-61.5, iH(-61.5, -78) + 4.2, -78], desc: '[E] Kunin ang lumang larawan ng tulay' },
  { id: 'poster_tower_stairs', name: 'Lumang Larawan ng Hagdan ng Torre', icon: 'photo', pos: [-4, iH(-4, 57) + 1.85, 57], desc: '[E] Kunin ang lumang larawan ng hagdan' },
  { id: 'fort_moat', name: 'Puwang: Tulay ng Fort Santiago', icon: 'slot', pos: [-65, 3, -94], desc: 'Nawawala ang tulay! Hanapin ang lumang larawan nito.' },
  { id: 'fort_gate', name: 'Fort Santiago Gate', icon: 'gate', pos: [-65, 15.5, -101] },
  { id: 'rizal_shrine', name: 'Rizal Shrine', icon: 'museum', pos: [-60, 9, -126] },
  { id: 'santa_barbara', name: 'Baluarte de Santa Barbara', icon: 'fort', pos: [-99, 13, -140], desc: '9 m ang taas; gumuho ang hagdan nito' , view: [-70, 14, -116] },
  { id: 'pasig', name: 'Ilog Pasig', icon: 'water', pos: [-10, 4, -168] },
  { id: 'barko', name: 'Barko sa Pasig', icon: 'boat', pos: [30, 9, -160], minor: true },
  { id: 'bay', name: 'Look ng Maynila', icon: 'water', pos: [-150, 4, 0], desc: 'Dalampasigan sa kanluran' },
];

/** The old photos that restore the two missing bridges (gaps). */
const POSTER_TULAY: PosterDef = {
  id: 'lumang-tulay',
  title: 'Lumang Larawan: Ang Tulay ng Puerta Real',
  position: [8, iH(8, 105) + 1.85, 105.07],
  yaw: 0,
  stage: stageDrawbridge,
  shot: { pos: [0, 1.55, 1.2], yaw: 0, pitch: -0.3 },
  range: 20,
};
const FORT_VIEW = { pos: [-65, iH(-65, -84) + 1.55, -84] as [number, number, number], yaw: 0, pitch: -0.25 };
const POSTER_FUERTE: PosterDef = {
  id: 'lumang-tulay-fuerte',
  title: 'Lumang Larawan: Ang Tulay ng Fuerte',
  position: [-61.57, iH(-61.5, -78) + 1.85, -78],
  yaw: -Math.PI / 2,
  stage: stageFortBridge,
  shot: FORT_VIEW,
  range: 22,
};
const POSTER_TOWER_STAIRS: PosterDef = {
  id: 'lumang-hagdan-torre',
  title: 'Lumang Larawan: Hagdan ng Torre ng Puerta Real',
  position: [-4, iH(-4, 57) + 1.85, 57],
  yaw: 0,
  stage: stageTowerStairs,
  shot: { pos: [0, 1.55, 2], yaw: 0, pitch: 0.25 },
  range: 18,
};

const gaps: GapDef[] = [
  { id: 'tulay', title: 'Tulay ng Puerta Real', box: { min: [-2.4, -1.6, MOAT_S.z0], max: [2.4, 0.6, MOAT_S.z1] }, poster: POSTER_TULAY, view: { pos: [0, iH(0, 103.2) + 1.55, 103.2], yaw: 0, pitch: -0.3 } },
  { id: 'fuerte', title: 'Tulay ng Fort Santiago', box: { min: [-66.8, -1.6, MOAT_F.z0], max: [-63.2, 0.6, MOAT_F.z1] }, poster: POSTER_FUERTE, view: FORT_VIEW },
  // The copied tower stair is 3 m wide and about 10.4 m long. Keep the
  // completion footprint close to that geometry so alignment also completes it.
  { id: 'santa-barbara-stairs', title: 'Hagdan ng Baluarte de Santa Barbara', box: { min: [-93.6, 0, -133], max: [-90.4, 9, -122] }, poster: POSTER_TOWER_STAIRS, view: { pos: [-92, 1.55, -120], yaw: 0, pitch: 0.25 } },
];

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
  places,
  gaps,
  onObjective: (objId, missionId) => {
    if (missionId === 'yapak' && /^y[1-6]$/.test(objId)) useDialogue.getState().start(`yapak-${objId.slice(1)}`);
  },
  welcome: {
    title: 'Intramuros',
    subtitle: 'Ang Lungsod na Napapaderan · 1880s',
    about: 'Ito ang lumang Maynila noong panahon ni José Rizal: isang lungsod sa loob ng makakapal na pader, may moat, mga simbahang bato, bahay na bato at mga kalesa. Maglakad sa ibabaw ng pader at mga baluarte, sumakay ng kalesa sa Calle Real, pumasok sa Casa Manila at San Agustin, at sundan ang mga Yapak ni Rizal hanggang Fort Santiago sa tabi ng Ilog Pasig. May mga nawawalang bahagi ng lungsod na kailangan mong ibalik gamit ang kamera ni Lola.',
    goal: 'Ibalik ang nawawalang fuente ng Plaza de Roma at abutin ang Liwanag Portal sa Fort Santiago.',
    steps: ['Tumawid sa moat: kunin ang lumang larawan ng tulay sa poster stand at ilagay ito.', 'Kausapin si Don Tomas sa Plaza de Roma.', 'Sundan ang ilaw (beacon) at ang arrow sa screen. H = Gabay, M = Mapa, T = hint.'],
    landmarks: ['puerta_real', 'plaza_san_luis', 'casa_manila', 'san_agustin', 'cathedral', 'fort_santiago', 'santa_barbara'],
  },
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
    { kind: 'water', min: [MOAT_F.x0, MOAT_F.z0], max: [MOAT_F.x1, MOAT_F.z1], y: WATER_Y, hazard: true, hidden: true },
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
    POSTER_TULAY,
    POSTER_FUERTE,
    POSTER_TOWER_STAIRS,
    {
      id: 'lumang-garita',
      title: 'Lumang Larawan: Ang Garita sa Muralla',
      position: [106.43, WALL_H + 0.07 + 1.85, -4],
      yaw: -Math.PI / 2,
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
        { id: 'enter', kind: 'reach', text: 'Tumawid sa moat at pumasok sa Puerta Real', zone: { pos: [0, 0.5, 70], radius: 6 }, at: 'puerta_real', hints: ['Pumunta sa Puerta Real, ang malaking pintuan sa kabila ng moat.', 'Walang tulay! May lumang larawan ng drawbridge sa poster stand sa kanan ng daan (Lumang Larawan ng Tulay).', 'Pindutin ang E sa poster stand, tumayo sa gitna ng daan bago ang moat, humarap sa pintuan at mag-click para ilagay ang larawan.'] },
        { id: 'tomas', kind: 'talk', text: 'Kausapin si Don Tomas sa Plaza de Roma', npc: 'tomas', hints: ['Diretso sa Calle Real hanggang Plaza de Roma (sa harap ng Manila Cathedral).', 'Si Don Tomas ang may tandang ! malapit sa walang-lamang pedestal.', 'Lumapit kay Don Tomas at pindutin ang E.'] },
        { id: 'fountain', kind: 'placeInZone', text: 'Ibalik ang fuente sa pedestal ng Plaza de Roma (kunan ang fuente sa Plaza San Luis)', tag: 'fountain', zone: { pos: [0, 1.2, -20], radius: 3 }, slot: { y: 1.28 }, from: 'plaza_san_luis', subject: 'Fuente', hints: ['Ang kaparehong fuente ay nasa Plaza San Luis, sa tapat ng San Agustin Church.', 'Kunan ng litrato ang fuente (Right Click para itaas ang kamera, Left Click para kumuha). Dapat buo ang fuente sa litrato.', 'Bumalik sa Plaza de Roma, humarap sa kumikinang na bilog sa pedestal at ilagay ang litrato.'] },
        { id: 'fuerte', kind: 'flag', text: 'Ibalik ang nawawalang Tulay ng Fort Santiago (lumang larawan sa dulo ng Calle de Santiago)', flag: 'gap:fuerte', at: 'fort_moat', from: 'poster_fuerte', subject: 'Tulay', hints: ['Pumunta sa harap ng Fort Santiago Gate: nawawala ang tulay sa ibabaw ng moat.', 'May lumang larawan ng tulay sa poster stand malapit (sa dulo ng Calle de Santiago). Pindutin ang E para kunin.', 'Hawak ang larawan, tumayo sa kumikinang na bilog sa harap ng moat, humarap sa gate. Kapag naging berde ang frame, mag-click.'] },
        { id: 'bastion_stairs', kind: 'flag', text: 'Ilagay ang hagdan sa puwang sa paanan ng Baluarte de Santa Barbara', flag: 'gap:santa-barbara-stairs', at: [-92, 0, -120], subject: 'Ilagay ang hagdan dito', from: 'poster_tower_stairs', hints: ['Pumunta sa Baluarte de Santa Barbara sa loob ng Fort Santiago.', 'Kunin ang lumang larawan ng hagdan sa tabi ng Hagdan ng Torre, malapit sa Puerta Real.', 'Pumunta sa paanan ng baluarte, humarap sa pader at hawakan ang litrato ng hagdan. Lumapit o umatras hanggang maging berde ang frame, saka mag-click para ilagay.'] },
        { id: 'bastion', kind: 'reach', text: 'Umakyat sa hagdan at marating ang ibabaw ng Baluarte de Santa Barbara', zone: { pos: [(BASTION.x0 + BASTION.x1) / 2, FORT_H + 0.6, -135], radius: 6 }, at: 'santa_barbara', hints: ['Naibalik na ang hagdan sa paanan ng Baluarte de Santa Barbara.', 'Umakyat sa hagdan hanggang sa ibabaw ng baluarte.', 'Sundan ang beacon papunta sa Liwanag Portal sa tuktok.'] },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa ibabaw ng baluarte', hints: ['Nasa ibabaw ng Baluarte de Santa Barbara ang Liwanag Portal.', 'Sundan ang ilaw at lakarin papasok sa bilog.', 'Tumayo sa gitna ng portal.'] },
      ],
    },
    {
      id: 'yapak',
      title: 'Mga Yapak ni Rizal',
      kind: 'side',
      desc: 'Sundan ang mga gintong yapak ni Rizal mula sa kanyang selda, kunan ang mga lugar sa bawat hinto, at ibalik ang gumuhong garita.',
      reward: { piso: 150 },
      objectives: [
        { id: 'simula', kind: 'talk', text: 'Kausapin si Ate Tess (Tour Guide) sa loob ng Fort Santiago', npc: 'gabay' },
        { id: 'y1', kind: 'reach', text: 'Yapak 1/6: Ang Selda ni Rizal', zone: { pos: YAPAK_STOPS[0].pos, radius: 3.5 } },
        { id: 'shrine', kind: 'photograph', text: 'Kunan ang Rizal Shrine (Yapak 1)', tag: 'rizal_shrine' },
        { id: 'y2', kind: 'reach', text: 'Yapak 2/6: Ang Pintuan ng Fuerte', zone: { pos: YAPAK_STOPS[1].pos, radius: 3.5 } },
        { id: 'gate', kind: 'photograph', text: 'Kunan ang Fort Santiago Gate (Yapak 2)', tag: 'fort_gate' },
        { id: 'y3', kind: 'reach', text: 'Yapak 3/6: Calle de Santiago', zone: { pos: YAPAK_STOPS[2].pos, radius: 3.5 } },
        { id: 'y4', kind: 'reach', text: 'Yapak 4/6: Sa Harap ng Katedral', zone: { pos: YAPAK_STOPS[3].pos, radius: 3.5 } },
        { id: 'cathedral', kind: 'photograph', text: 'Kunan ang Manila Cathedral (Yapak 4)', tag: 'cathedral' },
        { id: 'y5', kind: 'reach', text: 'Yapak 5/6: San Agustin', zone: { pos: YAPAK_STOPS[4].pos, radius: 3.5 } },
        { id: 'agustin', kind: 'photograph', text: 'Kunan ang San Agustin Church (Yapak 5)', tag: 'san_agustin' },
        { id: 'y6', kind: 'reach', text: 'Yapak 6/6: Ang Muralla sa Silangan (akyat sa rampa)', zone: { pos: YAPAK_STOPS[5].pos, radius: 3.5 } },
        { id: 'garita', kind: 'placeInZone', text: 'Ibalik ang gumuhong garita gamit ang lumang litrato ni Lola (Yapak 6)', tag: 'garita', zone: { pos: [106, WALL_H + 1, 10], radius: 3 }, subject: 'Garita', from: 'poster_garita' },
        { id: 'balik', kind: 'flag', text: 'Bumalik kay Ate Tess sa Fort Santiago', flag: 'yapak_balik', at: [-58, 2.5, -110] },
      ],
    },
    { id: 'kabayo', title: 'Kabayo ng Kalesa', kind: 'challenge', objectives: [{ id: 'k', kind: 'photograph', text: 'Kunan ang kabayo ng kalesa', tag: 'horse' }] },
    { id: 'barko', title: 'Barko sa Pasig', kind: 'challenge', objectives: [{ id: 'b', kind: 'photograph', text: 'Kunan ang barko sa Ilog Pasig mula sa muralla', tag: 'barko' }] },
    { id: 'paseo', title: 'Paseo en Kalesa', kind: 'challenge', objectives: [{ id: 'p', kind: 'flag', text: 'Sumakay sa kalesa at libutin ang Intramuros', flag: 'ride_done' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
  ],
};

/**
 * World 8 â€” Manila: Jeepney Rush (finale, Double Exposure). Walk the Pasig
 * Esplanade and restore its collapsed section (gap 1) to reach Mang Kanor's
 * jeepney terminal. Ride across Jones Bridge, restoring its missing middle
 * span from the jeep with an old postcard (gap 2), carve the stalled-traffic
 * barricade away, restore the city museum's entrance staircase (gap 3), and at
 * Plaza Liwanag merge Lola's old photo of the Arko ng Alaala with a photo of
 * today's giant parol to free the last spirit. Side: the light-rail viaduct's
 * missing segment. See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import type { TrafficDef } from '@/life/Traffic';
import { toast } from '@/store/hudStore';
import type { LevelDef, PlaceDef } from '../types';
import { BARRICADE_Z, JEEP_PATH, MUSEUM_TERRACE_Z, buildManila, stageArko, stageBridge, stageEsplanade, stageMuseumStairs, stageViaduct } from './world';
import { BRIDGE, ESPLANADE, LRT, MUSEUM, RIVER, manilaTerrain, museumStepZ } from './terrain';

const O = NPC_OUTFITS;
const EYE = 1.62;

// ---------- Gaps ----------
const VIEW_ESP = { pos: [ESPLANADE.gap0 - 8, ESPLANADE.y + EYE, 23] as [number, number, number], yaw: -Math.PI / 2, pitch: -0.1 };
/** From Mang Kanor's jeep, stopped before the fallen span (the seat's eye). */
const VIEW_JONES = { pos: [0, 2.45, 13.8] as [number, number, number], yaw: 0, pitch: -0.2 };
const VIEW_LRT = { pos: [LRT.x, LRT.y + 0.4 + EYE, LRT.stationZ + 3] as [number, number, number], yaw: Math.PI, pitch: -0.05 };
const VIEW_MUSEO = { pos: [0, EYE, MUSEUM.stairsZ0 + 4.5] as [number, number, number], yaw: 0, pitch: 0.15 };
const POSTER_ESP: PosterDef = { id: 'mnl-esplanade', title: 'Lumang Larawan: Ang Pasig Esplanade', position: [-110, ESPLANADE.y + 1.75, ESPLANADE.z1 - 0.87], yaw: Math.PI, stage: stageEsplanade, shot: VIEW_ESP, range: 22 };
const POSTER_JONES: PosterDef = { id: 'mnl-jones', title: 'Postcard: Jones Bridge (1932)', position: [6.93, 1.75, 38], yaw: -Math.PI / 2, stage: stageBridge, shot: VIEW_JONES, range: 24 };
const POSTER_LRT: PosterDef = { id: 'mnl-lrt', title: 'Lumang Larawan: Ang Riles ng Tren', position: [LRT.x + 6.93, LRT.y + 0.4 + 1.75, LRT.stationZ - 6], yaw: -Math.PI / 2, stage: stageViaduct, shot: VIEW_LRT, range: 52 };
const POSTER_MUSEO: PosterDef = { id: 'mnl-museo', title: 'Lumang Larawan: Ang Hagdan ng Museo', position: [12, 1.75, -146.93], yaw: 0, stage: stageMuseumStairs, shot: VIEW_MUSEO, range: 18 };
const POSTER_ARKO: PosterDef = { id: 'lola-arko', title: 'Litrato ni Lola: Ang Arko ng Alaala (1965)', position: [6, MUSEUM.terraceY + 1.75, MUSEUM_TERRACE_Z - 2.33], yaw: 0, stage: stageArko, shot: { pos: [0, 1.6, 0], yaw: 0, pitch: 0.05 }, range: 20, lighting: 'noon', source: 'lola' };

const gaps: GapDef[] = [
  { id: 'esplanade', title: 'Pasig Esplanade', box: { min: [ESPLANADE.gap0, RIVER.bed, ESPLANADE.z0], max: [ESPLANADE.gap1, ESPLANADE.y + 0.9, ESPLANADE.z1] }, poster: POSTER_ESP, view: VIEW_ESP },
  { id: 'jones', title: 'Gitna ng Jones Bridge', box: { min: [BRIDGE.x - BRIDGE.w / 2, RIVER.bed, BRIDGE.gap0], max: [BRIDGE.x + BRIDGE.w / 2, 1.1, BRIDGE.gap1] }, poster: POSTER_JONES, view: VIEW_JONES },
  { id: 'lrt', title: 'Riles ng Tren', box: { min: [LRT.x - 4, LRT.y - 1, LRT.gap0], max: [LRT.x + 4, LRT.y + 1, LRT.gap1] }, poster: POSTER_LRT, view: VIEW_LRT },
  { id: 'museo', title: 'Hagdan ng Museo', box: { min: [-MUSEUM.w / 2, 0, museumStepZ(MUSEUM.gap1) - MUSEUM.stepD / 2], max: [MUSEUM.w / 2, (MUSEUM.gap1 + 1) * MUSEUM.stepH, museumStepZ(MUSEUM.gap0) + MUSEUM.stepD / 2] }, poster: POSTER_MUSEO, view: VIEW_MUSEO },
];

const places: PlaceDef[] = [
  { id: 'esplanade', name: 'Pasig Esplanade', icon: 'water', pos: [-90, 3, 23], desc: 'Pasyalan sa tabi ng Ilog Pasig', view: [-100, 6, 40] },
  { id: 'poster_esp', name: 'Lumang Larawan: Esplanade', icon: 'photo', pos: [-110, 1.8, 24.8], desc: '[E] Kunin ang lumang larawan' },
  { id: 'gap_esp', name: 'Puwang: Esplanade', icon: 'slot', pos: [(ESPLANADE.gap0 + ESPLANADE.gap1) / 2, 0.6, 23] },
  { id: 'sakayan', name: 'Sakayan ng Jeep', icon: 'terminal', pos: [8, 7, 46], desc: '[E] Sumakay sa jeep ni Mang Kanor', view: [14, 4, 60] },
  { id: 'poster_jones', name: 'Postcard: Jones Bridge', icon: 'photo', pos: [7, 4.2, 38], desc: '[E] Kunin ang postcard ng Jones Bridge' },
  { id: 'jones', name: 'Jones Bridge', icon: 'gate', pos: [0, 6, 2], desc: 'Gumuho ang gitna ng tulay!', view: [-30, 8, 34] },
  { id: 'gap_jones', name: 'Puwang: Jones Bridge', icon: 'slot', pos: [0, 3, (BRIDGE.gap0 + BRIDGE.gap1) / 2] },
  { id: 'pasig', name: 'Ilog Pasig', icon: 'water', pos: [50, 2, 2], desc: 'Bawal lumangoy!' },
  { id: 'lrt', name: 'Light Rail Station', icon: 'terminal', pos: [LRT.x + 1, LRT.y + 7, LRT.stationZ - 3], desc: 'May sirang bahagi ang riles', travel: [LRT.x + 8.5, 0.3, LRT.stationZ + 15] },
  { id: 'gap_lrt', name: 'Puwang: Riles ng Tren', icon: 'slot', pos: [LRT.x, LRT.y + 3, (LRT.gap0 + LRT.gap1) / 2], minor: true },
  { id: 'harang', name: 'Harang sa Daan', icon: 'star', pos: [0, 5, BARRICADE_Z], minor: true },
  { id: 'plaza', name: 'Plaza Liwanag', icon: 'plaza', pos: [0, 7, -136], desc: 'Nandito si Lola Remy at ang Liwanag Portal', view: [0, 5, -112] },
  { id: 'parol', name: 'Higanteng Parol', icon: 'star', pos: [-14, 9, -130] },
  { id: 'poster_museo', name: 'Lumang Larawan: Hagdan ng Museo', icon: 'photo', pos: [12, 4.2, -147], desc: '[E] Kunin ang lumang larawan' },
  { id: 'museo', name: 'Museo ng Lungsod', icon: 'hall', pos: [0, 24, MUSEUM_TERRACE_Z - 18], desc: 'Nasa itaas si Lola Remy' },
  { id: 'gap_museo', name: 'Puwang: Hagdan ng Museo', icon: 'slot', pos: [0, 5, museumStepZ(8)] },
  { id: 'lola', name: 'Lola Remy', icon: 'npc', pos: [-4, MUSEUM.terraceY + 3, MUSEUM_TERRACE_Z - 2.5], minor: true },
];

const NPCS: NpcDef[] = [
  {
    id: 'taho',
    name: 'Manong Taho',
    outfit: { ...O.kutsero, shirt: 0xffffff, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [-104, ESPLANADE.y, 22],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Taho! Tahooo!', 'Gumuho ang bahagi ng Esplanade noong baha.'],
    interact: { prompt: 'Kausapin si Manong Taho', line: 'Taho, iho?' },
    talk: [
      { id: 'done', done: ['main:esplanade'], line: 'Buo na ulit ang Esplanade! Nasa sakayan na si Mang Kanor.', marker: null },
      { id: 'start', line: 'Gumuho ang bahagi ng Esplanade. May lumang litrato nito sa stand diyan. Ilagay mo kung saan ito kinunan!' },
    ],
  },
  {
    id: 'kanor-rush',
    name: 'Mang Kanor',
    outfit: O.mangKanor,
    pos: [4, 0, 48],
    yaw: Math.PI,
    routine: { kind: 'idle' },
    marker: '!',
    nameTag: true,
    chatter: ["Huling biyahe na 'to, boss! Sakay na!", 'Gumuho ang gitna ng Jones Bridge... may postcard ako ng tulay sa stand!'],
    interact: { prompt: 'Kausapin si Mang Kanor', line: 'Sakay na!', dialogue: 'kanor-rush' },
    talk: [{ id: 'done', done: ['main:arrive'], line: 'Salamat sa pagsakay, boss!', marker: null }],
  },
  {
    id: 'jun',
    name: 'Kuya Jun (Light Rail)',
    outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [LRT.x + 8.5, 0, LRT.stationZ + 16],
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Walang biyahe ang tren ngayon...', 'May sirang bahagi ang riles.'],
    interact: { prompt: 'Kausapin si Kuya Jun', line: 'Hello!' },
    talk: [
      { id: 'done', done: ['tren'], line: 'Tumatakbo na ulit ang tren! Salamat!', marker: null, reward: { piso: 40 } },
      { id: 'ask', line: 'Nasira ang isang bahagi ng riles ng tren. May lumang litrato nito sa platform. Matutulungan mo ba kami?', track: 'tren' },
    ],
  },
  {
    id: 'lola-spirit',
    name: 'Lola Remy',
    outfit: O.lolaRemy,
    pos: [-4, MUSEUM.terraceY, MUSEUM_TERRACE_Z - 2.5],
    yaw: 0,
    routine: { kind: 'idle', emote: 'wave' },
    nameTag: true,
    chatter: ['Apo! Dito ko kinunan ang litrato ng Arko...', 'Ang nakaraan at ang ngayon... pagsamahin mo.'],
    interact: { prompt: 'Kausapin si Lola Remy', line: 'Apo!' },
    talk: [
      { id: 'done', done: ['main:spirit'], line: 'Salamat, apo. Buo na ang album natin.', marker: null },
      { id: 'arko', line: 'Kunin mo ang litrato ko ng Arko, at kunan mo ang higanteng parol. Pagsamahin mo sila (Double Exposure) sa lugar ng Arko sa plaza.' },
    ],
  },
  ...[0, 1, 2, 3].map((i): NpcDef => ({ id: `walker-${i}`, name: 'Taga-Maynila', outfit: { ...O.tourist, shirt: [0xff7aa8, 0x2bc4b4, 0xffc93c, 0x8aa0b8][i], hat: i % 2 ? 'cap' : 'none', hatColor: 0xffffff }, pos: [i < 2 ? -10 : 10, 0, i % 2 ? 80 : -40], yaw: 0, routine: { kind: 'path', points: i < 2 ? [[-10, 70 + i * 10], [-10, 110], [-10, 70 + i * 10]] : [[10, -36 - i * 4], [10, -110], [10, -36 - i * 4]], speed: 1, pause: 4 } })),
];

const LIFE: LifeDef[] = [
  { kind: 'pigeon', behavior: 'wander', count: 8, area: [0, -136, 10] },
  { kind: 'pigeon', behavior: 'wander', count: 5, area: [-90, 23, 8], y: ESPLANADE.y },
  { kind: 'cat', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-12, 0, 50]], tags: ['pusa'] },
  { kind: 'bird', behavior: 'flock', count: 8, area: [0, 0, 40], y: 24 },
];

const TRAFFIC: TrafficDef[] = [
  { route: [[-34, 50], [-34, 130], [-140, 130], [-140, 50]], vehicles: ['jeepney', 'taxi', 'car'], speed: 6, lane: 2 },
  { route: [[-66, -28], [-66, -120], [-140, -120], [-140, -28]], vehicles: ['jeepney', 'bus', 'tricycle'], speed: 5, lane: 2 },
];

const decor: DecorDef[] = [];

const scenery: SceneryDef = {
  center: [0, -20],
  skyline: { dist: 280, arc: [0, Math.PI * 2], count: 70, height: [20, 70], colors: [0xc8d8e8, 0xe8d0c0, 0xd0d8c8, 0xb8c8d8], seed: 9 },
};

export const manila: LevelDef = {
  id: 'manila',
  name: 'Manila: Jeepney Rush',
  places,
  gaps,
  welcome: {
    title: 'Maynila',
    subtitle: 'Jeepney Rush Â· Ang Huling Biyahe',
    about: 'Ito ang huling biyahe: ang Maynila, puno ng jeep, gusali at ilaw ng Pasko. Gumuho ang bahagi ng Esplanade at ang gitna ng Jones Bridge. Hinihintay ka ni Lola Remy sa Museo para tapusin ang album.',
    goal: 'Ibalik ang Esplanade, sumakay sa jeep ni Mang Kanor sa ibabaw ng Jones Bridge, at makarating kay Lola Remy sa Museo.',
    steps: ['Kunin ang lumang litrato ng Esplanade sa stand at ilagay ito sa kumikinang na bilog.', 'Sumakay sa jeep: puwede kang maglagay ng litrato habang nakaupo!', 'M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['esplanade', 'jones', 'plaza', 'museo'],
  },
  lighting: 'sunset',
  spawn: { pos: [-116, ESPLANADE.y + 0.4, 23], yaw: -Math.PI / 2 },
  build: buildManila,
  terrain: manilaTerrain,
  decor,
  scenery,
  life: LIFE,
  traffic: TRAFFIC,
  npcs: NPCS,
  ambience: ['town', 'traffic', 'river'],
  lenses: ['double'],
  goal: { pos: [9, 0.2, -129], radius: 2.2 },
  tarsiSpot: [-26, 0.2, 40],
  walls: [
    { min: [146, -20, -200], max: [154, 90, 145] },
    { min: [-154, -20, -200], max: [-146, 90, 145] },
    { min: [-154, -20, 136], max: [154, 90, 145] },
    { min: [-154, -20, -200], max: [154, 90, -192] },
  ],
  fluids: [{ kind: 'water', min: [-160, RIVER.z0], max: [160, RIVER.z1], y: RIVER.y, hazard: true, swim: false }],
  checkpoints: [
    { pos: [-20, ESPLANADE.y + 0.2, 23], radius: 4, yaw: -Math.PI / 2 },
    { pos: [2, 0.2, 40], radius: 4, yaw: 0 },
    { pos: [3, 0.2, -134], radius: 4, yaw: 0 },
  ],
  ride: {
    model: 'jeepney',
    blockers: ['harang'],
    path: JEEP_PATH,
    speed: 6,
    seat: [0, 0.9, -1.2],
    prompt: 'Sumakay sa jeep ni Mang Kanor',
    stops: [
      { at: 33.4, flag: 'bridge_ok', check: 'ground', len: 14, msg: ['Para! Walang tulay!', 'Gumuho ang gitna ng Jones Bridge. Ilagay ang postcard ng tulay (o gumawa ng daan gamit ang litrato ng kalsada)!'] },
      { at: 46 - (BARRICADE_Z + 7.6), flag: 'clear_ok', check: 'clear', len: 8, msg: ['Trapik! May harang!', 'Hindi makadaan ang jeep. Alisin ang harang gamit ang isang litrato.'] },
    ],
    exit: { pos: [3, 0.2, -134], yaw: 0 },
  },
  posters: [POSTER_ESP, POSTER_JONES, POSTER_LRT, POSTER_MUSEO, POSTER_ARKO],
  signs: [
    { text: 'Pasig Esplanade', pos: [-116, ESPLANADE.y + 2.6, 25.7], yaw: Math.PI, w: 3.4, h: 0.7, style: 'board', bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Jones Bridge', pos: [-6.2, 2.2, 28], yaw: 0, w: 2.6, h: 0.6, style: 'board', bg: '#3a3a3a', fg: '#ffffff', both: true },
    { text: 'Museo ng Lungsod', pos: [0, MUSEUM.terraceY + 12.6, MUSEUM_TERRACE_Z - 3.6], yaw: 0, w: 7, h: 1, bg: '#eae4d6', fg: '#3a3a3a' },
    { text: 'Plaza Liwanag', pos: [-20, 2.4, -122], yaw: 0, w: 3, h: 0.7, style: 'board', bg: '#c8553d', fg: '#ffffff', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-90, ESPLANADE.y + 0.2, 24] },
    { id: 'p2', kind: 'piso', pos: [-8, 0.2, 58] },
    { id: 'p3', kind: 'piso', pos: [LRT.x, LRT.y + 0.6, LRT.stationZ - 6] },
    { id: 'p4', kind: 'piso', pos: [-18, 0.3, -140] },
    { id: 'p5', kind: 'piso', pos: [18, 0.3, -140] },
    { id: 'orb', kind: 'liwanag', pos: [-14, 0.4, -134] },
    { id: 'film', kind: 'film', pos: [10, 0.2, 60] },
  ],
  hints: [
    'Ang lumang litrato ng Esplanade ay nasa stand malapit sa simula.',
    'Nakaupo ka man sa jeep, gumagana pa rin ang kamera! Ilagay ang postcard ng Jones Bridge kapag huminto ang jeep.',
    'Ang harang sa kalsada? Ang litrato ng langit ay walang laman: kapag inilagay, nawawala ang nasa harap.',
    'Gamitin ang Double Exposure (C): ilagay ang litrato ni Lola bilang unang exposure, tapos ang litrato ng higanteng parol bilang pangalawa.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Huling Biyahe',
      kind: 'main',
      desc: 'Makarating kay Lola Remy sa Museo at palayain ang huling espiritu.',
      timer: 600,
      objectives: [
        { id: 'esplanade', kind: 'flag', text: 'Ibalik ang gumuhong bahagi ng Pasig Esplanade', flag: 'gap:esplanade', at: 'gap_esp', from: 'poster_esp', subject: 'Esplanade', hints: ['Nasa Esplanade ka, sa tabi ng Ilog Pasig.', 'Ang lumang litrato ay nasa stand malapit sa simula.', 'Maglakad hanggang sa kumikinang na bilog bago ang sira at ilagay.'] },
        { id: 'board', kind: 'flag', text: 'Sumakay sa jeep ni Mang Kanor', flag: 'boarded', at: 'sakayan' },
        { id: 'bridge', kind: 'flag', text: 'Ibalik ang gitna ng Jones Bridge (mula sa jeep)', flag: 'bridge_ok', at: 'gap_jones', from: 'poster_jones', subject: 'Jones Bridge', hints: ['Ang postcard ng Jones Bridge ay nasa stand sa sakayan.', 'Kunin ito bago sumakay.', 'Kapag huminto ang jeep, humarap sa sira at ilagay ang postcard.'] },
        { id: 'clear', kind: 'flag', text: 'Alisin ang harang sa kalsada', flag: 'clear_ok' },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa Plaza Liwanag', flag: 'ride_done' },
        { id: 'museo', kind: 'flag', text: 'Ibalik ang hagdan ng Museo', flag: 'gap:museo', at: 'gap_museo', from: 'poster_museo', subject: 'Hagdan', hints: ['Ang Museo ay nasa dulo ng Plaza Liwanag.', 'Ang lumang litrato ng hagdan ay nasa stand sa plaza.', 'Tumayo sa kumikinang na bilog sa harap ng hagdan at ilagay.'] },
        { id: 'spirit', kind: 'placeInZone', text: 'Pagsamahin ang nakaraan at ngayon (Double Exposure)', allTags: ['arko', 'parol'], zone: { pos: [0, 3, -140], radius: 6 }, at: 'plaza', from: 'lola' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    {
      id: 'tren',
      title: 'Ang Tren',
      kind: 'side',
      desc: 'Tulungan si Kuya Jun na ibalik ang sirang bahagi ng riles.',
      reward: { piso: 80 },
      objectives: [{ id: 'riles', kind: 'flag', text: 'Ibalik ang sirang bahagi ng riles ng tren', flag: 'gap:lrt', at: 'gap_lrt', from: 'lrt', subject: 'Riles' }],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
    { id: 'walang-hint', title: 'Walang Tulong', kind: 'challenge', objectives: [{ id: 'h', kind: 'noHints', text: 'Huwag gumamit ng hint' }] },
    { id: 'bilis', title: 'Rush Hour', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 8 minuto', seconds: 480 }] },
  ],
  onObjective: (id) => {
    if (id === 'spirit') toast('unlock', 'Lumitaw ang Diwata ng Alaala!', '"Salamat, apo. Ang nakaraan at ang ngayon, magkasama." Bukas na ang huling portal.');
    if (id === 'riles') toast('reward', 'Tumatakbo na ulit ang tren!', 'Salamat sa pagtulong kay Kuya Jun.');
  },
};

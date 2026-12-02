/**
 * World 6 — Underground River, Palawan (Flash lens). From Sabang town, cross
 * the river mouth on the restored pier (gap 1), climb from the mangrove swamp
 * to the karst shelf on the restored boardwalk (gap 2), and ride Mang Islaw's
 * bangka into the dark cave (light the way with a Flash photo carried from the
 * sunny lagoon). In the balete chamber restore the footbridge over the fissure
 * (gap 3), cross the pool on Diwata stones that only appear in light, and
 * trade a photo of the fireflies with the lonely Kapre. See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import { removeTag } from '@/game/levelScript';
import { toast } from '@/store/hudStore';
import type { LevelDef, PlaceDef } from '../types';
import { RIDE_PATH, buildUnderground, stageBoardwalk, stageFootbridge, stagePier } from './world';
import { BOARDWALK, DOCK, FISSURE, FOOTBRIDGE, LAGOON, PIER, RIVER, SHELF_Y, SWAMP, uH, undergroundTerrain } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, uH(x, z) + h, z];
const O = NPC_OUTFITS;
const EYE = 1.62;

// ---------- Gaps ----------
const VIEW_PIER = { pos: [PIER.x, PIER.y + EYE, PIER.gap1 + 7] as [number, number, number], yaw: 0, pitch: -0.12 };
const VIEW_BW = { pos: [BOARDWALK.x, BOARDWALK.y + EYE, BOARDWALK.gap1 + 3.5] as [number, number, number], yaw: 0, pitch: -0.12 };
const VIEW_FB = { pos: [FOOTBRIDGE.x, EYE, FISSURE.z1 + 4] as [number, number, number], yaw: 0, pitch: -0.22 };
const POSTER_PIER: PosterDef = { id: 'ug-pier', title: 'Lumang Larawan: Ang Pantalan ng Sabang', position: [PIER.x + 5.43, uH(PIER.x + 5.5, PIER.z1 - 3) + 1.85, PIER.z1 - 3], yaw: -Math.PI / 2, stage: stagePier, shot: VIEW_PIER, range: 22 };
const POSTER_BW: PosterDef = { id: 'ug-boardwalk', title: 'Postcard: Mangrove Boardwalk', position: [BOARDWALK.x + 5.43, uH(BOARDWALK.x + 5.5, 117.5) + 1.85, 117.5], yaw: -Math.PI / 2, stage: stageBoardwalk, shot: VIEW_BW, range: 18 };
const POSTER_FB: PosterDef = { id: 'ug-tulay', title: 'Lumang Larawan: Tulay sa Loob ng Kweba', position: [5.43, 1.85, -70], yaw: -Math.PI / 2, stage: stageFootbridge, shot: VIEW_FB, range: 14 };

const gaps: GapDef[] = [
  { id: 'pier', title: 'Pantalan ng Sabang', box: { min: [PIER.x - PIER.w / 2, RIVER.y - 1, PIER.gap0], max: [PIER.x + PIER.w / 2, PIER.y + 1, PIER.gap1] }, poster: POSTER_PIER, view: VIEW_PIER },
  { id: 'boardwalk', title: 'Mangrove Boardwalk', box: { min: [BOARDWALK.x - BOARDWALK.w / 2, SWAMP.bed, BOARDWALK.gap0], max: [BOARDWALK.x + BOARDWALK.w / 2, BOARDWALK.y + 1, BOARDWALK.gap1] }, poster: POSTER_BW, view: VIEW_BW },
  { id: 'tulay', title: 'Tulay sa Loob ng Kweba', box: { min: [FOOTBRIDGE.x - FOOTBRIDGE.w / 2, FISSURE.y, FISSURE.z0], max: [FOOTBRIDGE.x + FOOTBRIDGE.w / 2, 0.9, FISSURE.z1] }, poster: POSTER_FB, view: VIEW_FB },
];

const places: PlaceDef[] = [
  { id: 'sabang', name: 'Sabang', icon: 'house', pos: g(0, 165, 8), desc: 'Bayan sa tabing-dagat', view: g(10, 188, 6) },
  { id: 'poster_pier', name: 'Lumang Larawan: Pantalan', icon: 'photo', pos: g(PIER.x + 5.5, PIER.z1 - 3, 4.2), desc: '[E] Kunin ang lumang larawan ng pantalan' },
  { id: 'ilog', name: 'Ilog ng Sabang', icon: 'water', pos: [-40, 3, 130], desc: 'Malakas ang agos. Hindi ligtas lumangoy.' },
  { id: 'gap_pier', name: 'Puwang: Pantalan', icon: 'slot', pos: [PIER.x, PIER.y + 3, (PIER.gap0 + PIER.gap1) / 2] },
  { id: 'poster_bw', name: 'Postcard: Boardwalk', icon: 'photo', pos: g(BOARDWALK.x + 5.5, 117.5, 4.2), desc: '[E] Kunin ang postcard ng boardwalk' },
  { id: 'bakawan', name: 'Bakawan (Mangroves)', icon: 'nature', pos: [-50, 6, 102], desc: 'Puwedeng languyin, pero mataas ang bangin sa kabila' },
  { id: 'gap_bw', name: 'Puwang: Boardwalk', icon: 'slot', pos: [BOARDWALK.x, BOARDWALK.y + 3, (BOARDWALK.gap0 + BOARDWALK.gap1) / 2] },
  { id: 'gubat', name: 'Jungle Trail', icon: 'nature', pos: g(-4, 72, 8), desc: 'May mga unggoy at bayawak!', minor: true },
  { id: 'ranger', name: 'Ranger Station', icon: 'house', pos: g(14, 70, 6), minor: true },
  { id: 'daungan', name: 'Daungan ng Bangka', icon: 'boat', pos: [DOCK.x, DOCK.y + 5, DOCK.z], desc: '[E] Sumakay sa bangka ni Mang Islaw', view: g(6, 52, 4) },
  { id: 'lawa_labas', name: 'Lagoon', icon: 'water', pos: [0, 3, (LAGOON.z0 + LAGOON.z1) / 2], minor: true },
  { id: 'bunganga', name: 'Bunganga ng Kweba', icon: 'fort', pos: [0, 16, 12], view: [0, 4, 46] },
  { id: 'kuweba', name: 'Malaking Kuweba', icon: 'fort', pos: [-12, 9, -86], desc: 'Madilim! Gamitin ang Flash lens.' },
  { id: 'poster_tulay', name: 'Lumang Larawan: Tulay sa Kweba', icon: 'photo', pos: [5.5, 4.2, -70], desc: '[E] Kunin ang lumang larawan' },
  { id: 'gap_tulay', name: 'Puwang: Tulay sa Kweba', icon: 'slot', pos: [FOOTBRIDGE.x, 3, (FISSURE.z0 + FISSURE.z1) / 2] },
  { id: 'lawa', name: 'Lawa sa Kweba', icon: 'water', pos: [-29, 3, -86], minor: true },
  { id: 'alitaptap', name: 'Mga Alitaptap', icon: 'nature', pos: [-49, 3, -86], minor: true },
  { id: 'balete', name: 'Puno ng Balete', icon: 'nature', pos: [13, 9, -98], desc: 'Dito nakatira ang Kapre' },
];

const KAPRE = { ...O.kutsero, skin: 0x5a3a28, hair: 0x1a1a1a, shirt: 0x3a4a2a, shirtTrim: undefined, pants: 0x2a2a20, hat: 'none' as const, mood: 'neutral' as const };
const RANGER = { ...O.tourist2, shirt: 0x2fae66, shirtTrim: 0x5e3a24, pants: 0x5e4a36, hat: 'cap' as const, hatColor: 0x2fae66 };

const NPCS: NpcDef[] = [
  {
    id: 'mameng',
    name: 'Aling Mameng (Tourist Office)',
    outfit: { ...O.alingNena, shirt: 0x2bc4b4 },
    pos: g(PIER.x - 4, 150, 0),
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Sira ang pantalan dahil sa bagyo...', 'May lumang litrato ng pantalan sa stand!'],
    interact: { prompt: 'Kausapin si Aling Mameng', line: 'Mabuhay! Welcome sa Sabang!' },
    talk: [
      { id: 'done', done: ['main:boardwalk'], line: 'Nakarating ka sa gubat! Hinihintay ka ni Mang Islaw sa lagoon.', marker: null },
      { id: 'pier', done: ['main:pier'], line: 'Buo na ang pantalan! Sundan ang daan papunta sa mangrove boardwalk.', marker: null },
      { id: 'start', line: 'Para makarating sa Underground River, tumawid sa pantalan, sa boardwalk, at sa gubat. Kunin mo ang lumang litrato ng pantalan sa stand!' },
    ],
  },
  { id: 'mangingisda', name: 'Mang Ruben (Mangingisda)', outfit: { ...O.kutsero, shirt: 0xffc93c, hat: 'salakot' }, pos: g(PIER.x + 4, 142.5, 0), yaw: 0, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Ang lakas ng agos ngayon!', 'Huwag kang lalangoy sa ilog, iho.'] },
  {
    id: 'joy',
    name: 'Ranger Joy',
    outfit: RANGER,
    pos: g(10, 66, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Shh... may mga unggoy dito.', 'Huwag pakainin ang mga hayop!'],
    interact: { prompt: 'Kausapin si Ranger Joy', line: 'Hello!' },
    talk: [
      { id: 'done', done: ['hayop'], line: 'Ang ganda ng mga litrato mo! Salamat sa pagtulong sa pag-aaral namin.', marker: null },
      { id: 'ask', line: 'Nagbibilang kami ng mga hayop sa gubat. Puwede mo bang kunan ng litrato ang isang unggoy at isang bayawak?', track: 'hayop' },
    ],
  },
  {
    id: 'islaw',
    name: 'Mang Islaw',
    outfit: { ...O.kutsero, shirt: 0x2bc4b4, hat: 'salakot' },
    pos: [DOCK.x + 3.2, DOCK.y, DOCK.z + 1.5],
    yaw: Math.PI,
    routine: { kind: 'idle' },
    marker: '!',
    nameTag: true,
    chatter: ['Sakay na! Pero madilim sa loob, ha.', 'Ang Flash lens, iho, kumuha ka habang maliwanag pa!'],
    interact: { prompt: 'Kausapin si Mang Islaw', line: 'Tara na sa ilog!', dialogue: 'islaw' },
    talk: [{ id: 'done', done: ['main:arrive'], line: 'Ang ganda ng kweba, ano?', marker: null }],
  },
  {
    id: 'kapre',
    name: 'Ang Kapre',
    outfit: KAPRE,
    pos: [9, 0, -93],
    yaw: Math.PI * 0.85,
    routine: { kind: 'idle', emote: 'think' },
    marker: '?',
    nameTag: true,
    scale: 2.3,
    chatter: ['Hmmm... matagal na akong nag-iisa.', 'Naaalala ko pa ang mga alitaptap...'],
    interact: { prompt: 'Kausapin ang Kapre', line: 'Hmmm?', dialogue: 'kapre' },
    talk: [{ id: 'done', done: ['main:gift'], line: 'Salamat, bata. Malaya na ang daan.', marker: null }],
  },
  ...[0, 1].map((i): NpcDef => ({ id: `tourist-${i}`, name: 'Turista', outfit: { ...O.tourist, shirt: [0xff7aa8, 0xffffff][i], hat: 'cap', hatColor: 0xffc93c }, pos: g(-6 + i * 4, 160, 0), yaw: Math.PI * i, routine: { kind: 'idle', emote: 'snap' } })),
];

const LIFE: LifeDef[] = [
  { kind: 'monkey', behavior: 'wander', count: 4, area: [-20, 70, 14], y: SHELF_Y, tags: ['unggoy', 'monkey'] },
  { kind: 'lizard', behavior: 'wander', count: 2, area: [24, 76, 8], y: SHELF_Y, tags: ['bayawak', 'lizard'] },
  { kind: 'crab', behavior: 'wander', count: 5, area: [-30, 116, 10] },
  { kind: 'chicken', behavior: 'wander', count: 5, area: [-20, 172, 10] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[PIER.x - 6, uH(PIER.x - 6, 150), 150]], tags: ['askal'] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, 70, 30], y: 22 },
  { kind: 'egret', behavior: 'wander', count: 3, area: [40, 104, 10] },
  { kind: 'bat', behavior: 'flock', count: 8, area: [-10, -86, 12], y: 7 },
  { kind: 'fish', behavior: 'jump', count: 3, area: [0, 28, 10], y: LAGOON.y },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 40, on: ['grass', 'grassDark'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'fern', density: 14, on: ['grassDark', 'dirt'], where: (_x, z) => z > 46 && z < 92 },
  { kind: 'leaves', density: 6, on: ['grassDark', 'dirt'], where: (_x, z) => z > 46 && z < 92 },
  { kind: 'flower', density: 4, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
  { kind: 'reed', density: 8, on: ['mud'] },
];

const scenery: SceneryDef = {
  center: [0, 40],
  sea: { y: -0.8 },
  ridges: [
    { dist: 260, arc: [Math.PI * 1.05, Math.PI * 1.95], height: [30, 60], color: 0x4a7a5a, haze: 0.5, style: 'peaks', seed: 71 },
    { dist: 380, arc: [Math.PI * 1.0, Math.PI * 2.0], height: [50, 90], color: 0x5a7a6a, haze: 0.6, style: 'peaks', seed: 73 },
  ],
  islands: [
    { pos: [-120, 300], r: 30, h: 26 },
    { pos: [140, 270], r: 22, h: 18 },
  ],
};

export const underground: LevelDef = {
  id: 'underground',
  name: 'Underground River',
  places,
  gaps,
  welcome: {
    title: 'Underground River',
    subtitle: 'Puerto Princesa · Palawan',
    about: 'Ang Underground River sa Palawan ay isang mahabang ilog sa loob ng kweba ng apog (limestone). Madilim sa loob, kaya kailangan mo ng liwanag. May Kapre na nagbabantay sa dulo!',
    goal: 'Ibalik ang pantalan at ang boardwalk, sumakay sa bangka papasok sa kweba, dalhin ang liwanag sa dilim, at kausapin ang Kapre ng Balete.',
    steps: ['Kunin ang lumang litrato ng pantalan sa stand at ilagay ito sa kumikinang na bilog.', 'Sa lagoon: kumuha ng Flash photo sa liwanag ng araw bago sumakay sa bangka ni Mang Islaw.', 'M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['sabang', 'bakawan', 'daungan', 'balete'],
  },
  lighting: 'cave',
  spawn: { pos: [PIER.x, uH(PIER.x, 174) + 0.4, 174], yaw: 0 },
  build: buildUnderground,
  terrain: undergroundTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['birds', 'insects', 'jungle', 'river'],
  lenses: ['flash'],
  goal: { pos: [0, 0.1, -116], radius: 2.2 },
  tarsiSpot: [-55, 0.2, -94],
  lightZones: [{ min: [-140, -10, 12], max: [140, 80, 200], preset: 'noon' }],
  daylight: [{ min: [-14, -1, -94], max: [-10, 8, -90] }],
  walls: [
    { min: [116, -20, -140], max: [124, 90, 195] },
    { min: [-124, -20, -140], max: [-116, 90, 195] },
    { min: [-124, -20, 186], max: [124, 90, 195] },
  ],
  fluids: [
    { kind: 'water', min: [-130, RIVER.z0], max: [130, RIVER.z1], y: RIVER.y, hazard: true, swim: false },
    // Swamp and lagoon water reach ~1.5 m past their flat beds, so the edges tuck under the banks.
    { kind: 'water', min: [-130, SWAMP.z0 - 1.5], max: [130, SWAMP.z1 + 1.5], y: SWAMP.y, hazard: true },
    { kind: 'water', min: [LAGOON.x0 - 1.5, LAGOON.z0], max: [LAGOON.x1 + 1.5, LAGOON.z1 + 1.5], y: LAGOON.y, hazard: true },
    { kind: 'water', min: [-25, -66], max: [15, LAGOON.z0], y: -0.3, hazard: true, swim: false },
    { kind: 'water', min: [-38, -106], max: [-20, -66], y: -0.4, hazard: true, swim: false },
    { kind: 'water', min: [FISSURE.x0, FISSURE.z0], max: [FISSURE.x1, FISSURE.z1], y: FISSURE.y, hazard: true, swim: false },
  ],
  diwata: [0, 1, 2, 3, 4].map((i) => ({ pos: [-21.8 - i * 3.6, -0.2, -86] as [number, number, number], size: [3.4, 0.4, 2.4] as [number, number, number] })),
  checkpoints: [
    { pos: g(PIER.x, 116, 0.2), radius: 4, yaw: 0 },
    { pos: g(-8, 86, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, DOCK.z + 4, 0.2), radius: 4, yaw: 0 },
    { pos: [0, 0.2, -71], radius: 4, yaw: 0 },
  ],
  ride: {
    model: 'bangka',
    path: RIDE_PATH,
    speed: 4.2,
    seat: [0, 0.45, -0.6],
    prompt: 'Sumakay sa bangka ni Mang Islaw',
    stops: [{ at: 26, flag: 'lit_river', check: 'lit', len: 11, msg: ['Ang dilim sa loob!', 'Hindi makita ni Mang Islaw ang daan. Maglagay ng Flash photo (kuha sa liwanag) sa harap!'] }],
    exit: { pos: [0, 0.2, -71], yaw: 0 },
  },
  posters: [POSTER_PIER, POSTER_BW, POSTER_FB],
  signs: [
    { text: 'Sabang Pier', sub: 'Underground River →', pos: [PIER.x - 2.6, uH(PIER.x - 2.6, PIER.z1 + 2) + 2.4, PIER.z1 + 2], yaw: 0, w: 3, h: 0.8, bg: '#2bc4b4', fg: '#ffffff', both: true },
    { text: 'Mangrove Boardwalk', pos: [BOARDWALK.x - 2, uH(BOARDWALK.x - 2, 116) + 2.4, 116.1], yaw: 0, w: 3, h: 0.6, style: 'board', bg: '#6a5238', fg: '#ffffff', both: true },
    { text: 'Underground River', sub: 'Bangka ni Mang Islaw', pos: [-4, uH(-4, DOCK.z + 4) + 2.2, DOCK.z + 4], yaw: 0, w: 3.4, h: 0.8, bg: '#2f8a5a', fg: '#ffffff', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-20, 166, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(30, 116, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-30, 70, 0.3) },
    { id: 'p4', kind: 'piso', pos: [16, 0.2, -80] },
    { id: 'p5', kind: 'piso', pos: [-54, 0.2, -86] },
    { id: 'p6', kind: 'piso', pos: [0, 0.2, -110] },
    { id: 'orb', kind: 'liwanag', pos: [-47, 0.3, -95] },
    { id: 'film', kind: 'film', pos: g(PIER.x + 6, 172, 0.3) },
  ],
  hints: [
    'Ang lumang larawan ng pantalan ay nasa stand malapit sa dulo ng pantalan sa bayan.',
    'Ang Flash lens ay nagdadala ng liwanag ng araw. Kumuha ng litrato (kahit langit lang!) sa maliwanag na lagoon bago sumakay.',
    'Sa silid ng balete, may sinag ng araw mula sa butas sa kisame. Tumayo roon at kumuha ng Flash photo, tapos ilagay sa gilid ng malalim na tubig...',
    'Gusto ng Kapre na makita ulit ang mga alitaptap sa kabila ng tubig. Kunan sila at hawakan ang litrato habang kinakausap siya.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Kapre ng Balete',
      kind: 'main',
      desc: 'Pasukin ang ilog sa ilalim ng lupa at alamin kung bakit malungkot ang Kapre.',
      objectives: [
        { id: 'pier', kind: 'flag', text: 'Ibalik ang sirang pantalan ng Sabang', flag: 'gap:pier', at: 'gap_pier', from: 'poster_pier', subject: 'Pantalan', hints: ['Ang pantalan ay nasa hilaga ng bayan, tawid sa ilog.', 'Ang lumang larawan ay nasa stand malapit sa simula ng pantalan.', 'Maglakad sa pantalan hanggang sa kumikinang na bilog, humarap sa sira, at ilagay.'] },
        { id: 'boardwalk', kind: 'flag', text: 'Ibalik ang mangrove boardwalk', flag: 'gap:boardwalk', at: 'gap_bw', from: 'poster_bw', subject: 'Boardwalk', hints: ['Ang boardwalk ay nasa kanluran ng dulo ng pantalan.', 'May postcard ng boardwalk sa stand sa simula nito.', 'Tumayo sa kumikinang na bilog sa boardwalk at ilagay ang postcard.'] },
        { id: 'board', kind: 'flag', text: 'Sumakay sa bangka ni Mang Islaw', flag: 'boarded', at: 'daungan' },
        { id: 'light', kind: 'flag', text: 'Liwanagan ang madilim na ilog (Flash lens)', flag: 'lit_river' },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa silid ng balete', flag: 'ride_done' },
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang tulay sa ibabaw ng bitak', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Tulay', hints: ['Nasa harap mo ang malalim na bitak sa sahig ng kweba.', 'May lumang larawan ng tulay sa stand sa tabi ng babaan.', 'Tumayo sa kumikinang na bilog at ilagay ang litrato.'] },
        { id: 'talk', kind: 'talk', text: 'Kausapin ang malungkot na Kapre', npc: 'kapre', at: 'balete' },
        { id: 'gift', kind: 'deliver', text: 'Ipakita sa Kapre ang litrato ng mga alitaptap', npc: 'kapre', tag: 'fireflies', from: 'alitaptap', subject: 'Alitaptap' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    {
      id: 'hayop',
      title: 'Mga Hayop ng Gubat',
      kind: 'side',
      desc: 'Tulungan si Ranger Joy na bilangin ang mga hayop sa gubat.',
      reward: { piso: 100 },
      objectives: [
        { id: 'unggoy', kind: 'photograph', text: 'Kunan ang isang unggoy', tag: 'monkey', at: 'gubat' },
        { id: 'bayawak', kind: 'photograph', text: 'Kunan ang isang bayawak', tag: 'lizard', at: 'gubat' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 6 na Piso', what: 'piso', count: 6 }] },
    { id: 'bilis', title: 'Mabilis na Bangkero', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 6 na minuto', seconds: 360 }] },
  ],
  onObjective: (id) => {
    if (id === 'gift') {
      removeTag('kapre_roots');
      toast('unlock', 'Ngumiti ang Kapre!', '"Salamat, bata. Hinila ko na ang mga ugat. Malaya na rin ako."');
    }
  },
};

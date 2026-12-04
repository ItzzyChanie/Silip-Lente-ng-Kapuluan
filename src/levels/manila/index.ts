/**
 * World 8 — Manila: Jeepney Rush (finale, Double Exposure). The biggest map: the whole old city
 * along the wide Pasig, from Manila Bay to the towers in the east.
 *
 * Main: restore the Pasig Esplanade's collapsed section (gap 1) to reach Mang Kanor's jeepney
 * terminal; ride the jeep across Jones Bridge, restoring its fallen middle span from the seat
 * (gap 2); the rush goes along the river, between Luneta and the museums, past the Pamantasan
 * and north on Taft under the light rail, where stalled traffic must be carved away; restore the
 * Museo ng Sining's staircase (gap 3), and at Plaza Liwanag merge Lola's photo of the Arko with a
 * photo of today's giant parol (Double Exposure) to free the last spirit.
 * Side: the light-rail viaduct's missing segment (opens the train to Hidalgo), a student's missed
 * field trip (photograph all three museums), a letter carried by train to the Pamantasan, the
 * Manila Bay sunset from the baywalk, a lost cat on the mall's rooftop parking, the giant flag.
 * See terrain.ts (plan), world.ts (core builds), city.ts (blocks/streets), landmarks.ts, ride.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { Outfit } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { EmoteId } from '@/characters/poses';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import type { TrafficDef } from '@/life/Traffic';
import type { SignDef } from '@/art/Signs';
import type { ModelBuilder } from '@/art/builder';
import { Pattern } from '@/art/builder';
import { rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { buildCargoShip } from '@/models/manila';
import { TOWER_GLASS, TOWER_WALL } from '@/models/cityBuildings';
import { toast } from '@/store/hudStore';
import type { LevelDef, PlaceDef } from '../types';
import { BARRICADE, MUSEUM_TERRACE_Z, buildManila, stageArko, stageBridge, stageEsplanade, stageMuseumStairs, stageViaduct, stairFoot } from './world';
import { BILLBOARDS, SHOP_BOARDS, SIGNAL_HEADS } from './city';
import { ANTHRO, BINONDO_PLAZA, CHURCH, CHURCH_PLAZA, CITY_HALL, CLOCK_TOWER, MALL, NATHIST, PARKING, PLM, PNU, POST_OFFICE, TUP } from './layout';
import { BRIDGE_SEAT_Z, JEEP_PATH, LANES, RIDE_END_Z, STOP_BARRICADE, STOP_BRIDGE } from './ride';
import { BAY, BOUNDS, BRIDGE, ESPLANADE, JUNCTIONS, LAGOON, LRT, LUNETA, MONUMENT, MUSEUM, NORTH, PLATFORM_Y, RIVER, ROADS, STATIONS, STATION_LEN, bridgeY, manilaTerrain, museumStepZ } from './terrain';

const O = NPC_OUTFITS;
const EYE = 1.62;
const N = NORTH;
const EY = ESPLANADE.y;
const RIVER_MID = (RIVER.z0 + RIVER.z1) / 2;
const WEST_PLAT = LRT.x - 5.8;

// ---------- Gaps ----------
const VIEW_ESP = { pos: [ESPLANADE.gap0 - 8, EY + EYE, (ESPLANADE.z0 + ESPLANADE.z1) / 2] as [number, number, number], yaw: -Math.PI / 2, pitch: -0.1 };
/** From Mang Kanor's seat, stopped before the fallen span (looking south down the bridge). */
const VIEW_JONES = { pos: [LANES.jones, bridgeY(BRIDGE_SEAT_Z) + 2.45, BRIDGE_SEAT_Z] as [number, number, number], yaw: 0, pitch: -0.18 };
const VIEW_LRT = { pos: [LRT.x, PLATFORM_Y + EYE, LRT.stationZ + 3] as [number, number, number], yaw: Math.PI, pitch: -0.05 };
const VIEW_MUSEO = { pos: [0, EYE, MUSEUM.stairsZ0 + 4.5] as [number, number, number], yaw: 0, pitch: 0.15 };
const POSTER_ESP: PosterDef = { id: 'mnl-esplanade', title: 'Lumang Larawan: Ang Pasig Esplanade', position: [-110, EY + 1.75, ESPLANADE.z1 - 0.87], yaw: Math.PI, stage: stageEsplanade, shot: VIEW_ESP, range: 22 };
const POSTER_JONES: PosterDef = { id: 'mnl-jones', title: 'Postcard: Jones Bridge (1932)', position: [6.93, 1.75, 38 + N], yaw: -Math.PI / 2, stage: stageBridge, shot: VIEW_JONES, range: 28 };
const POSTER_LRT: PosterDef = { id: 'mnl-lrt', title: 'Lumang Larawan: Ang Riles ng Tren', position: [LRT.x - 6.6 + 0.07, PLATFORM_Y + 1.75, LRT.stationZ - 6], yaw: Math.PI / 2, stage: stageViaduct, shot: VIEW_LRT, range: 52 };
const POSTER_MUSEO: PosterDef = { id: 'mnl-museo', title: 'Lumang Larawan: Ang Hagdan ng Museo', position: [12, 1.75, -146.93], yaw: 0, stage: stageMuseumStairs, shot: VIEW_MUSEO, range: 18 };
const POSTER_ARKO: PosterDef = { id: 'lola-arko', title: 'Litrato ni Lola: Ang Arko ng Alaala (1965)', position: [6, MUSEUM.terraceY + 1.75, MUSEUM_TERRACE_Z - 2.33], yaw: 0, stage: stageArko, shot: { pos: [0, 1.6, 0], yaw: 0, pitch: 0.05 }, range: 20, lighting: 'noon', source: 'lola' };

const gaps: GapDef[] = [
  { id: 'esplanade', title: 'Pasig Esplanade', box: { min: [ESPLANADE.gap0, RIVER.bed, ESPLANADE.z0], max: [ESPLANADE.gap1, EY + 0.9, ESPLANADE.z1] }, poster: POSTER_ESP, view: VIEW_ESP },
  { id: 'jones', title: 'Gitna ng Jones Bridge', box: { min: [BRIDGE.x - BRIDGE.w / 2, RIVER.bed, BRIDGE.gap0], max: [BRIDGE.x + BRIDGE.w / 2, BRIDGE.rise + 1.2, BRIDGE.gap1] }, poster: POSTER_JONES, view: VIEW_JONES, restoreFlag: 'bridge_ok' },
  { id: 'lrt', title: 'Riles ng Tren', box: { min: [LRT.x - 4, LRT.y - 1, LRT.gap0], max: [LRT.x + 4, LRT.y + 1, LRT.gap1] }, poster: POSTER_LRT, view: VIEW_LRT },
  { id: 'museo', title: 'Hagdan ng Museo', box: { min: [-MUSEUM.w / 2, 0, museumStepZ(MUSEUM.gap1) - MUSEUM.stepD / 2], max: [MUSEUM.w / 2, (MUSEUM.gap1 + 1) * MUSEUM.stepH, museumStepZ(MUSEUM.gap0) + MUSEUM.stepD / 2] }, poster: POSTER_MUSEO, view: VIEW_MUSEO },
];

// ---------- Light rail ----------
const st = (id: string) => STATIONS.find((s) => s.id === id)!;
const SENTRAL_FOOT = stairFoot(LRT.stationZ, -1, 1);
const HIDALGO_FOOT = stairFoot(st('hidalgo').z, 1, 1);
const PAMANTASAN_FOOT = stairFoot(st('pamantasan').z, -1, 1);

// ---------- Places (map, labels, Gabay, welcome previews) ----------
const places: PlaceDef[] = [
  { id: 'esplanade', name: 'Pasig Esplanade', icon: 'water', pos: [-90, 3, ESPLANADE.z0 + 3], desc: 'Pasyalan sa tabi ng malapad na Ilog Pasig', view: [-108, 2.5, 34] },
  { id: 'poster_esp', name: 'Lumang Larawan: Esplanade', icon: 'photo', pos: [-110, 1.8, ESPLANADE.z1 - 0.8], desc: '[E] Kunin ang lumang larawan' },
  { id: 'gap_esp', name: 'Puwang: Esplanade', icon: 'slot', pos: [(ESPLANADE.gap0 + ESPLANADE.gap1) / 2, 0.6, ESPLANADE.z0 + 3] },
  { id: 'sakayan', name: 'Sakayan ng Jeep', icon: 'terminal', pos: [8, 7, 46 + N], desc: '[E] Sumakay sa jeep ni Mang Kanor', view: [16, 4, 96] },
  { id: 'poster_jones', name: 'Postcard: Jones Bridge', icon: 'photo', pos: [7, 4.2, 38 + N], desc: '[E] Kunin ang postcard ng Jones Bridge' },
  { id: 'jones', name: 'Jones Bridge', icon: 'gate', pos: [0, 8, RIVER_MID], desc: 'Tulay na may arko, balustrada at mga lampara', view: [-44, 3, 40] },
  { id: 'gap_jones', name: 'Puwang: Jones Bridge', icon: 'slot', pos: [0, 4, (BRIDGE.gap0 + BRIDGE.gap1) / 2] },
  { id: 'pasig', name: 'Ilog Pasig', icon: 'water', pos: [70, 2, RIVER_MID], desc: 'Malapad at mahaba. Bawal lumangoy!' },
  { id: 'binondo_arch', name: 'Arko ng Binondo', icon: 'gate', pos: [0, 10, 37 + N], desc: 'Pasukan ng pinakamatandang Chinatown', view: [-9, 3, 52] },
  { id: 'binondo', name: 'Binondo (Chinatown)', icon: 'market', pos: [(BINONDO_PLAZA[0] + BINONDO_PLAZA[2]) / 2, 9, (BINONDO_PLAZA[1] + BINONDO_PLAZA[3]) / 2], desc: 'Mga parol na pula, hopia at tsaa', view: [-8, 4, 96] },
  { id: 'quiapo', name: 'Simbahan ng Quiapo', icon: 'church', pos: [CHURCH.x, 22, CHURCH.z], desc: 'Plaza ng mga tindero at sampaguita', view: [48, 5, CHURCH.z + 8] },
  { id: 'hidalgo', name: 'Estasyon Hidalgo', icon: 'terminal', pos: [LRT.x, PLATFORM_Y + 7, st('hidalgo').z], desc: 'Tren papuntang Sentral', travel: [HIDALGO_FOOT[0], 0.3, HIDALGO_FOOT[2] + 1] },
  { id: 'post_office', name: 'Koreo Sentral', icon: 'hall', pos: [POST_OFFICE.x, 17, POST_OFFICE.z], desc: 'Ang lumang tanggapan ng koreo sa tabi ng ilog', view: [POST_OFFICE.x + 10, 5, -24] },
  { id: 'sentral', name: 'Estasyon Sentral', icon: 'terminal', pos: [LRT.x, PLATFORM_Y + 7, LRT.stationZ], desc: '[E] Sumakay sa tren (fast travel)', travel: [SENTRAL_FOOT[0], 0.3, SENTRAL_FOOT[2] - 1], view: [62, 6, -66] },
  { id: 'poster_lrt', name: 'Lumang Larawan: Riles', icon: 'photo', pos: [LRT.x - 6.5, PLATFORM_Y + 2.5, LRT.stationZ - 6], minor: true },
  { id: 'gap_lrt', name: 'Puwang: Riles ng Tren', icon: 'slot', pos: [LRT.x, LRT.y + 3, (LRT.gap0 + LRT.gap1) / 2], minor: true },
  { id: 'mall', name: 'Araw Mall Maynila', icon: 'shop', pos: [MALL.x, MALL.h + 6, MALL.z], desc: 'Pinakamalaking mall: may paradahan sa bubong', view: [30, 17, -54] },
  { id: 'paradahan', name: 'Paradahan sa Bubong', icon: 'climb', pos: [MALL.x - 12, MALL.h + 3, MALL.z + 20], desc: 'Akyat sa hagdan sa hilagang pader ng mall', minor: true },
  { id: 'museo_kalikasan', name: 'Museo ng Kalikasan', icon: 'museum', pos: [NATHIST.x, 22, NATHIST.z], desc: 'Pasukin: ang Tree of Life sa ilalim ng salaming simboryo', view: [-22, 6, -132] },
  { id: 'museo_antropolohiya', name: 'Museo ng Antropolohiya', icon: 'museum', pos: [ANTHRO.x, 19, ANTHRO.z], desc: 'Mga haligi at kasaysayan ng ating mga ninuno', view: [-14, 5, -96] },
  { id: 'plaza', name: 'Plaza Liwanag', icon: 'plaza', pos: [0, 7, -136], desc: 'Nandito si Lola Remy at ang Liwanag Portal', view: [0, 5, -112] },
  { id: 'arko_mark', name: 'Marka ng Arko (ilagay dito)', icon: 'slot', pos: [0, 3, -140], minor: true },
  { id: 'parol', name: 'Higanteng Parol', icon: 'star', pos: [-14, 9, -130], minor: true },
  { id: 'poster_museo', name: 'Lumang Larawan: Hagdan ng Museo', icon: 'photo', pos: [12, 4.2, -147], desc: '[E] Kunin ang lumang larawan' },
  { id: 'poster_arko', name: 'Litrato ni Lola: Arko (E)', icon: 'photo', pos: POSTER_ARKO.position, desc: '[E] Kunin ang lumang litrato ni Lola' },
  { id: 'museo', name: 'Museo ng Sining', icon: 'museum', pos: [0, 24, MUSEUM_TERRACE_Z - 18], desc: 'Nasa itaas si Lola Remy', view: [0, 6, -118] },
  { id: 'gap_museo', name: 'Puwang: Hagdan ng Museo', icon: 'slot', pos: [0, 5, museumStepZ(8)] },
  { id: 'lola', name: 'Lola Remy', icon: 'npc', pos: [-4, MUSEUM.terraceY + 3, MUSEUM_TERRACE_Z - 2.5], minor: true },
  { id: 'city_hall', name: 'Bulwagan ng Lungsod', icon: 'tower', pos: [CITY_HALL.x, 30, CITY_HALL.z], desc: 'May mataas na orasan: umakyat sa tore!', view: [24, 16, -182] },
  { id: 'orasan_tore', name: 'Tuktok ng Tore ng Orasan', icon: 'viewpoint', pos: [CLOCK_TOWER.x, 21, CLOCK_TOWER.z], minor: true },
  { id: 'harang', name: 'Harang sa Taft', icon: 'star', pos: [BARRICADE.x, 6, BARRICADE.z], minor: true },
  { id: 'luneta', name: 'Luneta (Rizal Park)', icon: 'nature', pos: [-130, 6, -110], desc: 'Malawak na parke: hardin, lawa at fountain', view: [-112, 9, -76] },
  { id: 'monumento', name: 'Monumento ni Rizal', icon: 'tower', pos: [MONUMENT.x, 27, MONUMENT.z], desc: 'Binabantayan ng mga guwardiya', view: [-128, 4, -150] },
  { id: 'watawat', name: 'Higanteng Watawat', icon: 'star', pos: [MONUMENT.x - 11, 33, MONUMENT.z], minor: true },
  { id: 'lawa', name: 'Lawa at Fountain', icon: 'water', pos: [(LAGOON.x0 + LAGOON.x1) / 2, 4, (LAGOON.z0 + LAGOON.z1) / 2], minor: true },
  { id: 'baywalk', name: 'Baywalk (Manila Bay)', icon: 'viewpoint', pos: [-206, 4, -150], desc: 'Pinakamagandang paglubog ng araw', view: [-192, 5, -112], travel: [-205, 0.3, -140] },
  { id: 'underpass', name: 'Daang Ilalim', icon: 'gate', pos: [-92, 2, -172], minor: true },
  { id: 'pamantasan', name: 'Pamantasan ng Lungsod', icon: 'school', pos: [-24, 20, PLM[1] + 9], desc: 'Kampus, quad at court', view: [-14, 6, -196] },
  { id: 'estasyon_pamantasan', name: 'Estasyon Pamantasan', icon: 'terminal', pos: [LRT.x, PLATFORM_Y + 7, st('pamantasan').z], desc: '[E] Sumakay sa tren', travel: [PAMANTASAN_FOOT[0], 0.3, PAMANTASAN_FOOT[2] - 1] },
  { id: 'normal', name: 'Pamantasang Normal', icon: 'school', pos: [PNU[0] + 28, 18, (PNU[1] + PNU[3]) / 2], minor: true },
  { id: 'teknolohikal', name: 'Teknolohikal na Kolehiyo', icon: 'school', pos: [TUP[0] + 24, 14, (TUP[1] + TUP[3]) / 2], minor: true },
];

// ---------- People ----------
const UNIFORM: Outfit = { ...O.kid3 };
const COLLEGE: Outfit = { ...O.tourist2, skin: 0xd9a37a, hair: 0x1a1a1a, shirt: 0xffffff, shirtTrim: 0x8a1f2a, pants: 0x2a2a30, hat: 'none' };
const COLLEGE_F: Outfit = { ...COLLEGE, hair: 0x2b1d17, hairStyle: 'long', shirtTrim: 0x2f4f9a, pants: 0x2f4f9a };
const OFFICE: Outfit = { ...O.kuyaJun, shirt: 0x9fc8f0, shirtTrim: 0x2a2a30, sleeves: 'long', pants: 0x2a2a30, shoes: 0x2a1f1a };
const OFFICE_F: Outfit = { ...O.alingNena, shirt: 0xf3d6e6, shirtTrim: 0xffffff, sleeves: 'long', pants: 0x3a3f47, shoes: 0x2a1f1a };
const GUARD: Outfit = { ...O.kutsero, shirt: 0x2a3a5a, shirtTrim: 0xffd23c, sleeves: 'short', pants: 0x2a2a30, hat: 'cap', hatColor: 0x2a3a5a, shoes: 0x1a1a1a };
const SENTRY: Outfit = { ...O.kutsero, shirt: 0x1f2a5a, shirtTrim: 0xffd23c, sleeves: 'long', pants: 0xf4f4f0, hat: 'shako', hatColor: 0x1f2a5a, shoes: 0x1a1a1a };
const ENFORCER: Outfit = { ...O.kutsero, shirt: 0x2f6fdb, shirtTrim: 0xffd23c, sleeves: 'short', pants: 0x2a3a5a, hat: 'cap', hatColor: 0x2f6fdb };
const VENDOR: Outfit = O.vendor;

/** Background townsfolk (thinned out on low graphics). */
const amb = (id: string, name: string, outfit: Outfit, x: number, y: number, z: number, yaw: number, routine: NpcDef['routine'], chatter?: string[]): NpcDef => ({ id, ambient: true, name, outfit, pos: [x, y, z], yaw, routine, chatter });
const idle = (emote?: EmoteId): NpcDef['routine'] => ({ kind: 'idle', emote });
const walk = (points: [number, number][], speed = 1, pause = 3): NpcDef['routine'] => ({ kind: 'path', points, speed, pause });

const NPCS: NpcDef[] = [
  // ---- Story ----
  {
    id: 'taho',
    name: 'Manong Taho',
    outfit: { ...O.kutsero, shirt: 0xffffff, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [-104, EY, ESPLANADE.z0 + 2],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Taho! Tahooo!', 'Gumuho ang bahagi ng Esplanade noong baha.'],
    interact: { prompt: 'Kausapin si Manong Taho', line: 'Taho, iho?' },
    talk: [
      { id: 'done', done: ['main:esplanade'], line: 'Buo na ulit ang Esplanade! Nasa sakayan na si Mang Kanor, sa paanan ng Jones Bridge.', marker: null },
      { id: 'start', line: 'Gumuho ang bahagi ng Esplanade. May lumang litrato nito sa stand diyan. Ilagay mo kung saan ito kinunan!' },
    ],
  },
  {
    id: 'kanor-rush',
    name: 'Mang Kanor',
    outfit: O.mangKanor,
    pos: [1.6, 0, 48 + N],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    marker: '!',
    nameTag: true,
    chatter: ["Huling biyahe na 'to, boss! Sakay na!", 'Gumuho ang gitna ng Jones Bridge... may postcard ako ng tulay sa stand!', 'Dadaan tayo sa Luneta, sa mga museo, at sa ilalim ng tren!'],
    interact: { prompt: 'Kausapin si Mang Kanor', line: 'Sakay na!', dialogue: 'kanor-rush' },
    talk: [{ id: 'done', done: ['main:arrive'], line: 'Salamat sa pagsakay, boss! Ingat sa plaza!', marker: null }],
  },
  {
    id: 'jun',
    name: 'Kuya Jun (Light Rail)',
    outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [SENTRAL_FOOT[0] + 0.6, 0, SENTRAL_FOOT[2] - 2.4],
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Walang biyahe papuntang Hidalgo...', 'May sirang bahagi ang riles sa hilaga ng Sentral.'],
    interact: { prompt: 'Kausapin si Kuya Jun', line: 'Hello!' },
    talk: [
      { id: 'done', done: ['tren'], line: 'Tumatakbo na ulit ang tren hanggang Hidalgo! Sakay ka sa platform: Sentral, Pamantasan, Hidalgo!', marker: null, reward: { piso: 40 } },
      { id: 'ask', line: 'Nasira ang isang bahagi ng riles sa pagitan ng Sentral at ng ilog. May lumang litrato nito sa platform sa itaas. Matutulungan mo ba kami?', track: 'tren' },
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
      { id: 'arko', line: 'Nasa stand sa terasa ng Museo ng Sining ang lumang litrato ko ng Arko. Kunan mo naman ang Higanteng Parol sa Plaza Liwanag. Pindutin ang C hanggang Double Exposure ang lente. Piliin ang litrato ko at mag-click para sa unang exposure; piliin ang kuha ng parol at mag-click muli para pagsamahin. Ilagay ang pinagsamang larawan sa kumikinang na marka ng Arko sa Plaza Liwanag.' },
    ],
  },
  {
    id: 'mika',
    name: 'Mika (Estudyante)',
    outfit: { ...UNIFORM, hairStyle: 'long', hair: 0x2b1d17 },
    pos: [-36, 0, -124],
    yaw: Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Naiwan ako ng field trip namin...', 'Kailangan ko ng litrato ng tatlong museo para sa report ko!'],
    interact: { prompt: 'Kausapin si Mika', line: 'Uy, may kamera ka!' },
    talk: [
      { id: 'done', done: ['lakbay'], line: 'Ang galing! Kumpleto na ang tatlong museo sa report ko. Salamat, Kuya/Ate!', marker: null },
      { id: 'sining', done: ['lakbay:sining'], notDone: ['lakbay'], line: 'Nakunan mo ang Museo ng Sining! Kunan mo rin ang Antropolohiya at ang Kalikasan, kung wala pa.', marker: null },
      { id: 'antropolohiya', done: ['lakbay:antropolohiya'], notDone: ['lakbay'], line: 'Nakunan mo ang Museo ng Antropolohiya! Kunan mo rin ang Sining at ang Kalikasan, kung wala pa.', marker: null },
      { id: 'kalikasan', done: ['lakbay:kalikasan'], notDone: ['lakbay'], line: 'Ang Tree of Life! Kunan mo rin ang Museo ng Sining at ng Antropolohiya, kung wala pa.', marker: null },
      { id: 'ask', line: 'Naiwan ako ng bus ng field trip! Kailangan ko ng litrato ng tatlong museo: ang Museo ng Sining (may hagdan), ang Museo ng Antropolohiya (may mga haligi), at ang Museo ng Kalikasan (may Tree of Life sa loob). Pakikuha naman?', track: 'lakbay', marker: '!' },
    ],
  },
  {
    id: 'dado',
    name: 'Kuya Dado (Kartero)',
    outfit: { ...O.kuyaJun, shirt: 0x2f6fdb, shirtTrim: 0xffd23c, pants: 0x2a3a5a, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [POST_OFFICE.x + 8, 0, -41],
    yaw: 0,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Sulat! May sulat ka!', 'Ang anak ko, nag-aaral sa Pamantasan...'],
    interact: { prompt: 'Kausapin si Kuya Dado', line: 'Magandang hapon!' },
    talk: [
      { id: 'done', done: ['padala'], line: 'Natanggap daw ni Ines! Salamat, tunay kang kartero ng Maynila.', marker: null },
      { id: 'tren', done: ['padala:tren'], notDone: ['padala'], line: 'Nakasakay ka na sa tren? Si Ines ay nasa gate ng Pamantasan, katabi ng Estasyon Pamantasan.', marker: null },
      { id: 'kuha', done: ['padala:kuha'], notDone: ['padala'], line: 'Ayan ang litrato! Sumakay ka sa tren sa Estasyon Sentral papuntang Pamantasan, at ibigay kay Ines.', marker: null },
      { id: 'ask', line: 'Hindi ako makaalis sa trabaho. Puwede mo bang dalhin kay Ines, anak ko, sa gate ng Pamantasan, ang litrato ng Koreo Sentral? Malayo, pero sumakay ka sa tren sa Estasyon Sentral!', track: 'padala', marker: '!' },
    ],
  },
  {
    id: 'ines',
    name: 'Ines (Pamantasan)',
    outfit: COLLEGE_F,
    pos: [-17, 0, PLM[3] + 2.6],
    yaw: 0,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Miss ko na si Tatay...', 'Exam week na naman!'],
    interact: { prompt: 'Kausapin si Ines', line: 'Hi!' },
    talk: [
      { id: 'done', done: ['padala'], line: 'Ang lumang koreo kung saan nagtatrabaho si Tatay! Salamat!', marker: null },
      { id: 'show', done: ['padala:kuha'], line: 'Galing kay Tatay? Patingin ng litrato! (Hawakan ito, 1–5.)', marker: '?' },
      { line: 'Si Tatay? Kartero siya sa Koreo Sentral, sa tabi ng ilog.' },
    ],
  },
  {
    id: 'celso',
    name: 'Mang Celso (Litratista)',
    outfit: { ...O.kutsero, shirt: 0xe8a020, hat: 'cap', hatColor: 0x2a2a30, sleeves: 'short' },
    pos: [-204.5, 0, -156],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'snap' },
    nameTag: true,
    chatter: ['Ang Manila Bay sunset... walang katulad!', 'Hintayin mo ang hapon.'],
    interact: { prompt: 'Kausapin si Mang Celso', line: 'Uy, kapwa litratista!' },
    talk: [
      { id: 'done', done: ['paglubog'], line: 'Ganda! Ilalagay ko ito sa eksibit ko sa baywalk. Salamat!', marker: null },
      { id: 'show', done: ['paglubog:kuha'], line: 'Nakunan mo ang paglubog ng araw? Patingin! (Hawakan ang litrato.)', marker: '?' },
      { id: 'ask', line: 'Kumukuha ako ng litrato ng paglubog ng araw sa Manila Bay araw-araw. Kunan mo nga mula rito sa baywalk habang hapon, at ipakita mo sa akin. Kung gabi na, gamitin ang Orasan ni Lola sa tabi ko.', track: 'paglubog', marker: '!' },
    ],
  },
  {
    id: 'bea',
    name: 'Bea',
    outfit: { ...O.kid2, shirt: 0xff7aa8, pants: 0xffffff },
    pos: [MALL.x - MALL.d / 2 - 2.2, 0, MALL.z + 18],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Muning! Muning, nasaan ka?', 'Huhu, nawawala ang pusa ko...'],
    interact: { prompt: 'Kausapin si Bea', line: 'Nakita mo ba si Muning?' },
    talk: [
      { id: 'done', done: ['muning'], line: 'Si Muning! Nasa bubong pala siya ng mall! Salamat po!', marker: null },
      { id: 'show', done: ['muning:hanap'], line: 'Nakita mo si Muning?! Patingin po ng litrato!', marker: '?' },
      { id: 'ask', line: 'Nawawala si Muning, ang pusa ko! Kanina nasa paradahan siya ng mall. Mahilig siya sa matataas na lugar... Kunan mo siya kapag nakita mo, para malaman ko kung nasaan!', track: 'muning', marker: '!' },
    ],
  },
  {
    id: 'pepe',
    name: 'Lolo Pepe',
    outfit: { ...O.kutsero, shirt: 0xf4ead2, shirtTrim: 0xd8c89a, sleeves: 'long', hair: 0xdddddd, hat: 'none', pants: 0x2a2a30 },
    pos: [MONUMENT.x + 3, MONUMENT.y, MONUMENT.z + 10],
    yaw: 0,
    routine: { kind: 'sit' },
    nameTag: true,
    chatter: ['Noong bata ako, dito kami nagpi-picnic tuwing Linggo.', 'Ang laki ng watawat natin, ano?'],
    interact: { prompt: 'Kausapin si Lolo Pepe', line: 'O, iho!' },
    talk: [
      { id: 'done', done: ['watawat'], line: 'Ang ganda ng watawat natin. Itatago ko ito. Salamat, iho.', marker: null },
      { id: 'show', done: ['watawat:kuha'], line: 'Nakunan mo na? Patingin nga, iho. (Hawakan ang litrato.)', marker: '?' },
      { id: 'ask', line: 'Malabo na ang mata ko. Kunan mo nga ng litrato ang higanteng watawat sa tabi ng monumento, para matitigan ko nang malapitan.', track: 'watawat' },
    ],
  },
  // ---- Guards, enforcers, vendors ----
  amb('sentry-1', 'Bantay ng Monumento', SENTRY, MONUMENT.x + 7, MONUMENT.y, MONUMENT.z + 8.5, Math.PI / 2, idle(), ['...', '(Hindi gumagalaw ang bantay.)']),
  amb('sentry-2', 'Bantay ng Monumento', SENTRY, MONUMENT.x + 7, MONUMENT.y, MONUMENT.z - 8.5, Math.PI / 2, idle(), ['...']),
  amb('guard-mall', 'Guwardiya', GUARD, MALL.x - MALL.d / 2 - 1.6, 0, MALL.z - 12.5, -Math.PI / 2, idle(), ['Buksan po ang bag.', 'Bawal ang alagang hayop sa loob!']),
  amb('guard-hall', 'Guwardiya', GUARD, 60, 0, -150, -Math.PI / 2, idle(), ['Magandang hapon po.', 'Ang tore? Bukas sa publiko, akyat lang.']),
  amb('guard-plm', 'Guwardiya', GUARD, -31, 0, PLM[3] + 2.6, 0, idle(), ['ID po, bago pumasok.']),
  amb('enforcer-1', 'Traffic Enforcer', ENFORCER, 54.4, 0, -82.5, -Math.PI / 2, idle('wave'), ['Prrrt! Bawal tumawid diyan!', 'Sa tamang tawiran lang po!']),
  amb('enforcer-2', 'Traffic Enforcer', ENFORCER, -83.6, 0, -191, Math.PI, idle('wave'), ['Prrrt! Tuloy lang, tuloy!', 'Ang haba ng trapik sa Taft...']),
  amb('enforcer-3', 'Traffic Enforcer', ENFORCER, 8.6, 0, 60 + N - 6.6, Math.PI, idle('wave'), ['Prrrt! Jeep, huwag dito magsakay!']),
  amb('fishball', 'Manong Fishball', VENDOR, 30.5, 0, -129.6, Math.PI / 2, idle(), ['Fishball, kikiam, squidball!', 'Matamis o maanghang na sawsawan?']),
  amb('balut', 'Tindera ng Balut', { ...O.alingNena, shirt: 0xe8e0d0 }, -198, 0, -137.6, -Math.PI / 2, idle(), ['Baluuut! Penooy!', 'Mainit pa, suki!']),
  amb('sorbetes', 'Mamang Sorbetero', { ...VENDOR, hatColor: 0xff7aa8 }, -198, 0, -161.6, -Math.PI / 2, idle(), ['Sorbetes! Keso, ube, tsokolate!']),
  amb('fishball-2', 'Manong Fishball', VENDOR, -100, 0, -147.6, -Math.PI / 2, idle(), ['Fishball! Limang piso isa!']),
  amb('taho-2', 'Magtataho', { ...VENDOR, shirt: 0xf4ead2 }, -8.4, 0, -45, 0, idle(), ['Tahooo!']),
  amb('sampaguita-1', 'Tindera ng Sampaguita', { ...O.alingNena, shirt: 0xffffff, pants: 0x6a8a6a }, CHURCH_PLAZA[0] + 10, 0, CHURCH_PLAZA[3] - 3, -Math.PI / 2, idle(), ['Sampaguita po, bente lang!', 'Pang-alay sa simbahan!']),
  amb('sampaguita-2', 'Batang Sampaguita', { ...O.kid1, shirt: 0xffffff }, 35.2, 0, -66, Math.PI / 2, idle(), ['Sampaguita po!']),
  amb('candle', 'Tindera ng Kandila', { ...O.alingNena, shirt: 0xffc93c }, CHURCH_PLAZA[0] + 12, 0, CHURCH_PLAZA[1] + 2, Math.PI / 2, idle(), ['Kandila po, pang-dasal!']),
  amb('hopia', 'Aling Lim (Hopia)', { ...O.alingNena, shirt: 0xc8281e, pants: 0x2a2a30 }, BINONDO_PLAZA[0] + 5, 0, BINONDO_PLAZA[3] - 5, 0, idle(), ['Hopia! Bagong luto!', 'Tikim muna, suki!']),
  amb('fishball-3', 'Manong Fishball', VENDOR, 64.4, 0, 98 + N, Math.PI, idle(), ['Kwek-kwek! Isaw!']),
  // ---- Barkers, performers ----
  amb('barker-1', 'Barker', { ...O.kuyaJun, shirt: 0xffc93c, hat: 'cap', hatColor: 0xe23b3b }, 12.6, 0, 41 + N, Math.PI / 2, idle('wave'), ['Quiapo! Quiapo! Sakay na!', 'Isa na lang, aalis na!', 'Divisoria! Divisoria!']),
  amb('barker-2', 'Barker', { ...O.kuyaJun, shirt: 0x6ad84a, hat: 'cap', hatColor: 0xffffff }, -6.6, 0, 96 + N, Math.PI, idle('wave'), ['Lawton! Lawton!', 'Sakay na, may upuan pa!']),
  amb('guitar', 'Gitarista', { ...O.tourist2, shirt: 0x8a4ac8, hat: 'none' }, -80, EY, ESPLANADE.z1 - 1.6, Math.PI, idle('dance'), ['♪ Sa ilog Pasig, ang pag-ibig... ♪', 'Salamat po sa barya!']),
  amb('dancer', 'Mananayaw', { ...O.kid2, shirt: 0xff4f6d, pants: 0x2a2a30 }, (BINONDO_PLAZA[0] + BINONDO_PLAZA[2]) / 2 + 6, 0, BINONDO_PLAZA[1] + 2, 0, idle('dance'), ['Lion dance mamaya!', '♪ Dum-dum-dum! ♪']),
  amb('mime', 'Mime sa Luneta', { ...O.tourist2, shirt: 0xffffff, shirtTrim: 0x2a2a30, pants: 0x2a2a30, hat: 'none' }, -126, 0, -133, 0, idle('pogi'), ['(...)', '(Kumakaway nang tahimik)']),
  // ---- Students ----
  amb('trip-teacher', "Ma'am Lourdes (Guro)", { ...OFFICE_F, shirt: 0xc8557a }, -41.5, 0, -130.5, Math.PI / 2, idle('wave'), ['Mga bata, pila! Huwag maghiwa-hiwalay!', 'Sino ang nawawala? Si Mika?']),
  ...[0, 1, 2, 3, 4].map((i) => amb(`trip-${i}`, 'Estudyante (Field Trip)', { ...UNIFORM, hairStyle: i % 2 ? 'long' : 'short', shirtTrim: 0x2f4f9a }, -43.6 - (i % 3) * 1.3, 0, -127 - Math.floor(i / 3) * 1.4 - (i % 3) * 0.3, Math.PI / 2, i === 2 ? idle('snap') : idle(), ['Ang laki ng Tree of Life!', 'Gutom na ako...', 'Selfie tayo!'])),
  amb('museum-in', 'Bisita sa Museo', O.tourist, -42, 0, NATHIST.z, Math.PI / 2, walk([[-42, NATHIST.z], [NATHIST.x + 5, NATHIST.z]], 0.9, 6), ['Ang ganda ng simboryo!']),
  amb('museum-in-2', 'Bisita sa Museo', { ...O.tourist2, shirt: 0x2bc4b4 }, -30, 0, ANTHRO.z + 5, -Math.PI / 2, walk([[-30, ANTHRO.z + 5], [ANTHRO.x + 20, ANTHRO.z + 5]], 0.9, 5), ['Tara sa loob, may mga banga raw!']),
  ...[0, 1, 2, 3].map((i) => amb(`plm-${i}`, 'Estudyante (Pamantasan)', i % 2 ? COLLEGE_F : COLLEGE, -36 + i * 7, 0, -236 + (i % 2) * 2, i * 1.3, i === 1 ? idle('peace') : idle(), ['May quiz pa ako mamaya!', 'Tara, kain tayo sa Kalaw!', 'Saan ang library?'])),
  amb('plm-walk', 'Estudyante (Pamantasan)', COLLEGE, -10, 0, -228, 0, walk([[-10, -228], [-10, -244], [-36, -244], [-36, -228]], 1.1, 2), ['Late na ako sa klase!']),
  amb('pnu-0', 'Estudyante (Normal)', { ...COLLEGE_F, shirtTrim: 0x3a8a3a, pants: 0x3a8a3a }, PNU[0] - 2, 0, PNU[1] + 16, -Math.PI / 2, idle(), ['Magiging guro ako balang araw!']),
  amb('tup-0', 'Estudyante (Teknolohikal)', { ...COLLEGE, shirtTrim: 0xb85a3a, pants: 0x5a4a3a }, TUP[0] - 2, 0, TUP[1] + 7, -Math.PI / 2, idle('think'), ['May project kami sa workshop.']),
  amb('kids-walk', 'Mga Estudyante', UNIFORM, 34.4, 0, -220, Math.PI, walk([[34.4, -220], [34.4, -236]], 1, 4), ['Uwian na!']),
  // ---- Office workers (IDs, coffee) ----
  ...[0, 1, 2, 3].map((i) => amb(`office-${i}`, 'Empleyado', i % 2 ? OFFICE_F : OFFICE, 141.4, 0, -73 - i * 26, Math.PI, walk([[141.4, -73 - i * 26], [141.4, -95 - i * 26]], 1.15, 2), ['Kape muna bago pumasok.', 'Nasaan ang ID ko?!', 'May meeting ako ng alas-singko...', 'Overtime na naman.'])),
  amb('office-4', 'Empleyado', OFFICE, 58, 0, -134, 0, walk([[58, -134], [58, -156]], 1.2, 2), ['May permit ako na ipapasa sa Bulwagan.']),
  amb('office-5', 'Empleyado', OFFICE_F, 34.4, 0, -84, Math.PI, walk([[34.4, -84], [34.4, -112]], 1.1, 3), ['Sasakay ako ng tren pauwi.']),
  // ---- Waiting at crossings ----
  amb('cross-1', 'Tumatawid', { ...O.tourist2, shirt: 0xe8502a }, 34.6, 0, -62, Math.PI, idle(), ['Pula pa ang ilaw...']),
  amb('cross-2', 'Tumatawid', OFFICE_F, 53.8, 0, -62.5, 0, idle(), ['Hintay lang sa berde.']),
  amb('cross-3', 'Tumatawid', { ...O.alingNena, shirt: 0x2bc4b4 }, -99.6, 0, -61.5, Math.PI, idle(), ['Tawid tayo papuntang Luneta.']),
  amb('cross-4', 'Tumatawid', UNIFORM, 35.4, 0, 96 + N - 9, Math.PI, idle(), ['Ingat sa jeep!']),
  amb('cross-5', 'Tumatawid', COLLEGE, -84.4, 0, -219.2, 0, idle(), ['Pauwi na ako.']),
  // ---- Light rail riders ----
  amb('rider-1', 'Pasahero', OFFICE, WEST_PLAT + 0.4, PLATFORM_Y, LRT.stationZ - 8, Math.PI / 2, idle(), ['Ang tagal ng tren...']),
  amb('rider-2', 'Pasahero', COLLEGE_F, LRT.x + 5.6, PLATFORM_Y, LRT.stationZ + 9.5, -Math.PI / 2, idle(), ['Siksikan na naman mamaya.']),
  amb('rider-3', 'Pasahero', UNIFORM, LRT.x + 5.8, PLATFORM_Y, st('pamantasan').z - 3, -Math.PI / 2, idle(), ['Beep card ko, nasaan?']),
  amb('rider-4', 'Pasahero', OFFICE_F, LRT.x + 5.6, PLATFORM_Y, st('hidalgo').z + 1, -Math.PI / 2, idle(), ['Sa Hidalgo ako bababa.']),
  // ---- Luneta: joggers, families, tourists, kids ----
  amb('jogger-1', 'Jogger', { ...O.tourist2, shirt: 0xff4f6d, pants: 0x2a2a30, hat: 'cap', hatColor: 0xffffff }, -168, 0, -84, 0, walk([[-168, -84], [-168, -132], [-109, -132], [-109, -84]], 2.6, 0.4), ['Isa pang ikot!', 'Hah... hah...']),
  amb('jogger-2', 'Jogger', { ...O.tourist, shirt: 0x6ad84a, pants: 0x2a2a30 }, -109, 0, -132, 0, walk([[-109, -132], [-109, -84], [-168, -84], [-168, -132]], 2.3, 0.4), ['Magandang hapon!']),
  amb('jogger-3', 'Jogger', { ...O.kuyaJun, shirt: 0xffc93c }, -205, 0, -130, 0, walk([[-205, -130], [-205, -250]], 2.4, 1), ['Ganda ng hangin sa baywalk!']),
  amb('family-1', 'Pamilya', { ...O.alingNena, shirt: 0x9fd3f0 }, -150, 0, -108, 0.4, { kind: 'sit' }, ['Picnic tayo tuwing Linggo!']),
  amb('family-2', 'Pamilya', { ...O.kutsero, shirt: 0xe8e0d0, hat: 'none' }, -148.4, 0, -108.8, -0.6, { kind: 'sit' }, ['Ang sarap ng adobo, Ma!']),
  amb('family-kid', 'Bata', O.kid1, -146, 0, -104, 0, { kind: 'circle', center: [-146, -104], radius: 2.2, speed: 1.6 }, ['Habulin mo ako!']),
  amb('kids-play', 'Bata', O.kid2, -124, 0, -110, 0, { kind: 'circle', center: [-126, -110], radius: 2, speed: 1.8 }, ['Taya ka!']),
  amb('tourist-1', 'Turista', { ...O.tourist, shirt: 0xff7aa8 }, MONUMENT.x + 11, MONUMENT.y, MONUMENT.z - 3, -Math.PI / 2, idle('snap'), ['Wow, the Rizal Monument!']),
  amb('tourist-2', 'Turista', { ...O.tourist2, shirt: 0x2bc4b4, hat: 'cap', hatColor: 0xffc93c }, MONUMENT.x + 10.5, MONUMENT.y, MONUMENT.z + 5, -Math.PI / 2, idle('peace'), ['Picture-an mo ako!']),
  amb('tourist-3', 'Turista', O.tourist, -7.2, 0, 42 + N, Math.PI, idle('snap'), ['The Chinatown arch!']),
  amb('couple-1', 'Magkasintahan', { ...O.tourist2, shirt: 0xc8557a }, -101, EY, ESPLANADE.z1 - 1.4, Math.PI, { kind: 'sit' }, ['Ang ganda ng ilog sa hapon.']),
  amb('baywalk-1', 'Nanonood ng Sunset', { ...O.alingNena, shirt: 0xff8a3d }, -208, 0, -143.4, -Math.PI / 2, { kind: 'sit' }, ['Ang pula ng langit!']),
  amb('baywalk-2', 'Nanonood ng Sunset', OFFICE, -208, 0, -140.8, -Math.PI / 2, { kind: 'sit' }, ['Pahinga muna bago umuwi.']),
  // ---- Mall, church, Binondo, terminal ----
  amb('shopper-1', 'Mamimili', { ...O.tourist2, shirt: 0xffc93c }, 72.5, 0, MALL.z - 16, 0, walk([[72.5, MALL.z - 16], [72.5, MALL.z - 26], [73.6, MALL.z - 16]], 1, 5), ['Sale daw ngayon!', 'Bili tayo ng sapatos!']),
  amb('shopper-2', 'Mamimili', OFFICE_F, 73.6, 0, MALL.z + 14, 0, walk([[73.6, MALL.z + 14], [73.6, MALL.z + 4]], 1, 6), ['Sa food court tayo!']),
  amb('shopper-3', 'Mamimili', { ...O.kid3, shirt: 0x2bc4b4 }, PARKING[0] + 7.5, 0, -100, 0, walk([[PARKING[0] + 7.5, -100], [PARKING[0] + 7.5, -70]], 1.1, 3), ['Nasaan na ang kotse natin?']),
  amb('church-1', 'Deboto', { ...O.lolaRemy, shirt: 0x2a2a30 }, CHURCH_PLAZA[0] + 9, 0, CHURCH_PLAZA[1] + 15, Math.PI / 2, walk([[CHURCH_PLAZA[0] + 9, CHURCH_PLAZA[1] + 15], [CHURCH_PLAZA[2] - 2.2, CHURCH_PLAZA[1] + 15]], 0.7, 8), ['Magsisimba muna ako.']),
  amb('church-2', 'Mamimili', { ...O.alingNena, shirt: 0x6ad84a }, CHURCH_PLAZA[0] + 8, 0, CHURCH_PLAZA[1] + 4, Math.PI / 2, idle(), ['Magkano po ang mangga?']),
  amb('binondo-1', 'Taga-Binondo', { ...O.kuyaJun, shirt: 0xc8281e }, -20, 0, BINONDO_PLAZA[1] + 1.4, 0, walk([[-20, BINONDO_PLAZA[1] + 1.4], [-36, BINONDO_PLAZA[1] + 1.4]], 0.9, 4), ['Kain tayo ng mami!']),
  amb('binondo-2', 'Taga-Binondo', { ...O.lolaRemy, shirt: 0xffc93c }, -58, 0, 132.1, Math.PI / 2, walk([[-58, 132.1], [-20, 132.1]], 0.8, 5), ['Bili tayo ng tikoy!']),
  amb('commuter-1', 'Pasahero', OFFICE, 12.6, 0, 47 + N, Math.PI / 2, idle(), ['Ang tagal ng jeep...']),
  amb('walker-quay', 'Naglalakad', { ...O.tourist, shirt: 0x8aa0b8, hat: 'none' }, -60, 0, RIVER.z1 + 2, 0, walk([[-60, RIVER.z1 + 2], [-150, RIVER.z1 + 2]], 1, 4), ['Ang lapad ng Pasig!']),
  amb('walker-south', 'Naglalakad', { ...O.tourist2, shirt: 0xffc93c }, 12, 0, -27.6, 0, walk([[12, -27.6], [100, -27.6]], 1, 4), ['Ang daming jeep ngayon!']),
];

// ---------- Animals ----------
const LIFE: LifeDef[] = [
  { kind: 'pigeon', behavior: 'wander', count: 10, area: [0, -134, 12] },
  { kind: 'pigeon', behavior: 'wander', count: 8, area: [MONUMENT.x + 6, MONUMENT.z, 10] },
  { kind: 'pigeon', behavior: 'wander', count: 6, area: [(CHURCH_PLAZA[0] + CHURCH_PLAZA[2]) / 2, (CHURCH_PLAZA[1] + CHURCH_PLAZA[3]) / 2, 6] },
  { kind: 'pigeon', behavior: 'perch', count: 5, area: [0, 0, 1], spots: [-96, -88, -80, -72, -40].map((x): [number, number, number] => [x, EY + 1.07, ESPLANADE.z0 + 0.2]) },
  // Maya birds over the old town and the park; egrets on the bridge piers' cutwaters.
  { kind: 'bird', behavior: 'flock', count: 10, area: [-30, 110, 40], y: 14, tints: [0x8a6a48, 0xa8865a], tags: ['maya'] },
  { kind: 'bird', behavior: 'flock', count: 8, area: [-140, -150, 40], y: 16, tints: [0x8a6a48, 0xa8865a], tags: ['maya'] },
  { kind: 'egret', behavior: 'perch', count: 4, area: [0, 0, 1], spots: BRIDGE.pierZ.flatMap((z): [number, number, number][] => [[-(BRIDGE.w / 2 + 0.6), RIVER.y + 1.65, z], [BRIDGE.w / 2 + 0.6, RIVER.y + 1.65, z + 0.8]]), tags: ['tagak'] },
  { kind: 'bird', behavior: 'flock', count: 5, area: [60, RIVER_MID, 30], y: 6, tints: [0xffffff], tags: ['egret', 'tagak'] },
  // Fish in the Pasig.
  { kind: 'fish', behavior: 'swim', count: 8, area: [-60, RIVER_MID, 30], y: RIVER.y - 0.3, tints: [0x8a9a7a, 0xb8b8a0, 0x6a7a8a], tags: ['isda'] },
  { kind: 'fish', behavior: 'jump', count: 3, area: [40, RIVER_MID, 30], y: RIVER.y },
  // Cats and dogs.
  { kind: 'cat', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[MALL.x - 15.6, MALL.h, MALL.z + 21]], tags: ['muning', 'nawawalang_pusa'] },
  { kind: 'cat', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-12, 0, 52 + N + 6]], tags: ['pusa'] },
  { kind: 'cat', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[BINONDO_PLAZA[2] - 2.5, 0, BINONDO_PLAZA[1] + 9]], tags: ['pusa'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[CHURCH_PLAZA[0] + 6, 0, CHURCH_PLAZA[3] - 1.5]], tags: ['askal'] },
  { kind: 'dog', behavior: 'wander', count: 1, area: [-140, -112, 6], tags: ['askal'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-40, 0, PLM[3] + 2.6]], tags: ['askal'] },
];

// ---------- Moving traffic (lanes on the right; obeys the signals) ----------
const TRAFFIC: TrafficDef[] = [
  // South bank: Roxas Boulevard ↔ Daang Luneta via Kalaw and Daang Pasig.
  { route: [[-188, -34], [-188, -205], [-92, -205], [-92, -34]], lanes: [4.5, 4.5, 3, 2.5], vehicles: ['bus', 'jeepney', 'taxi', 'motorcycle', 'car', 'jeepney', 'car'], speed: 8, signals: true, y: 0 },
  // Taft Avenue (southbound under the rail) ↔ Daang Ayala, using Kalaw's service lane beside the flyover.
  { route: [[44, -34], [44, -205], [134, -205], [134, -34]], lanes: [3, 7, 3, 2.5], vehicles: ['jeepney', 'bus', 'motorcycle', 'car', 'taxi', 'jeepney', 'motorcycle', 'car'], speed: 8, signals: true, y: 0 },
  // Burgos ↔ Taft via Daang Arroceros (past the museums and the walk-up).
  { route: [[0, -34], [0, -72], [44, -72], [44, -34]], lanes: [2.5, 3, 3, 2.5], vehicles: ['jeepney', 'taxi', 'motorcycle', 'car'], speed: 7, signals: true, y: 0 },
  // North bank: Escolta → Rizal Avenue (under the rail) → Recto → Daang Jones.
  { route: [[0, 60 + N], [44, 60 + N], [44, 140 + N], [0, 140 + N]], lanes: [2.5, 3.5, 3, 2.5], vehicles: ['jeepney', 'bus', 'taxi', 'motorcycle', 'jeepney', 'car'], speed: 7, signals: true, y: 0 },
  // Binondo: Ongpin → Dasmariñas → Escolta → Jones (tricycles and pedicabs in the old streets).
  { route: [[0, 96 + N], [-74, 96 + N], [-74, 60 + N], [0, 60 + N]], lanes: [2.2, 2.5, 2.5, 2.5], vehicles: ['tricycle', 'jeepney', 'pedicab', 'tricycle'], speed: 5, signals: true, y: 0 },
  // East: Escolta → Hidalgo → Recto → Rizal Avenue (southbound).
  { route: [[44, 60 + N], [112, 60 + N], [112, 140 + N], [44, 140 + N]], lanes: [2.5, 2.5, 3, 3.5], vehicles: ['car', 'taxi', 'jeepney', 'tricycle'], speed: 7, signals: true, y: 0 },
  // North-west: Ongpin (east) → Jones → Recto → Dasmariñas.
  { route: [[-74, 96 + N], [0, 96 + N], [0, 140 + N], [-74, 140 + N]], lanes: [2.2, 2.5, 3, 2.5], vehicles: ['pedicab', 'tricycle', 'car'], speed: 5, signals: true, y: 0 },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 18, on: ['grass', 'grassDark'], maxSlope: 1.2, colors: [0x6aa84a, 0x8ab85a] },
  { kind: 'flower', density: 7, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff, 0xff4f6d] },
];

// ---------- Signs: shops (original names), billboards (fake ads), landmarks, streets ----------
const SHOPS = [
  'Botika ni Aling Rosa', 'Kainan sa Kanto', 'Mabuhay Bakery', 'Tindahang Masagana', 'Gupitan ni Boy', 'Pares ni Mang Tonyo',
  'Bagong Buhay Pharmacy', 'Cellphone Repair 24/7', 'Print · Xerox · Laminate', 'Silip Optical', 'Bahay ng Halo-Halo', 'Kape Tayo',
  'Pansit ni Lola', 'Bigasan ng Bayan', 'Tela at Sinulid', 'Lumpia House', 'Tapsihan 24 Oras', 'Gintong Ani Grocery',
  'Laundromat ni Mila', 'Dentista: Dr. Ramos', 'Ukay-Ukay Pinoy', 'Sapatos ni Mang Ben', 'Ihaw-Ihaw Corner', 'Banko Maharlika',
  'Tahian ni Aling Fe', 'Lugaw Express', 'Siomai sa Taft', 'Kopi Bituin', 'Hardware ni Mang Ador', 'Tindahan ni Ka Ising',
  'Sinangag Station', 'Mami at Siopao', 'Pawnshop Ginto', 'Tsinelas Atbp.', 'Sari-Sari Plus', 'Mang Jose Lechon',
];
const SHOPS_BINONDO = [
  'Hopia Lim', 'Golden Dragon Tea House', 'Ongpin Jewelry', 'Siopao King', 'Lotus Herbal', 'Kopi Tiam Binondo', 'Chua Hardware',
  'Mami House Tan', 'Lucky Star Bakery', 'Tikoy at Hopia', 'Jade Garden', 'Dumpling Corner', 'Red Lantern Store', 'Tsaa at Kakanin',
];
const SHOP_BG = ['#2f6fdb', '#e23b3b', '#2f8a5a', '#e8a020', '#8a4ac8', '#2bc4b4', '#c8553d', '#3a3a3a'];
const ADS: [string, string, string, string][] = [
  ['Kape Bituin', 'Gising na, Maynila! · 3-in-1', '#5a3a24', '#ffd23c'],
  ['Sabon Bango', 'Amoy sampaguita buong araw', '#2bc4b4', '#ffffff'],
  ['JeepLoad 20', 'Unli-text sa buong biyahe!', '#e23b3b', '#ffffff'],
  ['Silip Camera', 'Kunan ang bawat alaala', '#2a2a30', '#ffc93c'],
  ['Mamon ni Lola', 'Lambot ng pagmamahal', '#ffc93c', '#8a3a2a'],
];
const shopSigns: SignDef[] = SHOP_BOARDS.map((s, i) => {
  if (s.binondo) return { text: SHOPS_BINONDO[i % SHOPS_BINONDO.length], pos: s.pos, yaw: s.yaw, w: s.w, h: s.h, bg: '#b8201a', fg: '#ffd23c' };
  return { text: SHOPS[i % SHOPS.length], pos: s.pos, yaw: s.yaw, w: s.w, h: s.h, bg: SHOP_BG[(i * 5) % SHOP_BG.length], fg: '#ffffff' };
});
const adSigns: SignDef[] = BILLBOARDS.map((b, i) => {
  const [text, sub, bg, fg] = ADS[i % ADS.length];
  return { text, sub, pos: b.pos, yaw: b.yaw, w: 9.6, h: 4.1, bg, fg };
});
/** Street name plates on the signal poles (one per signalized junction). */
const streetSigns: SignDef[] = JUNCTIONS.filter((j) => j.lights).map((j) => {
  const ns = ROADS.find((r) => r.axis === 'z' && Math.abs(r.c - j.pos[0]) < 0.01)!;
  const ew = ROADS.find((r) => r.axis === 'x' && Math.abs(r.c - j.pos[1]) < 0.01)!;
  return { text: `${ns.name} · ${ew.name}`, pos: [j.pos[0] - j.hx - 1.4, 3.3, j.pos[1] - j.hz - 1.2], yaw: 0, w: 3.6, h: 0.45, bg: '#2f8a5a', fg: '#ffffff', both: true };
});
const stationSigns: SignDef[] = STATIONS.flatMap((s) => [1, -1].map((d): SignDef => ({ text: s.name, sub: 'Light Rail · Linya 1', pos: [LRT.x, PLATFORM_Y + 3.9, s.z + d * (STATION_LEN / 2 + 0.75)], yaw: d > 0 ? 0 : Math.PI, w: 9, h: 0.6, bg: '#2f8a5a', fg: '#ffffff' })));

// ---------- Edges: the skyline in the midground, ships on Manila Bay ----------
function midground(b: ModelBuilder) {
  const r = rng(808);
  const tower = (x: number, z: number) => {
    const w = 14 + r() * 14, d = 14 + r() * 12, h = 30 + r() * 90;
    const office = r() < 0.55;
    const col = office ? TOWER_GLASS[Math.floor(r() * TOWER_GLASS.length)] : TOWER_WALL[Math.floor(r() * TOWER_WALL.length)];
    b.box(w, h, d, { color: col, pattern: office ? Pattern.windows : Pattern.flats, r: 0.2 }, { pos: [x, h / 2, z] });
    if (r() < 0.5) b.box(w * 0.6, 6 + r() * 6, d * 0.6, { color: col, pattern: office ? Pattern.windows : Pattern.flats, r: 0.2 }, { pos: [x, h + 4, z] });
    if (r() < 0.3) b.add(S.cone(0.4, 12, 6), { color: 0xd8d8d8 }, { pos: [x, h + 6, z] });
  };
  const [x0, z0, x1, z1] = BOUNDS;
  for (let z = z0 - 10; z < z1 + 40; z += 30) for (const x of [x1 + 22, x1 + 52, x1 + 84]) tower(x + (r() - 0.5) * 8, z + (r() - 0.5) * 8);
  for (let x = BAY.x + 30; x < x1 + 20; x += 30) for (const z of [z1 + 22, z1 + 54]) tower(x + (r() - 0.5) * 8, z + (r() - 0.5) * 8);
  for (let x = BAY.x + 40; x < x1 + 20; x += 32) for (const z of [z0 - 24, z0 - 56]) tower(x + (r() - 0.5) * 8, z + (r() - 0.5) * 8);
  // Ships at anchor on the bay, and a breakwater with a little lighthouse.
  const ships: [number, number, number, number][] = [[-330, -40, 0.4, 0x2a3a5a], [-420, -190, -0.3, 0x5a2a2a], [-300, 150, 1.2, 0x2a4a3a], [-470, 40, 2.4, 0x3a3a4a]];
  for (const [x, z, yaw, hull] of ships) b.at({ pos: [x, BAY.y, z], rot: [0, yaw, 0] }, () => buildCargoShip(b, hull));
  void x0;
  b.box(4, 3, 60, { color: 0xb8b0a0, r: 0.1 }, { pos: [-262, BAY.y + 0.5, RIVER_MID - 50] });
  b.cyl(1.4, 9, { color: 0xffffff, radial: 12 }, { pos: [-262, BAY.y + 6.5, RIVER_MID - 22] });
  b.box(1.6, 1.4, 1.6, { color: 0xe23b3b, mat: 'glow', r: 0.2 }, { pos: [-262, BAY.y + 11.7, RIVER_MID - 22] });
}

const scenery: SceneryDef = {
  center: [-30, -40],
  sea: { y: BAY.y },
  skyline: { dist: 430, arc: [-Math.PI * 0.62, Math.PI * 0.62], count: 110, height: [40, 150], colors: [0xc8d8e8, 0xe8d0c0, 0xd0d8c8, 0xb8c8d8, 0xa8b8c8], seed: 9 },
  boats: { center: [-420, -60], radius: 140, count: 6 },
  midground,
};

// ---------- The level ----------
const SUNSET_DIR: [number, number, number] = [-0.75, 0.16, 0.45];
const sunsetPos: [number, number, number] = [-206 + SUNSET_DIR[0] * 560, SUNSET_DIR[1] * 560, -150 + SUNSET_DIR[2] * 560];

export const manila: LevelDef = {
  id: 'manila',
  name: 'Manila: Jeepney Rush',
  places,
  gaps,
  welcome: {
    title: 'Maynila',
    subtitle: 'Jeepney Rush · Ang Huling Biyahe',
    about: 'Ito ang huling biyahe: ang Maynila, ang pinakamalaki at pinakamataong lungsod. Sa tabi ng malapad na Ilog Pasig: ang Esplanade, ang Jones Bridge na may mga arko at balustrada, ang Binondo at Quiapo. Sa timog: ang Luneta at ang Monumento ni Rizal, ang tatlong Pambansang Museo, ang Bulwagan ng Lungsod na may mataas na orasan, ang Araw Mall, mga pamantasan, at ang tren sa ibabaw ng Taft. Sa kanluran, ang Manila Bay at ang paglubog ng araw. Gumuho ang bahagi ng Esplanade at ang gitna ng Jones Bridge!',
    goal: 'Ibalik ang Esplanade, sumakay sa jeep ni Mang Kanor sa buong lungsod, at makarating kay Lola Remy sa Museo ng Sining.',
    steps: ['Kunin ang lumang litrato ng Esplanade sa stand at ilagay ito sa kumikinang na bilog.', 'Sumakay sa jeep: puwede kang maglagay ng litrato habang nakaupo!', 'Ang tren (Estasyon Sentral) ay mabilis na sakayan sa buong lungsod.', 'M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['esplanade', 'jones', 'binondo_arch', 'post_office', 'museo', 'museo_kalikasan', 'city_hall', 'mall', 'sentral', 'luneta', 'monumento', 'baywalk', 'quiapo', 'pamantasan'],
  },
  lighting: 'sunset',
  spawn: { pos: [-116, EY + 0.4, ESPLANADE.z0 + 3], yaw: -Math.PI / 2 },
  build: buildManila,
  terrain: manilaTerrain,
  decor,
  scenery,
  life: LIFE,
  traffic: TRAFFIC,
  npcs: NPCS,
  ambience: ['town', 'traffic', 'river', 'crowd'],
  lenses: ['double'],
  goal: { pos: [9, 0.2, -129], radius: 2.2 },
  tarsiSpot: [-26, 0.2, RIVER.z1 + 4],
  orasan: [-203.2, 0, -160],
  trains: [
    { x: LRT.x - LRT.track, y: LRT.y + 0.16, stops: [st('pamantasan').z, LRT.stationZ], tags: ['lrt1'] },
    { x: LRT.x + LRT.track, y: LRT.y + 0.16, stops: [st('hidalgo').z, LRT.stationZ], showIf: 'gap:lrt', tags: ['lrt1'] },
  ],
  stations: STATIONS.map((s) => ({
    id: s.id,
    name: s.name,
    board: [WEST_PLAT, PLATFORM_Y, s.z] as [number, number, number],
    arrive: { pos: [WEST_PLAT, PLATFORM_Y + 0.2, s.z] as [number, number, number], yaw: s.id === 'hidalgo' ? Math.PI : 0 },
    needs: s.id === 'hidalgo' ? 'gap:lrt' : undefined,
  })),
  signalHeads: SIGNAL_HEADS,
  junctions: JUNCTIONS.filter((j) => j.lights).map((j) => ({ pos: j.pos, half: Math.max(j.hx, j.hz) })),
  vistas: [{ pos: sunsetPos, tags: ['paglubog_manila', 'manila_bay'], period: 'hapon', area: [BAY.x - 1, LUNETA.z1 - 10, -199, -28] }],
  walls: [
    { min: [BOUNDS[2], -20, BOUNDS[1] - 8], max: [BOUNDS[2] + 8, 140, BOUNDS[3] + 8] },
    { min: [BOUNDS[0] - 8, -20, BOUNDS[1] - 8], max: [BOUNDS[0], 140, BOUNDS[3] + 8] },
    { min: [BOUNDS[0] - 8, -20, BOUNDS[3]], max: [BOUNDS[2] + 8, 140, BOUNDS[3] + 8] },
    { min: [BOUNDS[0] - 8, -20, BOUNDS[1] - 8], max: [BOUNDS[2] + 8, 140, BOUNDS[1]] },
  ],
  fluids: [
    { kind: 'water', min: [BAY.x - 1, RIVER.z0], max: [BOUNDS[2] + 10, RIVER.z1], y: RIVER.y, hazard: true, swim: false },
    { kind: 'water', min: [BOUNDS[0] - 60, BOUNDS[1] - 60], max: [BAY.x, BOUNDS[3] + 60], y: BAY.y, hazard: true, swim: false },
  ],
  checkpoints: [
    { pos: [-20, EY + 0.2, ESPLANADE.z0 + 3], radius: 4, yaw: -Math.PI / 2 },
    { pos: [8, 0.2, 40 + N], radius: 4, yaw: 0 },
    { pos: [28, 0.2, -136], radius: 4, yaw: Math.PI / 2 },
  ],
  ride: {
    model: 'jeepney',
    blockers: ['harang'],
    path: JEEP_PATH,
    speed: 8,
    seat: [0, 0.9, -1.2],
    prompt: 'Sumakay sa jeep ni Mang Kanor',
    cityDriving: true,
    stops: [
      { at: STOP_BRIDGE.at, flag: 'bridge_ok', check: 'ground', len: STOP_BRIDGE.len, name: 'Jones Bridge', msg: ['Para! Walang tulay!', 'May puwede kang bumaba rito para kunin ang postcard kung nakalimutan mo. Ilagay ito sa puwang, pagkatapos bumalik sa jeep at pindutin ang E.'] },
      { at: STOP_BARRICADE.at, flag: 'clear_ok', check: 'clear', len: STOP_BARRICADE.len, name: 'Harang sa Taft Avenue', msg: ['Trapik sa Taft! May harang!', 'Puwede kang bumaba rito. Kunan ang langit, ilagay ang litrato sa harap ng harang, saka bumalik sa jeep para magpatuloy sa Plaza Liwanag.'] },
    ],
    exit: { pos: [28, 0.2, RIDE_END_Z], yaw: Math.PI / 2 },
  },
  posters: [POSTER_ESP, POSTER_JONES, POSTER_LRT, POSTER_MUSEO, POSTER_ARKO],
  signs: [
    { text: 'Pasig Esplanade', pos: [-116, EY + 2.6, ESPLANADE.z1 + 0.05], yaw: Math.PI, w: 3.4, h: 0.7, style: 'board', bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Jones Bridge', sub: 'Itinayo 1921', pos: [-8.6, 2.6, RIVER.z1 + 4.4], yaw: 0, w: 2.8, h: 0.8, style: 'board', bg: '#3a3a3a', fg: '#ffffff', both: true },
    { text: 'Sakayan · Quiapo · Lawton', pos: [8.25, 3.95, 46 + N - 6.1], yaw: Math.PI, w: 6.6, h: 0.7, bg: '#ffc93c', fg: '#2a1f1a', both: true },
    { text: 'Museo ng Sining', pos: [0, MUSEUM.terraceY + 12.6, MUSEUM_TERRACE_Z - 3.6], yaw: 0, w: 7, h: 1, bg: '#eae4d6', fg: '#3a3a3a' },
    { text: 'Museo ng Kalikasan', pos: [NATHIST.x + 16 + 3.25, 10.1, NATHIST.z], yaw: Math.PI / 2, w: 9, h: 0.9, bg: '#eae4d6', fg: '#2f5a3a' },
    { text: 'Museo ng Antropolohiya', pos: [ANTHRO.x + 13.1, 11.7, ANTHRO.z], yaw: Math.PI / 2, w: 10, h: 0.9, bg: '#eae4d6', fg: '#5a3a24' },
    { text: 'Koreo Sentral', sub: 'Tanggapan ng Koreo', pos: [POST_OFFICE.x, 12.9, POST_OFFICE.z + 5.85], yaw: 0, w: 9, h: 1.2, bg: '#eae4d6', fg: '#2f4f9a' },
    { text: 'Bulwagan ng Lungsod', pos: [CITY_HALL.x - 9.3, 8.9, CITY_HALL.z + 6], yaw: -Math.PI / 2, w: 8, h: 0.9, bg: '#eae4d6', fg: '#1f3fa8' },
    { text: 'ARAW MALL', sub: 'Maynila', pos: [MALL.x - MALL.d / 2 - 0.3, MALL.h - 5.5, MALL.z - 4], yaw: -Math.PI / 2, w: 14, h: 3, bg: '#2f6fdb', fg: '#ffd23c' },
    { text: 'Paradahan sa Bubong ↑', pos: [92, 3, -56.3], yaw: 0, w: 4.4, h: 0.6, bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Plaza Liwanag', pos: [-20, 2.4, -122], yaw: 0, w: 3, h: 0.7, style: 'board', bg: '#c8553d', fg: '#ffffff', both: true },
    { text: 'Luneta · Rizal Park', pos: [LUNETA.x1 + 1.5, 2.4, -60], yaw: Math.PI / 2, w: 3.6, h: 0.7, style: 'board', bg: '#2f8a5a', fg: '#ffffff', both: true },
    { text: 'Baywalk', sub: 'Manila Bay', pos: [-200.6, 2.2, -150], yaw: -Math.PI / 2, w: 2.6, h: 0.8, style: 'board', bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Pamantasan ng Lungsod', pos: [-26, 4.2, PLM[3] + 0.3], yaw: 0, w: 6.6, h: 0.6, bg: '#2f5aa8', fg: '#ffffff', both: true },
    { text: 'Pamantasang Normal', pos: [PNU[0] - 0.3, 4.2, PNU[1] + 13], yaw: -Math.PI / 2, w: 5.8, h: 0.6, bg: '#2f5aa8', fg: '#ffffff', both: true },
    { text: 'Teknolohikal na Kolehiyo', pos: [TUP[0] - 0.3, 4.2, TUP[1] + 11], yaw: -Math.PI / 2, w: 5.8, h: 0.6, bg: '#b85a3a', fg: '#ffffff', both: true },
    { text: '岷倫洛 · Binondo', pos: [0, 7.8, 37 + N + 0.5], yaw: Math.PI, w: 6, h: 1, bg: '#b8201a', fg: '#ffd23c', both: true },
    ...shopSigns,
    ...adSigns,
    ...streetSigns,
    ...stationSigns,
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-90, EY + 0.2, ESPLANADE.z0 + 3] },
    { id: 'p2', kind: 'piso', pos: [-8, 0.2, 58 + N] },
    { id: 'p3', kind: 'piso', pos: [WEST_PLAT, PLATFORM_Y + 0.3, LRT.stationZ + 8] },
    { id: 'p4', kind: 'piso', pos: [-18, 0.3, -140] },
    { id: 'p5', kind: 'piso', pos: [18, 0.3, -140] },
    { id: 'p6', kind: 'piso', pos: [MALL.x - 6, MALL.h + 0.3, MALL.z - 12] },
    { id: 'p7', kind: 'piso', pos: [MONUMENT.x + 10, MONUMENT.y + 0.3, MONUMENT.z] },
    { id: 'p8', kind: 'piso', pos: [-205, 0.3, -205] },
    { id: 'p9', kind: 'piso', pos: [(BINONDO_PLAZA[0] + BINONDO_PLAZA[2]) / 2, 0.8, BINONDO_PLAZA[1] + 2] },
    { id: 'p10', kind: 'piso', pos: [65, 0.3, (CHURCH_PLAZA[1] + CHURCH_PLAZA[3]) / 2] },
    { id: 'p11', kind: 'piso', pos: [-24, 0.3, -238] },
    { id: 'p12', kind: 'piso', pos: [-92, -3.3, -172] },
    { id: 'orb', kind: 'liwanag', pos: [-14, 0.4, -134] },
    { id: 'orb2', kind: 'liwanag', pos: [CLOCK_TOWER.x, 18.6, CLOCK_TOWER.z] },
    { id: 'film', kind: 'film', pos: [10, 0.2, 60 + N] },
    { id: 'film2', kind: 'film', pos: [NATHIST.x + 6, 0.6, NATHIST.z + 6] },
  ],
  hints: [
    'Ang lumang litrato ng Esplanade ay nasa stand malapit sa simula.',
    'Nakaupo ka man sa jeep, gumagana pa rin ang kamera! Ilagay ang postcard ng Jones Bridge kapag huminto ang jeep.',
    'Ang harang sa Taft? Ang litrato ng langit ay walang laman: kapag inilagay, nawawala ang nasa harap.',
    'Para palayain ang espiritu: kunin ang lumang litrato ni Lola sa stand sa terasa ng Museo ng Sining, at kunan ang Higanteng Parol sa Plaza Liwanag. Pindutin ang C hanggang Double Exposure ang lente; piliin at i-click muna ang litrato ni Lola, saka piliin at i-click ang kuha ng parol. Ilagay ang pinagsamang larawan sa kumikinang na marka ng Arko sa Plaza Liwanag.',
    'Mabilis ang tren: umakyat sa hagdan o escalator ng Estasyon Sentral at sumakay papuntang Pamantasan (o Hidalgo, kapag naayos na ang riles).',
    'Si Muning, ang pusa ni Bea, ay mahilig sa matataas na lugar. May hagdan sa hilagang pader ng mall papunta sa paradahan sa bubong.',
    'Ang paglubog ng araw sa Manila Bay ay makikita lang kapag hapon. Kung gabi na, gamitin ang Orasan ni Lola sa baywalk.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Huling Biyahe',
      kind: 'main',
      desc: 'Makarating kay Lola Remy sa Museo ng Sining at palayain ang huling espiritu.',
      timer: 1200,
      objectives: [
        { id: 'esplanade', kind: 'flag', text: 'Ibalik ang gumuhong bahagi ng Pasig Esplanade', flag: 'gap:esplanade', at: 'gap_esp', from: 'poster_esp', subject: 'Esplanade', hints: ['Nasa Esplanade ka, sa tabi ng Ilog Pasig.', 'Ang lumang litrato ay nasa stand malapit sa simula.', 'Maglakad hanggang sa kumikinang na bilog bago ang sira at ilagay.'] },
        { id: 'board', kind: 'flag', text: 'Sumakay sa jeep ni Mang Kanor', flag: 'boarded', at: 'sakayan', hints: ['Ang sakayan ay nasa paanan ng Jones Bridge, sa hilaga ng ilog.', 'Umakyat sa hagdan sa dulo ng Esplanade papunta sa kalye.', 'Lumapit sa jeep at pindutin ang E.'] },
        { id: 'bridge', kind: 'flag', text: 'Ibalik ang gitna ng Jones Bridge, pagkatapos bumalik sa jeep', flag: 'bridge_ok', at: 'gap_jones', from: 'poster_jones', subject: 'Jones Bridge', hints: ['Kung nakalimutan mo ang postcard, bumaba rito at balikan ang stand sa sakayan.', 'Ilagay ang postcard sa puwang sa Jones Bridge. Pagkatapos, bumalik sa jeep at pindutin ang E.', 'Manatili sa jeep habang bumibiyahe sa Taft. Laktawan ang biyahe kung gusto mong dumiretso sa susunod na hintuan.'] },
        { id: 'clear', kind: 'flag', text: 'Alisin ang harang sa Taft Avenue at bumalik sa jeep', flag: 'clear_ok', at: 'harang', hints: ['Manatili sa jeep hanggang huminto ito sa harang sa Taft Avenue.', 'Bumaba kung kinakailangan, itaas ang camera at kunan ang langit.', 'Ilagay ang litrato sa harap ng harang. Kapag nawala ito, bumalik sa jeep para magpatuloy sa Plaza Liwanag.'] },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa Plaza Liwanag', flag: 'ride_done', at: 'plaza' },
        { id: 'museo', kind: 'flag', text: 'Ibalik ang hagdan ng Museo ng Sining', flag: 'gap:museo', at: 'gap_museo', from: 'poster_museo', subject: 'Hagdan', hints: ['Ang Museo ay nasa dulo ng Plaza Liwanag.', 'Ang lumang litrato ng hagdan ay nasa stand sa plaza.', 'Tumayo sa kumikinang na bilog sa harap ng hagdan at ilagay.'] },
        { id: 'spirit', kind: 'placeInZone', text: 'Pagsamahin ang lumang litrato ni Lola at ang Higanteng Parol gamit ang Double Exposure; ilagay sa marka ng Arko sa Plaza Liwanag', allTags: ['arko', 'parol'], lens: 'double', zone: { pos: [0, 3, -140], radius: 6 }, at: 'arko_mark', sources: [{ place: 'poster_arko', tag: 'arko' }, { place: 'parol', tag: 'parol' }], hints: ['Kunin ang lumang litrato ni Lola sa stand sa terasa ng Museo ng Sining; nandoon din ang Higanteng Parol sa Plaza Liwanag.', 'Kunan ang Higanteng Parol. Pindutin ang C hanggang mapili ang Double Exposure.', 'Piliin ang litrato ni Lola at mag-click para sa unang exposure. Piliin ang kuha ng parol at mag-click muli para pagsamahin; ilagay ang resulta sa kumikinang na marka ng Arko sa Plaza Liwanag.'] },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    {
      id: 'tren',
      title: 'Ang Tren',
      kind: 'side',
      desc: 'Tulungan si Kuya Jun na ibalik ang sirang bahagi ng riles, para umabot ang tren hanggang Hidalgo.',
      reward: { piso: 80 },
      objectives: [{ id: 'riles', kind: 'flag', text: 'Ibalik ang sirang bahagi ng riles ng tren', flag: 'gap:lrt', at: 'gap_lrt', from: 'poster_lrt', subject: 'Riles', hints: ['Ang Estasyon Sentral ay nasa ibabaw ng Taft Avenue.', 'Umakyat sa platform: nandoon ang lumang litrato ng riles.', 'Humarap sa hilaga (sa sira) mula sa platform at ilagay.'] }],
    },
    {
      id: 'lakbay',
      title: 'Ang Naiwang Field Trip',
      kind: 'side',
      desc: 'Tulungan si Mika na makuhanan ang tatlong Pambansang Museo para sa report niya.',
      reward: { piso: 120 },
      objectives: [
        { id: 'sining', kind: 'photograph', text: 'Kunan ang Museo ng Sining', tag: 'museo_sining', at: 'museo' },
        { id: 'antropolohiya', kind: 'photograph', text: 'Kunan ang Museo ng Antropolohiya', tag: 'museo_antropolohiya', at: 'museo_antropolohiya' },
        { id: 'kalikasan', kind: 'photograph', text: 'Kunan ang Museo ng Kalikasan (o ang Tree of Life sa loob)', tag: 'museo_kalikasan', at: 'museo_kalikasan' },
      ],
    },
    {
      id: 'padala',
      title: 'Padala sa Tren',
      kind: 'side',
      desc: 'Dalhin ang litrato ng Koreo Sentral kay Ines sa Pamantasan. Sumakay sa tren!',
      reward: { piso: 120 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang Koreo Sentral', tag: 'post_office', at: 'post_office' },
        { id: 'tren', kind: 'flag', text: 'Sumakay sa tren (Estasyon Sentral)', flag: 'lrt_ride', at: 'sentral', hints: ['Ang Estasyon Sentral ay nasa ibabaw ng Taft, sa tapat ng mall.', 'Umakyat sa hagdan o escalator sa timog na dulo ng estasyon.', 'Sa platform, pindutin ang E: "Sumakay sa tren papuntang Estasyon Pamantasan".'] },
        { id: 'bigay', kind: 'deliver', text: 'Ibigay kay Ines ang litrato (gate ng Pamantasan)', npc: 'ines', tag: 'post_office', at: 'pamantasan', subject: 'Koreo' },
      ],
    },
    {
      id: 'paglubog',
      title: 'Paglubog ng Araw sa Manila Bay',
      kind: 'side',
      desc: 'Kunan ang paglubog ng araw mula sa baywalk para kay Mang Celso.',
      reward: { piso: 100 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang paglubog ng araw mula sa baywalk (hapon)', tag: 'paglubog_manila', at: 'baywalk', hints: ['Ang baywalk ay nasa kanlurang dulo, lampas sa Roxas Boulevard.', 'Kailangang hapon. Kung gabi na, gamitin ang Orasan ni Lola sa tabi ni Mang Celso.', 'Tumayo sa baywalk, humarap sa dagat (kanluran) at kunan ang araw.'] },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Mang Celso', npc: 'celso', tag: 'paglubog_manila', after: 'paglubog:kuha' },
      ],
    },
    {
      id: 'muning',
      title: 'Nasaan si Muning?',
      kind: 'side',
      desc: 'Hanapin ang pusa ni Bea sa paligid ng paradahan ng mall.',
      reward: { piso: 100 },
      objectives: [
        { id: 'hanap', kind: 'photograph', text: 'Hanapin at kunan si Muning', tag: 'muning', at: 'paradahan', hints: ['Wala si Muning sa paradahan sa harap ng mall.', 'May mangkok ng pagkain ng pusa sa paradahan sa bubong.', 'Umakyat sa hagdan sa hilagang pader ng mall, at kunan si Muning.'] },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Bea', npc: 'bea', tag: 'muning', after: 'muning:hanap' },
      ],
    },
    {
      id: 'watawat',
      title: 'Ang Watawat ni Lolo Pepe',
      kind: 'side',
      desc: 'Kunan ang higanteng watawat sa Luneta para kay Lolo Pepe.',
      reward: { piso: 60 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang higanteng watawat', tag: 'watawat', at: 'watawat' },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Lolo Pepe', npc: 'pepe', tag: 'watawat', after: 'watawat:kuha' },
      ],
    },
    { id: 'trenKuha', title: 'Huli sa Tren', kind: 'challenge', objectives: [{ id: 't', kind: 'photograph', text: 'Kunan ang tren na umaandar sa riles', tag: 'tren' }] },
    { id: 'tore', title: 'Orasan ng Lungsod', kind: 'challenge', objectives: [{ id: 'o', kind: 'photograph', text: 'Kunan ang tore ng orasan ng Bulwagan ng Lungsod', tag: 'clock_tower' }] },
    { id: 'parolPula', title: 'Mga Parol ng Binondo', kind: 'challenge', objectives: [{ id: 'l', kind: 'photograph', text: 'Kunan ang mga pulang parol ng Binondo', tag: 'lantern' }] },
    { id: 'puno', title: 'Ang Puno ng Buhay', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Pumasok sa Museo ng Kalikasan at kunan ang Tree of Life', tag: 'tree_of_life' }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 8 Piso', what: 'piso', count: 8 }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 8 litrato o mas kaunti', max: 8 }] },
    { id: 'walang-hint', title: 'Walang Tulong', kind: 'challenge', objectives: [{ id: 'h', kind: 'noHints', text: 'Huwag gumamit ng hint' }] },
    { id: 'bilis', title: 'Rush Hour', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 15 minuto', seconds: 900 }] },
  ],
  onObjective: (id) => {
    if (id === 'spirit') toast('unlock', 'Lumitaw ang Diwata ng Alaala!', '"Salamat, apo. Ang nakaraan at ang ngayon, magkasama." Bukas na ang huling portal.');
    if (id === 'riles') toast('reward', 'Tumatakbo na ulit ang tren!', 'Bukas na ang biyahe hanggang Estasyon Hidalgo.');
    if (id === 'bridge') toast('reward', 'Buo na ang Jones Bridge!', 'Bumalik sa jeep ni Mang Kanor at pindutin ang E para magpatuloy. Manatili sa loob hanggang Taft.');
    if (id === 'clear') toast('reward', 'Maluwag na ang Taft Avenue!', 'Bumalik sa jeep at pindutin ang E. Manatili sa loob hanggang Plaza Liwanag.');
  },
};

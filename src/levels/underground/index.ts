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
import { removeTag, setFlag } from '@/game/levelScript';
import { toast } from '@/store/hudStore';
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildKarstTower } from '@/models/palawan';
import type { LevelDef, PlaceDef } from '../types';
import { JOY_STAND, RIDE_PATH, buildUnderground, stageBoardwalk, stageFootbridge, stageHornbill, stagePier } from './world';
import { BEACH, BOARDWALK, DOCK, FISSURE, FOOTBRIDGE, KATEDRAL, KATEDRAL_STONES, LAGOON, MONKEY_ROCK, PIER, RIVER, SEA_Y, SHELF_Y, SWAMP, uH, undergroundTerrain } from './terrain';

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
// Ranger Joy's hornbill photo: on its stand until the macaque snatches it; dropped at the rock once lured down.
const JOY_SHOT = { pos: [0, 2.4, 4.6] as [number, number, number], yaw: 0, pitch: -0.05 };
const POSTER_JOY: PosterDef = { id: 'ug-joy', title: 'Litrato ni Ranger Joy: Ang Kalaw', position: [JOY_STAND.x + 5.43 - 5.5, uH(JOY_STAND.x, JOY_STAND.z) + 1.85, JOY_STAND.z], yaw: -Math.PI / 2, stage: stageHornbill, shot: JOY_SHOT, range: 10, hideIf: 'ninakaw' };
const DROP = { x: MONKEY_ROCK.x + 3.4, z: MONKEY_ROCK.z + 4 };
const POSTER_JOY_DROP: PosterDef = { id: 'ug-joy-drop', title: 'Litrato ni Ranger Joy: Ang Kalaw', position: [DROP.x, uH(DROP.x, DROP.z) + 0.6, DROP.z], yaw: Math.PI / 2, stage: stageHornbill, shot: JOY_SHOT, range: 10, showIf: 'unggoy_bumaba' };
/** The macaque snatches Joy's photo on the trail near its rock. */
const THEFT_ZONE = { pos: [0, SHELF_Y, 60] as [number, number, number], radius: 5 };
const LURE_ZONE = { pos: [MONKEY_ROCK.x + 1, SHELF_Y + 1, MONKEY_ROCK.z + 5] as [number, number, number], radius: 4 };
const MONKEY_TOP: [number, number, number] = [MONKEY_ROCK.x, SHELF_Y + MONKEY_ROCK.h * 0.92, MONKEY_ROCK.z];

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
  { id: 'bakawan', name: 'Bakawan (Mangroves)', icon: 'nature', pos: [-50, 6, 102], desc: 'Puwedeng languyin, pero mataas ang bangin sa kabila', view: [-36, 3.2, 118] },
  { id: 'gap_bw', name: 'Puwang: Boardwalk', icon: 'slot', pos: [BOARDWALK.x, BOARDWALK.y + 3, (BOARDWALK.gap0 + BOARDWALK.gap1) / 2] },
  { id: 'dalampasigan', name: 'Sabang Beach', icon: 'water', pos: g(92, 166, 5), desc: 'Mga bangka, alimango at isda sa dagat', view: g(58, 158, 3) },
  { id: 'gubat', name: 'Jungle Trail', icon: 'nature', pos: g(-4, 72, 8), desc: 'May mga unggoy, bayawak at kalaw!', view: g(-9, 89, 2.5) },
  { id: 'unggoy_trail', name: 'Bahagi ng Trail na may mga Unggoy', icon: 'nature', pos: [-20, SHELF_Y + 2, 70], desc: 'Karaniwang gumagala rito ang mga unggoy.', minor: true },
  { id: 'bayawak_trail', name: 'Trail ng mga Bayawak', icon: 'nature', pos: [24, SHELF_Y + 2, 76], desc: 'Hanapin ang bayawak sa mga bato at dahon sa bahaging ito ng trail.', minor: true },
  { id: 'ranger', name: 'Ranger Station', icon: 'house', pos: g(14, 70, 6), minor: true },
  { id: 'joy_photo', name: 'Litrato ni Ranger Joy', icon: 'photo', pos: g(JOY_STAND.x, JOY_STAND.z, 4.2), desc: '[E] Kunin ang litrato ng kalaw', minor: true },
  { id: 'bato_unggoy', name: 'Bato ng Unggoy', icon: 'nature', pos: [MONKEY_ROCK.x, SHELF_Y + MONKEY_ROCK.h + 2, MONKEY_ROCK.z], desc: 'Dito tumatambay si Pilyo, ang pilyong unggoy', minor: true },
  { id: 'daungan', name: 'Daungan ng Bangka', icon: 'boat', pos: [DOCK.x, DOCK.y + 5, DOCK.z], desc: '[E] Sumakay sa bangka ni Mang Islaw', view: g(6, 52, 4) },
  { id: 'lawa_labas', name: 'Lagoon', icon: 'water', pos: [0, 3, (LAGOON.z0 + LAGOON.z1) / 2], minor: true },
  { id: 'bunganga', name: 'Bunganga ng Kweba', icon: 'fort', pos: [0, 16, 12], view: [0, 4, 46] },
  { id: 'pormasyon', name: 'Mga Pormasyon sa Bato', icon: 'star', pos: [-6, 4, -16], desc: 'Kabute, Kabayo, Mais at Kandila: kita mula sa bangka', minor: true },
  { id: 'kuweba', name: 'Malaking Kuweba', icon: 'fort', pos: [-12, 9, -86], desc: 'Madilim! Gamitin ang Flash lens.' },
  { id: 'katedral_pasukan', name: 'Pasukan ng Silid ng Katedral', icon: 'fort', pos: [-61, 5, -81.5], desc: 'Madilim na silid sa kanluran ng mga alitaptap', minor: true },
  { id: 'katedral', name: 'Ang Katedral', icon: 'church', pos: [KATEDRAL.x0 + 2.4, 13, KATEDRAL.stoneZ], desc: 'Pormasyong bato na parang simbahan, sa kabila ng bangin', minor: true },
  { id: 'poster_tulay', name: 'Lumang Larawan: Tulay sa Kweba', icon: 'photo', pos: [5.5, 4.2, -70], desc: '[E] Kunin ang lumang larawan' },
  { id: 'gap_tulay', name: 'Puwang: Tulay sa Kweba', icon: 'slot', pos: [FOOTBRIDGE.x, 3, (FISSURE.z0 + FISSURE.z1) / 2] },
  { id: 'lawa', name: 'Lawa sa Kweba', icon: 'water', pos: [-29, 3, -86], minor: true },
  { id: 'alitaptap', name: 'Mga Alitaptap', icon: 'nature', pos: [-49, -2.2, -86], desc: 'Sa loob ng kuweba, malapit sa lawa.', minor: true },
  { id: 'balete', name: 'Puno ng Balete', icon: 'nature', pos: [13, 9, -98], desc: 'Dito nakatira ang Kapre', view: [-2, 3, -74] },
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
      { id: 'pilyo-saging', done: ['pilyo:saging'], notDone: ['pilyo'], line: 'Bumaba si Pilyo para sa saging! Pulutin mo ang nabitawang litrato at ibalik sa akin.', marker: '!' },
      { id: 'pilyo-nakaw', done: ['pilyo:nakaw'], notDone: ['pilyo'], line: 'Ano?! Inagaw ni Pilyo ang litrato ko? Mahilig ang unggoy na iyon sa saging! May mga saging sa silangan ng gubat. Kunan mo at ilagay ang litrato sa paanan ng Bato ng Unggoy.', marker: '!', track: 'pilyo' },
      { id: 'done', done: ['hayop', 'pilyo'], line: 'Ang ganda ng mga litrato mo! At salamat sa pagbawi ng litrato ko kay Pilyo.', marker: null },
      { id: 'hayop-bayawak', done: ['hayop:unggoy'], notDone: ['hayop:bayawak'], line: 'Salamat sa litrato ng unggoy! Isang bayawak na lang ang kulang.', marker: null },
      { id: 'hayop-unggoy', done: ['hayop:bayawak'], notDone: ['hayop:unggoy'], line: 'Salamat sa litrato ng bayawak! Isang unggoy na lang ang kulang.', marker: null },
      { id: 'pilyo-done', done: ['pilyo'], notDone: ['hayop'], line: 'Salamat sa pagbawi ng litrato ko! Puwede mo pa bang kunan ang isang unggoy at isang bayawak para sa bilang namin?', track: 'hayop' },
      { id: 'ask', line: 'Nagbibilang kami ng mga hayop sa gubat: kunan mo ang isang unggoy at isang bayawak. At kung pupunta ka sa daungan, dalhin mo ang litrato ko ng kalaw (nasa stand) para kay Mang Islaw!', track: 'hayop' },
    ],
  },
  { id: 'ambo', name: 'Mang Ambo (Bangkero)', outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'salakot' }, pos: g(84, 162, 0), yaw: -Math.PI / 2, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Island hopping? Bukas na lang, malakas ang alon.', 'Dito sa Sabang, dagat at kweba ang kabuhayan namin.'] },
  { id: 'beach-kid', ambient: true, name: 'Bata', outfit: { ...O.kid1, shirt: 0xff7aa8 }, pos: g(78, 172, 0), yaw: 0, routine: { kind: 'circle', center: [78, 172], radius: 3, speed: 2 }, chatter: ['Ang daming alimango!', 'Tara, langoy tayo!'] },
  { id: 'hiker', ambient: true, name: 'Turista', outfit: { ...O.tourist2, shirt: 0xffc93c, hat: 'cap', hatColor: 0x2f6fdb }, pos: g(-6, 80, 0), yaw: 0, routine: { kind: 'path', points: [[-8, 86], [-5, 76], [0, 66], [0, 56], [0, 66], [-5, 76]], speed: 0.9, pause: 4 }, chatter: ['Ang laki ng mga puno dito!', 'May narinig akong kalaw!'] },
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
    talk: [
      { id: 'done', done: ['main:gift'], line: 'Salamat, bata. Malaya na ang daan.', marker: null },
      { id: 'waiting', done: ['main:talk'], line: 'Hmmm... ang mga alitaptap. Kunan mo sila at ipakita sa akin, bata.', marker: '?' },
    ],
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
  // Pilyo the macaque on his rock (until bananas lure him down), then eating at its foot.
  { kind: 'monkey', behavior: 'perch', count: 1, area: [0, 0, 1], spots: [MONKEY_TOP], tags: ['unggoy', 'monkey', 'pilyo'], hideIf: 'unggoy_bumaba' },
  { kind: 'monkey', behavior: 'perch', count: 1, area: [0, 0, 1], spots: [[LURE_ZONE.pos[0] - 1, SHELF_Y, LURE_ZONE.pos[2] - 1]], tags: ['unggoy', 'monkey', 'pilyo'], showIf: 'unggoy_bumaba' },
  // Hornbills (kalaw) over the canopy, kingfishers on the boardwalk rail, swiftlets at the cave mouth.
  { kind: 'bird', behavior: 'flock', count: 4, area: [-30, 66, 22], y: 15, tints: [0x1e1e22], tags: ['hornbill', 'kalaw'] },
  { kind: 'bird', behavior: 'perch', count: 2, area: [0, 0, 1], spots: [[BOARDWALK.x + 1.15, BOARDWALK.y + 1.05, 98.5], [PIER.x - 1.5, PIER.y + 1, 115]], tints: [0x2f8ae8], tags: ['kingfisher', 'tikling'] },
  { kind: 'bird', behavior: 'flock', count: 8, area: [0, 18, 9], y: 9, tints: [0x3a3028], tags: ['swiftlet', 'balinsasayaw'] },
  // Bats hanging from the chamber ceilings.
  { kind: 'bat', behavior: 'hang', count: 8, area: [0, 0, 1], spots: [[-30, 9.6, -78], [-34, 9.6, -92], [6, 9.6, -74], [14, 9.6, -82], [-50, 9.6, -96], [-80, 13.6, -76], [-88, 13.6, -92], [-72, 13.6, -96]], tags: ['bat', 'paniki'] },
  // Sabang beach: crabs on the sand, fish jumping in the shallows.
  { kind: 'crab', behavior: 'wander', count: 6, area: [88, 168, 12], tags: ['alimango', 'crab'] },
  { kind: 'fish', behavior: 'jump', count: 4, area: [106, 166, 12], y: SEA_Y },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 40, on: ['grass', 'grassDark'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'fern', density: 14, on: ['grassDark', 'dirt'], where: (_x, z) => z > 46 && z < 92 },
  { kind: 'leaves', density: 6, on: ['grassDark', 'dirt'], where: (_x, z) => z > 46 && z < 92 },
  { kind: 'flower', density: 4, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
  { kind: 'reed', density: 8, on: ['mud'] },
];

/** Past the edges: karst towers and jungle beyond the walls, karst islets out at sea. */
function midground(b: ModelBuilder) {
  const r = rng(616);
  // Past the side walls there is no land, only the sea: the karst rises straight out of it.
  for (let i = 0; i < 10; i++) b.at({ pos: [(i % 2 ? 1 : -1) * (128 + r() * 30), SEA_Y - 1, -120 + i * 22] }, () => buildKarstTower(b, 22 + r() * 16, i + 200, 1.4));
  // Karst islets in the sea off Sabang.
  for (const [x, z, h] of [[-60, 232, 22], [-20, 250, 16], [40, 236, 26], [150, 214, 18], [180, 160, 14]] as const) b.at({ pos: [x, SEA_Y - 1, z] }, () => buildKarstTower(b, h, Math.abs(x) + 9, 1.3));
}

const scenery: SceneryDef = {
  center: [0, 40],
  sea: { y: SEA_Y },
  midground,
  boats: { center: [60, 230], radius: 60, count: 4 },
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
    about: 'Ang Underground River sa Palawan ay isang mahabang ilog sa loob ng bundok ng apog (limestone), sa ilalim ng matatarik na karst na balot ng gubat. Mula sa bayan at dalampasigan ng Sabang, dadaan ka sa bakawan, sa gubat ng mga unggoy, bayawak at kalaw, hanggang sa turquoise na lagoon. Sa loob ng kweba: mga pormasyong bato na parang kabute, kabayo, mais at kandila, mga paniki, kumikinang na mineral, at isang madilim na Silid ng Katedral. Madilim sa loob, kaya kailangan mo ng liwanag. May Kapre na nagbabantay sa dulo!',
    goal: 'Ibalik ang pantalan at ang boardwalk, sumakay sa bangka papasok sa kweba, dalhin ang liwanag sa dilim, at kausapin ang Kapre ng Balete.',
    steps: ['Kunin ang lumang litrato ng pantalan sa stand at ilagay ito sa kumikinang na bilog.', 'Sa lagoon: kumuha ng Flash photo sa liwanag ng araw bago sumakay sa bangka ni Mang Islaw. Sa pasukan ng kuweba, piliin ito at mag-click para ilagay sa loob; aandar muli ang bangka kapag umilaw ang daan.', 'Pagdating sa silid ng balete, ibalik ang tulay, kausapin ang Kapre, saka hanapin at kunan ang mga alitaptap sa tabi ng lawa. M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['sabang', 'dalampasigan', 'bakawan', 'gubat', 'bunganga', 'balete'],
  },
  lighting: 'cave',
  spawn: { pos: [PIER.x, uH(PIER.x, 174) + 0.4, 174], yaw: 0 },
  build: buildUnderground,
  terrain: undergroundTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['birds', 'insects', 'jungle', 'river', 'waves'],
  caveAmbience: ['cave', 'river'],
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
    // The entrance tunnel is safe to swim through when the player dismounts at the Flash gate.
    { kind: 'water', min: [-25, -66], max: [15, LAGOON.z0], y: -0.3, hazard: true, swim: true },
    { kind: 'water', min: [-38, -106], max: [-20, -66], y: -0.4, hazard: true, swim: false },
    { kind: 'water', min: [FISSURE.x0, FISSURE.z0], max: [FISSURE.x1, FISSURE.z1], y: FISSURE.y, hazard: true, swim: false },
    // The Katedral's black chasm (falling in sends you back to its entrance).
    { kind: 'water', min: [KATEDRAL.farX, KATEDRAL.z0], max: [KATEDRAL.entryX, KATEDRAL.z1], y: KATEDRAL.water, hazard: true, swim: false },
    // The sea off Sabang beach (level with the scenery sea: one seamless surface).
    { kind: 'water', min: [BEACH.x0 + 4, BEACH.z0 + 4], max: [130, 200], y: SEA_Y, hazard: true },
  ],
  diwata: [
    ...[0, 1, 2, 3, 4].map((i) => ({ pos: [-21.8 - i * 3.6, -0.2, -86] as [number, number, number], size: [3.4, 0.4, 2.4] as [number, number, number] })),
    ...KATEDRAL_STONES.map((p) => ({ pos: p, size: [3.4, 0.4, 2.4] as [number, number, number] })),
  ],
  triggers: [{ zone: THEFT_ZONE, flag: 'ninakaw', needTag: 'larawan_ni_joy', takeTag: 'larawan_ni_joy', toast: ['Hala! Inagaw ng unggoy!', 'Hinablot ni Pilyo ang litrato ni Ranger Joy at umakyat sa Bato ng Unggoy!'] }],
  drips: [
    { min: [-14, -0.3, -62], max: [3, 5.8, 12], count: 26 },
    { min: [-56, 0, -104], max: [21, 9.8, -68], count: 40 },
    { min: [KATEDRAL.x0, KATEDRAL.water, KATEDRAL.z0], max: [KATEDRAL.x1, 13.8, KATEDRAL.z1], count: 30 },
  ],
  checkpoints: [
    { pos: g(PIER.x, 116, 0.2), radius: 4, yaw: 0 },
    { pos: g(-8, 86, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, DOCK.z + 4, 0.2), radius: 4, yaw: 0 },
    // Dismounting at the Flash gate updates the respawn point to the cave entrance.
    { pos: [0, -0.3, 11.5], radius: 3.5, yaw: 0 },
    { pos: [0, 0.2, -71], radius: 4, yaw: 0 },
    { pos: [KATEDRAL.entryX + 3.5, 0.2, KATEDRAL.stoneZ], radius: 3.5, yaw: Math.PI / 2 },
  ],
  ride: {
    model: 'bangka',
    path: RIDE_PATH,
    speed: 4.2,
    seat: [0, 0.45, -0.6],
    prompt: 'Sumakay sa bangka ni Mang Islaw',
    stops: [{ at: 26, flag: 'lit_river', check: 'lit', len: 11, msg: ['Huminto ang bangka sa madilim na pasukan', 'Hawakan ang Flash photo na kinunan sa maliwanag na lagoon, humarap sa loob ng kuweba, at mag-click para ilagay. Aandar muli ang bangka kapag umilaw ang daan. Pindutin ang E lang kung gusto mong bumaba; puwede kang lumangoy at sumakay muli.'] }],
    exit: { pos: [0, 0.2, -71], yaw: 0 },
  },
  posters: [POSTER_PIER, POSTER_BW, POSTER_FB, POSTER_JOY, POSTER_JOY_DROP],
  signs: [
    { text: 'Sabang Pier', sub: 'Underground River →', pos: [PIER.x - 2.6, uH(PIER.x - 2.6, PIER.z1 + 2) + 2.4, PIER.z1 + 2], yaw: 0, w: 3, h: 0.8, bg: '#2bc4b4', fg: '#ffffff', both: true },
    { text: 'Mangrove Boardwalk', pos: [BOARDWALK.x - 2, uH(BOARDWALK.x - 2, 116) + 2.4, 116.1], yaw: 0, w: 3, h: 0.6, style: 'board', bg: '#6a5238', fg: '#ffffff', both: true },
    { text: 'Underground River', sub: 'Bangka ni Mang Islaw', pos: [-4, uH(-4, DOCK.z + 4) + 2.2, DOCK.z + 4], yaw: 0, w: 3.4, h: 0.8, bg: '#2f8a5a', fg: '#ffffff', both: true },
    { text: 'Sabang Beach', sub: 'Island hopping · Bangka tours', pos: [62.5, uH(62.5, 164) + 2.4, 164], yaw: -Math.PI / 2, w: 3, h: 0.8, style: 'board', bg: '#2bc4b4', fg: '#ffffff', both: true },
    { text: 'Ranger Station', sub: 'Huwag pakainin ang mga unggoy!', pos: [14, uH(14, 64) + 2.3, 64.6], yaw: 0, w: 2.8, h: 0.7, style: 'board', bg: '#2f6a3a', fg: '#ffffff', both: true },
    { text: 'Silid ng Katedral', sub: 'Madilim · Mag-ingat sa bangin', pos: [KATEDRAL.entryX + 0.6, 2.2, KATEDRAL.stoneZ + 3], yaw: Math.PI / 2, w: 2.6, h: 0.7, style: 'board', bg: '#3a3a3a', fg: '#9fe8ff', both: true },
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
    { id: 'p7', kind: 'piso', pos: g(88, 178, 0.3) },
    { id: 'p8', kind: 'piso', pos: g(MONKEY_ROCK.x - 4, MONKEY_ROCK.z + 3, 0.3) },
    { id: 'p9', kind: 'piso', pos: g(-60, 104, 3.2) },
    { id: 'p10', kind: 'piso', pos: [KATEDRAL.x0 + 3, 0.3, KATEDRAL.stoneZ - 8] },
    { id: 'orb2', kind: 'liwanag', pos: [KATEDRAL.x0 + 4.5, 0.6, KATEDRAL.stoneZ + 5] },
    { id: 'film2', kind: 'film', pos: g(66, 171, 0.3) },
  ],
  hints: [
    'Ang lumang larawan ng pantalan ay nasa stand malapit sa dulo ng pantalan sa bayan.',
    'Ang Flash lens ay nagdadala ng liwanag ng araw. Kumuha ng litrato (kahit langit lang!) sa maliwanag na lagoon bago sumakay.',
    'Sa silid ng balete, may sinag ng araw mula sa butas sa kisame. Tumayo roon at kumuha ng Flash photo, tapos ilagay sa gilid ng malalim na tubig...',
    'Gusto ng Kapre na makita ulit ang mga alitaptap sa kabila ng tubig. Kunan sila at hawakan ang litrato habang kinakausap siya.',
    'Inagaw ni Pilyo ang litrato? Mahilig siya sa saging: kunan ang puno ng saging sa silangan ng gubat at ilagay ang litrato sa paanan ng Bato ng Unggoy.',
    'Sa Silid ng Katedral, isang Flash photo ay nagpapalitaw ng mga batong Diwata hanggang ~13 m. Magdala ng dalawa mula sa sinag ng araw: ilagay ang una sa gilid, lumakad, tapos ilagay ang pangalawa.',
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
        { id: 'light', kind: 'flag', text: 'Sa pasukan ng kuweba, ilagay ang Flash photo sa unahan para ilawan ang daan', flag: 'lit_river', at: 'kuweba', hints: ['Huminto si Mang Islaw dahil madilim ang lagusan.', 'Piliin ang Flash photo na kinunan sa liwanag ng lagoon. Manatili sa bangka o bumaba gamit ang E.', 'Humarap sa lagusan at mag-click para ilagay ang litrato. Kapag umilaw ang daan, aandar muli ang bangka.'] },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa silid ng balete', flag: 'ride_done' },
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang tulay sa ibabaw ng bitak', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Tulay', hints: ['Nasa harap mo ang malalim na bitak sa sahig ng kweba.', 'May lumang larawan ng tulay sa stand sa tabi ng babaan.', 'Tumayo sa kumikinang na bilog at ilagay ang litrato.'] },
        { id: 'talk', kind: 'talk', text: 'Ibalik ang tulay, saka kausapin ang Kapre sa puno ng balete', npc: 'kapre', at: 'balete' },
        { id: 'gift', kind: 'deliver', text: 'Hanapin at kunan ang mga alitaptap sa tabi ng lawa, saka ipakita ang litrato sa Kapre', npc: 'kapre', tag: 'fireflies', from: 'alitaptap', subject: 'Alitaptap' },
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
        { id: 'unggoy', kind: 'photograph', text: 'Kunan ang isang unggoy', tag: 'monkey', at: 'unggoy_trail', subject: 'Unggoy' },
        { id: 'bayawak', kind: 'photograph', text: 'Kunan ang isang buong bayawak na nakikita sa Trail ng mga Bayawak', tag: 'lizard', at: 'bayawak_trail', subject: 'Bayawak', hints: ['Hanapin ang mga bato at dahon sa trail sa ibabaw ng bangka at lagoon.', 'Tumingin sa maliliit na berdeng bayawak na gumagala sa lupa.', 'Lumapit para mapuno ng bayawak ang frame, saka kumuha ng litrato.'] },
      ],
    },
    {
      id: 'pilyo',
      title: 'Ang Pilyong Unggoy',
      kind: 'side',
      desc: 'Dalhin ang litrato ng kalaw ni Ranger Joy papuntang daungan... pero mag-ingat sa mga unggoy!',
      reward: { piso: 120 },
      objectives: [
        { id: 'nakaw', kind: 'flag', text: 'Dalhin ang litrato ng kalaw ni Ranger Joy papuntang daungan', flag: 'ninakaw', at: 'joy_photo', hints: ['Ang litrato ay nasa stand sa tabi ng Ranger Station.', 'Pindutin ang E sa stand para kunin ang litrato.', 'Sundan ang trail pababa papuntang daungan.'] },
        { id: 'saging', kind: 'placeInZone', text: 'Akitin si Pilyo pababa: maglagay ng litrato ng saging sa paanan ng Bato ng Unggoy', tag: 'banana', zone: LURE_ZONE, at: 'bato_unggoy', subject: 'Saging', after: 'pilyo:nakaw', hints: ['Mahilig sa saging ang mga unggoy.', 'May mga puno ng saging sa silangang bahagi ng gubat (sa likod ng Ranger Station).', 'Kunan ang puno ng saging, bumalik sa Bato ng Unggoy, at ilagay ang litrato sa paanan nito.'] },
        { id: 'bigay', kind: 'deliver', text: 'Pulutin ang nabitawang litrato at ibalik kay Ranger Joy', npc: 'joy', tag: 'larawan_ni_joy', after: 'pilyo:saging' },
      ],
    },
    {
      id: 'katedral',
      title: 'Ang Silid ng Katedral',
      kind: 'side',
      desc: 'Sa kanluran ng mga alitaptap ay may madilim na silid. Sa kabila ng bangin daw ay may batong parang katedral, pero lumilitaw lang ang daan ng Diwata sa liwanag.',
      reward: { piso: 150 },
      objectives: [
        { id: 'pasok', kind: 'reach', text: 'Pumasok sa madilim na Silid ng Katedral', zone: { pos: [KATEDRAL.entryX + 3.5, 0.5, KATEDRAL.stoneZ], radius: 3.5 }, at: 'katedral_pasukan', hints: ['Ang pasukan ay nasa kanlurang pader ng silid ng mga alitaptap.', 'Tumawid muna sa lawa sa mga batong Diwata papunta sa mga alitaptap.', 'Pumasok sa mababang butas sa pader sa kanluran.'] },
        { id: 'tawid', kind: 'reach', text: 'Tumawid sa bangin sa mga batong Diwata', zone: { pos: [KATEDRAL.x0 + 5, 0.5, KATEDRAL.stoneZ], radius: 3 }, at: 'katedral', after: 'katedral:pasok', hints: ['Lumilitaw lang ang mga batong Diwata sa liwanag ng Flash photo na kuha sa sinag ng araw.', 'Kumuha ng dalawang Flash photo sa sinag ng araw sa silid ng balete; isang litrato ay umaabot lang ng ~13 m.', 'Ilagay ang una sa gilid ng bangin, lumakad sa mga lumitaw na bato hanggang sa dulo nila, tapos ilagay ang pangalawa.'] },
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang Katedral', tag: 'katedral', at: 'katedral', after: 'katedral:tawid' },
      ],
    },
    { id: 'pormasyon', title: 'Mga Hugis sa Bato', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Kunan ang 3 pormasyong bato (Kabute, Kabayo, Mais, Kandila, Katedral)', tag: 'pormasyon', count: 3 }] },
    { id: 'kalaw', title: 'Kalaw', kind: 'challenge', objectives: [{ id: 'k', kind: 'photograph', text: 'Kunan ang isang kalaw (hornbill) sa ibabaw ng gubat', tag: 'hornbill' }] },
    { id: 'dalampasigan', title: 'Dalampasigan ng Sabang', kind: 'challenge', objectives: [{ id: 'd', kind: 'photograph', text: 'Kunan ang mga bangka sa Sabang Beach', tag: 'sabang_beach' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 6 na Piso', what: 'piso', count: 6 }] },
    { id: 'bilis', title: 'Mabilis na Bangkero', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 6 na minuto', seconds: 360 }] },
  ],
  onObjective: (id, missionId) => {
    if (missionId === 'main' && id === 'arrive') {
      toast('info', 'Nasa kweba ka na!', 'Ibalik ang tulay sa unahan para makarating sa puno ng balete. Kausapin ang Kapre, saka hanapin ang mga alitaptap sa tabi ng lawa at kunan sila.');
    }
    if (missionId === 'pilyo' && id === 'saging') {
      setFlag('unggoy_bumaba');
      toast('unlock', 'Bumaba si Pilyo!', 'Bumaba ang unggoy para sa saging... at nabitawan niya ang litrato ni Ranger Joy sa paanan ng bato!');
    }
    if (id === 'gift') {
      removeTag('kapre_roots');
      toast('unlock', 'Ngumiti ang Kapre!', '"Salamat, bata. Hinila ko na ang mga ugat. Malaya na rin ako."');
    }
  },
};

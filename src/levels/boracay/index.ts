/**
 * World 7 — Boracay Sunset (Salamin / Mirror lens). From the beach resort,
 * restore the cliff deck around the ridge (gap 1) to reach White Beach. At
 * noon the tide is high; Ate Joy's sunset postcard brings the sunset and the
 * low tide. Restore the stone path over the washed-out channel (gap 2) to
 * Willy's Rock, climb it on the lifeguard tower's stairs placed mirrored, take
 * the viewpoint trail's old photo kept there, and restore the trail's gully
 * bridge (gap 3) up to the viewpoint and the portal. See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import { PAL } from '@/art/palette';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import { useGame } from '@/store/gameStore';
import { setPeriod } from '@/game/timeWeather';
import type { LevelDef, PlaceDef } from '../types';
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildPalm } from '@/models/nature';
import { buildKarstTower } from '@/models/palawan';
import * as S from '@/art/shapes';
import { SANDBAR, buildBoracay, stageCauseway, stageDeck, stageGully, stageSunset } from './world';
import { ALLEY, DECK, GULLY, HILL, PUKA, RIDGE, ROW_Z, SEA, TOWER_LIFT, TRAIL, bH, boracayTerrain, trailY } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, bH(x, z) + h, z];
const O = NPC_OUTFITS;
const EYE = 1.62;
const VIEW_X = -91;

// ---------- Gaps ----------
const VIEW_DECK = { pos: [DECK.xE, DECK.y + EYE, DECK.zN] as [number, number, number], yaw: Math.PI / 2, pitch: -0.1 };
const VIEW_PATH = { pos: [SANDBAR.x, SANDBAR.top + EYE, -0.5] as [number, number, number], yaw: 0, pitch: -0.15 };
const VIEW_GULLY = { pos: [VIEW_X, trailY(VIEW_X) + EYE, TRAIL.z] as [number, number, number], yaw: Math.PI / 2, pitch: -0.1 };
const POSTER_DECK: PosterDef = { id: 'bora-deck', title: 'Lumang Larawan: Ang Deck ng Resort', position: [48.43, bH(48.5, 14) + 1.75, 14], yaw: -Math.PI / 2, stage: stageDeck, shot: VIEW_DECK, range: 20 };
const POSTER_PATH: PosterDef = { id: 'bora-landas', title: "Lumang Larawan: Daan papuntang Willy's Rock", position: [14, bH(14, 36) + 1.75, 35.93], yaw: Math.PI, stage: stageCauseway, shot: VIEW_PATH, range: 16 };
const POSTER_GULLY: PosterDef = { id: 'bora-trail', title: 'Lumang Larawan: Ang Trail sa Burol', position: [8, 6.1 + 1.75, -42.43], yaw: 0, stage: stageGully, shot: VIEW_GULLY, range: 16 };
const POSTER_SUNSET: PosterDef = { id: 'postcard-sunset', title: 'Postcard: Paglubog ng Araw', position: [-14, bH(-14, 30) + 1.75, 30.07], yaw: 0, stage: stageSunset, shot: { pos: [0, 1.6, 1], yaw: 0, pitch: -0.12 }, range: 12, lighting: 'sunset', source: 'poster' };

const gaps: GapDef[] = [
  { id: 'deck', title: 'Deck ng Resort', box: { min: [DECK.gap0, SEA.floor, DECK.zN - DECK.w / 2], max: [DECK.gap1, DECK.y + 1, DECK.zN + DECK.w / 2] }, poster: POSTER_DECK, view: VIEW_DECK },
  { id: 'landas', title: "Daan papuntang Willy's Rock", box: { min: [SANDBAR.x - SANDBAR.w / 2, SEA.floor, SANDBAR.gap1], max: [SANDBAR.x + SANDBAR.w / 2, SANDBAR.top + 0.3, SANDBAR.gap0] }, poster: POSTER_PATH, view: VIEW_PATH },
  { id: 'trail', title: 'Tulay sa Trail', box: { min: [GULLY.x0, -2, TRAIL.z - TRAIL.w / 2], max: [GULLY.x1, trailY((GULLY.x0 + GULLY.x1) / 2) + 0.5, TRAIL.z + TRAIL.w / 2] }, poster: POSTER_GULLY, view: VIEW_GULLY },
];

const VIEWPOINT: [number, number, number] = [HILL.x1 - 6, HILL.h + 0.3, HILL.z0 + 4];
const places: PlaceDef[] = [
  { id: 'resort', name: 'Puting Buhangin Resort', icon: 'house', pos: g(80, 46, 8), desc: 'Dito ka nagsisimula', view: g(80, 70, 8) },
  { id: 'poster_deck', name: 'Lumang Larawan: Deck', icon: 'photo', pos: g(48.5, 14, 4.2), desc: '[E] Kunin ang lumang larawan ng deck' },
  { id: 'gap_deck', name: 'Puwang: Deck ng Resort', icon: 'slot', pos: [(DECK.gap0 + DECK.gap1) / 2, DECK.y + 3, DECK.zN] },
  { id: 'white_beach', name: 'White Beach', icon: 'water', pos: g(-20, 24, 5), view: g(-10, 52, 5) },
  { id: 'tindahan', name: 'Tindahan ni Ate Joy', icon: 'shop', pos: g(-22, 36, 6.5) },
  { id: 'postcard', name: 'Postcard Stand', icon: 'photo', pos: g(-14, 30, 4.2), desc: '[E] Kunin ang postcard ng paglubog ng araw' },
  { id: 'tower', name: 'Lifeguard Tower', icon: 'viewpoint', pos: [-3, 9, 19], minor: true },
  { id: 'poster_landas', name: "Postcard: Daan papuntang Willy's Rock", icon: 'photo', pos: g(14, 36, 4.2), desc: '[E] Kunin ito; ilagay sa kumikinang na puwang sa sandbar' },
  { id: 'sandbar', name: 'Sandbar', icon: 'nature', pos: [0, 3, 2], desc: 'Lumilitaw kapag mababa ang tubig (low tide)' },
  { id: 'gap_landas', name: "Puwang: Daan sa Willy's Rock", icon: 'slot', pos: [SANDBAR.x, 2.5, (SANDBAR.gap0 + SANDBAR.gap1) / 2] },
  { id: 'isla', name: "Willy's Rock", icon: 'viewpoint', pos: [8, 15, -38], desc: 'Sa paanan, kunan ang lifeguard tower; piliin ang Salamin (C), baliktarin at ilagay ang hagdan sa kumikinang na marka para makaakyat.', view: [0, 5, 14] },
  { id: 'poster_trail', name: 'Lumang Larawan: Trail', icon: 'photo', pos: [8, 10.2, -42.5], desc: '[E] Kunin ang lumang larawan ng trail' },
  { id: 'trail', name: 'Trail sa Burol', icon: 'climb', pos: [TRAIL.xs[0], 5, TRAIL.z], desc: 'Papunta sa viewpoint' },
  { id: 'gap_trail', name: 'Puwang: Tulay sa Trail', icon: 'slot', pos: [(GULLY.x0 + GULLY.x1) / 2, trailY(-98) + 3, TRAIL.z] },
  { id: 'viewpoint', name: 'Viewpoint', icon: 'viewpoint', pos: [VIEWPOINT[0], VIEWPOINT[1] + 5, VIEWPOINT[2]], desc: 'Tanaw ang buong White Beach', view: [-52, 5, 16], travel: [HILL.x1 - 8, HILL.h + 0.4, HILL.z0 + 14] },
  { id: 'lolo_ben', name: 'Kubo ni Lolo Ben', icon: 'house', pos: g(-56, 52, 6), minor: true },
  { id: 'hilera', name: 'Mga Resort at Kainan', icon: 'shop', pos: g(-16, ROW_Z, 9), desc: 'Hilera ng mga resort at kainan sa tabing-dagat', view: g(-16, 30, 3) },
  { id: 'merkado', name: 'Plaza Bilihan', icon: 'market', pos: g(ALLEY.x, (ALLEY.z0 + ALLEY.z1) / 2, 6), desc: 'Eskinita ng mga tindahan at pasalubong', view: g(ALLEY.x, ALLEY.z0 - 4, 2.6) },
  { id: 'puka', name: 'Puka Beach', icon: 'water', pos: g((PUKA.x0 + PUKA.x1) / 2, 20, 5), desc: 'Tahimik na dalampasigan ng mga kabibe', view: g(-70, 18, 3) },
  { id: 'tide_pools', name: 'Mga Alimango at Bituin-dagat', icon: 'nature', pos: [-108, 3, 10.5], desc: 'Sa mababaw na Puka Beach; kunan ang mga bituin-dagat kapag low tide', minor: true },
  { id: 'paraw_dagat', name: 'Mga Paraw sa Dagat', icon: 'boat', pos: [-60, 7, -30], desc: 'Naglalayag sa harap ng White Beach', minor: true },
];

const NPCS: NpcDef[] = [
  {
    id: 'lorna',
    name: "Ma'am Lorna (Resort)",
    outfit: { ...O.alingNena, shirt: 0x2bc4b4, pants: 0xffffff },
    pos: g(76, 44, 0.4),
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Welcome sa resort!', 'Sira ang deck papunta sa White Beach...'],
    interact: { prompt: "Kausapin si Ma'am Lorna", line: 'Welcome!' },
    talk: [
      { id: 'done', done: ['main:deck'], line: 'Buo na ang deck! Enjoy sa White Beach!', marker: null },
      { id: 'start', line: 'Sira ang deck sa paligid ng bato papunta sa White Beach. May lumang litrato nito sa beach bar. Ilagay mo kung saan ito kinunan!' },
    ],
  },
  {
    id: 'joy',
    name: 'Ate Joy',
    outfit: { ...O.alingNena, shirt: 0xff7aa8, pants: 0xffc93c },
    pos: g(-17, 31, 0),
    yaw: Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Postcard, suki! Pinakamagandang sunset sa buong mundo!', 'Kapag lumubog ang araw, bumababa ang tubig.'],
    interact: { prompt: 'Kausapin si Ate Joy', line: 'Postcard?', dialogue: 'joy' },
    talk: [
      { id: 'done', done: ['main:tide'], line: 'Ang ganda ng sunset, ano? Mababa na ang tubig!', marker: null },
      { id: 'start', dialogue: 'joy' },
    ],
  },
  {
    id: 'paolo',
    name: 'Kuya Paolo (Lifeguard)',
    outfit: { ...O.tourist2, shirt: PAL.jeepRed, shirtTrim: PAL.jeepYellow, pants: PAL.jeepYellow, hat: 'cap', hatColor: PAL.jeepRed },
    pos: g(10, 30, 0),
    yaw: Math.PI,
    routine: { kind: 'path', points: [[10, 30], [16, 32], [10, 34]], speed: 0.8, pause: 3 },
    nameTag: true,
    chatter: ['Bawal lumangoy kapag high tide!', 'Pababa ang hagdan ng tower ko pakaliwa... baliktarin mo kaya?'],
    interact: { prompt: 'Kausapin si Kuya Paolo', line: 'Ingat sa alon!' },
    talk: [
      { id: 'done', done: ['main:landas'], line: "Galing! Ngayon, paakyat sa Willy's Rock. Baliktarin mo ang hagdan ng tower (Salamin lens)!", marker: null },
      { id: 'tide', done: ['main:tide'], line: "Inanod ng alon ang gitna ng daan papunta sa Willy's Rock. May lumang litrato nito sa stand ko!", marker: '!' },
    ],
  },
  {
    id: 'ben',
    name: 'Lolo Ben (Gumagawa ng Paraw)',
    outfit: { ...O.kutsero, shirt: 0xe8d8b0, hair: 0xdddddd, hat: 'salakot' },
    pos: g(-52, 50, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang paraw, apo, ang pinakamabilis na bangka sa alon.', 'Ako ang gumawa ng mga paraw sa dalampasigan.'],
    interact: { prompt: 'Kausapin si Lolo Ben', line: 'O, apo!' },
    talk: [
      { id: 'all-done', done: ['paraw', 'takipsilim'], line: 'Ang paraw sa takipsilim... parang noong kabataan ko. Salamat, apo.', marker: null },
      { id: 'sunset-show', done: ['takipsilim:kuha'], notDone: ['takipsilim'], line: 'Nakunan mo ang paraw sa takipsilim? Patingin, apo! (Hawakan ang litrato.)', marker: '?' },
      { id: 'sunset', done: ['paraw'], notDone: ['takipsilim'], line: 'Ang ganda! Pero ang pinakamaganda, apo, ang paraw na naglalayag habang lumulubog ang araw. Kunan mo kapag hapon na!', track: 'takipsilim', marker: '!' },
      { id: 'paraw-show', done: ['paraw:kuha'], notDone: ['paraw'], line: 'Nakunan mo ang paraw ko? Patingin, apo! (Hawakan ang litrato.)', marker: '?' },
      { id: 'ask', line: 'Malabo na ang mata ko, apo. Puwede mo bang kunan ang mga paraw ko sa dalampasigan at ipakita sa akin?', track: 'paraw' },
    ],
  },
  {
    id: 'mila',
    name: 'Ate Mila (Marine Volunteer)',
    outfit: { ...O.tourist2, shirt: 0x2bc4b4, pants: 0x2f6fdb, hat: 'cap', hatColor: 0xffffff },
    pos: g(-104, 17, 0),
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Huwag pong pulutin ang mga kabibe at bituin-dagat!', 'Sa mababaw na Puka Beach, makikita ang mga alimango at bituin-dagat kapag low tide.'],
    interact: { prompt: 'Kausapin si Ate Mila', line: 'Hello!' },
    talk: [
      { id: 'done', done: ['bituin'], line: 'Salamat! Ilalagay ko ang mga litrato mo sa bilang namin ng mga bituin-dagat.', marker: null },
      { id: 'ask', line: 'Binibilang namin ang mga bituin-dagat sa mababaw na Puka Beach. Hanapin ang mga alimango at bituin-dagat sa kanlurang dulo; kunan ng litrato ang tatlong bituin-dagat kapag low tide, huwag pulutin!', track: 'bituin', marker: '!' },
    ],
  },
  { id: 'vendor-1', name: 'Aling Cora (Pasalubong)', outfit: { ...O.alingNena, shirt: 0xffc93c }, pos: g(ALLEY.x - 2.2, ALLEY.z0 + 11, 0), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Puka shell, suki! Pasalubong!', 'Mura lang ang kuwintas!'] },
  { id: 'vendor-2', ambient: true, name: 'Tindero', outfit: { ...O.kutsero, shirt: 0xff7aa8, hat: 'none' }, pos: g(ALLEY.x + 2.2, ALLEY.z0 + 23, 0), yaw: -Math.PI / 2, routine: { kind: 'idle' }, chatter: ['Mangga! Saging!', 'Calamansi juice dito!'] },
  { id: 'singer', ambient: true, name: 'Kumakanta', outfit: { ...O.tourist2, shirt: 0xe85a4a, hat: 'none' }, pos: g(0, ROW_Z - 5, 0.4), yaw: Math.PI, routine: { kind: 'idle', emote: 'wave' }, chatter: ['♪ Sa Boracay, sa ilalim ng buwan... ♪', 'Request po kayo!'] },
  { id: 'kid-sand', ambient: true, name: 'Bata', outfit: { ...O.kid1, shirt: 0xffc93c }, pos: g(-13.5, 21, 0), yaw: Math.PI / 2, routine: { kind: 'sit' }, chatter: ['Ang laki ng kastilyo ko!'] },
  { id: 'stroller-0', ambient: true, name: 'Turista', outfit: { ...O.tourist, shirt: 0x9fd3f0, hat: 'cap', hatColor: 0xff7aa8 }, pos: g(-50, 46, 0), yaw: -Math.PI / 2, routine: { kind: 'path', points: [[-50, 46], [20, 46]], speed: 1, pause: 3 }, chatter: ['Ang ganda ng buhangin, parang harina!'] },
  ...[0, 1, 2].map((i): NpcDef => ({ id: `tourist-${i}`, name: 'Turista', outfit: { ...O.tourist, shirt: [0xff7aa8, 0x2bc4b4, 0xffc93c][i], hat: 'cap', hatColor: 0xffffff }, pos: g(-40 + i * 12, 26 + (i % 2) * 4, 0), yaw: Math.PI * (i % 2), routine: { kind: 'idle', emote: i === 1 ? 'snap' : undefined } })),
  { id: 'guide', name: 'Kuya Nonoy (Viewpoint)', outfit: { ...O.kutsero, shirt: 0x2f8a5a, hat: 'cap', hatColor: 0x2f8a5a }, pos: [HILL.x1 - 12, HILL.h, HILL.z0 + 8], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ang ganda ng tanawin, ano?', 'Kita mo ang buong White Beach dito!'] },
];

const LIFE: LifeDef[] = [
  { kind: 'crab', behavior: 'wander', count: 6, area: [-20, 14, 16] },
  { kind: 'crab', behavior: 'wander', count: 5, area: [-108, 16, 14] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-26, bH(-26, 34), 34]], tags: ['askal'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-96, bH(-96, 20), 20]], tags: ['askal'] },
  // Seagulls and terns over the sea.
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, -20, 40], y: 16, tints: [0xffffff, 0xe8e8e8], tags: ['seagull', 'tern'] },
  { kind: 'bird', behavior: 'flock', count: 5, area: [-100, -6, 24], y: 10, tints: [0xffffff], tags: ['seagull', 'tern'] },
  // Colorful fish: leaping, and swimming just under the surface in the deep water off the sandbar.
  { kind: 'fish', behavior: 'jump', count: 4, area: [-30, -20, 30], y: SEA.y },
  { kind: 'fish', behavior: 'swim', count: 6, area: [-30, -8, 16], y: SEA.yLow - 0.3, tints: [0xff8a3d, 0x3ab8ff, 0xffd23c, 0xff4f6d], tags: ['isda', 'colorful_fish'] },
  { kind: 'chicken', behavior: 'wander', count: 4, area: [-56, 58, 6] },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 30, on: ['grass', 'grassDark'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'shell', density: 6, on: ['sand', 'wetSand'] },
  // Puka Beach: a beach of shells.
  { kind: 'shell', density: 40, on: ['sand', 'wetSand'], where: (x) => x < PUKA.x1, colors: [0xffffff, 0xf4ead2, 0xffd8c8] },
  { kind: 'flower', density: 5, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
];

/** Past the edges: the island's jungle hills inland (south), rocky green headlands at both ends. */
function midground(b: ModelBuilder) {
  const r = rng(717);
  // The land continues inland (a slab level with the terrain's edge), palms standing on it, green hills behind.
  const LAND_Y = 2;
  b.box(300, 6, 70, { color: 0x6aa84a, r: 0 }, { pos: [0, LAND_Y - 3, 170] });
  for (let i = 0; i < 16; i++) b.at({ pos: [-140 + i * 18 + r() * 6, LAND_Y, 142 + r() * 28] }, () => buildPalm(b, 8 + r() * 3, i + 900));
  for (let i = 0; i < 6; i++) b.add(S.sphere(26 + r() * 8, 16, 8), { color: [0x4f8a3e, 0x5e9a4a][i % 2] }, { pos: [-130 + i * 52, LAND_Y - 4, 195 + r() * 12], scale: [1, 0.55, 0.8] });
  for (const [x, z, h] of [[-170, -20, 18], [-160, 30, 24], [170, -10, 16], [165, 40, 22]] as const) b.at({ pos: [x, SEA.y - 1, z] }, () => buildKarstTower(b, h, Math.abs(x + z), 1.6));
}

const scenery: SceneryDef = {
  center: [0, 20],
  sea: { y: SEA.y },
  ridges: [{ dist: 300, arc: [Math.PI * 0.05, Math.PI * 0.95], height: [16, 34], color: 0x5e9a4a, haze: 0.45, style: 'hills', seed: 81 }],
  islands: [
    { pos: [-160, -260], r: 40, h: 30 },
    { pos: [120, -300], r: 30, h: 22 },
    { pos: [20, -380], r: 50, h: 34, color: 0x4f8a3e },
  ],
  boats: { center: [0, -140], radius: 90, count: 4 },
  midground,
};

export const boracay: LevelDef = {
  id: 'boracay',
  name: 'Boracay Sunset',
  places,
  gaps,
  welcome: {
    title: 'Boracay',
    subtitle: 'White Beach · Aklan',
    about: "Ang Boracay ay sikat sa puting buhangin na parang harina at sa magandang paglubog ng araw. Sa White Beach: mga resort at kainan na may ilaw, ang Plaza Bilihan, mga paraw na naglalayag, at sa kanluran ang tahimik na Puka Beach na may mga tide pool. Bumababa ang tubig kapag hapon na. Sira ang deck ng resort, mataas ang tubig, at inanod ng alon ang daan papunta sa Willy's Rock!",
    goal: 'Ibalik ang deck, pababain ang tubig gamit ang postcard ng sunset, umakyat sa Willy\'s Rock, at sundan ang trail papunta sa viewpoint.',
    steps: ['Kunin ang lumang larawan ng deck sa beach bar at ilagay ito sa kumikinang na bilog.', "Kunin ang postcard ng sunset ni Ate Joy at ilagay: bababa ang tubig.", 'M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['resort', 'white_beach', 'hilera', 'merkado', 'isla', 'puka', 'viewpoint'],
  },
  // Close enough to photograph from the beach (30–60 m), west of Willy's Rock.
  sailboats: { center: [-60, -30], rx: 40, rz: 13, count: 4, sunsetTag: 'paraw_takipsilim' },
  // Lola's Orasan by Lolo Ben's kubo: skip to the next part of the day (the sunset comes back).
  orasan: g(-50, 56, 0),
  surf: { x0: -136, x1: 135, fromZ: -2, toZ: 22 },
  footprints: ['sand', 'wetSand'],
  lighting: 'noon',
  spawn: { pos: [84, bH(84, 60) + 0.4, 60], yaw: Math.PI / 2 + 0.6 },
  build: buildBoracay,
  terrain: boracayTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['waves', 'birds', 'crowd', 'wind'],
  lenses: ['mirror'],
  goal: { pos: [HILL.x1 - 4, HILL.h + 0.15, HILL.z0 + 14], radius: 2.2 },
  tarsiSpot: [30, 0.2, 50],
  sunsetTide: true,
  walls: [
    { min: [136, -20, -95], max: [144, 90, 140] },
    { min: [-144, -20, -95], max: [-136, 90, 140] },
    { min: [-144, -20, 131], max: [144, 90, 140] },
  ],
  fluids: [{ kind: 'water', min: [-140, -95], max: [140, 12], y: SEA.y, yLow: SEA.yLow, lowFlag: 'lowtide', hazard: true, swim: false }],
  checkpoints: [
    { pos: [20, 0.2, 16], radius: 4, yaw: Math.PI / 2 },
    { pos: [2, -0.1, -18], radius: 4, yaw: 0 },
    { pos: [-91, trailY(-91) + 0.2, TRAIL.z], radius: 3, yaw: Math.PI / 2 },
  ],
  onStart: () => {
    setPeriod('tanghali');
    useGame.getState().setLightPreset('noon');
  },
  posters: [POSTER_DECK, POSTER_SUNSET, POSTER_PATH, POSTER_GULLY],
  signs: [
    { text: 'Puting Buhangin Resort', pos: [80, bH(80, 40) + 2.6, 39.9], yaw: 0, w: 4, h: 0.8, bg: '#2bc4b4', fg: '#ffffff', both: true },
    { text: 'White Beach', sub: '← Viewpoint Trail', pos: [-40, bH(-40, 46) + 2.4, 47.2], yaw: 0, w: 3, h: 0.8, style: 'board', bg: '#8a6a3a', fg: '#ffffff', both: true },
    { text: 'Viewpoint Trail', pos: [TRAIL.xs[0] + 2, trailY(TRAIL.xs[0]) + 2.2, TRAIL.z + 3], yaw: -Math.PI / 2, w: 2.8, h: 0.6, style: 'board', bg: '#2f8a5a', fg: '#ffffff', both: true },
    // The beachfront row (original names), on each building's front above the balcony.
    ...([['Casa Alon', -44, '#2bc4b4'], ['Sea Breeze Inn', -30, '#ff7aa8'], ['Kainan sa Buhangin', -16, '#e8a020'], ['Sunset Café', 0, '#2f6fdb'], ['Bahay Ihawan', 14, '#e85a4a']] as const).map(([text, x, bg]) => ({ text, pos: [x, bH(x, ROW_Z) + 3.1, ROW_Z - 4.55] as [number, number, number], yaw: Math.PI, w: 3.6, h: 0.7, bg, fg: '#ffffff' })),
    { text: 'Plaza Bilihan', sub: 'Pasalubong · Kainan · Souvenir', pos: [ALLEY.x, bH(ALLEY.x, ALLEY.z0) + 4.3, ALLEY.z0 - 0.35], yaw: Math.PI, w: 4.6, h: 0.9, bg: '#e8a020', fg: '#ffffff', both: true },
    { text: 'Puka Beach', sub: 'Tahimik · Huwag pulutin ang kabibe', pos: [-78, bH(-78, 22) + 2, 22], yaw: Math.PI / 2, w: 2.8, h: 0.7, style: 'board', bg: '#2bc4b4', fg: '#ffffff', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-30, 44, 0.3) },
    { id: 'p2', kind: 'piso', pos: [-3, 6.2 + TOWER_LIFT, 19] },
    { id: 'p3', kind: 'piso', pos: [0, 0.0, -4] },
    { id: 'p4', kind: 'piso', pos: [-8, 0.0, -24] },
    { id: 'p5', kind: 'piso', pos: g(100, 44, 0.3) },
    { id: 'p6', kind: 'piso', pos: [-120, HILL.h + 0.3, 100] },
    { id: 'orb', kind: 'liwanag', pos: [8.5, 6.4, -36] },
    { id: 'film', kind: 'film', pos: g(70, 52, 0.3) },
    { id: 'p7', kind: 'piso', pos: g(ALLEY.x, ALLEY.z1 - 4, 0.3) },
    { id: 'p8', kind: 'piso', pos: g(-118, 18, 0.3) },
    { id: 'p9', kind: 'piso', pos: g(-102, 10.8, 0.3) },
    { id: 'orb2', kind: 'liwanag', pos: g(-132, 22, 0.6) },
    { id: 'film2', kind: 'film', pos: g(ALLEY.x + 1.5, ALLEY.z0 + 3, 0.3) },
  ],
  hints: [
    'Ang lumang larawan ng deck ay nasa beach bar ng resort.',
    'Mataas ang tubig ngayong tanghali. Ang postcard ni Ate Joy ay kuha noong paglubog ng araw... subukan mong ilagay!',
    'Paakyat pakaliwa ang hagdan ng tower, pero ang daan sa isla ay nasa kanan. Gamitin ang Salamin lens (C) para baliktarin ito!',
    'Ang mga tide pool sa Puka Beach ay nasa ilalim ng tubig kapag high tide. Hintayin ang low tide (hapon, o ang postcard ng sunset).',
    'Gusto ni Lolo Ben ng litrato ng paraw na naglalayag sa dagat habang hapon (sunset). Kunan mula sa dalampasigan kapag lumulubog na ang araw.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Diwata ng Alon',
      kind: 'main',
      desc: 'Abutin ang Liwanag Portal sa viewpoint ng burol.',
      objectives: [
        { id: 'deck', kind: 'flag', text: 'Ibalik ang sirang deck ng resort', flag: 'gap:deck', at: 'gap_deck', from: 'poster_deck', subject: 'Deck', hints: ['Ang deck ay paikot sa batong naghihiwalay sa resort at sa White Beach.', 'Ang lumang larawan ay nasa beach bar ng resort.', 'Lakarin ang deck hanggang sa kanto, tumayo sa kumikinang na bilog, at ilagay.'] },
        { id: 'tide', kind: 'flag', text: 'Pababain ang tubig: ilagay ang postcard ng paglubog ng araw', flag: 'lowtide', at: 'sandbar', from: 'postcard', subject: 'Sunset', hints: ['Si Ate Joy ay may tindahan sa White Beach.', 'Kunin ang postcard ng sunset sa stand niya (E).', 'Humarap sa dagat at ilagay ang postcard.'] },
        { id: 'landas', kind: 'flag', text: "Ilagay ang postcard para buuin ang daan papuntang Willy's Rock", flag: 'gap:landas', at: 'gap_landas', from: 'poster_landas', subject: 'Daan', hints: ['May malalim na puwang sa sandbar papuntang Willy’s Rock.', 'Kunin ang postcard na “Daan papuntang Willy’s Rock” sa stand ni Kuya Paolo malapit sa lifeguard tower (E).', 'Piliin ang postcard, tumayo sa kumikinang na marka sa puwang at mag-click para ilagay. Kapag berde ang frame, tama ang puwesto.'] },
        { id: 'cross', kind: 'reach', text: "Tumawid papunta sa Willy's Rock", zone: { pos: [2, 0, -20], radius: 5 }, at: 'isla' },
        { id: 'climb', kind: 'reach', text: "Umakyat sa Willy's Rock gamit ang salaming hagdan", zone: { pos: [8, 6.5, -35], radius: 3 }, at: 'isla', hints: ['Hanapin ang lifeguard tower sa paanan ng Willy’s Rock; gagamitin ang larawan nito bilang hagdan.', 'Mula sa harap ng bato, itaas ang camera at kunan ang lifeguard tower.', 'Piliin ang Salamin lens (C) para baliktarin ang hagdan. Ilagay ito sa kumikinang na marka sa paanan ng bato; mag-click kapag berde ang frame, saka akyatin.'] },
        { id: 'trail', kind: 'flag', text: 'Ibalik ang tulay sa trail ng burol', flag: 'gap:trail', at: 'gap_trail', from: 'poster_trail', subject: 'Tulay', hints: ['Ang trail ay nasa kanlurang dulo ng White Beach.', "Ang lumang larawan ng trail ay nasa tuktok ng Willy's Rock.", 'Umakyat sa trail hanggang sa bangin, tumayo sa kumikinang na bilog, at ilagay.'] },
        { id: 'view', kind: 'reach', text: 'Makarating sa viewpoint', zone: { pos: VIEWPOINT, radius: 5 }, at: 'viewpoint' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa viewpoint' },
      ],
    },
    {
      id: 'paraw',
      title: 'Ang mga Paraw ni Lolo Ben',
      kind: 'side',
      desc: 'Kunan ang mga paraw na bangka at ipakita kay Lolo Ben.',
      reward: { piso: 100 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang isang paraw sa dalampasigan', tag: 'paraw', at: 'white_beach' },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Lolo Ben ang litrato', npc: 'ben', tag: 'paraw', at: 'lolo_ben', subject: 'Paraw' },
      ],
    },
    {
      id: 'takipsilim',
      title: 'Paraw sa Takipsilim',
      kind: 'side',
      desc: 'Gusto ni Lolo Ben ng litrato ng paraw na naglalayag habang lumulubog ang araw.',
      reward: { piso: 100 },
      objectives: [
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang isang paraw na naglalayag sa dagat, sa hapon (sunset)', tag: 'paraw_takipsilim', at: 'paraw_dagat', after: 'paraw:bigay', hints: ['Naglalayag ang mga paraw sa dagat sa harap ng White Beach.', 'Kailangang hapon na: ilagay ang postcard ng sunset, o hintaying lumubog ang araw.', 'Tumayo sa dalampasigan, humarap sa dagat, at kunan ang isang paraw na naglalayag.'] },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Lolo Ben ang litrato', npc: 'ben', tag: 'paraw_takipsilim', after: 'takipsilim:kuha' },
      ],
    },
    {
      id: 'bituin',
      title: 'Mga Bituin sa Dagat',
      kind: 'side',
      desc: 'Hanapin ang mababaw na dalampasigan sa kanlurang dulo ng Puka Beach. Kunan ng litrato ang 3 bituin-dagat; makikita rin doon ang mga alimango. Lumilitaw ang mga ito kapag low tide.',
      reward: { piso: 120 },
      objectives: [{ id: 'kuha', kind: 'photograph', text: 'Kunan ang 3 bituin-dagat sa Puka Beach kapag low tide', tag: 'starfish', count: 3, at: 'tide_pools', hints: ['Pumunta sa mababaw na bahagi ng Puka Beach, sa kanlurang dulo ng White Beach. Hanapin ang mga alimango at bituin-dagat.', 'Kung walang bituin-dagat, hintayin ang low tide o kunin at ilagay ang postcard ng paglubog ng araw sa stand ni Ate Joy.', 'Kunan ng litrato ang tatlong bituin-dagat; huwag silang pulutin.'] }],
    },
    { id: 'merkado', title: 'Ilaw ng Plaza Bilihan', kind: 'challenge', objectives: [{ id: 'm', kind: 'photograph', text: 'Kunan ang eskinita ng Plaza Bilihan', tag: 'merkado' }] },
    { id: 'pukaKuha', title: 'Tahimik na Puka', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Kunan ang Puka Beach', tag: 'puka_beach' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'bilis', title: 'Habol sa Sunset', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 6 na minuto', seconds: 360 }] },
  ],
};
void RIDGE;

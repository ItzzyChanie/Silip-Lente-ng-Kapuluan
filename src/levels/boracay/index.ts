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
import { SANDBAR, buildBoracay, stageCauseway, stageDeck, stageGully, stageSunset } from './world';
import { DECK, GULLY, HILL, RIDGE, SEA, TRAIL, bH, boracayTerrain, trailY } from './terrain';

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
  { id: 'poster_landas', name: "Lumang Larawan: Daan sa Willy's Rock", icon: 'photo', pos: g(14, 36, 4.2), desc: '[E] Kunin ang lumang larawan' },
  { id: 'sandbar', name: 'Sandbar', icon: 'nature', pos: [0, 3, 2], desc: 'Lumilitaw kapag mababa ang tubig (low tide)' },
  { id: 'gap_landas', name: "Puwang: Daan sa Willy's Rock", icon: 'slot', pos: [SANDBAR.x, 2.5, (SANDBAR.gap0 + SANDBAR.gap1) / 2] },
  { id: 'isla', name: "Willy's Rock", icon: 'viewpoint', pos: [8, 15, -38], desc: 'Umakyat gamit ang Salamin lens', view: [0, 5, 14] },
  { id: 'poster_trail', name: 'Lumang Larawan: Trail', icon: 'photo', pos: [8, 10.2, -42.5], desc: '[E] Kunin ang lumang larawan ng trail' },
  { id: 'trail', name: 'Trail sa Burol', icon: 'climb', pos: [TRAIL.xs[0], 5, TRAIL.z], desc: 'Papunta sa viewpoint' },
  { id: 'gap_trail', name: 'Puwang: Tulay sa Trail', icon: 'slot', pos: [(GULLY.x0 + GULLY.x1) / 2, trailY(-98) + 3, TRAIL.z] },
  { id: 'viewpoint', name: 'Viewpoint', icon: 'viewpoint', pos: [VIEWPOINT[0], VIEWPOINT[1] + 5, VIEWPOINT[2]], desc: 'Tanaw ang buong White Beach', travel: [HILL.x1 - 8, HILL.h + 0.4, HILL.z0 + 14] },
  { id: 'lolo_ben', name: 'Kubo ni Lolo Ben', icon: 'house', pos: g(-56, 52, 6), minor: true },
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
      { id: 'done', done: ['paraw'], line: 'Ang ganda! Ipapakita ko ito sa mga apo ko.', marker: null },
      { id: 'ask', line: 'Malabo na ang mata ko, apo. Puwede mo bang kunan ang mga paraw ko sa dalampasigan at ipakita sa akin?', track: 'paraw' },
    ],
  },
  ...[0, 1, 2].map((i): NpcDef => ({ id: `tourist-${i}`, name: 'Turista', outfit: { ...O.tourist, shirt: [0xff7aa8, 0x2bc4b4, 0xffc93c][i], hat: 'cap', hatColor: 0xffffff }, pos: g(-40 + i * 12, 26 + (i % 2) * 4, 0), yaw: Math.PI * (i % 2), routine: { kind: 'idle', emote: i === 1 ? 'snap' : undefined } })),
  { id: 'guide', name: 'Kuya Nonoy (Viewpoint)', outfit: { ...O.kutsero, shirt: 0x2f8a5a, hat: 'cap', hatColor: 0x2f8a5a }, pos: [HILL.x1 - 12, HILL.h, HILL.z0 + 8], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ang ganda ng tanawin, ano?', 'Kita mo ang buong White Beach dito!'] },
];

const LIFE: LifeDef[] = [
  { kind: 'crab', behavior: 'wander', count: 6, area: [-20, 14, 16] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-26, bH(-26, 34), 34]], tags: ['askal'] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, -20, 40], y: 20 },
  { kind: 'fish', behavior: 'jump', count: 4, area: [-30, -20, 30], y: SEA.y },
  { kind: 'chicken', behavior: 'wander', count: 4, area: [-56, 58, 6] },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 30, on: ['grass', 'grassDark'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'shell', density: 6, on: ['sand', 'wetSand'] },
  { kind: 'flower', density: 5, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
];

const scenery: SceneryDef = {
  center: [0, 20],
  sea: { y: SEA.y },
  ridges: [{ dist: 300, arc: [Math.PI * 0.05, Math.PI * 0.95], height: [16, 34], color: 0x5e9a4a, haze: 0.45, style: 'hills', seed: 81 }],
  islands: [
    { pos: [-160, -260], r: 40, h: 30 },
    { pos: [120, -300], r: 30, h: 22 },
    { pos: [20, -380], r: 50, h: 34, color: 0x4f8a3e },
  ],
  boats: { center: [0, -120], radius: 90, count: 4 },
};

export const boracay: LevelDef = {
  id: 'boracay',
  name: 'Boracay Sunset',
  places,
  gaps,
  welcome: {
    title: 'Boracay',
    subtitle: 'White Beach · Aklan',
    about: "Ang Boracay ay sikat sa puting buhangin at magandang paglubog ng araw. Sira ang deck ng resort, mataas ang tubig, at inanod ng alon ang daan papunta sa Willy's Rock!",
    goal: 'Ibalik ang deck, pababain ang tubig gamit ang postcard ng sunset, umakyat sa Willy\'s Rock, at sundan ang trail papunta sa viewpoint.',
    steps: ['Kunin ang lumang larawan ng deck sa beach bar at ilagay ito sa kumikinang na bilog.', "Kunin ang postcard ng sunset ni Ate Joy at ilagay: bababa ang tubig.", 'M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['resort', 'white_beach', 'isla', 'viewpoint'],
  },
  lighting: 'noon',
  spawn: { pos: [84, bH(84, 60) + 0.4, 60], yaw: Math.PI / 2 + 0.6 },
  build: buildBoracay,
  terrain: boracayTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['waves', 'birds'],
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
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-30, 44, 0.3) },
    { id: 'p2', kind: 'piso', pos: [-3, 6.2, 19] },
    { id: 'p3', kind: 'piso', pos: [0, 0.0, -4] },
    { id: 'p4', kind: 'piso', pos: [-8, 0.0, -24] },
    { id: 'p5', kind: 'piso', pos: g(100, 44, 0.3) },
    { id: 'p6', kind: 'piso', pos: [-120, HILL.h + 0.3, 100] },
    { id: 'orb', kind: 'liwanag', pos: [8.5, 6.4, -36] },
    { id: 'film', kind: 'film', pos: g(70, 52, 0.3) },
  ],
  hints: [
    'Ang lumang larawan ng deck ay nasa beach bar ng resort.',
    'Mataas ang tubig ngayong tanghali. Ang postcard ni Ate Joy ay kuha noong paglubog ng araw... subukan mong ilagay!',
    'Paakyat pakaliwa ang hagdan ng tower, pero ang daan sa isla ay nasa kanan. Gamitin ang Salamin lens (C) para baliktarin ito!',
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
        { id: 'landas', kind: 'flag', text: "Ibalik ang daan papuntang Willy's Rock", flag: 'gap:landas', at: 'gap_landas', from: 'poster_landas', subject: 'Daan', hints: ['Lumitaw na ang sandbar, pero may malalim na bahagi.', 'Ang lumang larawan ay nasa stand ni Kuya Paolo malapit sa tower.', 'Tumayo sa kumikinang na bilog sa sandbar at ilagay.'] },
        { id: 'cross', kind: 'reach', text: "Tumawid papunta sa Willy's Rock", zone: { pos: [2, 0, -20], radius: 5 }, at: 'isla' },
        { id: 'climb', kind: 'reach', text: "Umakyat sa Willy's Rock (Salamin lens)", zone: { pos: [8, 6.5, -35], radius: 3 }, at: 'isla', hints: ['Kasing-taas ng gitna ng bato ang hagdan ng lifeguard tower.', 'Kunan ang tower nang diretso mula sa harap.', 'Gamitin ang Salamin lens (C) para baliktarin ang hagdan, at ilagay sa harap ng bato.'] },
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
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'bilis', title: 'Habol sa Sunset', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 6 na minuto', seconds: 360 }] },
  ],
};
void RIDGE;

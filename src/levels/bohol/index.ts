/**
 * World 3 — Chocolate Hills, Bohol (Zoom lens). Tarsi's home. Cross the river
 * on Ranger Liza's toy bridge blown up 3× with the Zoom lens, restore the
 * Tarsier Sanctuary boardwalk over the ravine (gap 1) to save the first baby
 * tarsier, restore the middle of the big hill's stairway (gap 2) to reach the
 * viewing deck, the second tarsier and the Liwanag Portal. Side: the boulder cave.
 * See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import type { LevelDef, PlaceDef } from '../types';
import { buildBohol, HILL_GAP, hillFootY, hillStepZ, stageBoardwalk, stageHillStairs, TABLE } from './world';
import { BIG_HILL, BOARDWALK, CHURCH, CREEK, CROSSING, DECK_Y, GARDEN, HILL_STAIRS, JUNCTION, LOG_TABLE, MAHOGANY, RAVINE, RAVINE_WATER, RIVER_LINE, WATER_Y, boholTerrain, hH } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, hH(x, z) + h, z];
const O = NPC_OUTFITS;
const RANGER = { ...O.tourist2, shirt: 0x2fae66, shirtTrim: 0x5e3a24, pants: 0x5e4a36, hat: 'cap' as const, hatColor: 0x2fae66 };

// ---------- Gaps ----------
const VIEW_BOARDWALK = { pos: [BOARDWALK.gap1 + 10, BOARDWALK.y + 1.55 + 0.07, BOARDWALK.z] as [number, number, number], yaw: Math.PI / 2, pitch: -0.08 };
const STAND = 22;
const VIEW_HAGDAN = { pos: [HILL_STAIRS.x, hillFootY() + (STAND + 1) * HILL_STAIRS.stepH + 1.55, hillStepZ(STAND)] as [number, number, number], yaw: 0, pitch: 0.42 };
const POSTER_BOARDWALK: PosterDef = { id: 'bohol-boardwalk', title: 'Lumang Larawan: Ang Boardwalk', position: [BOARDWALK.x1 + 8, hH(BOARDWALK.x1 + 8, BOARDWALK.z + 4) + 1.85, BOARDWALK.z + 3.93], yaw: Math.PI, stage: stageBoardwalk, shot: VIEW_BOARDWALK, range: 32 };
const POSTER_HAGDAN: PosterDef = { id: 'bohol-hagdan', title: 'Postcard: Ang Hagdan sa Chocolate Hills', position: [HILL_STAIRS.x + 4.53, hH(HILL_STAIRS.x + 4.6, HILL_STAIRS.z0 + 3) + 1.85, HILL_STAIRS.z0 + 3], yaw: -Math.PI / 2, stage: stageHillStairs, shot: VIEW_HAGDAN, range: 16 };

const gaps: GapDef[] = [
  { id: 'boardwalk', title: 'Boardwalk sa Bangin', box: { min: [BOARDWALK.gap0, BOARDWALK.y - 1.5, BOARDWALK.z - 1.1], max: [BOARDWALK.gap1, BOARDWALK.y + 0.6, BOARDWALK.z + 1.1] }, poster: POSTER_BOARDWALK, view: VIEW_BOARDWALK },
  { id: 'hagdan', title: 'Hagdan ng Chocolate Hills', box: { min: [HILL_STAIRS.x - HILL_STAIRS.w / 2, hillFootY(), hillStepZ(HILL_GAP.to) - 0.17], max: [HILL_STAIRS.x + HILL_STAIRS.w / 2, hillFootY() + (HILL_GAP.to + 1) * HILL_STAIRS.stepH, hillStepZ(HILL_GAP.from) + 0.17] }, poster: POSTER_HAGDAN, view: VIEW_HAGDAN },
];

const places: PlaceDef[] = [
  { id: 'ranger', name: 'Ranger Station', icon: 'house', pos: g(TABLE.x + 16, TABLE.z + 4, 8), desc: 'Si Ranger Liza ang bahala sa mga tarsier' },
  { id: 'table', name: 'Laruang Tulay (sa mesa)', icon: 'photo', pos: g(TABLE.x, TABLE.z, 3.6), desc: 'Kunan gamit ang Zoom lens (scroll = 3×)!', view: g(TABLE.x + 4, TABLE.z + 6, 2.5) },
  { id: 'tawiran', name: 'Tawiran sa Ilog', icon: 'slot', pos: [CROSSING.x, 3, (CROSSING.zS + CROSSING.zN) / 2], desc: 'Walang tulay! Gawing higante ang laruang tulay.' },
  { id: 'ilog', name: 'Ilog Loboc', icon: 'water', pos: [-30, 1, 44], desc: 'Matarik ang pampang' },
  { id: 'sanctuary', name: 'Tarsier Sanctuary', icon: 'nature', pos: g(BOARDWALK.x1 + 10, BOARDWALK.z - 6, 6), desc: 'Shh... mahiyain ang mga tarsier', view: g(BOARDWALK.x1 + 18, BOARDWALK.z + 8, 3) },
  { id: 'poster_boardwalk', name: 'Lumang Larawan: Boardwalk', icon: 'photo', pos: g(BOARDWALK.x1 + 8, BOARDWALK.z + 4, 4.2), desc: '[E] Kunin ang lumang larawan ni Ranger Liza' },
  { id: 'gap_boardwalk', name: 'Puwang: Boardwalk sa Bangin', icon: 'slot', pos: [(BOARDWALK.gap0 + BOARDWALK.gap1) / 2, BOARDWALK.y + 3, BOARDWALK.z] },
  { id: 'tarsier1', name: 'Batang Tarsier #1', icon: 'npc', pos: g(-98, -18, 4.5), minor: true },
  { id: 'chocolate_hills', name: 'Chocolate Hills Complex', icon: 'nature', pos: [BIG_HILL.x, DECK_Y + 8, BIG_HILL.z], desc: 'Ang pinakamataas na burol, may viewing deck', view: g(20, -40, 6) },
  { id: 'poster_hagdan', name: 'Postcard: Hagdan', icon: 'photo', pos: g(HILL_STAIRS.x + 4.6, HILL_STAIRS.z0 + 3, 4.2), desc: '[E] Kunin ang postcard ng hagdan' },
  { id: 'gap_hagdan', name: 'Puwang: Hagdan', icon: 'slot', pos: [HILL_STAIRS.x, hillFootY() + 14, hillStepZ(45)] },
  { id: 'deck', name: 'Viewing Deck', icon: 'viewpoint', pos: [BIG_HILL.x, DECK_Y + 4, BIG_HILL.z], desc: 'Tanaw ang daan-daang Chocolate Hills', travel: [BIG_HILL.x + 2, DECK_Y + 0.4, BIG_HILL.z + 2] },
  { id: 'mahogany', name: 'Mahogany Forest Road', icon: 'nature', pos: g(70, MAHOGANY.z, 14), desc: 'Daan sa ilalim ng matataas na mahogany', view: g(MAHOGANY.x0 + 2, MAHOGANY.z, 2) },
  { id: 'paruparo', name: 'Butterfly Garden', icon: 'nature', pos: g(GARDEN.x, GARDEN.z, 6), desc: 'Hardin ng mga paru-paro' },
  { id: 'troso', name: 'Maliit na Troso ng Mahogany', icon: 'photo', pos: g(LOG_TABLE.x, LOG_TABLE.z, 3), desc: 'Kunan gamit ang Zoom 3×!' },
  { id: 'sapa', name: 'Puwang: Sapa sa Mahogany Road', icon: 'slot', pos: g(CREEK.x, MAHOGANY.z, 3), desc: 'Inanod ang tulay na troso' },
  { id: 'simbahan_bato', name: 'Simbahang Bato (Baclayon-style)', icon: 'church', pos: g(CHURCH.x, CHURCH.z, 16), desc: 'Isa sa pinakamatandang simbahan sa Pilipinas', view: g(CREEK.x - 6, MAHOGANY.z + 6, 4) },
  { id: 'loboc', name: 'Loboc Floating Restaurant', icon: 'boat', pos: [-24, WATER_Y + 6, 43.5], desc: 'Kainan na lumulutang sa ilog' },
  { id: 'kweba', name: 'Kweba', icon: 'fort', pos: g(60, -12, 9), desc: 'Nakaharang ang malaking bato' },
];

const NPCS: NpcDef[] = [
  {
    id: 'liza',
    name: 'Ranger Liza',
    outfit: RANGER,
    pos: g(TABLE.x + 3, TABLE.z - 1, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Shh... mahiyain ang mga tarsier.', "Ang laruan kong tulay, gawa ko 'yan!"],
    interact: { prompt: 'Kausapin si Ranger Liza', line: 'Mabuhay!', dialogue: 'liza-bohol' },
    talk: [
      { id: 'done', done: ['main:t2'], line: 'Ligtas na ang mga batang tarsier! Salamat, salamat!', marker: null, reward: { piso: 60 } },
      { id: 'next', done: ['main:tulay'], line: 'Galing! Ngayon, ang boardwalk sa Tarsier Sanctuary, at ang hagdan sa Chocolate Hills.', marker: null },
    ],
  },
  { id: 'vendor', name: 'Aling Mila (Pasalubong)', outfit: { ...O.alingNena, shirt: 0xffc93c }, pos: g(CROSSING.x - 12, CROSSING.zS + 20, 0), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Peanut kisses! Kalamay!', 'Pasalubong mula Bohol!'] },
  { id: 'guide', name: 'Kuya Jun-jun (Sanctuary)', outfit: RANGER, pos: g(BOARDWALK.x1 + 11, BOARDWALK.z - 2, 0), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Bawal ang flash sa mga tarsier!', 'Nawala ang gitna ng boardwalk sa bagyo...'] },
  {
    id: 'bining',
    name: 'Ate Bining (Butterfly Garden)',
    outfit: { ...O.alingNena, shirt: 0xff7aa8 },
    pos: g(GARDEN.x + 9.5, GARDEN.z + 3, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Ang ganda ng mga paru-paro, ano?', 'Tinangay ng sapa ang tulay na troso papunta sa simbahan.'],
    interact: { prompt: 'Kausapin si Ate Bining', line: 'Hello!' },
    talk: [
      { id: 'done', done: ['simbahan'], line: 'Nakarating ka sa simbahan! Ang galing ng Zoom lens mo.', marker: null },
      { id: 'abot', done: ['simbahan:abot'], notDone: ['simbahan'], line: 'Nasa simbahan ka na! Kunan mo ang lumang simbahang bato.', marker: null },
      { id: 'troso', done: ['simbahan:troso'], notDone: ['simbahan:abot'], line: 'Ang laki na ng troso! Tumawid ka na sa sapa papunta sa simbahan.', marker: null },
      { id: 'ask', line: 'Inanod ng sapa ang tulay na troso papunta sa lumang simbahan. Pero may maliit na troso ng mahogany sa tabi ng daan... kunan mo gamit ang Zoom sa 3×, baka lumaki!', track: 'simbahan' },
    ],
  },
  { id: 'doming', name: 'Mang Doming (Sakristan)', outfit: { ...O.kutsero, shirt: 0xf4ead2, hat: 'none' }, pos: g(CHURCH.x - 12, CHURCH.z + 3, 0), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Itinayo ang simbahang ito noong panahon ng Espanyol.', 'Coral stone ang mga pader nito.'] },
  { id: 'singer', name: 'Kumakanta sa Balsa', outfit: { ...O.tourist2, shirt: 0xffc93c }, pos: [-24, WATER_Y + 0.6, 44.5], yaw: Math.PI, routine: { kind: 'idle', emote: 'wave' }, nameTag: true, chatter: ['♪ Bayan ko... ♪', 'Kain tayo sa balsa!'] },
  { id: 'tourist', name: 'Turista', outfit: { ...O.tourist, hat: 'cap', hatColor: 0xffffff }, pos: [BIG_HILL.x - 3, DECK_Y, BIG_HILL.z + 3], yaw: 0, routine: { kind: 'idle', emote: 'snap' } },
];

const LIFE: LifeDef[] = [
  { kind: 'carabao', behavior: 'wander', count: 1, area: [40, 90, 10], speed: 0.25, tags: ['kalabaw', 'carabao'] },
  { kind: 'goat', behavior: 'wander', count: 3, area: [-20, 80, 12] },
  { kind: 'chicken', behavior: 'wander', count: 5, area: [40, 64, 6] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [-90, -10, 20], y: 14 },
  { kind: 'egret', behavior: 'wander', count: 3, area: [-20, 56, 10] },
  { kind: 'frog', behavior: 'jump', count: 3, area: [-60, 0, 8], y: RAVINE_WATER },
  { kind: 'fish', behavior: 'jump', count: 3, area: [0, 44, 30], y: WATER_Y },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 50, on: ['grass', 'grassDark', 'dryGrass'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'fern', density: 10, on: ['grassDark', 'dirt'], where: (x) => x < -40 },
  { kind: 'mushroom', density: 3, on: ['grassDark'] },
  { kind: 'flower', density: 6, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
  { kind: 'leaves', density: 6, on: ['grassDark', 'dirt'], where: (x) => x < -40 },
  { kind: 'reed', density: 8, on: ['riverbed'] },
];

const scenery: SceneryDef = {
  center: [0, -20],
  ridges: [
    { dist: 300, arc: [-Math.PI, Math.PI], height: [12, 22], color: 0x8a7a4a, haze: 0.45, style: 'hills', seed: 51 },
    { dist: 440, arc: [-Math.PI, Math.PI], height: [30, 60], color: 0x5a7a5a, haze: 0.6, style: 'hills', seed: 53 },
  ],
};

export const bohol: LevelDef = {
  id: 'bohol',
  name: 'Chocolate Hills',
  places,
  gaps,
  welcome: {
    title: 'Chocolate Hills',
    subtitle: 'Tahanan ni Tarsi · Bohol',
    about: 'Ang Chocolate Hills ng Bohol ay daan-daang burol na kulay tsokolate kapag tag-araw, at dito nakatira ang mga tarsier, ang mga pinakamaliit na unggoy na may malalaking mata. May balsang kainan sa Ilog Loboc, daan sa ilalim ng mahogany, hardin ng paru-paro, at lumang simbahang bato. Dalawang batang tarsier ang naiwan sa kabila ng mga nawawalang daan!',
    goal: 'Tumawid sa ilog gamit ang higanteng laruang tulay, ibalik ang boardwalk at ang hagdan, at iligtas ang mga batang tarsier.',
    steps: ['Kunan ang laruang tulay sa mesa ni Ranger Liza gamit ang Zoom lens sa 3× (scroll habang nakataas ang kamera).', 'Ilagay ito sa pampang ng ilog: lalaki ito nang 3 beses!', 'Sundan ang ilaw. M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['table', 'sanctuary', 'chocolate_hills', 'deck', 'mahogany', 'simbahan_bato'],
  },
  lighting: 'noon',
  spawn: { pos: [CROSSING.x, hH(CROSSING.x, 120) + 0.4, 120], yaw: 0 },
  build: buildBohol,
  terrain: boholTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['birds', 'insects', 'jungle', 'river'],
  rivers: [
    { line: RIVER_LINE, width: 14, surface: () => WATER_Y, ground: hH, junctions: [JUNCTION] },
    { line: RAVINE.line, width: 8, surface: () => RAVINE_WATER, ground: hH, junctions: [JUNCTION] },
    // The creek by the stone church: fast water (no swimming), level with the river.
    { line: [[CREEK.x, CREEK.z0], [CREEK.x, CREEK.z1]], width: CREEK.w - 1, surface: () => WATER_Y, ground: hH, swim: false },
  ],
  lenses: ['zoom'],
  goal: { pos: [BIG_HILL.x + 3, DECK_Y + 0.15, BIG_HILL.z + 3], radius: 2.2 },
  tarsiSpot: [70, hH(70, 60) + 0.2, 60],
  walls: [
    { min: [156, -20, -175], max: [164, 90, 155] },
    { min: [-164, -20, -175], max: [-156, 90, 155] },
    { min: [-164, -20, -175], max: [164, 90, -167] },
    { min: [-164, -20, 146], max: [164, 90, 155] },
  ],
  posters: [POSTER_BOARDWALK, POSTER_HAGDAN],
  signs: [
    { text: 'Tarsier Sanctuary', sub: 'Shh... bawal ang ingay', pos: [BOARDWALK.x1 + 10, hH(BOARDWALK.x1 + 10, BOARDWALK.z - 6) + 3.2, BOARDWALK.z - 4.6], yaw: 0, w: 3.4, h: 0.9, bg: '#2f8a5a', fg: '#ffffff' },
    { text: 'Chocolate Hills Complex', pos: [HILL_STAIRS.x - 5, hH(HILL_STAIRS.x - 5, HILL_STAIRS.z0 + 4) + 2.4, HILL_STAIRS.z0 + 4], yaw: 0, w: 4.4, h: 0.7, style: 'board', bg: '#8a5a3a', fg: '#ffffff', both: true },
    { text: 'Ranger Station', pos: [TABLE.x + 16, hH(TABLE.x + 16, TABLE.z + 4) + 4.6, TABLE.z + 1.6], yaw: 0, w: 3, h: 0.6, bg: '#2fae66', fg: '#ffffff' },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-10, 100, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(30, 20, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-90, 10, 0.3) },
    { id: 'p4', kind: 'piso', pos: g(10, -46, 0.3) },
    { id: 'p5', kind: 'piso', pos: [BIG_HILL.x - 4, DECK_Y + 0.3, BIG_HILL.z - 2] },
    { id: 'p6', kind: 'piso', pos: g(66, -2, 0.3) },
    { id: 'orb', kind: 'liwanag', pos: g(-112, -26, 0.5) },
    { id: 'film', kind: 'film', pos: g(4, 110, 0.3) },
    { id: 'p7', kind: 'piso', pos: g(80, MAHOGANY.z, 0.3) },
    { id: 'p8', kind: 'piso', pos: g(CHURCH.x - 10, CHURCH.z - 8, 0.3) },
    { id: 'orb2', kind: 'liwanag', pos: g(GARDEN.x, GARDEN.z, 0.6) },
  ],
  hints: [
    'Walang tulay sa ilog! Kunan ang laruang tulay sa mesa ni Ranger Liza gamit ang Zoom lens sa 3×, tapos ilagay sa pampang.',
    'Ang lumang larawan ng boardwalk ay nasa stand sa tabi ng kiosk ng Tarsier Sanctuary.',
    'Ang postcard ng hagdan ay nasa paanan ng burol.',
    'Walang tulay sa sapa papunta sa simbahang bato? Kunan ang maliit na troso ng mahogany sa Zoom 3× (mula sa dulo nito) at ilagay sa gilid ng sapa.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Iligtas ang mga Tarsier',
      kind: 'main',
      desc: 'Dalawang batang tarsier ang na-stranded. Tulungan si Ranger Liza!',
      objectives: [
        { id: 'tulay', kind: 'placeInZone', text: 'Gawing higanteng tulay sa ilog ang laruang tulay (Zoom 3×)', tag: 'toy_bridge', zone: { pos: [CROSSING.x, 0.5, (CROSSING.zS + CROSSING.zN) / 2], radius: 5 }, at: 'tawiran', from: 'table', subject: 'Laruang Tulay', hints: ['Ang laruang tulay ay nasa mesa ni Ranger Liza, malapit sa ilog.', 'Itaas ang kamera, i-scroll hanggang 3×, at kunan ang laruan nang malapitan.', 'Tumayo sa gilid ng pampang, humarap sa ilog, at ilagay ang litrato: lalaki ito!'] },
        { id: 'boardwalk', kind: 'flag', text: 'Ibalik ang boardwalk sa bangin ng Tarsier Sanctuary', flag: 'gap:boardwalk', at: 'gap_boardwalk', from: 'poster_boardwalk', subject: 'Boardwalk', hints: ['Nasa kanluran ang Tarsier Sanctuary.', 'May lumang larawan ng boardwalk sa stand sa tabi ng kiosk.', 'Maglakad sa boardwalk hanggang sa sira, tumayo sa kumikinang na bilog, at ilagay.'] },
        { id: 't1', kind: 'reach', text: 'Iligtas ang batang tarsier sa gubat', zone: { pos: g(-98, -18, 1.5), radius: 3 }, at: 'tarsier1' },
        { id: 'hagdan', kind: 'flag', text: 'Ibalik ang gitna ng hagdan ng Chocolate Hills', flag: 'gap:hagdan', at: 'gap_hagdan', from: 'poster_hagdan', subject: 'Hagdan', hints: ['Ang malaking burol ay nasa hilaga.', 'Ang postcard ay nasa stand sa paanan ng hagdan.', 'Umakyat hanggang sa kumikinang na bilog sa hagdan, humarap pataas, at ilagay.'] },
        { id: 't2', kind: 'reach', text: 'Iligtas ang batang tarsier sa viewing deck', zone: { pos: [BIG_HILL.x - 3, DECK_Y + 0.5, BIG_HILL.z - 3], radius: 3 }, at: 'deck' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa viewing deck' },
      ],
    },
    {
      id: 'kweba',
      title: 'Ang Kweba',
      kind: 'side',
      desc: 'May isa pang tarsier sa kweba na nakaharangan ng bato. Burahin ang bato gamit ang litrato ng kawalan!',
      reward: { piso: 120 },
      objectives: [
        { id: 'bato', kind: 'placeInZone', text: 'Alisin ang batong nakaharang sa kweba (ilagay ang litrato ng kawalan)', zone: { pos: g(60, -6.4, 1.5), radius: 1.8 }, at: 'kweba', subject: 'kawalan (para mabura ang bato)' },
        { id: 't3', kind: 'reach', text: 'Iligtas ang tarsier sa kweba', zone: { pos: g(60, -15, 0.6), radius: 2.4 } },
      ],
    },
    {
      id: 'simbahan',
      title: 'Ang Simbahang Bato',
      kind: 'side',
      desc: 'Tinangay ng sapa ang tulay na troso papunta sa lumang simbahang bato. Gumawa ng bagong tulay!',
      reward: { piso: 120 },
      objectives: [
        { id: 'troso', kind: 'placeInZone', text: 'Kunan ang maliit na troso ng mahogany sa Zoom 3× at ilagay ito sa sapa', tag: 'mahogany_log', zone: { pos: [CREEK.x, hH(CREEK.x - 4, MAHOGANY.z) + 0.3, MAHOGANY.z], radius: 3.5 }, at: 'sapa', from: 'troso', subject: 'Troso ng Mahogany', hints: ['Ang sapa ay nasa dulo ng Mahogany Forest Road.', 'Ang maliit na troso ay nasa tabi ng daan, malapit sa Butterfly Garden. Tumayo sa dulo nito, humarap sa kahabaan nito, i-zoom sa 3× at kunan.', 'Sa gilid ng sapa, humarap sa kabila at ilagay: lalaki ang troso nang 3 beses!'] },
        { id: 'abot', kind: 'reach', text: 'Makarating sa simbahang bato', zone: { pos: [CHURCH.x - 12, hH(CHURCH.x - 12, CHURCH.z) + 0.5, CHURCH.z], radius: 5 }, at: 'simbahan_bato' },
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang simbahang bato', tag: 'baclayon_church', at: 'simbahan_bato' },
      ],
    },
    {
      id: 'kamaganak',
      title: 'Ang mga Kamag-anak ni Tarsi',
      kind: 'side',
      desc: 'Tatlong kamag-anak ni Tarsi ang nagtatago sa mga puno: sa gubat, sa daang mahogany, at sa bakuran ng simbahan.',
      reward: { piso: 100 },
      objectives: [{ id: 'tatlo', kind: 'photograph', text: 'Kunan ang tatlong kamag-anak ni Tarsi', tag: 'tarsier_relative', count: 3 }],
    },
    { id: 'paruparo', title: 'Paru-paro', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Kunan ang Butterfly Garden', tag: 'butterfly_garden' }] },
    { id: 'loboc', title: 'Kainan sa Ilog', kind: 'challenge', objectives: [{ id: 'l', kind: 'photograph', text: 'Kunan ang Loboc floating restaurant', tag: 'floating_restaurant' }] },
    { id: 'mahogany', title: 'Lagusan ng Mahogany', kind: 'challenge', objectives: [{ id: 'm', kind: 'photograph', text: 'Kunan ang daan sa ilalim ng mga mahogany', tag: 'mahogany' }] },
    { id: 'higante', title: 'Higante!', kind: 'challenge', objectives: [{ id: 'g', kind: 'placeScaled', text: 'Maglagay ng litrato na 2.5× o mas malaki', min: 2.5 }] },
    { id: 'maliit', title: 'Maliit na Mundo', kind: 'challenge', objectives: [{ id: 's', kind: 'placeScaled', text: 'Maglagay ng litrato na 0.5× o mas maliit', max: 0.5 }] },
    { id: 'burol', title: 'Mga Burol', kind: 'challenge', objectives: [{ id: 'b', kind: 'photograph', text: 'Kunan ang Chocolate Hills mula sa viewing deck', tag: 'chocolate_hill' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
  ],
};

/**
 * World 5 — Bulkang Mayon (timed escape). The volcano is erupting and the
 * barangay must reach the evacuation center: the church on the hill. Restore
 * the bridge the lahar swept away (gap 1) and the road to Cagsawa the lava
 * buried (gap 2), ask the Nuno sa Punso for permission ("Tabi-tabi po") before
 * photographing the Cagsawa belfry for Lola Iska, then restore the middle of
 * the church stairway (gap 3) and bring her the photo. See terrain.ts / world.ts.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import { PAL } from '@/art/palette';
import type { NpcDef } from '@/characters/npcTypes';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LifeDef } from '@/life/Animals';
import type { LevelDef, PlaceDef } from '../types';
import { BRIDGE, buildMayon, stageBridge, stageCauseway, stageChurchStairs } from './world';
import { CAGSAWA, CHURCH_HILL, CROSSING, LAHAR_Y, LAVA, PUNSO, STAIRS, STAIRS_Z0, STAIR_GAP, TOP_Y, mH, mayonTerrain, stepZ } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, mH(x, z) + h, z];
const O = NPC_OUTFITS;
const EYE = 1.62;

// ---------- Gaps ----------
const VIEW_TULAY = { pos: [CROSSING.x, CROSSING.y + EYE, CROSSING.zS + 8] as [number, number, number], yaw: 0, pitch: -0.1 };
const VIEW_KALSADA = { pos: [0, LAVA.roadY + EYE, LAVA.z1 + 8] as [number, number, number], yaw: 0, pitch: -0.12 };
const STAND = STAIR_GAP.from - 8;
const VIEW_HAGDAN = { pos: [STAIRS.x, STAIRS.footY + (STAND + 1) * STAIRS.stepH + 1.55, stepZ(STAND)] as [number, number, number], yaw: 0, pitch: 0.36 };
const poster = (x: number, z: number) => [x - 0.07, mH(x, z) + 1.85, z] as [number, number, number];
const POSTER_TULAY: PosterDef = { id: 'mayon-tulay', title: 'Lumang Larawan: Ang Tulay sa Lahar Channel', position: poster(6.5, CROSSING.zS + 7), yaw: -Math.PI / 2, stage: stageBridge, shot: VIEW_TULAY, range: 34 };
const POSTER_KALSADA: PosterDef = { id: 'mayon-kalsada', title: 'Postcard: Ang Daan papuntang Cagsawa', position: poster(6.5, LAVA.z1 + 7), yaw: -Math.PI / 2, stage: stageCauseway, shot: VIEW_KALSADA, range: 30 };
const POSTER_HAGDAN: PosterDef = { id: 'mayon-hagdan', title: 'Lumang Larawan: Ang Hagdan ng Simbahan', position: poster(STAIRS.x + 5, STAIRS_Z0 + 4), yaw: -Math.PI / 2, stage: stageChurchStairs, shot: VIEW_HAGDAN, range: 16 };

const gaps: GapDef[] = [
  { id: 'tulay', title: 'Tulay sa Lahar Channel', box: { min: [CROSSING.x - BRIDGE.w / 2, LAHAR_Y, CROSSING.zN], max: [CROSSING.x + BRIDGE.w / 2, BRIDGE.y + 0.9, CROSSING.zS] }, poster: POSTER_TULAY, view: VIEW_TULAY },
  { id: 'kalsada', title: 'Kalsada papuntang Cagsawa', box: { min: [-4, LAVA.bed, LAVA.z0], max: [4, LAVA.roadY + 0.5, LAVA.z1] }, poster: POSTER_KALSADA, view: VIEW_KALSADA },
  { id: 'hagdan', title: 'Hagdan ng Simbahan', box: { min: [STAIRS.x - STAIRS.w / 2, STAIRS.footY, stepZ(STAIR_GAP.to) - 0.21], max: [STAIRS.x + STAIRS.w / 2, STAIRS.footY + (STAIR_GAP.to + 1) * STAIRS.stepH, stepZ(STAIR_GAP.from) + 0.21] }, poster: POSTER_HAGDAN, view: VIEW_HAGDAN },
];

const places: PlaceDef[] = [
  { id: 'baryo', name: 'Barangay Daraga', icon: 'house', pos: g(0, 124, 7), desc: 'Dito nagsisimula ang paglikas', view: g(0, 150, 6) },
  { id: 'brgy_hall', name: 'Barangay Hall', icon: 'hall', pos: g(-14, 124, 6), minor: true },
  { id: 'poster_tulay', name: 'Lumang Larawan: Tulay', icon: 'photo', pos: g(6.5, CROSSING.zS + 7, 4.2), desc: '[E] Kunin ang lumang larawan ng tulay' },
  { id: 'lahar', name: 'Lahar Channel', icon: 'water', pos: [-30, 3, 78], desc: 'Agos ng putik at bato mula sa bulkan. Huwag lumusong!' },
  { id: 'gap_tulay', name: 'Puwang: Tulay', icon: 'slot', pos: [CROSSING.x, BRIDGE.y + 3, (CROSSING.zN + CROSSING.zS) / 2] },
  { id: 'poster_kalsada', name: 'Postcard: Kalsada', icon: 'photo', pos: g(6.5, LAVA.z1 + 7, 4.2), desc: '[E] Kunin ang postcard ng kalsada' },
  { id: 'lava', name: 'Daloy ng Lava', icon: 'star', pos: [-40, 4, (LAVA.z0 + LAVA.z1) / 2], desc: 'Mainit! Huwag tumapak.' },
  { id: 'gap_kalsada', name: 'Puwang: Kalsada', icon: 'slot', pos: [0, LAVA.roadY + 3, (LAVA.z0 + LAVA.z1) / 2] },
  { id: 'cagsawa', name: 'Cagsawa Ruins', icon: 'fort', pos: g(CAGSAWA.x, CAGSAWA.z, 19), desc: 'Ang kampanaryo ng lumang simbahan (1814)', view: g(4, -2, 4) },
  { id: 'punso', name: 'Punso ng Nuno', icon: 'nature', pos: g(PUNSO.x, PUNSO.z, 3.2), desc: 'Magsabi ng Tabi-tabi po (E) bago kunan!' },
  { id: 'poster_hagdan', name: 'Lumang Larawan: Hagdan', icon: 'photo', pos: g(STAIRS.x + 5, STAIRS_Z0 + 4, 4.2), desc: '[E] Kunin ang lumang larawan ng hagdan' },
  { id: 'gap_hagdan', name: 'Puwang: Hagdan', icon: 'slot', pos: [STAIRS.x, STAIRS.footY + 10, stepZ(28)] },
  { id: 'simbahan', name: 'Simbahan sa Burol (Evacuation Center)', icon: 'hall', pos: [CHURCH_HILL.x, TOP_Y + 14, CHURCH_HILL.z - 6], desc: 'Ligtas na lugar para sa lahat', view: g(20, -60, 8), travel: [CHURCH_HILL.x + 4, TOP_Y + 0.4, CHURCH_HILL.z + 12] },
];

const LOLA = { ...O.alingNena, shirt: 0xe8d8f0, hair: 0xdddddd, hairStyle: 'bun' as const };
const NPCS: NpcDef[] = [
  {
    id: 'celso',
    name: 'Kapitan Celso',
    outfit: { ...O.mangKanor, shirt: 0xff8a3d, hat: 'cap', hatColor: 0x2b2b30 },
    pos: g(5, 122, 0),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Bilisan natin! Umaagos na ang lava!', 'Sa simbahan sa burol tayo lahat!'],
    interact: { prompt: 'Kausapin si Kapitan Celso', line: 'Takbo na!', dialogue: 'celso' },
    talk: [
      { id: 'done', done: ['main:hagdan'], line: 'Nakarating ang lahat sa simbahan! Salamat, iho!', marker: null, reward: { piso: 60 } },
      { id: 'tulay', done: ['main:tulay'], line: 'Buo na ang tulay! Sunod, ang kalsada papuntang Cagsawa.', marker: null },
    ],
  },
  { id: 'tanod', name: 'Tanod Berto', outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'cap', hatColor: 0x2f6fdb }, pos: g(-8, LAVA.z1 + 6, 0), yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ingat! Mainit ang lava!', 'May postcard ng kalsada sa stand diyan.'] },
  {
    id: 'iska',
    name: 'Lola Iska',
    outfit: LOLA,
    pos: [CHURCH_HILL.x + 4, TOP_Y, CHURCH_HILL.z + 4],
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang kampanaryo ng Cagsawa... doon kami ikinasal ng lolo mo.', 'Sana may litrato ako ng Cagsawa bago umalis.'],
    interact: { prompt: 'Kausapin si Lola Iska', line: 'Apo, ligtas ka!' },
    talk: [{ id: 'done', done: ['main:lola'], line: 'Salamat sa litrato ng Cagsawa, apo. Iingatan ko ito.', marker: null }],
  },
  {
    id: 'nonoy',
    name: 'Nonoy',
    outfit: { ...O.kid1, shirt: 0x2fae66 },
    pos: [CHURCH_HILL.x - 5, TOP_Y, CHURCH_HILL.z + 10],
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Nasaan si Bantay?', 'Naiwan ang aso ko sa Cagsawa!'],
    interact: { prompt: 'Kausapin si Nonoy', line: 'Si Bantay ba?' },
    talk: [
      { id: 'done', done: ['aso:balita'], line: 'Ligtas si Bantay! Salamat, kuya!', marker: null },
      { id: 'found', done: ['aso:hanap'], line: 'Nakita mo si Bantay? Salamat! Susunduin siya ni Itay.', setFlag: 'aso_balita', marker: '!' },
      { id: 'ask', line: 'Kuya, naiwan si Bantay sa Cagsawa Ruins! Pakihanap naman siya.', track: 'aso' },
    ],
  },
  { id: 'pilar', name: 'Nars Pilar', outfit: { ...O.tourist, shirt: 0xffffff, shirtTrim: PAL.jeepRed, hat: 'none', hairStyle: 'bun' }, pos: [CHURCH_HILL.x - 6, TOP_Y, CHURCH_HILL.z + 12], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Dito! Ligtas dito!', 'May tubig at pagkain sa loob.'] },
  ...[0, 1, 2].map((i): NpcDef => ({ id: `evacuee-${i}`, name: 'Taga-baryo', outfit: { ...O.kutsero, shirt: [0xc9362e, 0xffc93c, 0x8aa0b8][i], hat: i === 1 ? 'salakot' : 'none' }, pos: [CHURCH_HILL.x + 8 - i * 3, TOP_Y, CHURCH_HILL.z + 14 - i], yaw: Math.PI * (i % 2), routine: { kind: 'idle', emote: i === 2 ? 'think' : undefined } })),
  { id: 'runner', name: 'Taga-baryo', outfit: { ...O.alingNena, shirt: 0x6a8a5a }, pos: g(-3, 118, 0), yaw: 0, routine: { kind: 'path', points: [[-3, 118], [-3, 100], [-3, 118]], speed: 1.2, pause: 3 } },
];

const LIFE: LifeDef[] = [
  { kind: 'chicken', behavior: 'wander', count: 6, area: [-20, 110, 10] },
  { kind: 'goat', behavior: 'wander', count: 3, area: [40, 130, 8] },
  { kind: 'carabao', behavior: 'wander', count: 1, area: [-50, 130, 6], speed: 0.25, tags: ['kalabaw', 'carabao'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[CAGSAWA.x + 6, mH(CAGSAWA.x + 6, CAGSAWA.z + 6), CAGSAWA.z + 6]], tags: ['askal', 'bantay'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[CHURCH_HILL.x + 2, TOP_Y, CHURCH_HILL.z + 16]], tags: ['askal'] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, 40, 40], y: 22 },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 40, on: ['grass', 'dryGrass'], maxSlope: 1.2, colors: [0xffffff, 0xe8d8a8] },
  { kind: 'flower', density: 4, on: ['grass'], colors: [0xffe066, 0xff7aa8, 0xffffff] },
  { kind: 'pebble', density: 8, on: ['gravel', 'rock'] },
];

const scenery: SceneryDef = {
  center: [0, -20],
  ridges: [
    { dist: 300, arc: [-Math.PI, Math.PI], height: [10, 22], color: 0x7a8a5a, haze: 0.45, style: 'hills', seed: 61 },
    { dist: 440, arc: [Math.PI * 0.1, Math.PI * 0.9], height: [24, 50], color: 0x5a7a6a, haze: 0.6, style: 'hills', seed: 63 },
  ],
  volcano: { pos: [-30, 0, -470], radius: 260, height: 300, smoke: true, glow: true },
};

export const mayon: LevelDef = {
  id: 'mayon',
  name: 'Bulkang Mayon',
  places,
  gaps,
  welcome: {
    title: 'Bulkang Mayon',
    subtitle: 'Ang Perpektong Bulkan · Albay',
    about: 'Ang Bulkang Mayon sa Albay ay kilala sa halos perpektong hugis nito. Pumuputok ito! Tinangay ng lahar ang tulay at tinabunan ng lava ang kalsada. Kailangang makarating ang lahat sa simbahan sa burol, ang evacuation center.',
    goal: 'Ibalik ang tulay, ang kalsada at ang hagdan gamit ang mga lumang litrato, at makarating sa simbahan sa burol.',
    steps: ['Kausapin si Kapitan Celso sa barangay.', 'Kunin ang lumang larawan sa stand, tumayo sa kumikinang na bilog, at ilagay.', 'Sa Cagsawa: Tabi-tabi po muna (E) sa punso bago kumuha ng litrato. M = Mapa, H = Gabay.'],
    landmarks: ['baryo', 'lahar', 'cagsawa', 'simbahan'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, mH(0, 140) + 0.4, 140], yaw: 0 },
  build: buildMayon,
  terrain: mayonTerrain,
  decor,
  scenery,
  life: LIFE,
  npcs: NPCS,
  ambience: ['birds', 'insects', 'river'],
  goal: { pos: [CHURCH_HILL.x + 8, TOP_Y + 0.15, CHURCH_HILL.z + 12], radius: 2.2 },
  tarsiSpot: g(-27, 110, 0.2),
  walls: [
    { min: [146, -20, -175], max: [154, 90, 165] },
    { min: [-154, -20, -175], max: [-146, 90, 165] },
    { min: [-154, -20, -175], max: [154, 90, -166] },
    { min: [-154, -20, 156], max: [154, 90, 165] },
  ],
  fluids: [
    { kind: 'lahar', min: [-160, 60], max: [160, 100], y: LAHAR_Y, hazard: true },
    { kind: 'lava', min: [-170, LAVA.z0], max: [170, LAVA.z1], y: LAVA.y, hazard: true },
  ],
  checkpoints: [
    { pos: g(0, CROSSING.zN - 6, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, LAVA.z0 - 6, 0.2), radius: 4, yaw: 0 },
    { pos: g(0, STAIRS_Z0 + 5, 0.2), radius: 4, yaw: 0 },
  ],
  nuno: { pos: g(PUNSO.x, PUNSO.z, 0.8) },
  posters: [POSTER_TULAY, POSTER_KALSADA, POSTER_HAGDAN],
  signs: [
    { text: 'Brgy. Daraga', sub: 'Evacuation: Simbahan sa Burol →', pos: [-4.2, mH(-4.2, 110) + 2.6, 110], yaw: 0, w: 3.4, h: 0.9, bg: '#2f6fdb', fg: '#ffffff', both: true },
    { text: 'Cagsawa Ruins', sub: '1814', pos: [CAGSAWA.x - 9, mH(CAGSAWA.x - 9, CAGSAWA.z + 8) + 1.5, CAGSAWA.z + 8.1], yaw: -0.6, w: 1.5, h: 0.6, style: 'board', bg: '#3a3a3a', fg: '#ffffff' },
    { text: 'Evacuation Center', pos: [STAIRS.x - 4, mH(STAIRS.x - 4, STAIRS_Z0 + 3) + 2.4, STAIRS_Z0 + 3], yaw: 0, w: 4, h: 0.7, style: 'board', bg: '#2fae66', fg: '#ffffff', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-24, 116, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(20, 50, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-20, 0, 0.3) },
    { id: 'p4', kind: 'piso', pos: g(CAGSAWA.x + 2, CAGSAWA.z + 8, 0.3) },
    { id: 'p5', kind: 'piso', pos: [CHURCH_HILL.x + 10, TOP_Y + 0.3, CHURCH_HILL.z] },
    { id: 'orb', kind: 'liwanag', pos: g(CAGSAWA.x + 14, CAGSAWA.z - 14, 0.5) },
    { id: 'film', kind: 'film', pos: g(10, 140, 0.3) },
  ],
  hints: [
    'Tinangay ng lahar ang tulay. Kunin ang lumang larawan sa stand sa tabi ng daan, tumayo sa kumikinang na bilog, at ilagay.',
    'Ang postcard ng kalsada ay nasa stand sa tabi ng tanod post, bago ang lava.',
    'May Nuno sa punso sa harap ng kampanaryo ng Cagsawa. Bago mo kunan, sabihin muna ang "Tabi-tabi po" (E)!',
  ],
  missions: [
    {
      id: 'main',
      title: 'Paglikas sa Mayon',
      kind: 'main',
      desc: 'Pumutok ang bulkan! Makarating sa simbahan sa burol (evacuation center).',
      timer: 720,
      objectives: [
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang tulay sa lahar channel', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Tulay', hints: ['Ang lahar channel ay nasa hilaga ng barangay.', 'May lumang larawan ng tulay sa stand sa tabi ng daan, bago ang channel.', 'Tumayo sa kumikinang na bilog, humarap sa channel, at ilagay ang litrato.'] },
        { id: 'kalsada', kind: 'flag', text: 'Ibalik ang kalsadang tinabunan ng lava', flag: 'gap:kalsada', at: 'gap_kalsada', from: 'poster_kalsada', subject: 'Kalsada', hints: ['Sundan ang kalsada pahilaga hanggang sa lava.', 'Ang postcard ay nasa stand sa tabi ng tanod post.', 'Tumayo sa kumikinang na bilog at ilagay ang postcard nang nakaharap sa lava.'] },
        { id: 'nuno', kind: 'flag', text: 'Magpaalam sa Nuno sa punso: "Tabi-tabi po"', flag: 'nuno_ok', at: 'punso', hints: ['Ang punso ay nasa harap ng kampanaryo ng Cagsawa.', 'Lumapit sa punso.', 'Pindutin ang E: "Tabi-tabi po!"'] },
        { id: 'cagsawa', kind: 'photograph', text: 'Kunan ang kampanaryo ng Cagsawa para kay Lola Iska', tag: 'cagsawa_ruins', at: 'cagsawa', subject: 'Cagsawa Ruins', hints: ['Ang Cagsawa Ruins ay nasa silangan ng kalsada.', 'Magpaalam muna sa Nuno sa punso!', 'Itaas ang kamera (right-click) at kunan ang kampanaryo.'] },
        { id: 'hagdan', kind: 'flag', text: 'Ibalik ang gitna ng hagdan ng simbahan', flag: 'gap:hagdan', at: 'gap_hagdan', from: 'poster_hagdan', subject: 'Hagdan', hints: ['Ang simbahan ay nasa burol sa dulo ng kalsada.', 'Ang lumang larawan ay nasa stand sa paanan ng hagdan.', 'Umakyat hanggang sa kumikinang na bilog sa hagdan, humarap pataas, at ilagay.'] },
        { id: 'lola', kind: 'deliver', text: 'Ibigay kay Lola Iska ang litrato ng Cagsawa', npc: 'iska', tag: 'cagsawa_ruins', subject: 'Cagsawa' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa simbahan' },
      ],
    },
    {
      id: 'aso',
      title: 'Si Bantay',
      kind: 'side',
      desc: 'Naiwan ni Nonoy ang aso niyang si Bantay sa Cagsawa Ruins.',
      reward: { piso: 80 },
      objectives: [
        { id: 'hanap', kind: 'reach', text: 'Hanapin si Bantay sa Cagsawa Ruins', zone: { pos: g(CAGSAWA.x + 6, CAGSAWA.z + 6, 0.5), radius: 3 }, at: 'cagsawa' },
        { id: 'balita', kind: 'flag', text: 'Sabihin kay Nonoy na ligtas si Bantay', flag: 'aso_balita', at: 'simbahan' },
      ],
    },
    { id: 'magalang', title: 'Magalang', kind: 'challenge', objectives: [{ id: 'm', kind: 'noFlag', text: 'Huwag galitin ang Nuno', flag: 'nuno_angry' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
    { id: 'bilis', title: 'Kidlat sa Bulkan', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 5 minuto', seconds: 300 }] },
  ],
};

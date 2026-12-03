/**
 * Vigan's people (present day), animals and tricycle traffic.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { Outfit } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { LifeDef } from '@/life/Animals';
import type { TrafficDef } from '@/life/Traffic';
import { DITCH, HILL, HILL_TOP, vH } from './terrain';

const O = NPC_OUTFITS;
const at = (x: number, z: number): [number, number, number] => [x, vH(x, z), z];
const TOURIST = (shirt: number, pants = 0x3a5a8a): Outfit => ({ ...O.kid1, shirt, pants, hat: 'cap', hatColor: 0xffffff, hairStyle: 'short' });

export const VIGAN_NPCS: NpcDef[] = [
  {
    id: 'ramon',
    name: 'Manong Ramon (Plaza Salcedo)',
    outfit: { ...O.kutsero, shirt: 0x2f6fdb, hat: 'cap', hatColor: 0x2f6fdb },
    pos: at(10, -48),
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Tuwing gabi, sumasayaw ang tubig dito!', 'Ang ganda ng ilaw ng fountain sa gabi.'],
    interact: { prompt: 'Kausapin si Manong Ramon', line: 'Magandang araw!' },
    talk: [
      { id: 'done', done: ['palabas'], line: 'Ang ganda ng kuha mo! Ipapakita ko sa mga turista.', marker: null },
      { id: 'remind', done: ['palabas:kausap'], notDone: ['palabas'], line: 'Hintayin mo ang gabi (o gamitin ang Orasan ni Lola), tapos kunan ang palabas ng fountain!', marker: null },
      { id: 'ask', line: 'Pagsapit ng gabi, may palabas ng tubig at ilaw ang fountain. Kunan mo kaya? Kung naiinip ka, nandiyan ang Orasan ni Lola: pindutin ang E para lumipas ang oras.', track: 'palabas' },
    ],
  },
  {
    id: 'loleng',
    name: 'Manang Loleng (Manghahabi)',
    outfit: { ...O.alingNena, shirt: 0xc9362e, hairStyle: 'bun' },
    pos: at(-77, 37),
    yaw: Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Abel Iloko, hinabi ng kamay!', 'Nasira ang tulay na kawayan papunta sa taniman ng tabako...'],
    interact: { prompt: 'Kausapin si Manang Loleng', line: 'Halika, tingnan mo ang habi ko!' },
    talk: [
      { id: 'done', done: ['abel'], line: 'Salamat, iho! Maganda ang mga litrato para sa brochure ko.', marker: null },
      { id: 'tawid', done: ['abel:tawid'], notDone: ['abel'], line: 'Nakatawid ka sa kanal! Kunan mo ang taniman ng tabako, at ang habihan kung wala pa.', marker: null },
      { id: 'habi', done: ['abel:habi'], notDone: ['abel:tawid'], line: 'Ang ganda ng kuha sa habihan! Ngayon, tumawid ka sa kanal papunta sa tabakuhan.', marker: null },
      { id: 'remind', done: ['abel:kausap'], notDone: ['abel'], line: 'Kailangan ko ang litrato ng habihan at ng taniman ng tabako sa kabila ng kanal.', marker: null },
      { id: 'ask', line: 'Gumagawa ako ng brochure: kailangan ko ng litrato ng habihan at ng taniman ng tabako. Pero inanod ang tulay na kawayan sa kanal! May kaparehong tulay sa tuyong kanal malapit sa mga bahay-bukid.', track: 'abel' },
    ],
  },
  {
    id: 'manong',
    name: 'Manong Ilo',
    outfit: { ...O.kutsero, hat: 'salakot' },
    pos: at(4.5, 97),
    yaw: Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Gumuho ang tulay noong bagyo...', 'Malakas ang agos ng ilog, huwag kang lumangoy!'],
    interact: { prompt: 'Kausapin si Manong Ilo', line: 'Naku, apo!', dialogue: 'ilo-tulay' },
    talk: [
      { id: 'done', done: ['main:tulay'], line: 'Buo na ulit ang tulay! Salamat, apo. Diretso lang sa Calle Crisologo.', marker: null },
      { id: 'tulay', dialogue: 'ilo-tulay', marker: '!' },
    ],
  },
  {
    id: 'bitoy',
    name: 'Ka Bitoy (Antigua Souvenirs)',
    outfit: { ...O.alingNena, shirt: 0xf4ead2, pants: 0x5e3a24, hat: 'none' },
    pos: at(5.2, 26),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Tikbalang daw ang sumira sa kalye...', 'May lumang litrato ako ng Calle Crisologo!'],
    interact: { prompt: 'Kausapin si Ka Bitoy', line: 'Magandang hapon!', dialogue: 'bitoy-calle' },
    talk: [
      { id: 'done', done: ['main:calle'], line: 'Nakauwi na ang Tikbalang sa bundok, at buo na ang Calle Crisologo. Salamat!', marker: null, reward: { piso: 40 } },
      { id: 'calle', dialogue: 'bitoy-calle', marker: '!' },
    ],
  },
  {
    id: 'kapitana',
    name: 'Kapitana Rosa',
    outfit: { ...O.alingNena, shirt: 0xf3d6e6, shirtTrim: 0xffffff, sleeves: 'long', pants: 0xc8557a },
    pos: at(8, -50),
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'wave' },
    nameTag: true,
    chatter: ['Ang pista mamayang gabi!', 'Nasaan na ang kalesa para sa parada?'],
    interact: { prompt: 'Kausapin si Kapitana Rosa', line: 'Maligayang pista!', dialogue: 'kapitana' },
    talk: [
      { id: 'done', done: ['main:kalesa'], dialogue: 'kapitana-salamat', marker: null, reward: { piso: 60 } },
      { id: 'kalesa', done: ['main:kapitana'], line: 'Hawakan mo ang litrato ng kalesa (1–5) at kausapin ako ulit!', marker: '?' },
    ],
  },
  {
    id: 'cora',
    name: 'Aling Cora (Bantay Souvenirs)',
    outfit: { ...O.alingNena, shirt: 0x2bb673, pants: 0x3a3a40 },
    pos: at(52.5, -101),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Postcard ng Bantay! Bili na!', 'Gumuho ang gitna ng hagdan noong lindol...'],
    interact: { prompt: 'Kausapin si Aling Cora', line: 'Bili na ng postcard!', dialogue: 'cora-hagdan' },
    talk: [
      { id: 'done', done: ['main:hagdan'], line: 'Ang galing! Buo na ulit ang hagdan ng Bantay. Tanaw mo na ang buong Vigan!', marker: null },
      { id: 'hagdan', dialogue: 'cora-hagdan' },
    ],
  },
  {
    id: 'pedring',
    name: 'Mang Pedring (Magbuburnay)',
    outfit: { ...O.kutsero, shirt: 0x8a5a3a, pants: 0x3a3a40, hat: 'none' },
    pos: at(-94, 4),
    yaw: Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang burnay ay gawa sa luwad ng Vigan.', 'Ilang daang taon na ang Pagburnayan!'],
    interact: { prompt: 'Kausapin si Mang Pedring', line: 'Magandang araw!', dialogue: 'pedring' },
    talk: [
      { id: 'done', done: ['burnay'], line: 'Salamat sa litrato! Ipapakita ko sa mga apo ko.', marker: null },
      { id: 'show', done: ['burnay:pugon'], notDone: ['burnay'], line: 'Nakunan mo ang pugon? Hawakan ang litrato (1–5) at ipakita sa akin!', marker: '?' },
      { id: 'remind', done: ['burnay:kausap'], notDone: ['burnay'], line: 'Ang pugon ng burnay ay nasa likod ng pagburnayan. Kunan mo at ipakita sa akin!', marker: null },
      { id: 'start', dialogue: 'pedring', track: 'burnay', marker: '!' },
    ],
  },
  { id: 'kutsero', name: 'Mang Ambo (Kalesa)', outfit: { ...O.kutsero, hat: 'salakot' }, pos: at(-34, -50), yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Kalesa! Libot sa Vigan!', 'Dadaan tayo sa Syquia Mansion!'] },
  { id: 'vendor', name: 'Aling Mercy (Empanada)', outfit: { ...O.alingNena, shirt: 0xff8a3d }, pos: at(-99, -51), yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Vigan empanada! Mainit pa!', 'May longganisa at itlog sa loob!'] },
  { id: 'tourist-1', name: 'Turista', outfit: TOURIST(0x2f6fdb), pos: at(-20, -48), yaw: 0, routine: { kind: 'path', points: [[-24, -47], [24, -47], [24, -73], [-24, -73]], speed: 1, pause: 4, emoteAtStops: 'snap' } },
  { id: 'tourist-2', name: 'Turista', outfit: TOURIST(0xe23b3b, 0xf4f0e8), pos: at(-2, 40), yaw: Math.PI, routine: { kind: 'path', points: [[1.5, 44], [1.5, 14], [1.5, 44]], speed: 0.9, pause: 5, emoteAtStops: 'snap' } },
  ...[0, 1, 2].map(
    (i): NpcDef => ({ id: `kid-${i}`, name: 'Bata', outfit: [O.kid1, O.kid2, O.kid3][i], pos: at(20, -60), yaw: 0, routine: { kind: 'circle', center: [22 + (i - 1) * 2, -62], radius: 1.4 + i * 0.3, speed: 1.8 + i * 0.3 } }),
  ),
];

export const VIGAN_LIFE: LifeDef[] = [
  { kind: 'horse', behavior: 'wander', count: 2, area: [-30, -62, 3], speed: 0.4, tints: [0x8a5a3a, 0xf4ead2], tags: ['kabayo'] },
  { kind: 'pigeon', behavior: 'flock', count: 12, area: [0, -60, 14], y: 10 },
  { kind: 'chicken', behavior: 'wander', count: 6, area: [-92, 22, 6], tints: [0xf4ead2, 0xd8a24a, 0x8a5a3a] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [at(-90, -6)], tags: ['askal'] },
  { kind: 'cat', behavior: 'perch', count: 2, area: [0, 0, 1], spots: [[-30, 1.2, -52], [HILL.x + 2, HILL_TOP + 0.1, HILL.z + 12]], tints: [0xff9a4a, 0x3a3a3a] },
  { kind: 'goat', behavior: 'wander', count: 3, area: [-70, 132, 10] },
  { kind: 'carabao', behavior: 'wander', count: 1, area: [70, 136, 8], speed: 0.25, tags: ['kalabaw'] },
  { kind: 'egret', behavior: 'wander', count: 4, area: [-90, 138, 14] },
  { kind: 'bird', behavior: 'flock', count: 8, area: [HILL.x, HILL.z, 18], y: HILL_TOP + 12 },
  // Kingfishers along the river and the farm ditch.
  { kind: 'bird', behavior: 'flock', count: 3, area: [-40, 68, 10], y: 2.5, tints: [0x2f8fdb, 0x1fb0c8], tags: ['kingfisher', 'salaksak'] },
  { kind: 'bird', behavior: 'flock', count: 2, area: [DITCH.x, 112, 6], y: 2, tints: [0x2f8fdb], tags: ['kingfisher', 'salaksak'] },
];

export const VIGAN_TRAFFIC: TrafficDef[] = [
  // Tricycles around the plaza block (present-day Vigan).
  { route: [[-70, -40], [70, -40], [70, -78], [-70, -78]], vehicles: ['tricycle', 'tricycle', 'tricycle'], speed: 4.6, lane: 1.5 },
];

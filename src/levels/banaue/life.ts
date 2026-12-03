/**
 * Banaue's people and animals: farmers on the terraces, the elder of the
 * ridge village, the woodcarver at the start; carabao, ducks, egrets.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { Outfit } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { LifeDef } from '@/life/Animals';
import { FALLS, NOTCH, PLATEAU_Y, TOP_Y, WATER_Y, bH, tierY } from './terrain';

const O = NPC_OUTFITS;
const at = (x: number, z: number): [number, number, number] => [x, bH(x, z), z];
const IFUGAO: Outfit = { ...O.kutsero, shirt: 0xc9362e, shirtTrim: 0x2a2a30, sleeves: 'short', pants: 0x2a2a30, hat: 'none' };
const FARMER: Outfit = { ...O.kutsero, shirt: 0x8aa0b8, pants: 0x4a3a2a, hat: 'salakot' };

export const BANAUE_NPCS: NpcDef[] = [
  {
    id: 'ambo',
    name: 'Mang Ambo',
    outfit: FARMER,
    pos: at(-4, 126),
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Ang kalabaw ko, si Bantay, ang pinakamasipag!', 'Gumuho ang hanging bridge noong bagyo...'],
    interact: { prompt: 'Kausapin si Mang Ambo', line: 'Magandang araw!', dialogue: 'ambo-banaue' },
    talk: [
      { id: 'done', done: ['kalabaw'], line: 'Salamat sa litrato ni Bantay! Ipapa-frame ko ito.', marker: null },
      { id: 'kalabaw', dialogue: 'ambo-banaue', track: 'kalabaw' },
    ],
  },
  {
    id: 'carver',
    name: 'Manong Lito (Mang-uukit)',
    outfit: { ...IFUGAO, shirt: 0xf4ead2 },
    pos: at(20, 126),
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Bulul! Inukit sa narra!', 'May lumang litrato ako ng tulay, nandiyan sa stand.'],
    interact: { prompt: 'Kausapin si Manong Lito', line: 'Magandang araw!' },
    talk: [
      { id: 'done', done: ['lihim'], line: 'Nakita mo ang lihim na talon! Iilan lang ang nakakarating doon.', marker: null },
      { id: 'abot', done: ['lihim:abot'], notDone: ['lihim'], line: 'Nakarating ka sa talon! Kunan mo nga para makita ko rin.', marker: null },
      { id: 'hagdan', done: ['lihim:hagdan'], notDone: ['lihim:abot'], line: 'Ayan, nasa pader na ang hagdan ko! Umakyat ka na papunta sa lihim na talon.', marker: null },
      { id: 'ask', line: 'May lihim na talon sa silangan, sa ibabaw ng isang pader na kasing-taas ng palayan. Ang hagdan ng ukitan ko ay kasing-taas din niyan... kunan mo mula sa paanan nito!', track: 'lihim' },
    ],
  },
  {
    id: 'pining',
    name: 'Aling Pining',
    outfit: { ...FARMER, shirt: 0xc8557a, hairStyle: 'bun', hat: 'salakot' },
    pos: [10, tierY(NOTCH.floorTier), NOTCH.viewZ - 2.5],
    yaw: Math.PI,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Gumuho ang dalawang palayan sa landslide!', 'May lumang litrato ako ng palayan bago gumuho.'],
    interact: { prompt: 'Kausapin si Aling Pining', line: 'Naku, ang palayan!', dialogue: 'pining-palayan' },
    talk: [{ id: 'done', done: ['main:palayan'], line: 'Buo na ulit ang palayan! Salamat, iho!', marker: null }],
  },
  {
    id: 'apo',
    name: 'Apo Dulnuan (Elder)',
    outfit: { ...IFUGAO, hair: 0xd8d8d8, hat: 'none' },
    pos: [-20, TOP_Y, -60],
    yaw: Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ang patubig ang buhay ng palayan.', 'Dalawang libong taon na ang mga hagdan na ito.'],
    interact: { prompt: 'Kausapin si Apo Dulnuan', line: 'Mabuhay, apo.', dialogue: 'apo-patubig' },
    talk: [
      { id: 'done', done: ['main:patubig'], line: 'Dumadaloy na ulit ang tubig. Umakyat ka na sa nayon at sa portal!', marker: null },
      { id: 'after', done: ['main:apo'], line: 'Kunin mo ang lumang litrato ng patubig sa stand, at ibalik ang daluyan sa bangin.', marker: null },
    ],
  },
  ...[0, 1, 2].map(
    (i): NpcDef => ({ id: `farmer-${i}`, name: 'Magsasaka', outfit: { ...FARMER, shirt: [0x8aa0b8, 0xe8d8b0, 0x6a8a5a][i] }, pos: at(-30 + i * 30, 50 - i * 25), yaw: Math.PI, routine: { kind: 'idle', emote: i === 1 ? 'think' : undefined } }),
  ),
  ...[0, 1].map((i): NpcDef => ({ id: `villager-${i}`, name: 'Taga-nayon', outfit: { ...IFUGAO, shirt: [0xc9362e, 0x2f6fdb][i] }, pos: [i ? 32 : -34, PLATEAU_Y, -80], yaw: 0, routine: { kind: 'path', points: i ? [[32, -80], [32, -104], [32, -80]] : [[-34, -80], [20, -80], [-34, -80]], speed: 0.8, pause: 5 } })),
  { id: 'tourist', name: 'Turista', outfit: { ...O.kid1, shirt: 0xffc93c, pants: 0x3a5a8a, hat: 'cap', hatColor: 0xffffff }, pos: [-6, PLATEAU_Y + 0.25, -72], yaw: 0, routine: { kind: 'idle', emote: 'snap' } },
];

export const BANAUE_LIFE: LifeDef[] = [
  { kind: 'carabao', behavior: 'wander', count: 1, area: [-40, 124, 6], speed: 0.25, tags: ['kalabaw', 'carabao'] },
  { kind: 'duck', behavior: 'wander', count: 6, area: [24, 40, 8] },
  { kind: 'egret', behavior: 'wander', count: 5, area: [-30, 20, 12] },
  { kind: 'chicken', behavior: 'wander', count: 5, area: [-20, -95, 10], y: PLATEAU_Y },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-26, PLATEAU_Y, -90]], tags: ['askal'] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, -20, 30], y: TOP_Y + 18 },
  { kind: 'fish', behavior: 'jump', count: 3, area: [0, 100, 30], y: WATER_Y },
  { kind: 'frog', behavior: 'jump', count: 4, area: [FALLS.pool.x, FALLS.pool.z, 5], y: FALLS.waterY, tags: ['palaka'] },
  { kind: 'frog', behavior: 'jump', count: 4, area: [20, 40, 20], tags: ['palaka'] },
  { kind: 'bird', behavior: 'flock', count: 4, area: [FALLS.pool.x, FALLS.pool.z, 8], y: FALLS.shelfY + 6, tints: [0x2f8fdb], tags: ['kingfisher'] },
];

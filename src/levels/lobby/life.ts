/**
 * Plaza Silip's living layer: animals, traffic and townsfolk with routines.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import { PAL } from '@/art/palette';
import type { NpcDef } from '@/characters/npcTypes';
import type { LifeDef } from '@/life/Animals';
import type { TrafficDef } from '@/life/Traffic';
import { LOOKOUT, PADDIES, SEA_Y, lobbyH } from './terrain';

const roof = (x: number, z: number, h = 3.6): [number, number, number] => [x, lobbyH(x, z) + h, z];
const paddy = PADDIES[6];

export const LOBBY_LIFE: LifeDef[] = [
  { kind: 'chicken', behavior: 'wander', count: 6, area: [-30, 86, 16], tints: [0xf4ead2, 0xd8a24a, 0x8a5a3a] },
  { kind: 'chicken', behavior: 'wander', count: 4, area: [60, 82, 12], tints: [0xf4ead2, 0x3a3a3a] },
  { kind: 'rooster', behavior: 'wander', count: 2, area: [-62, 10, 10] },
  { kind: 'chicken', behavior: 'wander', count: 4, area: [-104, 40, 10] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [38, -9, 1], spots: [[37.5, 0, -9]], tags: ['askal'] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [12, 108, 1], spots: [[12, lobbyH(12, 108), 108]], tints: [0x2a2a30], tags: ['askal'] },
  { kind: 'dog', behavior: 'wander', count: 2, area: [-20, 80, 14], tints: [0xc89a5a, 0xf4ead2], tags: ['askal'] },
  { kind: 'cat', behavior: 'perch', count: 4, area: [0, 0, 1], spots: [roof(62, -12, 3.4), roof(-64, 8, 3.3), roof(6, 72, 3.3), roof(-38, 82, 3.4)], tints: [0xff9a4a, 0x3a3a3a, 0xf4ead2, 0x9a9aa0] },
  { kind: 'bird', behavior: 'flock', count: 9, area: [0, 0, 16], y: 9 },
  { kind: 'pigeon', behavior: 'flock', count: 7, area: [0, -50, 12], y: 12 },
  { kind: 'bird', behavior: 'flock', count: 6, area: [-30, 84, 10], y: 8, tints: [0x6a5a3a] },
  { kind: 'carabao', behavior: 'wander', count: 1, area: [paddy.x0 + 7, paddy.z0 + 11, 8], tags: ['kalabaw'] },
  { kind: 'egret', behavior: 'wander', count: 5, area: [-124, -30, 30], speed: 0.5 },
  { kind: 'duck', behavior: 'swim', count: 5, area: [PADDIES[3].x0 + 7, PADDIES[3].z0 + 11, 10], y: PADDIES[3].h + 0.18 },
  { kind: 'goat', behavior: 'wander', count: 3, area: [LOOKOUT.x - 10, LOOKOUT.z + 18, 10], tints: [0xf0ead8, 0x6a5040, 0x2a2a2a], tags: ['kambing'] },
  { kind: 'fish', behavior: 'jump', count: 4, area: [10, 132, 40], y: SEA_Y },
  { kind: 'crab', behavior: 'wander', count: 5, area: [10, 118, 30], speed: 0.45 },
];

export const LOBBY_TRAFFIC: TrafficDef[] = [
  // Jeepneys circling the plaza block (main road + the loop behind the terminal).
  { route: [[-56, 46], [56, 46], [56, 62], [-56, 62]], vehicles: ['jeepney', 'jeepney', 'jeepney'], speed: 5.5, lane: 1.4 },
  // Tricycles through the barangay down to the coast and back.
  { route: [[-25, 54], [-25, 102], [30, 104], [30, 64], [56, 62], [56, 50]], vehicles: ['tricycle', 'tricycle', 'pedicab'], speed: 4.2, lane: 1.2 },
  // A car and a tricycle on the long main road (east ↔ west).
  { route: [[-140, 46], [140, 46], [140, 46.1], [-140, 46.1]], vehicles: ['car', 'tricycle'], speed: 7, lane: 3.1 },
];

const O = NPC_OUTFITS;

/** Townsfolk (in addition to the building NPCs in npcs.ts). */
export const TOWNSFOLK: NpcDef[] = [
  {
    id: 'taho',
    name: 'Manong Taho',
    outfit: { ...O.vendor, shirt: 0xf4ead2, hat: 'cap', hatColor: 0x2f6fdb },
    pos: [-56, 0, 30],
    yaw: 0,
    routine: { kind: 'path', points: [[-56, 30], [-56, -20], [-40, -28], [40, -28], [56, -20], [56, 30], [40, 40], [-40, 40]], speed: 1.1, pause: 6, emoteAtStops: 'wave' },
    nameTag: true,
    chatter: ['Tahooo! Taho kayo diyan!', 'Mainit pa ang taho, suki!', 'Sago at arnibal, tamang-tama!'],
  },
  {
    id: 'tambay-1',
    name: 'Mang Berto',
    outfit: { ...O.kutsero, shirt: 0xffffff, hat: 'none' },
    pos: [7.4, 0.12, 0.6],
    yaw: -Math.PI / 2,
    routine: { kind: 'sit' },
    nameTag: true,
    chatter: ['Ang init ngayon, ano?', 'Noong panahon namin, walang cellphone...', 'Nakita mo na ba ang tanaw mula sa tore sa burol?'],
  },
  {
    id: 'tambay-2',
    name: 'Kuya Dodong',
    outfit: { ...O.tourist2, shirt: PAL.jeepRed, shirtTrim: undefined, hat: 'cap', hatColor: 0x2b2b30 },
    pos: [-6.5, 0.12, 3.8],
    yaw: Math.PI * 0.75,
    routine: { kind: 'sit' },
    nameTag: true,
    chatter: ['Ano, laro tayo ng basketball mamaya?', 'Masarap ang lugaw sa carinderia!'],
  },
  ...[0, 1, 2, 3].map(
    (i): NpcDef => ({
      id: `patintero-${i}`,
      name: 'Bata',
      outfit: [O.kid1, O.kid2, O.kid3, { ...O.kid1, shirt: PAL.jeepYellow }][i],
      pos: [-46, 0.1, -2],
      yaw: 0,
      routine: { kind: 'circle', center: [-46 + (i % 2) * 3 - 1.5, -2 + (i > 1 ? 4 : -4)], radius: 2 + (i % 2), speed: 2.6 + i * 0.2 },
      chatter: i === 0 ? ['Patintero! Taya ka!', 'Hindi mo ako mahuhuli!'] : undefined,
    }),
  ),
  ...[0, 1, 2].map(
    (i): NpcDef => ({
      id: `tumbang-${i}`,
      name: 'Bata',
      outfit: [O.kid2, O.kid3, O.kid1][i],
      pos: [2 + i * 2, lobbyH(2, 78), 78 + (i % 2)],
      yaw: Math.PI,
      routine: i === 0 ? { kind: 'idle', emote: 'cheer' } : { kind: 'circle', center: [4, 79], radius: 2.5, speed: 2 + i * 0.4 },
      chatter: i === 0 ? ['Tumbang preso! Patumbahin ang lata!', 'Ako ang taya!'] : undefined,
    }),
  ),
  {
    id: 'mangingisda-1',
    name: 'Mang Isko',
    outfit: { ...O.kutsero, shirt: 0x5fa8c8, hat: 'salakot' },
    pos: [16, lobbyH(16, 106.6), 106.6],
    yaw: Math.PI,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Maganda ang huli kanina!', 'Ang dagat ang aming palengke.', 'Nakita mo ba ang mga isdang tumatalon?'],
  },
  {
    id: 'mangingisda-2',
    name: 'Aling Charing',
    outfit: { ...O.alingNena, shirt: 0xffc93c },
    pos: [-12, lobbyH(-12, 106), 106],
    yaw: Math.PI,
    routine: { kind: 'path', points: [[-12, 106], [30, 106], [30, 108]], speed: 0.9, pause: 5 },
    nameTag: true,
    chatter: ['Isda! Sariwang isda!', 'Bangus, tilapia, galunggong!'],
  },
  {
    id: 'magsasaka',
    name: 'Mang Pedring',
    outfit: { ...O.kutsero, shirt: 0xe0d2b0, hat: 'salakot' },
    pos: [paddy.x0 + 4, paddy.h, paddy.z0 + 4],
    yaw: 0,
    routine: { kind: 'path', points: [[paddy.x0 + 3, paddy.z0 + 3], [paddy.x1 - 3, paddy.z0 + 3], [paddy.x1 - 3, paddy.z1 - 3], [paddy.x0 + 3, paddy.z1 - 3]], speed: 0.6, pause: 4 },
    nameTag: true,
    chatter: ['Mabuhay ang magsasaka!', 'Malapit na ang anihan.', 'Ingat sa kalabaw, baka ka maputikan!'],
  },
  ...[0, 1, 2].map(
    (i): NpcDef => ({
      id: `estudyante-${i}`,
      name: 'Estudyante',
      outfit: { ...[O.kid3, O.kid1, O.kid2][i], shirt: 0xffffff, shirtTrim: 0x2f4f9a, pants: 0x2f4f9a },
      pos: [90 + i * 4, lobbyH(90, 6), 6],
      yaw: 0,
      routine: { kind: 'path', points: [[88 + i * 3, 2], [88 + i * 3, 24], [104 - i * 2, 24], [104 - i * 2, 2]], speed: 1.2 + i * 0.2, pause: 3 },
      chatter: i === 0 ? ['Recess na!', 'May assignment ka na sa Araling Panlipunan?'] : undefined,
    }),
  ),
  {
    id: 'tanod',
    name: 'Tanod Ramil',
    outfit: { ...O.vendor, shirt: 0x2a2a30, shirtTrim: PAL.jeepYellow, hat: 'cap', hatColor: 0x2a2a30 },
    pos: [76, lobbyH(76, -28), -28],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    chatter: ['Ligtas ang barangay natin!', 'Bawal ang tambay pagkatapos ng alas-diyes, ha!'],
  },
  {
    id: 'videoke-singer',
    name: 'Tita Baby',
    outfit: { ...O.alingNena, shirt: 0xd83aa8, hairStyle: 'long' },
    pos: [-52.5, lobbyH(-52.5, 69.5), 69.5],
    yaw: Math.PI * 0.8,
    routine: { kind: 'idle', emote: 'dance' },
    nameTag: true,
    chatter: ['🎤 "Ikaw ang aking mahal..."', 'Isang kanta pa! Isa pa!', '100 ang score ko! Hahaha!'],
  },
  {
    id: 'naglalaba',
    name: 'Aling Puring',
    outfit: { ...O.alingNena, shirt: 0x3ad8a8, pants: 0x3a5a8a },
    pos: [-70, lobbyH(-70, -15), -15],
    yaw: Math.PI / 2,
    routine: { kind: 'idle' },
    nameTag: true,
    chatter: ['Ang ganda ng araw, matutuyo ang mga labada!', 'Hoy, huwag kang dadaan sa sampayan!'],
  },
];

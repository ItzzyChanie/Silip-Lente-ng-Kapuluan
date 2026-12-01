/**
 * Intramuros' townsfolk (1880s dress) and animals.
 */
import { NPC_OUTFITS } from '@/characters/outfits';
import type { Outfit } from '@/characters/outfits';
import type { NpcDef } from '@/characters/npcTypes';
import type { LifeDef } from '@/life/Animals';
import { WATER_Y, iH } from './terrain';
import { WALL_H } from './city';

const O = NPC_OUTFITS;
const BARONG: Outfit = { ...O.kutsero, shirt: 0xf4ead2, shirtTrim: 0xd8c89a, sleeves: 'long', pants: 0x2a2a30, shoes: 0x2a1f1a, hat: 'none' };
const BARO_SAYA = (skirt: number, top = 0xfaf6ee): Outfit => ({ ...O.alingNena, shirt: top, shirtTrim: 0xd8c89a, sleeves: 'long', pants: skirt, hairStyle: 'bun', shoes: 0x2a1f1a, hat: 'none' });
const GUARDIA: Outfit = { ...O.vendor, shirt: 0x2a3a5a, shirtTrim: 0xc9362e, sleeves: 'long', pants: 0xf4f0e8, hat: 'shako', hatColor: 0x1a1a2a, shoes: 0x1a1a1a, back: 'rifle' };
const FRAILE: Outfit = { ...O.kutsero, skin: 0xe8c8a8, hair: 0x5a4a3a, hairStyle: 'bald', shirt: 0x6a4a36, sleeves: 'long', pants: 0x6a4a36, shoes: 0x3a2a1a, hat: 'none' };

export const INTRAMUROS_NPCS: NpcDef[] = [
  {
    id: 'tomas',
    name: 'Don Tomas',
    outfit: { ...BARONG, hat: 'cap', hatColor: 0x2a2a30 },
    pos: [-6, 0.5, -12],
    yaw: Math.PI * 0.8,
    routine: { kind: 'idle', emote: 'think' },
    marker: '!',
    nameTag: true,
    chatter: ['Buenos días! Nawala ang fuente ng plaza...', 'Ang Fuerte de Santiago, puntahan mo!'],
    interact: { prompt: 'Kausapin si Don Tomas', line: 'Buenos días, iho!', dialogue: 'tomas' },
    talk: [
      { id: 'done', done: ['main:bastion'], dialogue: 'tomas-tapos', marker: '✓' },
      { id: 'salamat', done: ['main:fountain'], dialogue: 'tomas-salamat', marker: null, reward: { piso: 50 } },
      { id: 'fuente', done: ['main:tomas'], dialogue: 'tomas-fuente', marker: null },
    ],
  },
  { id: 'guardia-1', name: 'Guardia Civil', outfit: GUARDIA, pos: [4.5, iH(4.5, 74), 74], yaw: Math.PI, routine: { kind: 'idle' }, nameTag: true, chatter: ['Alto! ...Ah, ikaw pala. Pasok.', 'Bantay ako ng Puerta Real.'] },
  { id: 'guardia-2', name: 'Guardia Civil', outfit: GUARDIA, pos: [-59, iH(-59, -88), -88], yaw: 0, routine: { kind: 'idle' }, nameTag: true, chatter: ['Ito ang Fuerte de Santiago.', 'Dito ikinulong si Dr. José Rizal bago siya binaril sa Bagumbayan.'] },
  { id: 'guardia-wall', name: 'Bantay', outfit: GUARDIA, pos: [-80, WALL_H + 0.1, 84], yaw: Math.PI, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Kita ko ang buong Bagumbayan mula rito.', 'Ang ganda ng tanaw sa Look ng Maynila!'] },
  { id: 'fraile', name: 'Padre Anselmo', outfit: FRAILE, pos: [49, iH(49, 26), 26], yaw: -Math.PI / 2, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Pax tecum, anak.', 'Ang San Agustin ang pinakamatandang simbahang bato sa Maynila.'] },
  {
    id: 'senora-1',
    name: 'Señora Pilar',
    outfit: BARO_SAYA(0xc8557a),
    pos: [0, 0, 40],
    yaw: Math.PI,
    routine: { kind: 'path', points: [[2, 40], [2, 14], [44, 14], [44, 40]], speed: 0.9, pause: 5 },
    nameTag: true,
    chatter: ['Magandang umaga! Pupunta ako sa San Agustin.', 'Ang ganda ng mga bulaklak sa Plaza San Luis.'],
  },
  { id: 'senora-2', name: 'Doña Clara', outfit: BARO_SAYA(0x3a6ad8, 0xf4ead2), pos: [-40, 0, 12], yaw: 0, routine: { kind: 'path', points: [[-40, 11.5], [-65, 11.5], [-65, -48], [-40, -48], [-65, -48], [-65, 11.5]], speed: 0.8, pause: 6 }, nameTag: true, chatter: ['Napakainit ngayon, ano?', 'Bumili ako ng gamot sa botica.'] },
  { id: 'kutsero', name: 'Mang Celo', outfit: { ...O.kutsero, hat: 'salakot' }, pos: [-28.6, iH(-28.6, -20), -20], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Kalesa, señor? Isang real lang!', 'Ang kabayo ko si Kidlat. Mabilis!'] },
  { id: 'vendor', name: 'Aling Basyang', outfit: BARO_SAYA(0x2f8a5a, 0xffe0b8), pos: [3.6, 0, 56], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Saging! Mangga! Bagong pitas!', 'Bili na, suki!'] },
  { id: 'impresor', name: 'Ginoong Leon', outfit: { ...BARONG, shirt: 0xffffff, sleeves: 'short' }, pos: [-4.6, 0, 44], yaw: Math.PI / 2, routine: { kind: 'idle', emote: 'think' }, nameTag: true, chatter: ['Ang imprenta ang boses ng bayan.', 'Bawal daw ilimbag ang Noli... pero nabasa mo na ba?'] },
  { id: 'cochero', name: 'Mang Andoy', outfit: { ...O.kutsero, hat: 'salakot' }, pos: [-41, iH(-41, 8.6), 8.6], yaw: Math.PI / 2, routine: { kind: 'idle' }, nameTag: true, chatter: ['Paseo en kalesa! Libutin natin ang Intramuros!', 'Sakay na, iho! Dadaan tayo sa San Agustin at Casa Manila.'] },
  {
    id: 'gabay',
    name: 'Ate Tess (Tour Guide)',
    outfit: BARO_SAYA(0x2f6fdb, 0xffffff),
    pos: [-58, iH(-58, -110), -110],
    yaw: -Math.PI / 2,
    routine: { kind: 'idle', emote: 'think' },
    nameTag: true,
    interact: { prompt: 'Kausapin si Ate Tess (Tour Guide)', line: 'Mabuhay!', dialogue: 'tess-yapak' },
    talk: [
      { id: 'done', done: ['yapak'], line: 'Salamat ulit! Ikaw na ang pinakamagaling na turista ng Intramuros!', marker: '✓' },
      { id: 'balik', done: ['yapak:garita'], dialogue: 'tess-salamat', setFlag: 'yapak_balik', marker: '!' },
      { id: 'tour', done: ['yapak:simula'], line: 'Sundan mo lang ang gintong yapak! Nasa tracker ang susunod na hinto.', marker: null, track: 'yapak' },
      { id: 'simula', dialogue: 'tess-yapak', marker: '!', track: 'yapak' },
    ],
  },
  // Guardia Civil patrols (rifles slung on their backs).
  ...([
    [[[3, 70], [3, 20]], 0],
    [[[-24, -38], [24, -38]], 1],
    [[[-78, -112], [-48, -112]], 2],
    [[[50.5, -40], [50.5, 60]], 3],
  ] as [[number, number][], number][]).map(
    ([points, i]): NpcDef => ({
      id: `patrol-${i}`,
      name: 'Guardia Civil',
      outfit: GUARDIA,
      pos: [points[0][0], iH(points[0][0], points[0][1]), points[0][1]],
      yaw: 0,
      routine: { kind: 'path', points, speed: 1.1, pause: 4 },
      nameTag: true,
      chatter: i === 2 ? ['Nagbabantay kami sa Fuerte.', 'Huwag kang lalapit sa kanyon!'] : ['Ronda! Ligtas ang Intramuros.', 'Magandang araw po. Ingat sa kalesa.'],
    }),
  ),
  ...[0, 1, 2].map(
    (i): NpcDef => ({
      id: `sipa-${i}`,
      name: 'Bata',
      outfit: { ...[O.kid1, O.kid2, O.kid3][i], shirt: [0xf4ead2, 0xe0d2b0, 0xffffff][i], pants: [0x5e4a36, 0x3a5a8a, 0x6a5a3a][i] },
      pos: [25, iH(25, 20), 20],
      yaw: 0,
      routine: { kind: 'circle', center: [25 + (i - 1) * 2, 18.5], radius: 1.6 + i * 0.3, speed: 1.8 + i * 0.3 },
      chatter: i === 0 ? ['Sipa! Huwag mong ibagsak!', 'Isa... dalawa... tatlo!'] : undefined,
    }),
  ),
];

const roof = (x: number, z: number, h: number): [number, number, number] => [x, iH(x, z) + h, z];

export const INTRAMUROS_LIFE: LifeDef[] = [
  { kind: 'horse', behavior: 'wander', count: 2, area: [-29, -20, 6], speed: 0.4, tints: [0x8a5a3a, 0x2a2a30], tags: ['kabayo'] },
  { kind: 'horse', behavior: 'wander', count: 2, area: [20, 124, 16], speed: 0.4, tints: [0xc8a06a, 0x5a3a2a], tags: ['kabayo'] },
  { kind: 'pigeon', behavior: 'flock', count: 10, area: [0, -55, 14], y: 16 },
  { kind: 'bird', behavior: 'flock', count: 7, area: [25, 30, 10], y: 8 },
  { kind: 'bird', behavior: 'flock', count: 6, area: [-65, -122, 14], y: 12, tints: [0x5a4a3a] },
  { kind: 'cat', behavior: 'perch', count: 4, area: [0, 0, 1], spots: [roof(-65, 40, 0.95), roof(48, -60, 0.95), [25, 0.95, 52], [-50, WALL_H + 0.1, 80]], tints: [0x3a3a3a, 0xff9a4a, 0xf4ead2, 0x9a9aa0] },
  { kind: 'lizard', behavior: 'perch', count: 4, area: [0, 0, 1], spots: [[-102, WALL_H + 0.1, 20], [102, WALL_H + 0.1, -10], [-40, WALL_H + 0.1, 82], [60, WALL_H + 0.1, -92]], tags: ['tuko'] },
  { kind: 'chicken', behavior: 'wander', count: 5, area: [25, 50, 3.5], tints: [0xf4ead2, 0xd8a24a, 0x8a5a3a] },
  { kind: 'dog', behavior: 'nap', count: 1, area: [0, 0, 1], spots: [[-6, iH(-6, 102), 102]], tags: ['askal'] },
  { kind: 'fish', behavior: 'jump', count: 3, area: [-40, 95, 30], y: WATER_Y },
];

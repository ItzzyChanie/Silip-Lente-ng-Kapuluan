/**
 * World 2 — Banaue Rice Terraces (Wide & Panorama lenses).
 * Climb three terraces (copy the farmers' stairs past the landslide), fix the
 * broken irrigation channel, show Mang Ambo his carabao, and bridge the gorge
 * with the village's hanging bridge.
 */
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildGround } from '@/models/structures';
import { buildNipaHut } from '@/models/buildings';
import { buildBush, buildGrassPatch, buildPalm, buildRock, buildTree } from '@/models/nature';
import { buildBilao, buildBanig } from '@/models/props';
import { buildCarabao, buildChannel, buildHangingBridge, buildTerrace } from '@/models/countryside';
import type { LevelDef } from './types';

const CREEK = { x0: 36, x1: 54, z0: 10, z1: 26 };

function build() {
  const L = new LevelBuilder();
  L.spawn('ground', (b) => {
    buildGround(b, -90, 90, -12, 90, CREEK);
    buildGround(b, -90, 90, -90, -28);
  });
  L.spawn('creek', (b) => {
    b.box(18, 1, 16, { color: PAL.sand, r: 0.02 }, { pos: [45, -3.5, 18] });
    b.add(S.slab(18, 0.1, 16, 18, 16), { color: PAL.water, mat: 'water', swayFn: (x, _y, z) => Math.max(1 - Math.min(9 - Math.abs(x), 8 - Math.abs(z)) / 1.5, 0) }, { pos: [45, -0.8, 18] });
  }, {}, { tags: ['floats'] });
  L.spawn('gorge-river', (b) => {
    b.box(180, 1, 16, { color: PAL.rockDark, r: 0.02 }, { pos: [0, -8.5, -20] });
    b.add(S.slab(180, 0.1, 16, 60, 16), { color: PAL.water, mat: 'water', swayFn: (_x, _y, z) => Math.max(1 - (8 - Math.abs(z)) / 2, 0) }, { pos: [0, -7.8, -20] });
  });

  // The three terraces (front faces at z = 18, 8, -2).
  L.spawn('terrace-1', (b) => buildTerrace(b, 60, 10, 2, 1), { pos: [0, 0, 13] }, { tags: ['terraces'] });
  L.spawn('terrace-2', (b) => buildTerrace(b, 60, 10, 4, 2), { pos: [0, 0, 3] }, { tags: ['terraces'] });
  L.spawn('terrace-3', (b) => buildTerrace(b, 60, 10, 6, 3), { pos: [0, 0, -7] }, { tags: ['terraces'] });
  L.spawn('stairs-1', (b) => b.stairs(2.4, 2 / 6, 0.45, 6, { color: PAL.rock }, { rot: [0, Math.PI, 0] }), { pos: [0, 0, 20.7] });
  L.spawn('stairs-2', (b) => b.stairs(2.4, 2 / 6, 0.45, 6, { color: PAL.rock }, { rot: [0, Math.PI, 0] }), { pos: [0, 2, 10.7] }, { tags: ['stairs'] });
  L.spawn('landslide', (b) => {
    for (let i = 0; i < 7; i++) b.add(S.blob(0.5 + (i % 3) * 0.2, 1, 0.3, i), { color: i % 2 ? PAL.soil : PAL.rockDark }, { pos: [-1.5 + (i % 4), 4.3, -0.4 + (i % 2) * 0.8] });
  }, {}, { tags: ['floats'] });

  // Irrigation: channel along T2 with a 3 m gap; a spare section lies on T1.
  L.spawn('channel-a', (b) => buildChannel(b, 14.5), { pos: [-17.75, 4, 5] }, { tags: ['channel'] });
  L.spawn('channel-b', (b) => buildChannel(b, 32.5), { pos: [8.75, 4, 5] }, { tags: ['channel'] });
  L.spawn('channel-steps', (b) => {
    for (const z of [4.3, 5.7]) b.box(1.6, 0.35, 0.6, { color: PAL.narra, r: 0.05 }, { pos: [0, 0.175, z] });
  }, { pos: [0, 4, 0] });
  L.spawn('channel-spare', (b) => buildChannel(b, 10), { pos: [-9, 2, 15] }, { tags: ['channel'] });

  // Village at the foot of the terraces.
  L.spawn('carabao', (b) => buildCarabao(b), { pos: [-14, 0, 32], rot: [0, Math.PI / 2, 0] }, { tags: ['carabao'] });
  L.spawn('hut-a', (b) => buildNipaHut(b), { pos: [-26, 0, 34], rot: [0, Math.PI / 2, 0] }, { tags: ['nipa_hut'] });
  L.spawn('hut-b', (b) => buildNipaHut(b), { pos: [22, 0, 36], rot: [0, -Math.PI / 2, 0] }, { tags: ['nipa_hut'] });
  L.spawn('kubo-props', (b) => {
    b.at({ pos: [0, 0, 0] }, () => buildBanig(b));
    b.at({ pos: [1.4, 0.02, 0.6] }, () => buildBilao(b));
  }, { pos: [-20, 0, 40] });
  L.spawn('hanging-bridge', (b) => buildHangingBridge(b, 20, 1.8), { pos: [45, 0, 28] }, { tags: ['has_bridge', 'bridge'] });

  // The west ridge (anchored) where the Liwanag Portal waits, 20 m past the
  // end of the third terrace. Crossing runs sideways along T3, so whatever a
  // stairs photo copies onto T3's back edge never blocks the way.
  L.spawn('ridge', (b) => {
    b.box(38, 6, 32, { color: PAL.rock, r: 0.2 }, { pos: [-69, 3, 5] });
    b.box(38.4, 0.4, 32.4, { color: PAL.grass, r: 0.1 }, { pos: [-69, 6.0, 5] });
  }, {}, { flags: { anchored: true } });

  for (const [x, z, h] of [[-36, 30, 7], [30, 44, 6], [-40, 0, 7], [40, -2, 7], [-20, -36, 6], [24, -40, 7]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x + z)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  for (const [x, z, h] of [[-60, 16, 7], [-80, -6, 6], [-76, 14, 8]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x + z)), { pos: [x, 6.2, z] }, { tags: ['tree', 'palm'] });
  for (const [x, z] of [[-50, 30], [60, 0], [-12, -50], [14, -58]] as const) L.spawn('tree', (b) => buildTree(b, 6, Math.abs(x)), { pos: [x, 0, z] }, { tags: ['tree'] });
  for (const [x, z] of [[-6, 30], [8, 32], [30, 28]] as const) L.spawn('bush', (b) => buildBush(b, 1.1, 0xffc93c, Math.abs(x)), { pos: [x, 0, z] });
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[-40, 14, 1.4], [34, 6, 1.1], [60, 40, 1.8]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  });
  L.spawn('grass', (b) => {
    for (const [x, z] of [[-30, 44], [10, 46], [-50, 36], [60, 30]] as const) b.at({ pos: [x, 0, z] }, () => buildGrassPatch(b, 12, 10, 22, x + z));
  });
  return L.pieces;
}

const FARMER = { ...NPC_OUTFITS.kutsero, shirt: 0xe0d2b0, hat: 'salakot' as const };

export const banaue: LevelDef = {
  id: 'banaue',
  name: 'Banaue Rice Terraces',
  places: [
    { id: 'palayan', name: 'Hagdan-hagdang Palayan', icon: 'nature', pos: [0, 13, 0], desc: 'Gawa ng mga Ifugao, mahigit 2,000 taon na', view: [0, 4, 40] },
    { id: 'patubig', name: 'Patubig (Irrigation Channel)', icon: 'water', pos: [-4, 8, 5], desc: 'Naputol ang daloy ng tubig!' },
    { id: 'hagdan', name: 'Hagdan ng Palayan', icon: 'climb', pos: [0, 4, 20.7], minor: true },
    { id: 'bahay', name: 'Bahay ng Ifugao', icon: 'house', pos: [-26, 7, 34], view: [-14, 3, 44] },
    { id: 'bahay2', name: 'Bahay ng Ifugao', icon: 'house', pos: [22, 7, 36], minor: true },
    { id: 'kalabaw', name: 'Kalabaw', icon: 'nature', pos: [-14, 4, 32], minor: true },
    { id: 'hanging_bridge', name: 'Hanging Bridge', icon: 'climb', pos: [45, 6, 28], view: [40, 4, 44] },
    { id: 'bangin', name: 'Bangin', icon: 'water', pos: [0, 2, -20], minor: true },
    { id: 'tuktok', name: 'Tuktok ng Bundok', icon: 'viewpoint', pos: [-69, 12, 5], desc: 'Nandito ang Liwanag Portal', travel: [-69, 6.4, 5], view: [-40, 9, 20] },
  ],
  welcome: {
    title: 'Banaue Rice Terraces',
    subtitle: 'Hagdan sa Langit · Ifugao',
    about: 'Ang mga hagdan-hagdang palayan ng Banaue ay inukit ng mga Ifugao sa gilid ng bundok. Naputol ang patubig, kaya natutuyo ang palay!',
    goal: 'Ibalik ang daloy ng patubig at abutin ang Liwanag Portal sa Tuktok ng Bundok.',
    steps: ['Kausapin si Mang Ambo malapit sa simula.', 'Hanapin ang ekstrang patubig at kunan ito para punan ang putol na daluyan.', 'Tumawid sa bangin para makarating sa Tuktok ng Bundok. Sundan ang ilaw!'],
    landmarks: ['palayan', 'bahay', 'hanging_bridge', 'tuktok'],
  },
  lighting: 'noon',
  spawn: { pos: [0, 0.4, 44], yaw: 0 },
  build,
  backdrop: { hills: true },
  lenses: ['wide', 'panorama'],
  goal: { pos: [-70, 6.2, 4], radius: 2.2 },
  tarsiSpot: [25, 2.2, 12],
  npcs: [
    {
      id: 'ambo',
      name: 'Mang Ambo',
      outfit: FARMER,
      pos: [-8, 0, 36],
      yaw: Math.PI,
      routine: { kind: 'idle' },
      marker: '!',
      nameTag: true,
      chatter: ['Kawawa ang palay ko, walang tubig!', 'Ang kalabaw ko, si Bantay, ang pinakamasipag!'],
      interact: { prompt: 'Kausapin si Mang Ambo', line: 'Magandang araw!', dialogue: 'ambo' },
    },
    {
      id: 'farmer-2',
      name: 'Aling Pining',
      outfit: { ...FARMER, shirt: 0xc8557a, hairStyle: 'bun' as const },
      pos: [12, 2, 12],
      yaw: Math.PI,
      routine: { kind: 'path', points: [[12, 12], [20, 12], [16, 15]], speed: 0.9, pause: 3 },
      nameTag: true,
      chatter: ['Ang ganda ng palay ngayong taon... kung may tubig lang.', 'Gumuho ang hagdan sa itaas!'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-20, 0.2, 30] },
    { id: 'p2', kind: 'piso', pos: [20, 2.2, 14] },
    { id: 'p3', kind: 'piso', pos: [-20, 4.2, 2] },
    { id: 'p4', kind: 'piso', pos: [15, 6.2, -8] },
    { id: 'p5', kind: 'piso', pos: [45, 0.3, 32] },
    { id: 'orb', kind: 'liwanag', pos: [-25, 6.2, -10] },
    { id: 'film', kind: 'film', pos: [10, 0.2, 38] },
  ],
  hints: [
    'Gumuho ang hagdan papunta sa ikatlong palayan. Pero may kaparehong hagdan sa ibaba... kopyahin mo!',
    'Ang daluyan ng tubig sa ikalawang palayan ay may butas. May ekstrang daluyan sa unang palayan — subukan ang Wide lens (C)!',
    'Para sa bangin sa kanluran: ang hanging bridge sa sapa! Kunan mula sa simula nito, nakatingin sa kabila, tapos ilagay sa kanlurang dulo ng ikatlong palayan.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Patubig ng Palayan',
      kind: 'main',
      desc: 'Tulungan ang mga magsasaka ng Banaue na ayusin ang patubig.',
      objectives: [
        { id: 'channel', kind: 'placeInZone', text: 'Ayusin ang butas sa daluyan ng tubig', tag: 'channel', zone: { pos: [-9, 4.5, 5], radius: 2 } },
        { id: 'carabao', kind: 'deliver', text: 'Ipakita kay Mang Ambo ang litrato ng kalabaw', npc: 'ambo', tag: 'carabao' },
        { id: 'top', kind: 'reach', text: 'Umakyat sa ikatlong palayan', zone: { pos: [0, 6.5, -6], radius: 5 } },
        { id: 'portal', kind: 'portal', text: 'Tumawid sa bangin at pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'panorama', title: 'Panoramiko', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Kunan ang mga palayan gamit ang Panorama lens', tag: 'terraces', lens: 'panorama' }] },
    { id: 'malawak', title: 'Malawak na Kuha', kind: 'challenge', objectives: [{ id: 'w', kind: 'photograph', text: 'Kunan ang kalabaw gamit ang Wide lens', tag: 'carabao', lens: 'wide' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
  ],
};

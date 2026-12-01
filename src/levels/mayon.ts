/**
 * World 5 — Bulkang Mayon (timed escape). Lava has cut the barangay off from
 * the evacuation center. Copy safe ground over the lava flows, and ask the
 * Nuno sa Punso for permission ("Tabi-tabi po") before photographing his
 * mound — it sits right next to the kamalig whose stairs you need.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildNipaHut } from '@/models/buildings';
import { buildBush, buildPalm, buildRock, buildTree } from '@/models/nature';
import { buildEvacHall, buildKamalig, buildPunso } from '@/models/worldProps';
import type { LevelDef } from './types';

const NO_PHOTO = { flags: { anchored: true, photographable: false } };
/** Anchored: placed photos can't erase it (it can still be photographed and copied). */
const FIXED = { flags: { anchored: true } };

function slab(L: LevelBuilder, name: string, x0: number, x1: number, z0: number, z1: number) {
  L.spawn(name, (b) => b.box(x1 - x0, 2, z1 - z0, { color: 0x8fae5a, pattern: Pattern.grass, r: 0, outline: false }, { pos: [(x0 + x1) / 2, -1, (z0 + z1) / 2] }), {}, FIXED);
}

function build() {
  const L = new LevelBuilder();
  // Three islands of safe ground between two lava flows.
  slab(L, 'ground-village', -32, 36, 14, 44);
  slab(L, 'ground-b', -32, 8, -30, 4);
  slab(L, 'ground-c', 20, 36, -30, 4);
  L.spawn('lava-bed', (b) => {
    b.box(68, 1, 10, { color: 0x3a2a26, r: 0 }, { pos: [2, -2.5, 9] });
    b.box(12, 1, 34, { color: 0x3a2a26, r: 0 }, { pos: [14, -2.5, -13] });
  }, {}, NO_PHOTO);
  // Steep volcanic rock walls fence the play area (not photographable).
  L.spawn('walls', (b) => {
    b.box(2, 14, 78, { color: PAL.rockDark, r: 0.3 }, { pos: [-33, 5, 7] });
    b.box(2, 14, 78, { color: PAL.rockDark, r: 0.3 }, { pos: [37, 5, 7] });
    b.box(72, 14, 2, { color: PAL.rockDark, r: 0.3 }, { pos: [2, 5, -31] });
    for (let i = 0; i < 9; i++) b.add(S.blob(2.4, 1, 0.25, i + 40), { color: i % 2 ? PAL.rock : 0x4a3a36 }, { pos: [-30 + i * 8, 12, -31] });
  }, {}, NO_PHOTO);

  // Barangay at the foot of the volcano (kept off the dirt road's view).
  L.spawn('road', (b) => b.box(6, 0.06, 30, { color: 0xb89a6a, r: 0, outline: false }, { pos: [0, 0.03, 29] }), {}, FIXED);
  L.spawn('hut', (b) => buildNipaHut(b), { pos: [-20, 0, 28], rot: [0, Math.PI / 2, 0] }, { tags: ['nipa_hut'] });
  L.spawn('hut', (b) => buildNipaHut(b), { pos: [22, 0, 36], rot: [0, -Math.PI / 2, 0] }, { tags: ['nipa_hut'] });
  L.spawn('hut', (b) => buildNipaHut(b), { pos: [-22, 0, 40], rot: [0, Math.PI / 2, 0] }, { tags: ['nipa_hut'] });
  for (const [x, z, h] of [[-27, 20, 6], [28, 22, 7], [-12, 42, 6], [14, 42, 7]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x + z)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  for (const [x, z] of [[-14, 17], [16, 18], [26, 30]] as const) L.spawn('bush', (b) => buildBush(b, 1.1, 0xff8a3d, Math.abs(x)), { pos: [x, 0, z] });

  // Zone B: the kamalig (storehouse) with its stairs, and the Nuno's punso right beside it.
  L.spawn('kamalig', (b) => buildKamalig(b), { pos: [-20, 0, -13] }, { ...FIXED, tags: ['kamalig'] });
  L.spawn('kamalig-stairs', (b) => b.stairs(2.4, 0.4, 0.4, 8, { color: PAL.bamboo, pattern: Pattern.planks }), { pos: [-12.8, 0, -13], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['stairs'] });
  L.spawn('punso', (b) => buildPunso(b), { pos: [-14, 0, -6.5] }, { ...FIXED, tags: ['punso'] });
  L.spawn('tree', (b) => buildTree(b, 6, 3), { pos: [-28, 0, -26] }, { ...FIXED, tags: ['tree'] });
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[-28, 0, 1.3], [4, -26, 1.1], [30, -28, 1.2], [-6, -27, 0.9]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x + z));
  }, {}, FIXED);

  // Zone C: the evacuation center on its plateau.
  L.spawn('plateau', (b) => {
    b.box(10, 3.2, 24, { color: PAL.rock, pattern: Pattern.cobble, r: 0.15 }, { pos: [29, 1.6, -14] });
    b.box(10.2, 0.2, 24.2, { color: 0x8fae5a, r: 0.05 }, { pos: [29, 3.1, -14] });
  }, {}, { flags: { anchored: true } });
  L.spawn('evac-hall', (b) => buildEvacHall(b), { pos: [30, 3.2, -22], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['evacuation'] });
  return L.pieces;
}

export const mayon: LevelDef = {
  id: 'mayon',
  name: 'Bulkang Mayon',
  places: [
    { id: 'baryo', name: 'Baryo', icon: 'house', pos: [0, 6, 34], view: [0, 4, 50] },
    { id: 'lava', name: 'Daloy ng Lava', icon: 'star', pos: [2, 4, 9], desc: 'Mainit! Huwag tumapak.', view: [2, 6, 26] },
    { id: 'kamalig', name: 'Kamalig', icon: 'house', pos: [-20, 8.5, -13] },
    { id: 'punso', name: 'Punso ng Nuno', icon: 'nature', pos: [-14, 3.2, -6.5], desc: 'Magsabi ng Tabi-tabi po (E) bago kunan!' },
    { id: 'mataas', name: 'Mataas na Lupa', icon: 'viewpoint', pos: [29, 8, -14], travel: [29, 3.4, -10] },
    { id: 'evac', name: 'Evacuation Center', icon: 'hall', pos: [30, 11, -22], desc: 'Ligtas na lugar para sa lahat', view: [14, 6, -2] },
  ],
  welcome: {
    title: 'Bulkang Mayon',
    subtitle: 'Ang Perpektong Bulkan · Albay',
    about: 'Ang Bulkang Mayon sa Albay ay kilala sa halos perpektong hugis nito. Pumuputok ito! Kailangang makarating ang lahat sa Evacuation Center.',
    goal: 'Gumawa ng ligtas na daan sa ibabaw ng lava at makarating sa Evacuation Center.',
    steps: ['Kausapin si Kapitan Celso.', 'Gamitin ang mga litrato para tumawid sa lava; huwag tumapak dito.', 'Igalang ang Nuno sa punso: Tabi-tabi po muna (E) bago kumuha ng litrato.'],
    landmarks: ['baryo', 'lava', 'punso', 'evac'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, 0.4, 40], yaw: 0 },
  build,
  backdrop: { hills: true, volcano: true },
  goal: { pos: [30, 3.25, -5], radius: 2.2 },
  tarsiSpot: [-27, 0.2, 34],
  fluids: [
    { kind: 'lava', min: [-32, 4], max: [36, 14], y: -0.5, hazard: true },
    { kind: 'lava', min: [8, -30], max: [20, 4], y: -0.5, hazard: true },
  ],
  checkpoints: [
    { pos: [0, 0.2, -1], radius: 3.5, yaw: 0 },
    { pos: [23, 0.2, -13], radius: 3, yaw: -Math.PI / 2 },
  ],
  nuno: { pos: [-14, 0.8, -6.5] },
  npcs: [
    {
      id: 'celso',
      name: 'Kapitan Celso',
      outfit: { ...NPC_OUTFITS.mangKanor, shirt: 0xff8a3d, hat: 'cap', hatColor: 0x2b2b30 },
      pos: [7, 0, 30],
      yaw: -Math.PI / 2,
      routine: { kind: 'idle', emote: 'think' },
      marker: '!',
      nameTag: true,
      chatter: ['Bilisan natin! Umaagos na ang lava!', 'Ligtas sa evacuation center sa may talampas.'],
      interact: { prompt: 'Kausapin si Kapitan Celso', line: 'Takbo na!', dialogue: 'celso' },
    },
    {
      id: 'pilar',
      name: 'Nars Pilar',
      outfit: { ...NPC_OUTFITS.tourist, shirt: 0xffffff, shirtTrim: PAL.jeepRed, hat: 'none', hairStyle: 'bun' },
      pos: [32, 3.2, -11],
      yaw: Math.PI / 2,
      routine: { kind: 'idle' },
      nameTag: true,
      chatter: ['Dito! Ligtas dito!', 'Salamat sa Diyos at nakarating ka!'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-24, 0.2, 18] },
    { id: 'p2', kind: 'piso', pos: [24, 0.2, 20] },
    { id: 'p3', kind: 'piso', pos: [-26, 0.2, -2] },
    { id: 'p4', kind: 'piso', pos: [-20, 3.4, -10] },
    { id: 'p5', kind: 'piso', pos: [32, 0.2, -28] },
    { id: 'orb', kind: 'liwanag', pos: [-29, 0.3, -27] },
    { id: 'film', kind: 'film', pos: [10, 0.2, 40] },
  ],
  hints: [
    'Hindi matatawid ang lava... pero puwede kang gumawa ng bagong lupa! Kunan ang bakanteng kalsada sa likod mo, tapos ilagay nang nakaharap sa lava, ilang hakbang bago ang gilid.',
    'May Nuno sa punso sa tabi ng kamalig. Bago mo siya kunan, sabihin muna ang "Tabi-tabi po" (E)!',
    'Ang kamalig at ang hagdan nito ay kasing-taas ng talampas. Kunan ang buong bukid nang nakaharap sa kanluran, tapos ilagay nang nakaharap sa silangan, mga tatlong hakbang bago ang lava.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Paglikas sa Mayon',
      kind: 'main',
      desc: 'Pumutok ang bulkan! Tulungan si Kapitan Celso na makarating sa evacuation center.',
      timer: 420,
      objectives: [
        { id: 'lava1', kind: 'reach', text: 'Tumawid sa unang daloy ng lava', zone: { pos: [0, 0.5, -1], radius: 4 } },
        { id: 'nuno', kind: 'flag', text: 'Magpaalam sa Nuno: "Tabi-tabi po"', flag: 'nuno_ok' },
        { id: 'evac', kind: 'reach', text: 'Umakyat sa evacuation center', zone: { pos: [28, 3.7, -13], radius: 5 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'magalang', title: 'Magalang', kind: 'challenge', objectives: [{ id: 'm', kind: 'noFlag', text: 'Huwag galitin ang Nuno', flag: 'nuno_angry' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 2 litrato o mas kaunti', max: 2 }] },
    { id: 'bilis', title: 'Kidlat sa Bulkan', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 3 minuto', seconds: 180 }] },
  ],
};

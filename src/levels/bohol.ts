/**
 * World 3 — Chocolate Hills, Bohol (Zoom lens). Tarsi's home forest.
 * Rescue three baby tarsiers: blow up Ranger Liza's toy bridge (3× Zoom) to
 * reach the lake island, carve away the boulder sealing the cave, and copy the
 * ranger hut's porch stairs up to the high rock.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildGround } from '@/models/structures';
import { buildBush, buildGrassPatch, buildRock, buildTree } from '@/models/nature';
import { buildBabyTarsier, buildChocolateHill, buildRangerHut, buildTable, buildToyBridge } from '@/models/countryside';
import type { LevelDef } from './types';

const LAKE = { x0: -20, x1: 20, z0: -30, z1: -4 };

function build() {
  const L = new LevelBuilder();
  L.spawn('ground', (b) => buildGround(b, -90, 90, -90, 90, LAKE));
  L.spawn('lake', (b) => {
    b.box(40, 1, 26, { color: PAL.sand, r: 0.02 }, { pos: [0, -3.5, -17] });
    b.add(S.slab(40, 0.1, 26, 40, 26), { color: PAL.water, mat: 'water', swayFn: (x, _y, z) => Math.max(1 - Math.min(20 - Math.abs(x), 13 - Math.abs(z + 0)) / 1.6, 0) }, { pos: [0, -0.4, -17] });
  });

  // Tarsier 1: the lake island (anchored so placed photos can't erase it).
  L.spawn('island', (b) => {
    b.box(6, 3.12, 8, { color: PAL.grassDark, pattern: Pattern.grass, r: 0.3 }, { pos: [0, -1.44, -16] });
    b.add(S.blob(0.9, 1, 0.15, 3), { color: PAL.leaf, sway: 0.3, collide: false }, { pos: [-1.8, 0.6, -18.5] });
    b.at({ pos: [0.6, 0.12, -14.5], rot: [0, Math.PI, 0] }, () => buildBabyTarsier(b));
  }, {}, { flags: { anchored: true }, tags: ['tarsier'] });

  // The ranger's outdoor work tables (tops at 1.0 m) with the toy bridge.
  L.spawn('table-toy', (b) => {
    buildTable(b, 6, 1.4, 1.0);
    b.at({ pos: [0, 1.0, 2.6] }, () => buildToyBridge(b, 3));
  }, { pos: [0, 0, 22] }, { tags: ['toy_bridge', 'bridge'] });
  L.spawn('ranger-hut', (b) => buildRangerHut(b), { pos: [20, 0, 30] }, { tags: ['hut', 'stairs'] });

  // Tarsier 2: the cave, sealed by a boulder. The rock outcrop itself is anchored.
  L.spawn('outcrop', (b) => {
    b.box(4, 7, 10, { color: PAL.rock, r: 0.3 }, { pos: [-34, 3.5, -11] });
    b.box(4, 7, 10, { color: PAL.rock, r: 0.3 }, { pos: [-26, 3.5, -11] });
    b.box(4.4, 4, 10, { color: PAL.rockDark, r: 0.3 }, { pos: [-30, 5, -11] });
    b.box(12, 7, 2, { color: PAL.rock, r: 0.3 }, { pos: [-30, 3.5, -17] });
    b.at({ pos: [-30, 0, -14], rot: [0, 0, 0] }, () => buildBabyTarsier(b));
  }, {}, { flags: { anchored: true }, tags: ['cave', 'tarsier'] });
  L.spawn('boulder', (b) => b.add(S.blob(1.9, 1, 0.15, 9), { color: PAL.rockDark }, { pos: [0, 1.6, 0], scale: [1.15, 1, 1] }), { pos: [-30, 0, -5.4] }, { tags: ['boulder'] });

  // Tarsier 3: on top of a high rock (front face at z = 4).
  L.spawn('high-rock', (b) => {
    b.box(4, 1.8, 4, { color: PAL.rock, pattern: Pattern.cobble, r: 0.15 }, { pos: [0, 0.9, 0] });
    b.at({ pos: [0, 1.8, 1.4] }, () => buildBabyTarsier(b));
  }, { pos: [24, 0, 2] }, { flags: { anchored: true }, tags: ['tarsier'] });

  // Chocolate Hills + forest.
  const hills: [number, number, number, number][] = [[-52, 30, 8, 7], [52, -30, 9, 8], [46, 46, 7, 6], [-62, -22, 9, 8], [0, -60, 10, 8], [-34, -46, 8, 7], [64, 12, 8, 7], [-70, 54, 9, 8]];
  hills.forEach(([x, z, r, h], i) => L.spawn('hill', (b) => buildChocolateHill(b, r, h, i + 1), { pos: [x, 0, z] }, { tags: ['chocolate_hill'] }));
  for (const [x, z] of [[-40, 10], [36, 16], [-14, 36], [30, -6], [-46, -6], [10, 44], [40, -50]] as const) L.spawn('tree', (b) => buildTree(b, 6, Math.abs(x + z)), { pos: [x, 0, z] }, { tags: ['tree'] });
  for (const [x, z] of [[-8, 30], [8, 14], [-22, 20], [28, 20]] as const) L.spawn('bush', (b) => buildBush(b, 1.2, 0xff7aa8, Math.abs(x * 3 + z)), { pos: [x, 0, z] });
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[-12, 6, 1.2], [34, -14, 1.5], [-40, 32, 1.1]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  });
  L.spawn('grass', (b) => {
    for (const [x, z] of [[-30, 30], [30, 30], [0, 46], [40, -40], [-20, -40]] as const) b.at({ pos: [x, 0, z] }, () => buildGrassPatch(b, 12, 10, 22, x * 2 + z));
  });
  return L.pieces;
}

export const bohol: LevelDef = {
  id: 'bohol',
  name: 'Chocolate Hills',
  places: [
    { id: 'lawa', name: 'Lawa', icon: 'water', pos: [0, 3, -17], minor: true },
    { id: 'isla', name: 'Isla ng Tarsier', icon: 'nature', pos: [0, 5, -16], desc: 'May batang tarsier na naiwan dito', view: [0, 4, 8] },
    { id: 'laruan', name: 'Laruang Tulay', icon: 'photo', pos: [0, 4, 22], desc: 'Kunan gamit ang Zoom lens, tapos ilagay nang malaki!', view: [0, 3, 32] },
    { id: 'kubo', name: 'Kubo ni Ranger Liza', icon: 'house', pos: [20, 7.5, 30], view: [8, 3, 40] },
    { id: 'kweba', name: 'Kweba', icon: 'fort', pos: [-30, 9, -11], desc: 'Nakaharang ang malaking bato', view: [-20, 4, 6] },
    { id: 'bato', name: 'Mataas na Bato', icon: 'climb', pos: [24, 6, 2], minor: true },
  ],
  welcome: {
    title: 'Chocolate Hills',
    subtitle: 'Tahanan ni Tarsi · Bohol',
    about: 'Ang Chocolate Hills ng Bohol ay daan-daang burol na kulay tsokolate kapag tag-araw. Dito nakatira ang mga tarsier, at tatlong batang tarsier ang naiwan sa mahirap na lugar!',
    goal: 'Iligtas ang tatlong batang tarsier gamit ang Zoom lens, tapos pumasok sa Liwanag Portal.',
    steps: ['Kausapin si Ranger Liza sa kubo niya.', 'Kunan ang laruang tulay gamit ang Zoom (scroll) at ilagay ito nang malaki papunta sa isla.', 'Alisin ang bato sa kweba at gumawa ng hagdan papunta sa mataas na bato.'],
    landmarks: ['laruan', 'isla', 'kweba', 'kubo'],
  },
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 40], yaw: 0 },
  build,
  backdrop: { hills: true },
  lenses: ['zoom'],
  goal: { pos: [0, 0.12, -44], radius: 2.2 },
  tarsiSpot: [46, 0.2, -18],
  npcs: [
    {
      id: 'liza',
      name: 'Ranger Liza',
      outfit: { ...NPC_OUTFITS.tourist2, shirt: 0x2fae66, shirtTrim: 0x5e3a24, pants: 0x5e4a36, hat: 'cap', hatColor: 0x2fae66 },
      pos: [6, 0, 26],
      yaw: Math.PI,
      routine: { kind: 'idle', emote: 'think' },
      marker: '!',
      nameTag: true,
      chatter: ['Shh... mahiyain ang mga tarsier.', 'Ang laruan kong tulay — gawa ko \'yan!'],
      interact: { prompt: 'Kausapin si Ranger Liza', line: 'Salamat sa pagdating!', dialogue: 'liza' },
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-10, 0.2, 30] },
    { id: 'p2', kind: 'piso', pos: [24, 2.0, 1.2] },
    { id: 'p3', kind: 'piso', pos: [-30, 0.2, -11] },
    { id: 'p4', kind: 'piso', pos: [30, 0.2, -36] },
    { id: 'p5', kind: 'piso', pos: [-1.5, 0.3, -18] },
    { id: 'orb', kind: 'liwanag', pos: [1.5, 0.3, -18.5] },
    { id: 'film', kind: 'film', pos: [16, 0.2, 36] },
  ],
  hints: [
    'Eeek! Ang laruang tulay sa mesa... subukan ang Zoom lens at mag-scroll hanggang 3×!',
    'Kunan ang laruang tulay mula sa dulo ng mesa, nakatingin sa haba nito. Ilagay sa pampang ng lawa, nakaharap sa isla!',
    'Ang malaking bato sa kuweba? Kahit anong litrato ng bakanteng lupa ay papalit dito!',
    'Ang hagdan ng kubo ni Ranger Liza ay kasing-taas ng batong may tarsier...',
  ],
  missions: [
    {
      id: 'main',
      title: 'Iligtas ang mga Tarsier',
      kind: 'main',
      desc: 'Tatlong batang tarsier ang na-stranded. Tulungan si Ranger Liza!',
      objectives: [
        { id: 't1', kind: 'reach', text: 'Iligtas ang tarsier sa isla', zone: { pos: [0.6, 0.6, -14.5], radius: 2.2 } },
        { id: 'boulder', kind: 'placeInZone', text: 'Alisin ang batong nakaharang sa kuweba', zone: { pos: [-30, 1.5, -5.4], radius: 1.8 } },
        { id: 't2', kind: 'reach', text: 'Iligtas ang tarsier sa kuweba', zone: { pos: [-30, 0.6, -14], radius: 2.2 } },
        { id: 't3', kind: 'reach', text: 'Iligtas ang tarsier sa mataas na bato', zone: { pos: [24, 2.4, 3.4], radius: 2.2 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'higante', title: 'Higante!', kind: 'challenge', objectives: [{ id: 'g', kind: 'placeScaled', text: 'Maglagay ng litrato na 2.5× o mas malaki', min: 2.5 }] },
    { id: 'maliit', title: 'Maliit na Mundo', kind: 'challenge', objectives: [{ id: 's', kind: 'placeScaled', text: 'Maglagay ng litrato na 0.5× o mas maliit', max: 0.5 }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 4 litrato o mas kaunti', max: 4 }] },
  ],
};

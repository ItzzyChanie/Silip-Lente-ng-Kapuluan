/**
 * World 6 — Underground River, Palawan (Flash lens). Ride Mang Islaw's bangka
 * into the dark cave (light the way with a Flash photo carried from the sunny
 * lagoon), then cross the chamber pool on Diwata stones that only appear in
 * light, and trade a photo of the fireflies with the lonely Kapre of the balete.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildPalm, buildRock } from '@/models/nature';
import { buildBalete, buildDock, buildFireflyBush } from '@/models/worldProps';
import { removeTag } from '@/game/levelScript';
import { toast } from '@/store/hudStore';
import type { LevelDef } from './types';

const ROCK = { flags: { anchored: true, photographable: false } };
const FLOOR = { flags: { anchored: true } };
const PATH: [number, number, number][] = [
  [0, -0.3, 24],
  [0, -0.3, -6],
  [-12, -0.3, -26],
  [-12, -0.3, -48],
  [0, -0.3, -64],
];

function build() {
  const L = new LevelBuilder();
  // Sunny lagoon outside.
  L.spawn('beach', (b) => b.box(60, 2, 34, { color: PAL.sand, pattern: Pattern.grass, r: 0, outline: false }, { pos: [0, -1, 43] }), {}, FLOOR);
  L.spawn('dock', (b) => buildDock(b, 4, 3), { pos: [0, 0, 28] }, { ...FLOOR, tags: ['floats'] });
  for (const [x, z, h] of [[-20, 40, 7], [18, 44, 6], [-12, 54, 7], [24, 30, 6]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x + z)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  L.spawn('riverbed', (b) => b.box(80, 1, 110, { color: 0x2a3a3a, r: 0 }, { pos: [0, -3.5, -30] }), {}, ROCK);

  // Karst cliff with the cave mouth (x∈[-5,5], 6 m tall).
  L.spawn('cliff', (b) => {
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [-17.5, 9, 10] });
    b.box(25, 22, 8, { color: PAL.rock, r: 0.4 }, { pos: [17.5, 9, 10] });
    b.box(10, 14, 8, { color: PAL.rock, r: 0.4 }, { pos: [0, 13, 10] });
    for (let i = 0; i < 8; i++) b.add(S.blob(3, 1, 0.3, i + 50), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.1, collide: false }, { pos: [-26 + i * 7.5, 20, 9] });
    for (const x of [-30, 30]) b.box(2, 10, 40, { color: PAL.rock, r: 0.3 }, { pos: [x, 4, 40] });
  }, {}, ROCK);

  // The river tunnel: walls + ceiling along every segment of the boat path.
  L.spawn('tunnel', (b) => {
    for (let i = 0; i < PATH.length - 1; i++) {
      const [ax, , az] = PATH[i];
      const [bx, , bz] = PATH[i + 1];
      const len = Math.hypot(bx - ax, bz - az) + (i === 0 ? -10 : 6);
      const yaw = Math.atan2(bx - ax, bz - az);
      const cx = (ax + bx) / 2 + (i === 0 ? Math.sin(yaw) * 5 : 0);
      const cz = (az + bz) / 2 + (i === 0 ? Math.cos(yaw) * 5 : 0);
      const px = Math.cos(yaw);
      const pz = -Math.sin(yaw);
      for (const s of [-1, 1]) b.box(2, 10, len, { color: i % 2 ? PAL.rockDark : PAL.rock, r: 0.4 }, { pos: [cx + px * s * 5, 3, cz + pz * s * 5], rot: [0, yaw, 0] });
      b.box(12, 2, len, { color: PAL.rockDark, r: 0.4 }, { pos: [cx, 7, cz], rot: [0, yaw, 0] });
      for (let k = 0; k < 4; k++) b.add(S.cone(0.4, 1.8, 6), { color: 0x6a6a72 }, { pos: [cx + px * (k - 1.5) * 2 + Math.sin(yaw) * (k * 3 - 4), 5.2, cz + pz * (k - 1.5) * 2 + Math.cos(yaw) * (k * 3 - 4)], rot: [Math.PI, 0, 0] });
    }
  }, {}, ROCK);

  // The balete chamber.
  L.spawn('chamber-floor', (b) => {
    b.box(42, 2, 40, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [1, -1, -85] });
    b.box(20, 2, 36, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [-48, -1, -86] }); // firefly grotto
    b.box(12, 2, 18, { color: 0x6a6a5a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -114] }); // portal room
  }, {}, FLOOR);
  L.spawn('chamber-rock', (b) => {
    b.box(57, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [-31.5, 5, -106] }); // north wall, west of the opening
    b.box(21, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [13.5, 5, -106] }); // ...and east of it (opening x∈[-3,3])
    b.box(34, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [-41, 5, -66] });
    b.box(16, 14, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [14, 5, -66] });
    b.box(2, 14, 42, { color: PAL.rockDark, r: 0.4 }, { pos: [23, 5, -86] });
    b.box(2, 14, 42, { color: PAL.rockDark, r: 0.4 }, { pos: [-59, 5, -86] });
    // Ceiling with a hole for the sunbeam at (-12, -80).
    b.box(44, 2, 40, { color: PAL.rock, r: 0.4 }, { pos: [-36, 11, -86] });
    b.box(33, 2, 40, { color: PAL.rock, r: 0.4 }, { pos: [6.5, 11, -86] });
    b.box(4, 2, 12, { color: PAL.rock, r: 0.4 }, { pos: [-12, 11, -72] });
    b.box(4, 2, 22, { color: PAL.rock, r: 0.4 }, { pos: [-12, 11, -95] });
    // Portal room.
    for (const x of [-7, 7]) b.box(2, 8, 18, { color: PAL.rockDark, r: 0.4 }, { pos: [x, 3, -115] });
    b.box(16, 8, 2, { color: PAL.rockDark, r: 0.4 }, { pos: [0, 3, -124] });
    b.box(16, 2, 20, { color: PAL.rock, r: 0.4 }, { pos: [0, 7, -115] });
    for (let i = 0; i < 10; i++) b.add(S.cone(0.5, 2.2, 6), { color: 0x6a6a72 }, { pos: [-50 + i * 7, 8.9, -70 - (i % 3) * 12], rot: [Math.PI, 0, 0] });
  }, {}, ROCK);
  L.spawn('north-wall-gap', (b) => b.box(6, 6, 2, { color: PAL.rockDark, r: 0.3 }, { pos: [0, 9, -106] }), {}, ROCK);
  L.spawn('pool-bed', (b) => b.box(18, 1, 40, { color: 0x1f3a40, r: 0 }, { pos: [-29, -6.5, -86] }), {}, ROCK);

  // The Kapre's balete, its roots sealing the passage to the portal.
  L.spawn('balete', (b) => buildBalete(b), { pos: [13, 0, -98] }, ROCK);
  L.spawn('roots', (b) => {
    for (let i = 0; i < 7; i++) b.cyl(0.35, 6, { color: 0x7a5a42, bevel: 0.08, radial: 8 }, { pos: [-2.6 + i * 0.86, 3, -105], rot: [0, 0, (i % 2 ? 0.12 : -0.12)] });
    b.box(7, 0.8, 1.2, { color: 0x6a4a36, r: 0.2 }, { pos: [0, 0.4, -104.6] });
  }, {}, { flags: { anchored: true, photographable: false }, tags: ['kapre_roots'] });

  // Firefly grotto beyond the pool (anchored so a placed photo can't erase them).
  for (const [x, z, sd] of [[-48, -84, 1], [-51, -91, 2], [-45, -79, 3], [-53, -80, 4]] as const) L.spawn('fireflies', (b) => buildFireflyBush(b, sd), { pos: [x, 0, z] }, { flags: { anchored: true }, tags: ['fireflies'] });
  // Glowing cave lanterns + rocks for atmosphere.
  L.spawn('lanterns', (b) => {
    for (const [x, z] of [[-16, -70], [16, -72], [-16, -100], [4, -102], [-40, -94], [-3, -110], [3, -120]] as const) {
      b.cyl(0.06, 1.4, { color: PAL.narraDark, bevel: 0.02, radial: 6 }, { pos: [x, 0.7, z] });
      b.box(0.35, 0.45, 0.35, { color: PAL.glowWarm, mat: 'glow', r: 0.08, jitter: 0, collide: false }, { pos: [x, 1.6, z] });
    }
  }, {}, FLOOR);
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[18, -80, 1.4], [-6, -98, 1.0], [12, -70, 0.9]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  }, {}, FLOOR);
  return L.pieces;
}

const KAPRE = { ...NPC_OUTFITS.kutsero, skin: 0x5a3a28, hair: 0x1a1a1a, shirt: 0x3a4a2a, shirtTrim: undefined, pants: 0x2a2a20, hat: 'none' as const, mood: 'neutral' as const };

export const underground: LevelDef = {
  id: 'underground',
  name: 'Underground River',
  places: [
    { id: 'sabang', name: 'Sabang Beach', icon: 'water', pos: [0, 4, 45], view: [0, 3, 54] },
    { id: 'daungan', name: 'Daungan ng Bangka', icon: 'boat', pos: [0, 5, 28], desc: '[E] Sumakay sa bangka ni Mang Islaw', view: [6, 3, 40] },
    { id: 'bunganga', name: 'Bunganga ng Kweba', icon: 'fort', pos: [0, 16, 12], view: [0, 4, 34] },
    { id: 'kuweba', name: 'Malaking Kuweba', icon: 'fort', pos: [-12, 12, -80], desc: 'Madilim! Gamitin ang Flash lens.' },
    { id: 'lawa', name: 'Lawa sa Kweba', icon: 'water', pos: [-29, 3, -86], minor: true },
    { id: 'balete', name: 'Puno ng Balete', icon: 'nature', pos: [13, 15, -98], desc: 'Dito nakatira ang Kapre', view: [0, 3, -80] },
  ],
  welcome: {
    title: 'Underground River',
    subtitle: 'Puerto Princesa · Palawan',
    about: 'Ang Underground River sa Palawan ay isang mahabang ilog sa loob ng kweba ng apog. Madilim sa loob, kaya kailangan mo ng liwanag. May Kapre na nagbabantay sa dulo!',
    goal: 'Sumakay sa bangka papasok sa kweba, dalhin ang liwanag sa dilim, at kausapin ang Kapre ng Balete.',
    steps: ['Sumakay sa bangka ni Mang Islaw sa Daungan (E).', 'Kumuha ng litrato sa liwanag ng araw gamit ang Flash lens at ilagay ito sa madilim na kweba.', 'Hanapin ang Puno ng Balete at kausapin ang Kapre.'],
    landmarks: ['daungan', 'bunganga', 'kuweba', 'balete'],
  },
  lighting: 'cave',
  spawn: { pos: [0, 0.4, 50], yaw: 0 },
  build,
  backdrop: { hills: true },
  lenses: ['flash'],
  goal: { pos: [0, 0.1, -116], radius: 2.2 },
  tarsiSpot: [-55, 0.2, -94],
  lightZones: [{ min: [-40, -10, 9], max: [40, 40, 80], preset: 'noon' }],
  daylight: [{ min: [-14, -1, -82], max: [-10, 8, -78] }],
  fluids: [
    { kind: 'water', min: [-30, -66], max: [30, 26], y: -0.3, hazard: true, swim: false },
    { kind: 'water', min: [-38, -106], max: [-20, -66], y: -0.4, hazard: true, swim: false },
  ],
  diwata: [0, 1, 2, 3, 4].map((i) => ({ pos: [-21.8 - i * 3.6, -0.2, -86] as [number, number, number], size: [3.4, 0.4, 2.4] as [number, number, number] })),
  checkpoints: [{ pos: [0, 0.2, -71], radius: 4, yaw: 0 }],
  ride: {
    model: 'bangka',
    path: PATH,
    speed: 4.2,
    seat: [0, 0.45, -0.6],
    prompt: 'Sumakay sa bangka ni Mang Islaw',
    stops: [{ at: 14, flag: 'lit_river', check: 'lit', len: 11, msg: ['Ang dilim sa loob!', 'Hindi makita ni Mang Islaw ang daan. Maglagay ng Flash photo (kuha sa liwanag) sa harap!'] }],
    exit: { pos: [0, 0.2, -71], yaw: 0 },
  },
  npcs: [
    {
      id: 'islaw',
      name: 'Mang Islaw',
      outfit: { ...NPC_OUTFITS.kutsero, shirt: 0x2bc4b4, hat: 'salakot' },
      pos: [3.5, 0, 31],
      yaw: Math.PI,
      routine: { kind: 'idle' },
      marker: '!',
      nameTag: true,
      chatter: ['Sakay na! Pero madilim sa loob, ha.', 'Ang Flash lens, iho — kumuha ka habang maliwanag pa!'],
      interact: { prompt: 'Kausapin si Mang Islaw', line: 'Tara na sa ilog!', dialogue: 'islaw' },
    },
    {
      id: 'kapre',
      name: 'Ang Kapre',
      outfit: KAPRE,
      pos: [9, 0, -93],
      yaw: Math.PI * 0.85,
      routine: { kind: 'idle', emote: 'think' },
      marker: '?',
      nameTag: true,
      scale: 2.3,
      chatter: ['Hmmm... matagal na akong nag-iisa.', 'Naaalala ko pa ang mga alitaptap...'],
      interact: { prompt: 'Kausapin ang Kapre', line: 'Hmmm?', dialogue: 'kapre' },
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-14, 0.2, 36] },
    { id: 'p2', kind: 'piso', pos: [16, 0.2, -80] },
    { id: 'p3', kind: 'piso', pos: [-54, 0.2, -86] },
    { id: 'p4', kind: 'piso', pos: [-29, 0.5, -86] },
    { id: 'p5', kind: 'piso', pos: [0, 0.2, -110] },
    { id: 'orb', kind: 'liwanag', pos: [-47, 0.3, -95] },
    { id: 'film', kind: 'film', pos: [12, 0.2, 52] },
  ],
  hints: [
    'Ang Flash lens ay nagdadala ng liwanag ng araw. Kumuha ng litrato (kahit langit lang!) sa maliwanag na lagoon bago sumakay.',
    'Sa madilim na bahagi ng ilog, ilagay ang Flash photo sa harap ng bangka.',
    'Sa silid ng balete, may sinag ng araw mula sa butas sa kisame. Tumayo roon at kumuha ng Flash photo, tapos ilagay sa gilid ng malalim na tubig...',
    'Gusto ng Kapre na makita ulit ang mga alitaptap sa kabila ng tubig. Kunan sila at hawakan ang litrato habang kinakausap siya.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Kapre ng Balete',
      kind: 'main',
      desc: 'Pasukin ang ilog sa ilalim ng lupa at alamin kung bakit malungkot ang Kapre.',
      objectives: [
        { id: 'board', kind: 'flag', text: 'Sumakay sa bangka ni Mang Islaw', flag: 'boarded' },
        { id: 'light', kind: 'flag', text: 'Liwanagan ang madilim na ilog (Flash lens)', flag: 'lit_river' },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa silid ng balete', flag: 'ride_done' },
        { id: 'talk', kind: 'talk', text: 'Kausapin ang malungkot na Kapre', npc: 'kapre' },
        { id: 'gift', kind: 'deliver', text: 'Ipakita sa Kapre ang litrato ng mga alitaptap', npc: 'kapre', tag: 'fireflies' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 3 litrato o mas kaunti', max: 3 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'bilis', title: 'Mabilis na Bangkero', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 4 na minuto', seconds: 240 }] },
  ],
  onObjective: (id) => {
    if (id === 'gift') {
      removeTag('kapre_roots');
      toast('unlock', 'Ngumiti ang Kapre!', '"Salamat, bata. Hinila ko na ang mga ugat. Malaya na rin ako."');
    }
  },
};

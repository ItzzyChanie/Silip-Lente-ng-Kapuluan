/**
 * World 7 — Boracay Sunset (Salamin / Mirror lens). At noon the tide is high
 * and the sandbar to the islet is under water. Ate Joy's sunset postcard
 * brings the sunset — and the low tide — with it. On the islet, the lifeguard
 * tower's stairs only fit the climb when placed mirrored.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildPalm, buildRock } from '@/models/nature';
import { buildPosterStand } from '@/models/props';
import { buildSariSari } from '@/models/buildings';
import { buildLifeguardTower } from '@/models/worldProps';
import { useGame } from '@/store/gameStore';
import { setPeriod } from '@/game/timeWeather';
import type { LevelDef } from './types';

const ROCK = { flags: { anchored: true } };

/** Ate Joy's postcard: a sunset beach, photographed long ago. */
function stageSunset(L: LevelBuilder) {
  L.spawn('sand', (b) => b.box(16, 2, 14, { color: PAL.sand, r: 0, outline: false }, { pos: [0, -1, -5] }));
  L.spawn('palm', (b) => buildPalm(b, 6, 3), { pos: [-4, 0, -8] }, { tags: ['tree', 'palm'] });
  L.spawn('bangka-sign', (b) => b.box(1.6, 0.8, 0.1, { color: PAL.jeepBlue, r: 0.03 }, { pos: [3, 1.2, -6] }));
}

function build() {
  const L = new LevelBuilder();
  L.spawn('beach', (b) => b.box(120, 2, 52, { color: 0xf6ead0, pattern: Pattern.grass, r: 0, outline: false }, { pos: [0, -1, 36] }));
  L.spawn('seabed', (b) => b.box(120, 1, 92, { color: 0xd8c8a0, r: 0 }, { pos: [0, -3, -36] }), {}, { flags: { anchored: true, photographable: false } });
  // The sandbar to the islet and the sandy landing in front of it (just under water at high tide).
  L.spawn('sandbar', (b) => b.box(5, 2, 24, { color: 0xeadcb8, r: 0, outline: false }, { pos: [0, -1.3, -2] }), {}, { ...ROCK, tags: ['floats'] });
  L.spawn('landing', (b) => b.box(22, 2, 16, { color: 0xeadcb8, r: 0, outline: false }, { pos: [-1, -1.3, -22] }), {}, { ...ROCK, tags: ['floats'] });

  // The islet: tall pillars left and right, a notch (top 6) between them with the portal.
  L.spawn('islet', (b) => {
    b.box(18, 14, 16, { color: PAL.rock, r: 0.4 }, { pos: [-3, 5, -38] }); // pillar 1: x∈[-12,6], top 12
    b.box(4, 8, 16, { color: PAL.rock, r: 0.3 }, { pos: [8, 2, -38] }); // notch: x∈[6,10], top 6
    b.box(10.5, 14, 24, { color: PAL.rockDark, r: 0.4 }, { pos: [14.75, 5, -34] }); // pillar 2 + protrusion: x∈[9.5,20], z∈[-46,-22]
    b.box(3, 2, 0.6, { color: PAL.rock, r: 0.1 }, { pos: [8.5, 7, -30.3] }); // parapet: notch opening only at x∈[6,7]
    b.box(4.2, 0.25, 16.2, { color: PAL.grass, r: 0.05 }, { pos: [8, 6, -38] });
    for (let i = 0; i < 5; i++) b.add(S.blob(1.6, 1, 0.2, i + 60), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.15, collide: false }, { pos: [-10 + i * 6, 12.4, -40 + (i % 2) * 4] });
  }, {}, ROCK);
  L.spawn('palm', (b) => buildPalm(b, 6, 9), { pos: [-6, 12, -40] }, { flags: { anchored: true }, tags: ['tree', 'palm'] });

  // Beach: lifeguard tower (its stairs are the key), Ate Joy's shop, palms.
  L.spawn('lifeguard-tower', (b) => buildLifeguardTower(b), {}, { tags: ['tower', 'stairs'] });
  L.spawn('shop', (b) => buildSariSari(b), { pos: [-22, 0, 36], rot: [0, Math.PI / 2, 0] }, { tags: ['tindahan'] });
  L.spawn('postcard-stand', (b) => buildPosterStand(b), { pos: [-14, 0, 30] });
  for (const [x, z, h] of [[-32, 24, 7], [24, 28, 6], [34, 44, 7], [-40, 48, 6], [14, 54, 7]] as const) L.spawn('palm', (b) => buildPalm(b, h, Math.abs(x * z)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  L.spawn('umbrellas', (b) => {
    for (const [x, z, c] of [[-28, 40, PAL.jeepRed], [28, 40, PAL.jeepBlue], [40, 30, PAL.jeepYellow]] as const) {
      b.cyl(0.05, 2.6, { color: PAL.offWhite, bevel: 0.01, radial: 6 }, { pos: [x, 1.3, z] });
      b.add(S.cone(1.6, 0.6, 12), { color: c, collide: false }, { pos: [x, 2.7, z] });
    }
  });
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[-50, 14, 1.6], [46, 12, 1.4]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  });
  return L.pieces;
}

export const boracay: LevelDef = {
  id: 'boracay',
  name: 'Boracay Sunset',
  places: [
    { id: 'white_beach', name: 'White Beach', icon: 'water', pos: [0, 4, 36], view: [0, 4, 52] },
    { id: 'tindahan', name: 'Tindahan ni Ate Joy', icon: 'shop', pos: [-22, 6.5, 36] },
    { id: 'postcard', name: 'Postcard Stand', icon: 'photo', pos: [-14, 4.2, 30], desc: '[E] Kunin ang postcard ng paglubog ng araw' },
    { id: 'sandbar', name: 'Sandbar', icon: 'nature', pos: [0, 3, -2], desc: 'Lumilitaw kapag mababa ang tubig (low tide)' },
    { id: 'isla', name: "Willy's Rock", icon: 'viewpoint', pos: [8, 15, -38], desc: 'Nandito ang Liwanag Portal', view: [0, 5, 14] },
  ],
  welcome: {
    title: 'Boracay',
    subtitle: 'White Beach · Aklan',
    about: 'Ang Boracay ay sikat sa puting buhangin at magandang paglubog ng araw. Mataas ang tubig ngayon, kaya hindi ka makatawid papunta sa batong isla!',
    goal: "Pababain ang tubig gamit ang postcard ng paglubog ng araw at umakyat sa Willy's Rock.",
    steps: ['Kunin ang postcard ng paglubog ng araw sa Postcard Stand (E).', 'Ilagay ang postcard: magiging hapon at bababa ang tubig (low tide).', "Lakarin ang sandbar papunta sa Willy's Rock at umakyat sa portal."],
    landmarks: ['white_beach', 'postcard', 'sandbar', 'isla'],
  },
  lighting: 'noon',
  spawn: { pos: [0, 0.4, 50], yaw: 0 },
  build,
  backdrop: { hills: false },
  lenses: ['mirror'],
  goal: { pos: [8, 6.15, -41], radius: 2.2 },
  tarsiSpot: [30, 0.2, 50],
  sunsetTide: true,
  fluids: [{ kind: 'water', min: [-60, -80], max: [60, 10], y: 0.35, yLow: -1.0, lowFlag: 'lowtide', hazard: true, swim: false }],
  checkpoints: [{ pos: [2, -0.1, -18], radius: 4, yaw: 0 }],
  onStart: () => {
    setPeriod('tanghali');
    useGame.getState().setLightPreset('noon');
  },
  posters: [
    {
      id: 'postcard-sunset',
      title: 'Postcard: Paglubog ng Araw',
      position: [-14, 1.75, 30.07],
      yaw: 0,
      stage: stageSunset,
      shot: { pos: [0, 1.6, 1], yaw: 0, pitch: -0.12 },
      range: 12,
      lighting: 'sunset',
      source: 'poster',
    },
  ],
  npcs: [
    {
      id: 'joy',
      name: 'Ate Joy',
      outfit: { ...NPC_OUTFITS.alingNena, shirt: 0xff7aa8, pants: 0xffc93c },
      pos: [-17, 0, 31],
      yaw: Math.PI / 2,
      routine: { kind: 'idle' },
      marker: '!',
      nameTag: true,
      chatter: ['Postcard, suki! Pinakamagandang sunset sa buong mundo!', 'Kapag lumubog ang araw, bumababa ang tubig.'],
      interact: { prompt: 'Kausapin si Ate Joy', line: 'Postcard?', dialogue: 'joy' },
    },
    {
      id: 'paolo',
      name: 'Kuya Paolo',
      outfit: { ...NPC_OUTFITS.tourist2, shirt: PAL.jeepRed, shirtTrim: PAL.jeepYellow, pants: PAL.jeepYellow, hat: 'cap', hatColor: PAL.jeepRed },
      pos: [8, 0, 24],
      yaw: Math.PI,
      routine: { kind: 'path', points: [[8, 24], [14, 26], [8, 28]], speed: 0.8, pause: 3 },
      nameTag: true,
      chatter: ['Bawal lumangoy kapag high tide!', 'Pababa ang hagdan ng tower ko pakaliwa... baliktarin mo kaya?'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-30, 0.2, 44] },
    { id: 'p2', kind: 'piso', pos: [-3, 6.2, 19] },
    { id: 'p3', kind: 'piso', pos: [0, 0.0, -4] },
    { id: 'p4', kind: 'piso', pos: [-8, 0.0, -24] },
    { id: 'p5', kind: 'piso', pos: [36, 0.2, 36] },
    { id: 'orb', kind: 'liwanag', pos: [8.5, 6.4, -36] },
    { id: 'film', kind: 'film', pos: [20, 0.2, 50] },
  ],
  hints: [
    'Mataas ang tubig ngayong tanghali. Ang postcard ni Ate Joy ay kuha noong paglubog ng araw... subukan mong ilagay!',
    'Ang hagdan ng lifeguard tower ay kasing-taas ng gitna ng isla. Kunan ito nang diretso mula sa harap.',
    'Paakyat pakaliwa ang hagdan ng tower, pero ang daan sa isla ay nasa kanan. Gamitin ang Salamin lens (C) para baliktarin ito!',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Diwata ng Alon',
      kind: 'main',
      desc: 'Abutin ang Liwanag Portal sa tuktok ng maliit na isla.',
      objectives: [
        { id: 'tide', kind: 'flag', text: 'Pababain ang tubig: ilagay ang postcard ng paglubog ng araw', flag: 'lowtide' },
        { id: 'cross', kind: 'reach', text: 'Tumawid sa sandbar papunta sa isla', zone: { pos: [2, 0, -20], radius: 5 } },
        { id: 'climb', kind: 'reach', text: 'Umakyat sa tuktok ng isla (Salamin lens)', zone: { pos: [8, 6.5, -35], radius: 3 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 1 litrato lang', max: 1 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'k', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'bilis', title: 'Habol sa Sunset', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 2 minuto', seconds: 120 }] },
  ],
};

/**
 * World 8 — Manila: Jeepney Rush (finale, Double Exposure). Ride Mang Kanor's
 * jeepney through the city: rebuild the road over the Pasig while riding,
 * clear a stalled-traffic barricade, then at Plaza Liwanag merge Lola's old
 * photo of the Arko ng Alaala with a photo of today's giant parol to free the
 * last spirit.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildPalm, buildTree } from '@/models/nature';
import { buildBench, buildFlagPole, buildLampPost, buildPosterStand } from '@/models/props';
import { buildArko, buildBarricade, buildCityBlock, buildGiantParol } from '@/models/worldProps';
import { toast } from '@/store/hudStore';
import type { LevelDef } from './types';

const FIXED = { flags: { anchored: true } };
const COLORS = [0xf3d6a0, 0xc8d8e8, 0xf0b8a0, 0xd8e8c0, 0xe8d0f0, 0xfff0c0];

/** Lola's photo of the plaza when the Arko still stood (1960s). */
function stageArko(L: LevelBuilder) {
  L.spawn('plaza', (b) => b.box(30, 2, 34, { color: PAL.cobble, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -15] }));
  L.spawn('arko', (b) => buildArko(b), { pos: [0, 0, -14] }, { tags: ['arko'] });
  L.spawn('lamps', (b) => {
    for (const x of [-6, 6]) b.at({ pos: [x, 0, -8] }, () => buildLampPost(b));
  });
}

function build() {
  const L = new LevelBuilder();
  // City ground on both banks of the Pasig (gap z∈[-8, 4]).
  L.spawn('ground-north', (b) => b.box(120, 2, 66, { color: 0x9aa08a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, 37] }), {}, FIXED);
  L.spawn('ground-south', (b) => b.box(120, 2, 132, { color: 0x9aa08a, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -74] }), {}, FIXED);
  L.spawn('riverbed', (b) => b.box(120, 1, 12, { color: 0x3a4a40, r: 0 }, { pos: [0, -3.5, -2] }), {}, { flags: { anchored: true, photographable: false } });
  L.spawn('road', (b) => {
    for (const [z0, z1] of [[4, 70], [-110, -8]] as const) b.box(8, 0.12, z1 - z0, { color: 0x5a5a60, r: 0.01, outline: false }, { pos: [0, 0.06, (z0 + z1) / 2] });
    for (let z = -106; z < 68; z += 4) if (z > 6 || z < -10) b.box(0.25, 0.02, 2, { color: PAL.jeepYellow, r: 0, outline: false, jitter: 0 }, { pos: [0, 0.13, z] });
  }, {}, FIXED);
  // Broken bridge ends over the river.
  L.spawn('bridge-ends', (b) => {
    for (const z of [5, -9]) {
      b.box(10, 1.2, 2, { color: PAL.stone, r: 0.06 }, { pos: [0, -0.5, z] });
      for (const x of [-5, 5]) b.box(0.3, 1.2, 2, { color: PAL.stoneDark, r: 0.05 }, { pos: [x, 0.6, z] });
    }
  }, {}, { ...FIXED, tags: ['floats'] });

  // Buildings: north bank set far back (|x| ≥ 24), south bank along the avenue (|x| ≥ 12, ≤ 14 m tall).
  let seed = 1;
  for (const z of [26, 44, 60]) for (const s of [-1, 1]) L.spawn('building', (b) => buildCityBlock(b, 10, 12, 10 + (seed % 3) * 4, COLORS[seed++ % 6], seed), { pos: [s * 30, 0, z], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, { ...FIXED, tags: ['building'] });
  for (const z of [-20, -36, -52, -68, -84]) for (const s of [-1, 1]) L.spawn('building', (b) => buildCityBlock(b, 10, 8, 8 + (seed % 3) * 3, COLORS[seed++ % 6], seed), { pos: [s * 17, 0, z], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, { ...FIXED, tags: ['building'] });
  for (const [x, z] of [[-10, 20], [10, 30], [-10, 50], [10, -30], [-10, -60]] as const) L.spawn('tree', (b) => buildTree(b, 5, Math.abs(z)), { pos: [x, 0, z] }, { ...FIXED, tags: ['tree'] });

  // The stalled-traffic barricade (NOT anchored: carve it away with a photo). It sits more than
  // a lens range (70 m) past the river stop so the bridge photo can't erase it by accident.
  L.spawn('barricade', (b) => buildBarricade(b), { pos: [0, 0, -66] }, { tags: ['harang'] });

  // Plaza Liwanag: the empty site of the Arko, the giant parol, Lola's photo.
  L.spawn('plaza', (b) => {
    b.box(50, 0.15, 36, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.02, outline: false }, { pos: [0, 0.07, -126] });
    for (const x of [-4.5, 4.5]) b.box(1.8, 0.6, 2, { color: PAL.stoneDark, r: 0.1 }, { pos: [x, 0.3, -122] }); // old arch foundations
  }, {}, FIXED);
  L.spawn('giant-parol', (b) => buildGiantParol(b), { pos: [-14, 0, -112] }, { ...FIXED, tags: ['parol'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [6, 0, -106] }, FIXED);
  L.spawn('plaza-props', (b) => {
    for (const [x, z] of [[-16, -128], [16, -128], [-8, -138], [8, -138]] as const) b.at({ pos: [x, 0, z] }, () => buildLampPost(b));
    for (const [x, z] of [[-12, -120], [12, -120]] as const) b.at({ pos: [x, 0, z], rot: [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, () => buildBench(b));
    b.at({ pos: [18, 0, -136] }, () => buildFlagPole(b, 9));
  }, {}, FIXED);
  for (const [x, z] of [[-22, -136], [22, -116]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x)), { pos: [x, 0, z] }, { ...FIXED, tags: ['tree', 'palm'] });
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 12; i++) b.add(S.cone(0.25, 0.4, 3), { color: [PAL.jeepRed, PAL.jeepYellow, PAL.jeepBlue][i % 3], collide: false, sway: 0.5 }, { pos: [-11 + i * 2, 6.6 - Math.sin((i / 11) * Math.PI) * 0.6, -112], rot: [Math.PI, 0, 0] });
  }, {}, FIXED);
  return L.pieces;
}

export const manila: LevelDef = {
  id: 'manila',
  name: 'Manila: Jeepney Rush',
  places: [
    { id: 'sakayan', name: 'Sakayan ng Jeep', icon: 'terminal', pos: [4, 6, 60], desc: '[E] Sumakay sa jeep ni Mang Kanor', view: [10, 3, 72] },
    { id: 'pasig', name: 'Ilog Pasig', icon: 'water', pos: [0, 3, -2], desc: 'Walang tulay! Gumawa ng daan.', view: [0, 5, 22] },
    { id: 'arko', name: 'Arko ng Alaala', icon: 'gate', pos: [0, 10, -14] },
    { id: 'harang', name: 'Harang sa Daan', icon: 'star', pos: [0, 5, -66], minor: true },
    { id: 'plaza', name: 'Plaza ng Pasko', icon: 'plaza', pos: [0, 7, -120], desc: 'Nandito si Lola Remy at ang Liwanag Portal', view: [0, 4, -96] },
    { id: 'parol', name: 'Higanteng Parol', icon: 'star', pos: [-14, 13, -112] },
    { id: 'poster', name: 'Lumang Larawan ng Arko', icon: 'photo', pos: [6, 4.2, -106], minor: true, desc: '[E] Kunin ang litrato ni Lola (1965)' },
  ],
  welcome: {
    title: 'Maynila',
    subtitle: 'Jeepney Rush · Ang Huling Biyahe',
    about: 'Ito ang huling biyahe: ang Maynila, puno ng jeep, gusali at ilaw ng Pasko. Hinihintay ka ni Lola Remy sa Plaza ng Pasko para tapusin ang album.',
    goal: 'Sumakay sa jeep ni Mang Kanor, gumawa ng daan sa ibabaw ng Ilog Pasig at sa mga harang, at makarating kay Lola Remy.',
    steps: ['Sumakay sa jeep sa Sakayan (E). Puwede kang kumuha at maglagay ng litrato habang umaandar!', 'Kapag huminto ang jeep, gumawa ng daan: tulay sa ilog, alisin ang harang.', 'Kausapin si Lola Remy sa Plaza ng Pasko at pumasok sa portal.'],
    landmarks: ['sakayan', 'pasig', 'arko', 'plaza'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, 0.4, 64], yaw: 0 },
  build,
  backdrop: { hills: false },
  lenses: ['double'],
  goal: { pos: [0, 0.2, -130], radius: 2.2 },
  tarsiSpot: [-26, 0.2, 40],
  fluids: [{ kind: 'water', min: [-60, -8], max: [60, 4], y: -0.6, hazard: true, swim: false }],
  ride: {
    model: 'jeepney',
    blockers: ['harang'],
    path: [
      [0, 0, 56],
      [0, 0, -100],
    ],
    speed: 6,
    seat: [0, 0.9, -1.2],
    prompt: 'Sumakay sa jeep ni Mang Kanor',
    stops: [
      { at: 47.4, flag: 'bridge_ok', check: 'ground', len: 14, msg: ['Para! Walang tulay!', 'Gumuho ang tulay sa Pasig. Gumawa ng daan gamit ang litrato ng kalsada!'] },
      { at: 114.4, flag: 'clear_ok', check: 'clear', len: 8, msg: ['Trapik! May harang!', 'Hindi makadaan ang jeep. Alisin ang harang gamit ang isang litrato.'] },
    ],
    exit: { pos: [3, 0.2, -104], yaw: 0 },
  },
  posters: [
    {
      id: 'lola-arko',
      title: 'Litrato ni Lola: Ang Arko ng Alaala (1965)',
      position: [6, 1.75, -105.93],
      yaw: 0,
      stage: stageArko,
      shot: { pos: [0, 1.6, 0], yaw: 0, pitch: 0.05 },
      range: 20,
      lighting: 'noon',
      source: 'lola',
    },
  ],
  npcs: [
    {
      id: 'kanor-rush',
      name: 'Mang Kanor',
      outfit: NPC_OUTFITS.mangKanor,
      pos: [4, 0, 60],
      yaw: Math.PI,
      routine: { kind: 'idle' },
      marker: '!',
      nameTag: true,
      chatter: ['Huling biyahe na \'to, boss! Sakay na!', 'Bayad muna... joke lang!'],
      interact: { prompt: 'Kausapin si Mang Kanor', line: 'Sakay na!', dialogue: 'kanor-rush' },
    },
    {
      id: 'lola-spirit',
      name: 'Lola Remy',
      outfit: NPC_OUTFITS.lolaRemy,
      pos: [-4, 0.15, -108],
      yaw: Math.PI * 0.8,
      routine: { kind: 'idle', emote: 'wave' },
      nameTag: true,
      chatter: ['Apo! Dito ko kinunan ang litratong iyan...', 'Ang nakaraan at ang ngayon... pagsamahin mo.'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-8, 0.2, 58] },
    { id: 'p2', kind: 'piso', pos: [8, 0.2, -108] },
    { id: 'p3', kind: 'piso', pos: [-18, 0.3, -124] },
    { id: 'p4', kind: 'piso', pos: [18, 0.3, -124] },
    { id: 'p5', kind: 'piso', pos: [0, 0.3, -138] },
    { id: 'orb', kind: 'liwanag', pos: [-14, 0.4, -116] },
    { id: 'film', kind: 'film', pos: [10, 0.2, 64] },
  ],
  hints: [
    'Nakaupo ka man sa jeep, gumagana pa rin ang kamera! Lumingon sa likod at kunan ang kalsada, tapos ilagay sa harap kung saan walang tulay.',
    'Ang harang sa kalsada? Ang litrato ng langit ay walang laman — kapag inilagay, nawawala ang nasa harap.',
    'Gamitin ang Double Exposure (C): ilagay ang litrato ni Lola bilang unang exposure, tapos ang litrato ng higanteng parol bilang pangalawa.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Huling Biyahe',
      kind: 'main',
      desc: 'Ihatid ng jeep ni Mang Kanor sa Plaza Liwanag at palayain ang huling espiritu.',
      timer: 360,
      objectives: [
        { id: 'board', kind: 'flag', text: 'Sumakay sa jeep ni Mang Kanor', flag: 'boarded' },
        { id: 'bridge', kind: 'flag', text: 'Gumawa ng daan sa ibabaw ng Ilog Pasig', flag: 'bridge_ok' },
        { id: 'clear', kind: 'flag', text: 'Alisin ang harang sa kalsada', flag: 'clear_ok' },
        { id: 'arrive', kind: 'flag', text: 'Makarating sa Plaza Liwanag', flag: 'ride_done' },
        { id: 'spirit', kind: 'placeInZone', text: 'Pagsamahin ang nakaraan at ngayon (Double Exposure)', allTags: ['arko', 'parol'], zone: { pos: [0, 3, -122], radius: 6 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 3 litrato o mas kaunti', max: 3 }] },
    { id: 'walang-hint', title: 'Walang Tulong', kind: 'challenge', objectives: [{ id: 'h', kind: 'noHints', text: 'Huwag gumamit ng hint' }] },
    { id: 'bilis', title: 'Rush Hour', kind: 'challenge', objectives: [{ id: 'b', kind: 'underTime', text: 'Tapusin sa loob ng 4 na minuto', seconds: 240 }] },
  ],
  onObjective: (id) => {
    if (id === 'spirit') toast('unlock', 'Lumitaw ang Diwata ng Alaala!', '"Salamat, apo. Ang nakaraan at ang ngayon, magkasama." Bukas na ang huling portal.');
  },
};

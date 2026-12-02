/**
 * World 2 — Banaue Rice Terraces (Wide & Panorama lenses). Three missing
 * pieces lead up the mountain: the hanging bridge across the gorge, the block
 * of two terraces the landslide took, and the irrigation channel's ledge up
 * the cliff to the ridge village and the Liwanag Portal.
 * See terrain.ts / village.ts / life.ts.
 */
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildPine } from '@/models/flora';
import { buildBale } from '@/models/banaue';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LevelDef, PlaceDef } from '../types';
import { BRIDGE, bridgeY, buildBanaue, stageHangingBridge, stageLedge, stageTerrace } from './village';
import { BANAUE_LIFE, BANAUE_NPCS } from './life';
import { FALLS, LEDGE, NOTCH, PLATEAU_Y, RIVER_LINE, TOP_Y, WATER_Y, YARD, banaueTerrain, bH, ledgeY, tierOf, tierY } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, bH(x, z) + h, z];

// ---------- The three gaps ----------
const VIEW_TULAY = { pos: [BRIDGE.x, bH(BRIDGE.x, 124) + 1.55, 124] as [number, number, number], yaw: 0, pitch: -0.1 };
const VIEW_PALAYAN = { pos: [0, tierY(NOTCH.floorTier) + 1.55, NOTCH.viewZ] as [number, number, number], yaw: 0, pitch: 0.16 };
const VIEW_PATUBIG = { pos: [-12, ledgeY(-12) + 1.55, LEDGE.z] as [number, number, number], yaw: -Math.PI / 2, pitch: 0.12 };

const zHut = NOTCH.viewZ - 1.6;
const POSTER_TULAY: PosterDef = { id: 'banaue-tulay', title: 'Lumang Larawan: Ang Hanging Bridge', position: [14.93, bH(15, 122) + 1.85, 122], yaw: -Math.PI / 2, stage: stageHangingBridge, shot: VIEW_TULAY, range: 42 };
const POSTER_PALAYAN: PosterDef = { id: 'banaue-palayan', title: 'Lumang Larawan: Ang Dalawang Palayan', position: [5.93, bH(6, zHut) + 1.85, zHut], yaw: -Math.PI / 2, stage: stageTerrace, shot: VIEW_PALAYAN, range: 26 };
const POSTER_PATUBIG: PosterDef = { id: 'banaue-patubig', title: 'Lumang Larawan: Ang Patubig sa Bangin', position: [-16.07, TOP_Y + 1.85, -58], yaw: -Math.PI / 2, stage: stageLedge, shot: VIEW_PATUBIG, range: 30 };

const gaps: GapDef[] = [
  { id: 'tulay', title: 'Hanging Bridge', box: { min: [BRIDGE.x - 1.2, bridgeY() - 2, BRIDGE.z1 + 1], max: [BRIDGE.x + 1.2, bridgeY() + 1.2, BRIDGE.z0 - 1] }, poster: POSTER_TULAY, view: VIEW_TULAY },
  { id: 'palayan', title: 'Gumuhong Palayan', box: { min: [NOTCH.x0, tierY(NOTCH.floorTier), NOTCH.z0], max: [NOTCH.x1, tierY(NOTCH.floorTier) + 5.4, NOTCH.z1] }, poster: POSTER_PALAYAN, view: VIEW_PALAYAN },
  { id: 'patubig', title: 'Patubig sa Bangin', box: { min: [LEDGE.gap0, ledgeY(LEDGE.gap0) - 1.2, LEDGE.z - LEDGE.w / 2], max: [LEDGE.gap1, ledgeY(LEDGE.gap1) + 0.6, LEDGE.z + LEDGE.w / 2] }, poster: POSTER_PATUBIG, view: VIEW_PATUBIG },
];

const places: PlaceDef[] = [
  { id: 'carver', name: 'Ukitan ni Manong Lito', icon: 'shop', pos: g(18, 128, 4.5), minor: true },
  { id: 'poster_tulay', name: 'Lumang Larawan: Hanging Bridge', icon: 'photo', pos: g(15, 122, 4.2), desc: '[E] Kunin ang lumang larawan ng tulay' },
  { id: 'gap_tulay', name: 'Puwang: Hanging Bridge', icon: 'slot', pos: [BRIDGE.x, bridgeY() + 3, (BRIDGE.z0 + BRIDGE.z1) / 2], desc: 'Gumuho ang tulay noong bagyo', view: g(BRIDGE.x + 14, 132, 5) },
  { id: 'ilog', name: 'Ilog sa Bangin', icon: 'water', pos: [-40, 0, 99], desc: 'Malalim; puwedeng lumangoy (may hagdan palabas sa timog)' },
  { id: 'palayan', name: 'Hagdan-hagdang Palayan', icon: 'nature', pos: [30, 30, 10], desc: 'Inukit ng mga Ifugao, mahigit 2,000 taon na', view: g(BRIDGE.x, 132, 3) },
  { id: 'hagdan', name: 'Hagdang Bato', icon: 'climb', pos: [2, bH(0, 60) + 3, 60], minor: true, desc: 'Ang tanging daan paakyat sa mga palayan' },
  { id: 'poster_palayan', name: 'Lumang Larawan: Palayan', icon: 'photo', pos: [6, bH(6, zHut) + 4.2, zHut], desc: '[E] Kunin ang litrato ni Aling Pining' },
  { id: 'gap_palayan', name: 'Puwang: Gumuhong Palayan', icon: 'slot', pos: [0, tierY(NOTCH.floorTier) + 7, (NOTCH.z0 + NOTCH.z1) / 2] },
  { id: 'apo', name: 'Bale ni Apo Dulnuan', icon: 'house', pos: [-24, TOP_Y + 9, -59] },
  { id: 'poster_patubig', name: 'Lumang Larawan: Patubig', icon: 'photo', pos: [-16, TOP_Y + 4.2, -58], desc: '[E] Kunin ang lumang larawan ng patubig' },
  { id: 'patubig', name: 'Patubig (daluyan sa bangin)', icon: 'water', pos: [-30, ledgeY(-30) + 3, LEDGE.z], desc: 'Daan din paakyat sa nayon' },
  { id: 'gap_patubig', name: 'Puwang: Patubig sa Bangin', icon: 'slot', pos: [4, ledgeY(4) + 3, LEDGE.z] },
  { id: 'talon', name: 'Talon (Waterfall)', icon: 'water', pos: [-52, PLATEAU_Y + 3, -66] },
  { id: 'nayon', name: 'Nayon ng Ifugao', icon: 'house', pos: [-10, PLATEAU_Y + 10, -100], desc: 'Mga bale sa tagaytay' },
  { id: 'ukitan', name: 'Hagdan ng Ukitan', icon: 'climb', pos: [YARD.x, YARD.y + 6, YARD.face + 2], desc: 'Kasing-taas ng isang palayan ang hagdang ito. Kunan mo mula sa paanan!' },
  { id: 'merkado', name: 'Merkado ng Ukit at Basket', icon: 'market', pos: g(-30, 138, 5), desc: 'Bulul, basket at habing Ifugao' },
  { id: 'pader_talon', name: 'Puwang: Pader sa Lihim na Talon', icon: 'slot', pos: [FALLS.pool.x, FALLS.trailY + 3.5, FALLS.z0 - 2], desc: 'Kasing-taas ng isang palayan: kailangan ng hagdan' },
  { id: 'lihim_na_talon', name: 'Lihim na Talon', icon: 'water', pos: [FALLS.pool.x, FALLS.shelfY + 17, FALLS.z1], desc: 'Nakatagong talon at languyan', view: [FALLS.pool.x, FALLS.shelfY + 5, FALLS.z0 + 3] },
  { id: 'viewpoint', name: 'Banaue Viewpoint', icon: 'viewpoint', pos: [-10, PLATEAU_Y + 4, -71], desc: 'Tanaw ang buong palayan', travel: [-10, PLATEAU_Y + 0.4, -73], view: [-10, PLATEAU_Y + 3, -76] },
];

const decor: DecorDef[] = [
  // Young green rice on most tiers, golden ripe rice on every third tier.
  { kind: 'rice', density: 120, on: ['paddy'], scale: [0.85, 1.2], where: (x, z) => tierOf(x, z) % 3 !== 1 },
  { kind: 'rice', density: 130, on: ['paddy'], scale: [0.95, 1.25], colors: [0xf0c848, 0xe0b038], where: (x, z) => tierOf(x, z) % 3 === 1 },
  { kind: 'fern', density: 10, on: ['grassDark'], where: (x, z) => x > FALLS.x0 && x < FALLS.x1 && z > FALLS.z0 },
  { kind: 'tuft', density: 40, on: ['grass', 'grassDark', 'dryGrass'], maxSlope: 0.9, colors: [0xffffff, 0xe8f4c8] },
  { kind: 'fern', density: 6, on: ['grassDark', 'grass'] },
  { kind: 'flower', density: 5, on: ['grass', 'grassDark'], colors: [0xffe066, 0xffffff, 0xd83aa8] },
  { kind: 'pebble', density: 5, on: ['rock', 'dirt', 'riverbed'], scale: [0.6, 1.3] },
  { kind: 'moss', density: 6, on: ['rock'] },
  { kind: 'reed', density: 8, on: ['riverbed', 'dirt'], where: (_x, z) => z > 85 && z < 115 },
];

function midground(b: ModelBuilder) {
  const r = rng(2002);
  for (let i = 0; i < 20; i++) b.at({ pos: [-180 + i * 19 + r() * 6, PLATEAU_Y + r() * 4, -225 - r() * 30] }, () => buildPine(b, i, 9 + r() * 5));
  for (let i = 0; i < 6; i++) b.at({ pos: [-160 + i * 60, PLATEAU_Y, -215], rot: [0, r() * 3, 0] }, () => buildBale(b, i));
}

const scenery: SceneryDef = {
  center: [0, -20],
  ridges: [
    { dist: 380, arc: [-Math.PI, Math.PI], height: [60, 140], color: 0x4e6e56, haze: 0.55, style: 'terraced', seed: 21 },
    { dist: 520, arc: [-Math.PI, Math.PI], height: [110, 190], color: 0x5a7a6a, haze: 0.7, style: 'peaks', seed: 23 },
  ],
  midground,
};

export const banaue: LevelDef = {
  id: 'banaue',
  name: 'Banaue Rice Terraces',
  places,
  gaps,
  welcome: {
    title: 'Banaue Rice Terraces',
    subtitle: 'Hagdan sa Langit · Ifugao',
    about: 'Ang mga hagdan-hagdang palayan ng Banaue ay inukit ng mga Ifugao sa gilid ng bundok mahigit 2,000 taon na ang nakalipas. Maulap ang umaga sa mga lambak, berde at gintong palay ang nasa mga hagdan, at may lihim na talon sa silangan. Pero matapos ang bagyo, gumuho ang tulay, ang dalawang palayan at ang patubig!',
    goal: 'Ibalik ang hanging bridge, ang gumuhong palayan at ang patubig sa bangin, at umakyat sa nayon ng Ifugao sa tuktok.',
    steps: ['Kunin ang lumang larawan ng hanging bridge sa stand ni Manong Lito at ilagay ito mula sa kumikinang na bilog.', 'Akyatin ang mga palayan gamit ang hagdang bato; ang mga pader ng palayan ay masyadong mataas para akyatin.', 'Sundan ang ilaw. M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['gap_tulay', 'palayan', 'patubig', 'viewpoint', 'merkado', 'lihim_na_talon'],
  },
  lighting: 'morning',
  spawn: { pos: [8, bH(8, 140) + 0.4, 140], yaw: 0 },
  build: buildBanaue,
  terrain: banaueTerrain,
  decor,
  scenery,
  life: BANAUE_LIFE,
  npcs: BANAUE_NPCS,
  ambience: ['birds', 'insects', 'river', 'wind', 'roosters'],
  rivers: [{ line: RIVER_LINE, width: 18, surface: () => WATER_Y, ground: bH }],
  lenses: ['wide', 'panorama'],
  goal: { pos: [30, PLATEAU_Y + 0.15, -84], radius: 2.2 },
  // Morning fog in the valleys; it clears after a few minutes (then the Auto weather takes over).
  startWeather: { weather: 'fog', seconds: 150 },
  // The water square covers the whole basin (radius + its 1.5 m slope) so its edges lie under the shelf ground.
  fluids: [{ kind: 'water', min: [FALLS.pool.x - FALLS.pool.r - 3, FALLS.pool.z - FALLS.pool.r - 3], max: [FALLS.pool.x + FALLS.pool.r + 3, FALLS.pool.z + FALLS.pool.r + 3], y: FALLS.waterY, hazard: true }],
  tarsiSpot: [-46, PLATEAU_Y + 0.2, -112],
  walls: [
    { min: [156, -20, -215], max: [164, 90, 165] },
    { min: [-164, -20, -215], max: [-156, 90, 165] },
    { min: [-164, -20, -215], max: [164, 90, -207] },
    { min: [-164, -20, 156], max: [164, 90, 165] },
  ],
  posters: [POSTER_TULAY, POSTER_PALAYAN, POSTER_PATUBIG],
  signs: [
    { text: 'Banaue Viewpoint', pos: [-10, PLATEAU_Y + 2.4, -69], yaw: Math.PI, w: 3.6, h: 0.6, style: 'board', bg: '#f4ead2', both: true },
    { text: 'Lihim na Talon', sub: '→', pos: [100, FALLS.trailY + 2.2, 122], yaw: -Math.PI / 2, w: 2.6, h: 0.7, style: 'board', bg: '#2f8a5a', fg: '#ffffff', both: true },
    { text: 'Ukitan · Woodcarving', sub: 'Bulul at iba pa', pos: [18, bH(18, 126) + 3.1, 125.6], yaw: 0, w: 3.2, h: 0.8, bg: '#5e3a24', fg: '#f4ead2' },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-20, 130, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(20, 70, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-24, 30, 0.3) },
    { id: 'p4', kind: 'piso', pos: g(34, -20, 0.3) },
    { id: 'p5', kind: 'piso', pos: [-36, TOP_Y + 0.3, -60] },
    { id: 'p6', kind: 'piso', pos: [10, PLATEAU_Y + 0.3, -104] },
    { id: 'orb', kind: 'liwanag', pos: [-52, PLATEAU_Y + 0.6, -74] },
    { id: 'film', kind: 'film', pos: g(-10, 134, 0.3) },
    { id: 'p7', kind: 'piso', pos: [FALLS.pool.x + 8, FALLS.shelfY + 0.3, FALLS.z0 + 4] },
    { id: 'p8', kind: 'piso', pos: [YARD.x, YARD.y + 2.9, YARD.face - 3] },
    { id: 'orb2', kind: 'liwanag', pos: [FALLS.pool.x - 10, FALLS.shelfY + 0.6, FALLS.z1 - 3] },
  ],
  hints: [
    'Gumuho ang hanging bridge. Ang lumang larawan nito ay nasa stand ni Manong Lito.',
    'Hindi maakyat ang mga pader ng palayan; gamitin ang hagdang bato. Ang gumuhong bahagi: may litrato si Aling Pining.',
    'Sa pinakamataas na palayan, ang patubig sa gilid ng bangin ang daan paakyat.',
    'Ang lihim na talon ay nasa ibabaw ng pader na kasing-taas ng isang palayan. Ang hagdan ng ukitan ni Manong Lito ay kasing-taas din!',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Hagdan sa Langit',
      kind: 'main',
      desc: 'Ibalik ang mga gumuhong bahagi ng Banaue at umakyat sa nayon.',
      objectives: [
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang Hanging Bridge sa bangin', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Hanging Bridge', hints: ['Nasa harap mo ang gumuhong tulay sa ibabaw ng bangin.', 'Ang lumang larawan ng tulay ay nasa stand sa tabi ng ukitan ni Manong Lito.', 'Kunin ito (E), tumayo sa kumikinang na bilog bago ang bangin at ilagay.'] },
        { id: 'palayan', kind: 'flag', text: 'Ibalik ang gumuhong palayan at ang hagdan nito', flag: 'gap:palayan', at: 'gap_palayan', from: 'poster_palayan', subject: 'Palayan', hints: ['Sundan ang hagdang bato paakyat hanggang sa landslide.', 'May lumang litrato si Aling Pining sa stand malapit sa guho.', 'Tumayo sa kumikinang na bilog sa harap ng guho, humarap dito at ilagay.'] },
        { id: 'apo', kind: 'talk', text: 'Kausapin si Apo Dulnuan sa pinakamataas na palayan', npc: 'apo' },
        { id: 'patubig', kind: 'flag', text: 'Ibalik ang nasirang bahagi ng patubig sa bangin', flag: 'gap:patubig', at: 'gap_patubig', from: 'poster_patubig', subject: 'Patubig', hints: ['Ang patubig ay ang daluyan sa gilid ng bangin sa itaas ng pinakamataas na palayan.', 'Kunin ang lumang larawan sa stand sa tabi ni Apo Dulnuan.', 'Maglakad sa daluyan hanggang sa sira, humarap sa unahan; kapag berde ang frame, ilagay.'] },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa nayon ng Ifugao', hints: ['Nasa nayon sa tagaytay ang portal.', 'Sundan ang daluyan hanggang dulo.', 'Sundan ang ilaw.'] },
      ],
    },
    {
      id: 'kalabaw',
      title: 'Ang Kalabaw ni Mang Ambo',
      kind: 'side',
      desc: 'Kunan ng litrato si Bantay, ang kalabaw ni Mang Ambo, at ipakita sa kanya.',
      reward: { piso: 100 },
      objectives: [{ id: 'bigay', kind: 'deliver', text: 'Ipakita kay Mang Ambo ang litrato ng kalabaw', npc: 'ambo', tag: 'carabao', subject: 'Kalabaw' }],
    },
    {
      id: 'bulul',
      title: 'Ang mga Bulul',
      kind: 'side',
      desc: 'Tatlong bulul (tagapagbantay ng palay) ang nakatago sa mga palayan. Kunan silang lahat!',
      reward: { piso: 120 },
      objectives: [{ id: 'tatlo', kind: 'photograph', text: 'Kunan ang mga bulul sa palayan', tag: 'bulul', count: 3 }],
    },
    {
      id: 'lihim',
      title: 'Ang Lihim na Talon',
      kind: 'side',
      desc: 'Hanapin ang lihim na talon sa silangan. Nasa ibabaw ito ng pader na kasing-taas ng isang palayan.',
      reward: { piso: 120 },
      objectives: [
        { id: 'hagdan', kind: 'placeInZone', text: 'Kunan ang hagdan ng ukitan mula sa paanan nito, at ilagay ito sa pader ng talon', tag: 'carver_stairs', zone: { pos: [FALLS.pool.x, FALLS.trailY + 1.3, FALLS.z0 - 1.9], radius: 3.2 }, at: 'pader_talon', from: 'ukitan', subject: 'Hagdang Bato', hints: ['Ang pader papunta sa lihim na talon ay nasa dulo ng daan sa silangan.', 'Ang hagdan ng ukitan ni Manong Lito ay kasing-taas ng pader. Tumayo sa paanan nito, humarap sa hagdan at kunan.', 'Sa pader ng talon, tumayo sa parehong layo, humarap sa pader at ilagay.'] },
        { id: 'abot', kind: 'reach', text: 'Makarating sa lihim na talon', zone: { pos: [FALLS.pool.x, FALLS.shelfY + 0.5, FALLS.z0 + 3], radius: 4 }, at: 'lihim_na_talon' },
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang lihim na talon', tag: 'hidden_falls', at: 'lihim_na_talon' },
      ],
    },
    { id: 'langoy', title: 'Langoy sa Talon', kind: 'challenge', objectives: [{ id: 'l', kind: 'reach', text: 'Lumangoy sa pool ng lihim na talon', zone: { pos: [FALLS.pool.x, FALLS.waterY - 1, FALLS.pool.z], radius: 4 } }] },
    { id: 'merkado', title: 'Ukit at Basket', kind: 'challenge', objectives: [{ id: 'm', kind: 'photograph', text: 'Kunan ang mga basket sa merkado', tag: 'basket' }] },
    { id: 'panorama', title: 'Panoramiko', kind: 'challenge', objectives: [{ id: 'p', kind: 'photograph', text: 'Kunan ang mga palayan gamit ang Panorama lens', tag: 'terraces', lens: 'panorama' }] },
    { id: 'malawak', title: 'Malawak na Kuha', kind: 'challenge', objectives: [{ id: 'w', kind: 'photograph', text: 'Kunan ang kalabaw gamit ang Wide lens', tag: 'carabao', lens: 'wide' }] },
    { id: 'talon', title: 'Ang Talon', kind: 'challenge', objectives: [{ id: 't', kind: 'photograph', text: 'Kunan ang talon sa bangin', tag: 'waterfall' }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
  ],
};

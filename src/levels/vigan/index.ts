/**
 * World 4 — Vigan (present day, Lumang Litrato lens). Three missing pieces
 * lead to the Liwanag Portal: Lola's 1958 photo of the kalesa bridge over the
 * river, the old photo of Calle Crisologo's torn-out stretch (the Tikbalang's
 * mischief), and the Bantay souvenir postcard of the stairway's middle. Also
 * the fiesta's kalesa photo for Kapitana Rosa. See terrain.ts / town.ts / life.ts.
 */
import { rng } from '@/art/palette';
import type { ModelBuilder } from '@/art/builder';
import { buildBahayKubo, buildBahayNaBato } from '@/models/houses';
import { buildPalm } from '@/models/nature';
import type { DecorDef } from '@/terrain/Decor';
import type { SceneryDef } from '@/terrain/Scenery';
import type { PosterDef } from '@/photo/posters';
import type { GapDef } from '@/game/gaps';
import type { LevelDef, PlaceDef } from '../types';
import { ABELAN, MIRADOR, buildVigan, stageBantayStairs, stageCrisologo, stageViganBridge, STAIR_GAP, stepZ, stairFootY } from './town';
import { VIGAN_LIFE, VIGAN_NPCS, VIGAN_TRAFFIC } from './life';
import { CANAL, DITCH, HILL, HILL_TOP, RIVER_LINE, STAIRS, STREET_GAP, WATER_Y, vH, viganTerrain } from './terrain';

const g = (x: number, z: number, h: number): [number, number, number] => [x, vH(x, z) + h, z];
const eye = (x: number, z: number): [number, number, number] => [x, vH(x, z) + 1.55, z];

// ---------- The three gaps and their old photos ----------
const VIEW_TULAY = { pos: eye(0, 97), yaw: 0, pitch: -0.18 };
const VIEW_CALLE = { pos: eye(0, 23), yaw: 0, pitch: -0.24 };
const STAND = 11; // the step the postcard was shot from
const VIEW_HAGDAN = { pos: [STAIRS.x, stairFootY() + (STAND + 1) * STAIRS.stepH + 1.55, stepZ(STAND)] as [number, number, number], yaw: 0, pitch: 0.26 };

const POSTER_TULAY: PosterDef = { id: 'vigan-tulay', title: 'Litrato ni Lola: Ang Tulay ng Kalesa (1958)', position: [6.93, vH(7, 94) + 1.85, 94], yaw: -Math.PI / 2, stage: stageViganBridge, shot: VIEW_TULAY, range: 46, lighting: 'noon', source: 'lola' };
const POSTER_CALLE: PosterDef = { id: 'vigan-calle', title: 'Lumang Larawan: Calle Crisologo', position: [5.53, vH(5.6, 22) + 1.85, 22], yaw: -Math.PI / 2, stage: stageCrisologo, shot: VIEW_CALLE, range: 26 };
const POSTER_HAGDAN: PosterDef = { id: 'vigan-hagdan', title: 'Postcard: Ang Hagdan ng Bantay', position: [50.53, vH(50.6, -108) + 1.85, -108], yaw: -Math.PI / 2, stage: stageBantayStairs, shot: VIEW_HAGDAN, range: 16 };

const gaps: GapDef[] = [
  { id: 'tulay', title: 'Tulay ng Kalesa', box: { min: [-4.5, -3, 56], max: [4.5, 1.5, 84] }, poster: POSTER_TULAY, view: VIEW_TULAY },
  { id: 'calle', title: 'Calle Crisologo', box: { min: [-6.5, -3, STREET_GAP.z0], max: [6.5, 1, STREET_GAP.z1] }, poster: POSTER_CALLE, view: VIEW_CALLE },
  {
    id: 'hagdan',
    title: 'Hagdan ng Bantay',
    box: { min: [STAIRS.x - STAIRS.w / 2, stairFootY(), stepZ(STAIR_GAP.to) - 0.31], max: [STAIRS.x + STAIRS.w / 2, stairFootY() + 11, stepZ(STAIR_GAP.from) + 0.31] },
    poster: POSTER_HAGDAN,
    view: VIEW_HAGDAN,
  },
];

// ---------- The location registry ----------
const places: PlaceDef[] = [
  { id: 'sakayan', name: 'Sakayan ng Tricycle', icon: 'terminal', pos: g(8, 118, 4.5), minor: true },
  { id: 'poster_tulay', name: 'Litrato ni Lola: Tulay', icon: 'photo', pos: g(7, 94, 4.2), desc: '[E] Kunin ang litrato ni Lola (C = Lumang Litrato lens)' },
  { id: 'gap_tulay', name: 'Puwang: Tulay ng Kalesa', icon: 'slot', pos: [0, 3, 70], desc: 'Gumuho ang tulay. Hanapin ang litrato nito!', view: g(10, 104, 4) },
  { id: 'ilog', name: 'Ilog Govantes', icon: 'water', pos: [-30, 2.5, 70], desc: 'Malakas ang agos: bawal lumangoy' },
  { id: 'crisologo', name: 'Calle Crisologo', icon: 'star', pos: g(0, 36, 9), desc: 'Ang sikat na kalye ng mga bahay na bato', view: g(0, 54, 2.2) },
  { id: 'antigua', name: 'Antigua Souvenirs (Ka Bitoy)', icon: 'shop', pos: g(10, 26, 8), minor: true },
  { id: 'poster_calle', name: 'Lumang Larawan: Calle Crisologo', icon: 'photo', pos: g(5.6, 22, 4.2), desc: '[E] Kunin ang lumang larawan ng kalye' },
  { id: 'gap_calle', name: 'Puwang: Calle Crisologo', icon: 'slot', pos: [0, 3, 4], desc: 'Pinunit ng Tikbalang ang kalye!' },
  { id: 'plaza_salcedo', name: 'Plaza Salcedo', icon: 'plaza', pos: g(0, -60, 6), desc: 'Ang mahabang fountain sa gitna ng bayan', view: g(0, -40, 4) },
  { id: 'cathedral', name: 'St. Paul Cathedral', icon: 'church', pos: g(-10, -98, 24), view: g(-10, -62, 4) },
  { id: 'belfry', name: 'Kampanaryo ng Katedral', icon: 'tower', pos: g(18, -92, 30), minor: true },
  { id: 'plaza_burgos', name: 'Plaza Burgos (Empanadahan)', icon: 'market', pos: g(-96, -60, 5.5), desc: 'Vigan empanada at longganisa' },
  { id: 'pagburnayan', name: 'Pagburnayan', icon: 'shop', pos: g(-96, 6, 6), desc: 'Dito ginagawa ang burnay (bangang luwad)', view: g(-80, 14, 3) },
  { id: 'mansion', name: 'Syquia Mansion', icon: 'museum', pos: g(98, 10, 12) },
  { id: 'kalesa', name: 'Paseo en Kalesa', icon: 'terminal', pos: g(-30, -50, 4.5), desc: '[E] Sumakay sa kalesa at libutin ang Vigan' },
  { id: 'bantay_stairs', name: 'Hagdan ng Bantay', icon: 'climb', pos: g(STAIRS.x + 4, STAIRS.z0 - 2, 4), desc: 'Akyatan papunta sa Bantay Bell Tower' },
  { id: 'poster_hagdan', name: 'Postcard: Hagdan ng Bantay', icon: 'photo', pos: g(50.6, -108, 4.2), desc: '[E] Kunin ang postcard ni Aling Cora' },
  { id: 'gap_hagdan', name: 'Puwang: Hagdan ng Bantay', icon: 'slot', pos: [STAIRS.x, stairFootY() + 10, stepZ(25)] },
  { id: 'abelan', name: 'Abelan ni Manang Loleng', icon: 'shop', pos: g(ABELAN.x, ABELAN.z, 6), desc: 'Habihan ng abel Iloko (inabel)', view: g(ABELAN.x + 12, ABELAN.z + 8, 3) },
  { id: 'mirador', name: 'Mirador sa Ilog', icon: 'viewpoint', pos: g(MIRADOR.x, MIRADOR.z, MIRADOR.top + 5), desc: 'Tanaw ang ilog at ang Calle Crisologo', travel: [MIRADOR.x - 1, vH(MIRADOR.x, MIRADOR.z) + MIRADOR.top + 0.5, MIRADOR.z] },
  { id: 'tulay_kawayan', name: 'Tulay na Kawayan (sa tuyong kanal)', icon: 'photo', pos: g(DITCH.x, DITCH.crossZ, 3.5), desc: 'Buo pa ang tulay na ito. Kunan mo!' },
  { id: 'kanal', name: 'Puwang: Kanal sa Tabakuhan', icon: 'slot', pos: g(CANAL.x, CANAL.crossZ, 3), desc: 'Inanod ang tulay na kawayan' },
  { id: 'tabakuhan', name: 'Taniman ng Tabako', icon: 'nature', pos: g(-124, 100, 5), desc: 'Tabako ng Ilocos, may kamalig na patuyuan', view: g(-80, 96, 5) },
  { id: 'orasan', name: 'Orasan ni Lola', icon: 'star', pos: g(14, -46, 3.4), minor: true, desc: '[E] Palipasin ang oras' },
  { id: 'bantay', name: 'Bantay Bell Tower', icon: 'tower', pos: [HILL.x - 7, HILL_TOP + 25, HILL.z - 4], desc: 'Tanaw ang buong Vigan', travel: [HILL.x, HILL_TOP + 0.2, HILL.z + 8], view: g(20, -100, 6) },
];

const decor: DecorDef[] = [
  { kind: 'tuft', density: 45, on: ['grass', 'grassDark', 'dryGrass'], maxSlope: 0.9, colors: [0xffffff, 0xe8f4c8] },
  { kind: 'flower', density: 7, on: ['grass', 'grassDark'], colors: [0xffe066, 0xff7aa8, 0xffffff, 0xd83aa8] },
  { kind: 'tallGrass', density: 6, on: ['dryGrass', 'grass'], where: (_x, z) => z > 84 },
  { kind: 'rice', density: 110, on: ['paddy'], scale: [0.9, 1.2] },
  { kind: 'reed', density: 10, on: ['wetSand', 'dirt', 'riverbed'], where: (_x, z) => z > 58 && z < 86 },
  { kind: 'pebble', density: 4, on: ['dirt', 'cobble', 'adoquin', 'rock'], scale: [0.5, 1.1] },
  { kind: 'moss', density: 5, on: ['cobble'], where: (x) => Math.abs(x) < 7 },
  { kind: 'leaves', density: 4, on: ['adoquin', 'grassDark'] },
];

function midground(b: ModelBuilder) {
  const r = rng(1758);
  for (let i = 0; i < 16; i++) b.at({ pos: [-170 + i * 22 + r() * 6, 0, 186 + r() * 20] }, () => (i % 3 ? buildBahayKubo(b, i) : buildPalm(b, 7, i)));
  for (let i = 0; i < 8; i++) b.at({ pos: [182 + r() * 16, 0, -150 + i * 40], rot: [0, -Math.PI / 2, 0] }, () => buildBahayNaBato(b, i, 9, 8));
  for (let i = 0; i < 8; i++) b.at({ pos: [-182 - r() * 16, 0, -150 + i * 40], rot: [0, Math.PI / 2, 0] }, () => buildBahayNaBato(b, i + 9, 9, 8));
}

const scenery: SceneryDef = {
  center: [0, -20],
  ridges: [
    { dist: 420, arc: [-Math.PI * 0.45, Math.PI * 0.2], height: [55, 110], color: 0x5a7a6a, haze: 0.6, style: 'peaks', seed: 41 }, // the Cordillera (east)
    { dist: 330, arc: [Math.PI * 0.25, Math.PI * 0.75], height: [14, 26], color: 0x6a9a5a, haze: 0.45, style: 'hills', seed: 43 },
    { dist: 340, arc: [Math.PI * 0.8, Math.PI * 1.3], height: [10, 20], color: 0x6aa04a, haze: 0.5, style: 'hills', seed: 45 },
  ],
  midground,
};

export const vigan: LevelDef = {
  id: 'vigan',
  name: 'Vigan',
  places,
  gaps,
  welcome: {
    title: 'Vigan',
    subtitle: 'Calle Crisologo · Ilocos Sur',
    about: 'Ang Vigan ay kilala sa Calle Crisologo: isang kalye ng mga lumang bahay na bato at mga kalesa, sa piling ng St. Paul Cathedral at ng Bantay Bell Tower. May burnay, abel na hinabi, tabako, at palabas ng tubig at ilaw sa Plaza Salcedo tuwing gabi. Pista ngayon, pero tatlong bahagi ng bayan ang nawawala!',
    goal: 'Ibalik ang tulay, ang Calle Crisologo at ang hagdan ng Bantay, dalhin ang litrato ng kalesa kay Kapitana Rosa, at umakyat sa portal.',
    steps: ['Kunin ang litrato ni Lola ng tulay (E), pindutin ang C para sa Lumang Litrato lens, at ilagay ito mula sa kumikinang na bilog.', 'Sa Calle Crisologo, kunin ang lumang larawan ng kalye kay Ka Bitoy at ibalik ang pinunit na bahagi.', 'Sundan ang ilaw. M = Mapa, H = Gabay, T = hint.'],
    landmarks: ['gap_tulay', 'crisologo', 'plaza_salcedo', 'abelan', 'mirador', 'bantay'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, vH(0, 132) + 0.4, 132], yaw: 0 },
  build: buildVigan,
  terrain: viganTerrain,
  decor,
  scenery,
  life: VIGAN_LIFE,
  traffic: VIGAN_TRAFFIC,
  npcs: VIGAN_NPCS,
  ambience: ['town', 'birds', 'bells', 'crowd', 'roosters', 'river'],
  rivers: [
    { line: RIVER_LINE, width: 18, surface: () => WATER_Y, ground: vH, swim: false },
    // The canal flows into the river at the river's own level (fast water: no swimming).
    { line: [[CANAL.x, CANAL.z0], [CANAL.x, CANAL.z1]], width: CANAL.w - 1, surface: () => WATER_Y, ground: vH, swim: false },
  ],
  lenses: ['old'],
  goal: { pos: [HILL.x + 8, HILL_TOP + 0.15, HILL.z + 2], radius: 2.2 },
  orasan: g(14, -46, 0),
  nightShows: [{ pos: g(0, -60, 0.7), length: 30, width: 4.4, tag: 'fountain_show', name: 'Palabas sa Plaza Salcedo' }],
  tarsiSpot: [-106, vH(-106, -14) + 0.2, -14],
  checkpoints: [{ pos: [0, vH(0, 50) + 0.2, 50], radius: 5, yaw: 0 }],
  walls: [
    { min: [156, -20, -205], max: [164, 60, 175] },
    { min: [-164, -20, -205], max: [-156, 60, 175] },
    { min: [-164, -20, -205], max: [164, 60, -197] },
    { min: [-164, -20, 166], max: [164, 60, 175] },
  ],
  posters: [POSTER_TULAY, POSTER_CALLE, POSTER_HAGDAN],
  ride: {
    model: 'kalesa',
    path: ([[-26, -48.5], [19, -48.5], [22, -41.5], [74, -41.5], [80, -34], [80, 26]] as [number, number][]).map(([x, z]) => [x, vH(x, z) + 0.02, z] as [number, number, number]),
    speed: 3.2,
    seat: [0, 0.8, -0.3],
    exit: { pos: [76, vH(76, 30) + 0.4, 30], yaw: Math.PI },
    prompt: 'Sumakay sa kalesa (Paseo sa Vigan)',
    repeat: true,
  },
  signs: [
    { text: 'Calle Crisologo', pos: [6.42, 3.2, 40], yaw: -Math.PI / 2, w: 2.6, h: 0.5, bg: '#2f6fdb', fg: '#ffffff' },
    { text: 'Antigua Souvenirs', sub: 'Lumang gamit · Litrato', pos: [6.42, 2.9, 26], yaw: -Math.PI / 2, w: 3.4, h: 0.8, bg: '#5e3a24', fg: '#f4ead2' },
    { text: 'Plaza Salcedo', pos: [0, vH(0, -44.5) + 2.4, -44.5], yaw: 0, w: 3.4, h: 0.6, style: 'board', bg: '#f4ead2', both: true },
    { text: 'Empanadahan', sub: 'Vigan empanada · longganisa', pos: [-96, vH(-96, -51) + 3.2, -51], yaw: 0, w: 3.6, h: 0.9, style: 'board', bg: '#ff8a3d', fg: '#2b2118', both: true },
    { text: 'Pagburnayan', sub: 'Burnay pottery', pos: [-80, vH(-80, 2) + 2.4, 2], yaw: -Math.PI / 2, w: 3, h: 0.8, style: 'board', bg: '#8a4a30', fg: '#f4ead2', both: true },
    { text: 'Bantay Souvenirs', pos: [54, vH(54, -104) + 3.1, -102.6], yaw: 0, w: 3, h: 0.6, bg: '#2bb673', fg: '#ffffff' },
    { text: 'Paseo en Kalesa', pos: [-34, vH(-34, -46) + 2.2, -46], yaw: 0, w: 2.6, h: 0.7, style: 'board', bg: '#f4ead2', both: true },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: g(-20, 104, 0.3) },
    { id: 'p2', kind: 'piso', pos: g(3, 40, 0.3) },
    { id: 'p3', kind: 'piso', pos: g(-60, -58, 0.3) },
    { id: 'p4', kind: 'piso', pos: g(-102, -24, 0.3) },
    { id: 'p5', kind: 'piso', pos: g(86, 30, 0.3) },
    { id: 'p6', kind: 'piso', pos: [HILL.x + 10, HILL_TOP + 0.3, HILL.z] },
    { id: 'p7', kind: 'piso', pos: g(0, -70, 0.3) },
    { id: 'p8', kind: 'piso', pos: g(-110, -62, 0.3) },
    { id: 'p9', kind: 'piso', pos: g(-130, 104, 0.3) },
    { id: 'p10', kind: 'piso', pos: [MIRADOR.x - 1.5, vH(MIRADOR.x, MIRADOR.z) + MIRADOR.top + 0.5, MIRADOR.z - 1.5] },
    { id: 'orb2', kind: 'liwanag', pos: g(-140, 120, 0.6) },
    { id: 'orb', kind: 'liwanag', pos: [HILL.x - 12, HILL_TOP + 0.6, HILL.z - 10] },
    { id: 'film', kind: 'film', pos: g(14, 124, 0.3) },
  ],
  hints: [
    'Gumuho ang tulay... pero ang litrato ni Lola sa poster ay kuha noong buo pa ito! Pindutin ang C para sa Lumang Litrato lens.',
    'Pinunit ng Tikbalang ang Calle Crisologo. May lumang larawan ng kalye si Ka Bitoy.',
    'Kumuha ng litrato ng kalesa sa Plaza Salcedo, hawakan ito, at kausapin si Kapitana Rosa.',
    'Ang postcard ni Aling Cora ay kuha mula sa gitna ng hagdan ng Bantay.',
    'Sa gabi, sumasayaw ang tubig sa Plaza Salcedo. Ang Orasan ni Lola ay nagpapalipas ng oras.',
    'Walang tulay sa kanal ng tabakuhan? Kunan ang buong tulay na kawayan sa tuyong kanal, at ilagay sa kanal mula sa parehong layo.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Pista sa Vigan',
      kind: 'main',
      desc: 'Ibalik ang mga nawawalang bahagi ng Vigan para sa pista!',
      objectives: [
        { id: 'tulay', kind: 'flag', text: 'Ibalik ang Tulay ng Kalesa (litrato ni Lola + Lumang Litrato lens)', flag: 'gap:tulay', at: 'gap_tulay', from: 'poster_tulay', subject: 'Tulay', hints: ['Ang tulay ay nasa harap mo, sa ibabaw ng ilog.', 'Kunin ang litrato ni Lola sa poster stand (E) at pindutin ang C para sa Lumang Litrato lens.', 'Tumayo sa kumikinang na bilog sa harap ng ilog, humarap sa ilog; kapag berde ang frame, mag-click.'] },
        { id: 'calle', kind: 'flag', text: 'Ibalik ang pinunit na bahagi ng Calle Crisologo', flag: 'gap:calle', at: 'gap_calle', from: 'poster_calle', subject: 'Calle Crisologo', hints: ['Nasa gitna ng Calle Crisologo ang puwang.', 'Si Ka Bitoy (Antigua Souvenirs) ay may lumang larawan ng kalye sa poster stand.', 'Kunin ito, tumayo sa kumikinang na bilog sa kalye, humarap sa puwang at ilagay.'] },
        { id: 'kapitana', kind: 'talk', text: 'Kausapin si Kapitana Rosa sa Plaza Salcedo', npc: 'kapitana', hints: ['Nasa Plaza Salcedo si Kapitana Rosa, malapit sa mahabang fountain.', 'May tandang ! siya.', 'Pindutin ang E.'] },
        { id: 'kalesa', kind: 'deliver', text: 'Ipakita kay Kapitana Rosa ang litrato ng kalesa', npc: 'kapitana', tag: 'kalesa', from: 'kalesa', subject: 'Kalesa', hints: ['May mga kalesa sa Paseo en Kalesa sa kanlurang bahagi ng plaza.', 'Kunan ng litrato ang isang kalesa.', 'Pindutin ang numero ng litrato (1–5) para hawakan ito, tapos kausapin si Kapitana Rosa.'] },
        { id: 'hagdan', kind: 'flag', text: 'Ibalik ang gitna ng Hagdan ng Bantay (postcard ni Aling Cora)', flag: 'gap:hagdan', at: 'gap_hagdan', from: 'poster_hagdan', subject: 'Hagdan', hints: ['Ang hagdan ng Bantay ay nasa silangan ng katedral.', 'May postcard si Aling Cora sa paanan ng hagdan.', 'Umakyat hanggang sa kumikinang na bilog sa hagdan, humarap pataas, at ilagay.'] },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal sa burol ng Bantay', hints: ['Nasa tuktok ng burol ng Bantay ang portal.', 'Akyatin ang buong hagdan.', 'Sundan ang ilaw.'] },
      ],
    },
    {
      id: 'burnay',
      title: 'Ang Burnay ni Mang Pedring',
      kind: 'side',
      desc: 'Kunan ang pugon at ang mga burnay sa Pagburnayan para kay Mang Pedring.',
      reward: { piso: 120 },
      objectives: [
        { id: 'kausap', kind: 'talk', text: 'Kausapin si Mang Pedring sa Pagburnayan', npc: 'pedring' },
        { id: 'pugon', kind: 'photograph', text: 'Kunan ang pugon (kiln) ng burnay', tag: 'burnay_kiln', at: 'pagburnayan' },
        { id: 'bigay', kind: 'deliver', text: 'Ipakita kay Mang Pedring ang litrato ng mga burnay', npc: 'pedring', tag: 'burnay', subject: 'Burnay' },
      ],
    },
    {
      id: 'mansyon',
      title: 'Mga Pamana ng Vigan',
      kind: 'side',
      desc: 'Kunan ang mga makasaysayang gusali ng Vigan.',
      reward: { piso: 100 },
      objectives: [
        { id: 'syquia', kind: 'photograph', text: 'Kunan ang Syquia Mansion', tag: 'syquia_mansion', at: 'mansion' },
        { id: 'kampanaryo', kind: 'photograph', text: 'Kunan ang kampanaryo ng katedral', tag: 'belfry', at: 'belfry' },
        { id: 'bantay', kind: 'photograph', text: 'Kunan ang Bantay Bell Tower', tag: 'bantay_tower', at: 'bantay' },
      ],
    },
    {
      id: 'palabas',
      title: 'Ang Palabas ng Plaza Salcedo',
      kind: 'side',
      desc: 'Kunan ang palabas ng tubig at ilaw ng fountain sa gabi.',
      reward: { piso: 100 },
      objectives: [
        { id: 'kausap', kind: 'talk', text: 'Kausapin si Manong Ramon sa Plaza Salcedo', npc: 'ramon', at: 'plaza_salcedo' },
        { id: 'kuha', kind: 'photograph', text: 'Kunan ang palabas ng fountain sa gabi (Orasan ni Lola: E)', tag: 'fountain_show', at: 'plaza_salcedo', hints: ['Nasa Plaza Salcedo ang mahabang fountain.', 'Sa gabi lang ang palabas. Gamitin ang Orasan ni Lola (E) para lumipas ang oras.', 'Itaas ang kamera at kunan ang sumasayaw na tubig.'] },
      ],
    },
    {
      id: 'abel',
      title: 'Ang Abel ni Manang Loleng',
      kind: 'side',
      desc: 'Kunan ang habihan at ang taniman ng tabako para sa brochure ni Manang Loleng.',
      reward: { piso: 120 },
      objectives: [
        { id: 'kausap', kind: 'talk', text: 'Kausapin si Manang Loleng sa Abelan', npc: 'loleng', at: 'abelan' },
        { id: 'habi', kind: 'photograph', text: 'Kunan ang habihan (loom) ng abel', tag: 'abel_loom', at: 'abelan' },
        { id: 'tawid', kind: 'placeInZone', text: 'Tumawid sa kanal: kunan ang buong tulay na kawayan sa tuyong kanal at ilagay ito sa kanal ng tabakuhan', tag: 'bamboo_bridge', zone: { pos: g(CANAL.x, CANAL.crossZ, 0.3), radius: 3.5 }, at: 'kanal', from: 'tulay_kawayan', subject: 'Tulay na Kawayan', hints: ['Inanod ang tulay sa kanal papunta sa tabakuhan.', 'May kaparehong tulay na kawayan sa tuyong kanal sa silangan ng mga bahay-bukid. Kunan ito mula sa gilid ng kanal, nakaharap sa tulay.', 'Tumayo sa gilid ng kanal sa parehong layo, humarap sa kanal, at ilagay ang litrato.'] },
        { id: 'tabako', kind: 'photograph', text: 'Kunan ang taniman ng tabako', tag: 'tobacco', at: 'tabakuhan' },
      ],
    },
    { id: 'tanaw', title: 'Tanaw sa Ilog', kind: 'challenge', objectives: [{ id: 't', kind: 'reach', text: 'Umakyat sa Mirador sa Ilog', zone: { pos: [MIRADOR.x, vH(MIRADOR.x, MIRADOR.z) + MIRADOR.top + 0.5, MIRADOR.z], radius: 2.6 } }] },
    { id: 'salaksak', title: 'Salaksak', kind: 'challenge', objectives: [{ id: 's', kind: 'photograph', text: 'Kunan ang isang kingfisher (salaksak) sa ilog', tag: 'kingfisher' }] },
    { id: 'kalachuchi', title: 'Bulaklak ng Kalachuchi', kind: 'challenge', objectives: [{ id: 'k', kind: 'photograph', text: 'Kunan ang isang puno ng kalachuchi', tag: 'kalachuchi' }] },
    { id: 'paseo', title: 'Paseo en Kalesa', kind: 'challenge', objectives: [{ id: 'p', kind: 'flag', text: 'Sumakay sa kalesa at libutin ang Vigan', flag: 'ride_done' }] },
    { id: 'simbahan', title: 'St. Paul Cathedral', kind: 'challenge', objectives: [{ id: 's', kind: 'photograph', text: 'Kunan ng litrato ang katedral', tag: 'cathedral' }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'c', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 5 litrato o mas kaunti', max: 5 }] },
  ],
};

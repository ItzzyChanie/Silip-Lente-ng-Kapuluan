/**
 * World 4 — Vigan (Lumang Litrato lens). Heritage streets at sunset.
 * Restore the old stone bridge with Lola's photo, escape the Tikbalang Loop on
 * Calle Crisologo by showing it the way out, and bring a kalesa to the fiesta.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildGate, buildGround, buildWall } from '@/models/structures';
import { buildChurch } from '@/models/church';
import { buildBush, buildPalm, buildTree } from '@/models/nature';
import { buildBanderitas, buildLampPost, buildPosterStand } from '@/models/props';
import { buildFiestaStage, buildParkedKalesa, buildRowHouse, buildRuinedBridge } from '@/models/heritage';
import * as THREE from 'three';
import { stageOldBridge } from './stages';
import type { LevelDef } from './types';

const RIVER = { x0: -90, x1: 90, z0: 30, z1: 42 };
const PERIOD = 18;

function build() {
  const L = new LevelBuilder();
  L.spawn('ground', (b) => buildGround(b, -90, 90, -90, 90, RIVER));
  L.spawn('river', (b) => {
    b.box(180, 1, 12, { color: PAL.sand, r: 0.02 }, { pos: [0, -4.5, 36] });
    b.add(S.slab(180, 0.1, 12, 60, 12), { color: PAL.water, mat: 'water', swayFn: (_x, _y, z) => Math.max(1 - (6 - Math.abs(z)) / 1.5, 0) }, { pos: [0, -1.0, 36] });
  });
  L.spawn('ruined-bridge', (b) => buildRuinedBridge(b, 14, 4), { pos: [0, 0, 43] }, { tags: ['ruins'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [4, 0, 44.5] });
  L.spawn('kalesa-parked', (b) => buildParkedKalesa(b), { pos: [-14, 0, 47], rot: [0, Math.PI / 2, 0] }, { tags: ['kalesa'] });
  L.spawn('lamps-south', (b) => {
    for (const x of [-10, 10]) b.at({ pos: [x, 0, 45], rot: [0, Math.PI, 0] }, () => buildLampPost(b));
  });

  // Calle Crisologo: cobbles, row houses repeating every 18 m (the Tikbalang's loop).
  L.spawn('street', (b) => b.box(11, 0.2, 56, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.04 }, { pos: [0, 0, 0] }));
  for (let i = 0; i < 5; i++) {
    const z = 21.5 - 9 * i;
    L.spawn('house', (b) => buildRowHouse(b, 6, 8, i % 2), { pos: [-9.5, 0, z], rot: [0, Math.PI / 2, 0] }, { tags: ['house'] });
    L.spawn('house', (b) => buildRowHouse(b, 6, 8, (i + 1) % 2), { pos: [9.5, 0, z], rot: [0, -Math.PI / 2, 0] }, { tags: ['house'] });
  }
  for (const s of [-1, 1]) {
    L.spawn('street-wall', (b) => buildWall(b, 50, 3.2, 0.6), { pos: [s * 5.8, 0, 26], rot: [0, Math.PI / 2, 0] });
    L.spawn('outer-wall', (b) => buildWall(b, 53.5, 4, 0.8), { pos: [s * 13.8, 0, 29.5], rot: [0, Math.PI / 2, 0] });
    L.spawn('bank-wall', (b) => buildWall(b, 76.2, 4, 0.8), { pos: [s > 0 ? 13.8 : -90, 0, 29.5] });
    L.spawn('gate-wall', (b) => buildWall(b, 10.15, 5, 1.2), { pos: [s > 0 ? 3.65 : -13.8, 0, -24] });
  }
  L.spawn('exit-gate', (b) => buildGate(b, 6, 5, 1.2), { pos: [0, 0, -24] }, { tags: ['vigan_exit'] });

  // Fiesta plaza beyond the gate.
  L.spawn('fiesta-plaza', (b) => b.box(60, 0.2, 40, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.04 }, { pos: [0, 0, -46] }));
  L.spawn('stage', (b) => buildFiestaStage(b), { pos: [0, 0.1, -52] }, { tags: ['fiesta'] });
  L.spawn('simbahan', (b) => buildChurch(b), { pos: [-30, 0, -70], rot: [0, 0.35, 0] }, { tags: ['church'] });
  const poles = [new THREE.Vector3(-14, 6, -30), new THREE.Vector3(14, 6, -30), new THREE.Vector3(14, 6, -60), new THREE.Vector3(-14, 6, -60)];
  for (const p of poles) L.spawn('pole', (b) => b.cyl(0.12, 6.1, { color: PAL.bamboo, bevel: 0.04, radial: 8 }, { pos: [0, 3.05, 0] }), { pos: [p.x, 0.1, p.z] });
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 4; i++) buildBanderitas(b, poles[i], poles[(i + 1) % 4], 1.1, 0.45, i);
    buildBanderitas(b, poles[0], poles[2], 1.8, 0.5, 1);
  });
  for (const [x, z] of [[-20, -34], [20, -34], [-20, -58], [22, -58]] as const) L.spawn('lamp', (b) => buildLampPost(b), { pos: [x, 0.1, z], rot: [0, Math.atan2(-x, -z - 46), 0] }, { tags: ['has_light'] });
  for (const [x, z] of [[-40, 48], [40, 50], [-26, -30], [28, -40], [40, -70]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  for (const [x, z] of [[-60, 60], [60, 66], [44, -24]] as const) L.spawn('tree', (b) => buildTree(b, 6, Math.abs(z)), { pos: [x, 0, z] }, { tags: ['tree'] });
  for (const [x, z] of [[-24, -40], [24, -50], [12, 48]] as const) L.spawn('bush', (b) => buildBush(b, 1.1, 0xff4f6d, Math.abs(x + z)), { pos: [x, 0.1, z] });
  return L.pieces;
}

export const vigan: LevelDef = {
  id: 'vigan',
  name: 'Vigan',
  places: [
    { id: 'ilog', name: 'Ilog ng Vigan', icon: 'water', pos: [0, 3, 36], minor: true },
    { id: 'tulay', name: 'Gibang Tulay', icon: 'climb', pos: [0, 4.5, 43], desc: 'Ibalik ito gamit ang lumang litrato ni Lola', view: [0, 3, 56] },
    { id: 'poster', name: 'Lumang Larawan ng Tulay', icon: 'photo', pos: [4, 4.2, 44.5], desc: '[E] Kunin ang litrato ni Lola (1958)' },
    { id: 'kalesa', name: 'Kalesa', icon: 'terminal', pos: [-14, 4, 47], minor: true },
    { id: 'crisologo', name: 'Calle Crisologo', icon: 'star', pos: [0, 10, 10], desc: 'Ang sikat na kalye ng mga bahay na bato', view: [0, 3, 30] },
    { id: 'labasan', name: 'Labasan ng Calle Crisologo', icon: 'gate', pos: [0, 9, -24] },
    { id: 'plaza', name: 'Plaza ng Pista', icon: 'plaza', pos: [0, 7, -44], desc: 'Dito ang pista mamayang gabi', view: [0, 4, -30] },
    { id: 'entablado', name: 'Entablado ng Pista', icon: 'star', pos: [0, 7.5, -52], minor: true },
    { id: 'simbahan', name: 'Simbahan ng Vigan', icon: 'church', pos: [-30, 17, -70], view: [-12, 4, -44] },
  ],
  welcome: {
    title: 'Vigan',
    subtitle: 'Calle Crisologo · Ilocos Sur',
    about: 'Ang Vigan ay kilala sa Calle Crisologo: isang kalye ng mga lumang bahay na bato at mga kalesa. Pero sira ang tulay papasok, at may Tikbalang na naligaw dito kaya paulit-ulit ang kalye!',
    goal: 'Ayusin ang tulay, sirain ang sumpa ng Tikbalang, at dalhin ang litrato ng kalesa sa pista.',
    steps: ['Kunin ang lumang larawan ng tulay sa poster stand (E) at ilagay ito sa gibang tulay.', 'Sa Calle Crisologo, kunan ang labasan at ilagay ang litrato habang nasa loob ng paulit-ulit na kalye.', 'Kausapin si Kapitana Rosa sa Plaza ng Pista habang hawak ang litrato ng kalesa.'],
    landmarks: ['tulay', 'crisologo', 'plaza', 'simbahan'],
  },
  lighting: 'sunset',
  spawn: { pos: [0, 0.4, 50], yaw: 0 },
  build,
  backdrop: { hills: true },
  lenses: ['old'],
  goal: { pos: [14, 0.1, -46], radius: 2.2 },
  tarsiSpot: [24, 0.2, -64],
  loop: { x0: -5.5, x1: 5.5, startZ: 26, triggerZ: -4, period: PERIOD, breakTag: 'vigan_exit' },
  posters: [
    {
      id: 'lumang-litrato-tulay',
      title: 'Litrato ni Lola: Ang Tulay (1958)',
      position: [4, 1.75, 44.57],
      yaw: 0,
      stage: stageOldBridge,
      shot: { pos: [0, 1.75, 1.2], yaw: 0, pitch: -0.3 },
      range: 16,
      lighting: 'noon',
      source: 'lola',
    },
  ],
  npcs: [
    {
      id: 'kapitana',
      name: 'Kapitana Rosa',
      outfit: { ...NPC_OUTFITS.alingNena, shirt: 0xf3d6e6, shirtTrim: 0xffffff, sleeves: 'long', pants: 0xc8557a },
      pos: [6, 0.1, -34],
      yaw: Math.PI,
      routine: { kind: 'idle', emote: 'wave' },
      marker: '!',
      nameTag: true,
      chatter: ['Ang pista mamayang gabi!', 'Nasaan na ang kalesa para sa parada?'],
      interact: { prompt: 'Kausapin si Kapitana Rosa', line: 'Maligayang pista!', dialogue: 'kapitana' },
    },
    {
      id: 'manong',
      name: 'Manong Ilo',
      outfit: NPC_OUTFITS.kutsero,
      pos: [-6.5, 0.1, 45.5],
      yaw: Math.PI / 2,
      routine: { kind: 'idle' },
      nameTag: true,
      chatter: ['Gumuho ang tulay noong bagyo...', 'May lumang litrato si Lola mo ng tulay, alam mo ba?', 'Ingat sa Calle Crisologo — may Tikbalang daw doon!'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-20, 0.2, 52] },
    { id: 'p2', kind: 'piso', pos: [3, 0.3, 10] },
    { id: 'p3', kind: 'piso', pos: [-3, 0.3, -18] },
    { id: 'p4', kind: 'piso', pos: [-14, 0.2, -52] },
    { id: 'p5', kind: 'piso', pos: [26, 0.2, -36] },
    { id: 'orb', kind: 'liwanag', pos: [0, 1.6, -54] },
    { id: 'film', kind: 'film', pos: [12, 0.2, 52] },
  ],
  hints: [
    'Gumuho ang tulay... pero ang litrato ni Lola sa poster ay kuha noong buo pa ito!',
    'Ang litrato ni Lola ay lumang litrato — pindutin ang C para gamitin ang Lumang Litrato lens bago ilagay.',
    'Paulit-ulit ang kalye? Gawa ng Tikbalang! Kunan ang tarangkahan sa dulo mula sa malayo, tapos ilagay ito habang nasa loob ka pa ng kalye.',
    'Hawakan ang litrato ng kalesa (1–5) at kausapin si Kapitana Rosa.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Pista sa Vigan',
      kind: 'main',
      desc: 'Ibalik ang lumang bayan para sa pista!',
      objectives: [
        { id: 'bridge', kind: 'placeInZone', text: 'Ibalik ang lumang tulay gamit ang litrato ni Lola', tag: 'old_bridge', zone: { pos: [0, 0, 36], radius: 3 } },
        { id: 'loop', kind: 'placeInZone', text: 'Takasan ang Tikbalang: ipakita ang daan palabas', tag: 'vigan_exit', zone: { pos: [0, 2, -22], radius: 8 } },
        { id: 'kalesa', kind: 'deliver', text: 'Ipakita kay Kapitana Rosa ang litrato ng kalesa', npc: 'kapitana', tag: 'kalesa' },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'm', kind: 'maxPhotos', text: 'Tapusin gamit ang 3 litrato o mas kaunti', max: 3 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'c', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'simbahan', title: 'Simbahan ng Vigan', kind: 'challenge', objectives: [{ id: 's', kind: 'photograph', text: 'Kunan ng litrato ang simbahan', tag: 'church' }] },
  ],
};

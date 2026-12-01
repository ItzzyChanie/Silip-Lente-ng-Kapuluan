/**
 * World 1 — Intramuros (tutorial). Walls, cobblestones and kalesas.
 * Areas: the moat (poster drawbridge) → the inner plaza (put back the missing
 * fountain) → the bastion (copy a stone staircase to reach the portal).
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LevelBuilder } from './spawn';
import { buildGround, buildGate, buildWall } from '@/models/structures';
import { buildFountain } from '@/models/fountain';
import { buildBanderitas, buildBench, buildLampPost, buildPosterStand } from '@/models/props';
import { buildBush, buildPalm, buildTree } from '@/models/nature';
import { buildBastion, buildCannon, buildParkedKalesa, buildPedestal, buildRowHouse, buildStoneStairs } from '@/models/heritage';
import { stageDrawbridge } from './stages';
import type { LevelDef } from './types';

const MOAT = { x0: -90, x1: 90, z0: 6, z1: 14 };

function build() {
  const L = new LevelBuilder();
  L.spawn('ground', (b) => buildGround(b, -90, 90, -90, 90, MOAT));
  L.spawn('moat', (b) => {
    b.box(180, 1, 8, { color: PAL.rockDark, r: 0.02 }, { pos: [0, -4.5, 10] });
    b.add(S.slab(180, 0.1, 8, 60, 8), { color: PAL.water, mat: 'water', swayFn: (_x, _y, z) => Math.max(1 - (4 - Math.abs(z)) / 1.4, 0) }, { pos: [0, -1.2, 10] });
  });
  // Outer street (cobbles) with the moat in front of the city walls.
  L.spawn('street', (b) => b.box(60, 0.2, 16, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.04 }, { pos: [0, 0, 24] }));
  L.spawn('wall-w', (b) => buildWall(b, 86.35, 5, 1.6), { pos: [-90, 0, 4] });
  L.spawn('gate', (b) => buildGate(b, 6, 5, 1.6), { pos: [0, 0, 4] });
  L.spawn('wall-e', (b) => buildWall(b, 86.35, 5, 1.6), { pos: [3.65, 0, 4] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [8, 0.1, 16.5] });

  // Inner city: cobbled plaza, row houses, the empty pedestal and Plaza Roma's fountain.
  L.spawn('plaza', (b) => b.box(56, 0.2, 40, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.04 }, { pos: [0, 0, -18] }));
  L.spawn('pedestal', (b) => buildPedestal(b), { pos: [0, 0.1, -16] }, { tags: ['pedestal'] });
  L.spawn('fountain-roma', (b) => buildFountain(b, 3), { pos: [18, 0.1, -24] }, { tags: ['fountain', 'has_water'] });
  for (let i = 0; i < 4; i++) {
    L.spawn('house', (b) => buildRowHouse(b, 7, 8, i), { pos: [-34, 0, -2 - i * 9], rot: [0, Math.PI / 2, 0] }, { tags: ['house'] });
    L.spawn('house', (b) => buildRowHouse(b, 7, 8, i + 1), { pos: [34, 0, -2 - i * 9], rot: [0, -Math.PI / 2, 0] }, { tags: ['house'] });
  }
  for (const [x, z] of [[-8, -6], [8, -6], [-8, -26], [8, -26], [26, -14], [12, -32]] as const) {
    L.spawn('lamp', (b) => buildLampPost(b), { pos: [x, 0.1, z], rot: [0, Math.atan2(-x, -z - 16), 0] }, { tags: ['has_light'] });
  }
  for (const [x, z, r] of [[-6, -20, Math.PI / 2], [6, -20, -Math.PI / 2], [22, -30, 0]] as const) L.spawn('bench', (b) => buildBench(b), { pos: [x, 0.1, z], rot: [0, r, 0] });
  L.spawn('kalesa-parked', (b) => buildParkedKalesa(b), { pos: [-20, 0.1, -6], rot: [0, Math.PI / 2, 0] }, { tags: ['kalesa'] });

  // West: a stone staircase up to a stretch of rampart (the one to copy).
  L.spawn('stone-stairs', (b) => buildStoneStairs(b, 3, 6.3, 21), { pos: [-24, 0.1, -14] }, { tags: ['stairs'] });

  // North: the bastion with the Liwanag Portal on top (anchored: photos can't cut it).
  L.spawn('bastion', (b) => {
    buildBastion(b, 20, 10, 6);
    for (const x of [-6, 6]) b.at({ pos: [x, 6.3, -3] }, () => buildCannon(b));
  }, { pos: [0, 0, -39] }, { flags: { anchored: true }, tags: ['bastion'] });
  L.spawn('wall-n', (b) => buildWall(b, 70, 5, 1.6), { pos: [-80, 0, -48] }, { flags: { anchored: true } });
  L.spawn('wall-n2', (b) => buildWall(b, 70, 5, 1.6), { pos: [10, 0, -48] }, { flags: { anchored: true } });

  // Greenery & festivities.
  for (const [x, z] of [[-26, 26], [26, 26], [-14, 30], [14, 30], [-28, -32], [28, -36]] as const) L.spawn('palm', (b) => buildPalm(b, 6.5, Math.abs(x + z)), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] });
  for (const [x, z] of [[-40, 30], [42, 34], [-24, -40]] as const) L.spawn('tree', (b) => buildTree(b, 5.5, Math.abs(x)), { pos: [x, 0, z] }, { tags: ['tree'] });
  for (const [x, z] of [[-10, 18], [12, 19], [-14, -30], [10, -10]] as const) L.spawn('bush', (b) => buildBush(b, 1, 0xff4f6d, Math.abs(x * z)), { pos: [x, 0.1, z] });
  const poles = [new THREE.Vector3(-20, 6, -4), new THREE.Vector3(20, 6, -4), new THREE.Vector3(20, 6, -30), new THREE.Vector3(-20, 6, -30)];
  for (const p of poles) L.spawn('pole', (b) => b.cyl(0.12, 6.1, { color: PAL.bamboo, bevel: 0.04, radial: 8 }, { pos: [0, 3.05, 0] }), { pos: [p.x, 0.1, p.z] });
  L.spawn('banderitas', (b) => {
    buildBanderitas(b, poles[0], poles[1], 1, 0.5, 0);
    buildBanderitas(b, poles[2], poles[3], 1, 0.5, 2);
  });
  return L.pieces;
}

export const intramuros: LevelDef = {
  id: 'intramuros',
  name: 'Intramuros',
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 31], yaw: 0 },
  build,
  backdrop: { hills: true },
  goal: { pos: [0, 6.3, -42], radius: 2.2 },
  tarsiSpot: [-27, 0.2, -36],
  kalesa: { center: [0, 22.5], hx: 24, hz: 3.4, y: 0.2 },
  posters: [
    {
      id: 'lumang-tulay',
      title: 'Ang Lumang Tulay',
      position: [8, 1.85, 16.57],
      yaw: 0,
      stage: stageDrawbridge,
      shot: { pos: [0, 1.55, 1.2], yaw: 0, pitch: -0.3 },
      range: 20,
      lighting: 'morning',
    },
  ],
  npcs: [
    {
      id: 'tess',
      name: 'Ate Tess',
      outfit: { ...NPC_OUTFITS.tourist2, shirt: 0x2f6fdb, shirtTrim: 0xffc93c, hat: 'cap', hatColor: 0xffc93c },
      pos: [5, 0.1, -10],
      yaw: Math.PI,
      routine: { kind: 'idle', emote: 'wave' },
      marker: '!',
      nameTag: true,
      chatter: ['Dito po tayo, mga turista!', 'Ang Intramuros ay itinayo noong 1571!', 'Nasaan na kaya ang fuente...'],
      interact: { prompt: 'Kausapin si Ate Tess', line: 'Mabuhay!', dialogue: 'tess' },
    },
    {
      id: 'guard',
      name: 'Guwardiya',
      outfit: { ...NPC_OUTFITS.vendor, shirt: 0x6a5a40, hat: 'salakot', hatColor: 0x8a6a3a },
      pos: [-6, 0.2, 17],
      yaw: 0,
      routine: { kind: 'idle' },
      nameTag: true,
      chatter: ['Sira ang tulay papasok... may poster daw ng luma.', 'Hindi ako makatawid sa moat!'],
    },
  ],
  collectibles: [
    { id: 'p1', kind: 'piso', pos: [-16, 0.2, 22] },
    { id: 'p2', kind: 'piso', pos: [18, 0.2, -32] },
    { id: 'p3', kind: 'piso', pos: [-6, 0.2, -30] },
    { id: 'p4', kind: 'piso', pos: [-24, 6.5, -25] },
    { id: 'p5', kind: 'piso', pos: [8, 6.5, -37] },
    { id: 'orb', kind: 'liwanag', pos: [-23, 6.6, -25.2] },
    { id: 'film', kind: 'film', pos: [24, 0.2, 20] },
  ],
  hints: [
    'Eeek! Walang tulay sa moat... pero may poster sa tabi ng daan. Pindutin ang E para kunin!',
    'Itapat ang poster sa moat at i-Left Click. Ang litrato ay nagiging totoo!',
    'Ang fuente sa Plaza Roma: kunan mo mula 10 hakbang ang layo, tapos tumayo ka rin ng 10 hakbang mula sa pedestal at ilagay!',
    'Ang hagdang bato sa kaliwa — kunan mo nang diretso mula sa harap, tapos ilagay sa harap ng balwarte.',
  ],
  missions: [
    {
      id: 'main',
      title: 'Ang Nawawalang Landmark',
      kind: 'main',
      desc: 'Tulungan si Ate Tess na ibalik ang Intramuros para sa mga turista.',
      objectives: [
        { id: 'enter', kind: 'reach', text: 'Tumawid sa moat at pumasok sa Intramuros', zone: { pos: [0, 0.5, -2], radius: 5 } },
        { id: 'fountain', kind: 'placeInZone', text: 'Ibalik ang fuente sa pedestal (litrato ng fuente)', tag: 'fountain', zone: { pos: [0, 1, -16], radius: 3 } },
        { id: 'tess', kind: 'talk', text: 'Kausapin si Ate Tess', npc: 'tess' },
        { id: 'portal', kind: 'portal', text: 'Umakyat sa balwarte at pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'p', kind: 'maxPhotos', text: 'Tapusin gamit ang 3 litrato o mas kaunti', max: 3 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'c', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'bilis', title: 'Mabilis na Turista', kind: 'challenge', objectives: [{ id: 't', kind: 'underTime', text: 'Tapusin sa loob ng 4 na minuto', seconds: 240 }] },
  ],
};

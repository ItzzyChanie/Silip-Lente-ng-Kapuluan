/**
 * Phase-0 test plaza: a small town square that shows off the art style and gives
 * the controller something to climb, plus the "Tulay" test area used by the
 * photo mechanic (a footbridge over a pond and two platforms with a gap).
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from './spawn';
import { buildJeepney, JEEP_BLUE, JEEP_RED } from '@/models/jeepney';
import { buildFountain } from '@/models/fountain';
import { buildBush, buildGrassPatch, buildPalm, buildRock, buildTree } from '@/models/nature';
import { buildGazebo, buildNipaHut, buildSariSari } from '@/models/buildings';
import {
  buildBanderitas,
  buildBanig,
  buildBasketballHoop,
  buildBench,
  buildBilao,
  buildFlagPole,
  buildKarinderya,
  buildLampPost,
  buildPosterStand,
  buildStool,
  buildTabo,
} from '@/models/props';
import { buildCourt, buildFootbridge, buildGate, buildGround, buildPlatform, buildRoad, buildWall } from '@/models/structures';
import type { LevelDef } from './types';
import { stageBridgeOverPond } from './stages';

const POND = { x0: -36, x1: -22, z0: 14, z1: 26 };

function ground(L: LevelBuilder) {
  L.spawn('ground', (b) => buildGround(b, -90, 90, -90, 90, POND));
  // Pond basin + water.
  L.spawn('pond', (b) => {
    const w = POND.x1 - POND.x0;
    const d = POND.z1 - POND.z0;
    const cx = (POND.x0 + POND.x1) / 2;
    const cz = (POND.z0 + POND.z1) / 2;
    b.box(w, 1, d, { color: PAL.sand, r: 0.02 }, { pos: [cx, -2.3, cz] });
    b.add(S.slab(w, 0.1, d, Math.round(w), Math.round(d)), {
      color: PAL.water,
      mat: 'water',
      swayFn: (x, _y, z) => Math.max(1 - Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z)) / 1.6, 0),
    }, { pos: [cx, -0.45, cz] });
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      const edge = i % 4;
      const x = edge < 2 ? POND.x0 + ((i * 3.7 + t) % w) : edge === 2 ? POND.x0 : POND.x1;
      const z = edge === 0 ? POND.z0 : edge === 1 ? POND.z1 : POND.z0 + ((i * 2.9) % d);
      if (Math.abs(z - 20) < 2.6) continue; // keep the footbridge ends clear
      b.add(S.blob(0.6 + (i % 3) * 0.2, 1, 0.2, i), { color: i % 2 ? PAL.rock : PAL.rockDark }, { pos: [x, -0.2, z], scale: [1.2, 0.7, 1] });
    }
  });
}

function plaza(L: LevelBuilder) {
  L.spawn('plaza-floor', (b) => {
    b.box(40, 0.24, 40, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0.0, 0] });
    // Curb with openings at the middle of each side.
    for (const [x, z, w, d] of [
      [-12, -20, 16, 0.6], [12, -20, 16, 0.6], [-12, 20, 16, 0.6], [12, 20, 16, 0.6],
      [-20, -12, 0.6, 16], [-20, 12, 0.6, 16], [20, -12, 0.6, 16], [20, 12, 0.6, 16],
    ] as const) {
      b.box(w, 0.4, d, { color: PAL.stone, r: 0.06 }, { pos: [x, 0.12, z] });
    }
    // Decorative ring of darker stones around the fountain.
    b.add(S.torus(4.6, 0.35, 4, 40), { color: PAL.cobbleDark, pattern: Pattern.cobble }, { pos: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.3] });
  });
  L.spawn('fountain', (b) => buildFountain(b), { pos: [0, 0.12, 0] }, { tags: ['fountain', 'has_water'] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    L.spawn('lamp', (b) => buildLampPost(b), { pos: [Math.sin(a) * 10, 0.12, Math.cos(a) * 10], rot: [0, a + Math.PI / 2, 0] }, { tags: ['has_light'] });
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    L.spawn('bench', (b) => buildBench(b), { pos: [Math.sin(a) * 6.8, 0.12, Math.cos(a) * 6.8], rot: [0, a + Math.PI, 0] });
  }
  L.spawn('gazebo', (b) => buildGazebo(b), { pos: [-12, 0.12, -11], rot: [0, Math.PI / 5, 0] }, { tags: ['gazebo'] });
  L.spawn('sari-sari', (b) => buildSariSari(b), { pos: [12.5, 0.12, -13.5], rot: [0, -0.35, 0] }, { tags: ['store'] });
  L.spawn('karinderya', (b) => {
    buildKarinderya(b);
    b.at({ pos: [-0.7, 0, 1.0] }, () => buildStool(b, PAL.plasticBlue));
    b.at({ pos: [0.6, 0, 1.1] }, () => buildStool(b, PAL.plasticGreen));
  }, { pos: [6, 0.12, -15], rot: [0, 0.2, 0] });
  L.spawn('flag-a', (b) => buildFlagPole(b, 8, PAL.jeepBlue), { pos: [-16, 0.12, -4] });
  L.spawn('flag-b', (b) => buildFlagPole(b, 8, PAL.jeepRed), { pos: [-16, 0.12, 4] });

  // Corner bamboo poles + banderitas strung across the plaza.
  const corners = [
    new THREE.Vector3(-18, 6, -18),
    new THREE.Vector3(18, 6, -18),
    new THREE.Vector3(18, 6, 18),
    new THREE.Vector3(-18, 6, 18),
  ];
  for (const c of corners) {
    L.spawn('pole', (b) => b.cyl(0.12, 6.2, { color: PAL.bamboo, bevel: 0.04, radial: 8 }, { pos: [0, 3.1, 0] }), { pos: [c.x, 0.12, c.z] });
  }
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 4; i++) buildBanderitas(b, corners[i], corners[(i + 1) % 4], 1.0, 0.45, i);
    buildBanderitas(b, corners[0], corners[2], 1.6, 0.5, 2);
    buildBanderitas(b, corners[1], corners[3], 1.6, 0.5, 3);
  });
}

function surroundings(L: LevelBuilder) {
  // Road with jeepneys on the east side.
  L.spawn('road', (b) => buildRoad(b, 120), { pos: [27, 0.05, 0] });
  L.spawn('jeepney-red', (b) => buildJeepney(b, JEEP_RED), { pos: [25.2, 0.1, 3], rot: [0, Math.PI, 0] }, { tags: ['jeepney'] });
  L.spawn('jeepney-blue', (b) => buildJeepney(b, JEEP_BLUE), { pos: [28.8, 0.1, -14], rot: [0, 0, 0] }, { tags: ['jeepney'] });

  // Intramuros-style wall + gate along the north.
  L.spawn('wall-w', (b) => buildWall(b, 26), { pos: [-30, 0, -50] });
  L.spawn('gate', (b) => buildGate(b), { pos: [0, 0, -50] });
  L.spawn('wall-e', (b) => buildWall(b, 20), { pos: [4.4, 0, -50] });

  // Basketball court south.
  L.spawn('court', (b) => buildCourt(b), { pos: [0, 0.07, 34], rot: [0, Math.PI / 2, 0] });
  L.spawn('hoop-a', (b) => buildBasketballHoop(b), { pos: [-10.2, 0.1, 34], rot: [0, Math.PI / 2, 0] });
  L.spawn('hoop-b', (b) => buildBasketballHoop(b), { pos: [10.2, 0.1, 34], rot: [0, -Math.PI / 2, 0] });

  // Bahay kubo by the pond with daily-life props.
  L.spawn('nipa-hut', (b) => buildNipaHut(b), { pos: [-30, 0, 34], rot: [0, Math.PI, 0] }, { tags: ['nipa_hut'] });
  L.spawn('kubo-props', (b) => {
    b.at({ pos: [2.5, 0, 0] }, () => buildBanig(b));
    b.at({ pos: [2.2, 0.02, -0.2] }, () => buildBilao(b));
    b.at({ pos: [3.1, 0.02, 0.5] }, () => buildTabo(b));
  }, { pos: [-30, 0, 30] });

  // The Tulay test: footbridge over the pond + platforms with a gap.
  L.spawn('footbridge', (b) => buildFootbridge(b, 18, 2.6, 0.15), { pos: [POND.x0 - 2, 0, 20] }, { tags: ['has_bridge'] });
  L.spawn('platform-a', (b) => {
    buildPlatform(b, 8, 8, 3);
    b.stairs(2.4, 0.3, 0.45, 10, { color: PAL.stone, pattern: Pattern.cobble }, { pos: [0, 0, 8.5], rot: [0, Math.PI, 0] });
    b.at({ pos: [2.5, 3.2, 2.6] }, () => buildPosterStand(b));
  }, { pos: [-40, 0, -14] });
  L.spawn('platform-b', (b) => {
    buildPlatform(b, 8, 8, 3);
    buildFlagPole(b, 4, PAL.jeepYellow);
  }, { pos: [-40, 0, -29] }, { tags: ['goal'] });
}

function greenery(L: LevelBuilder) {
  const palms: [number, number][] = [
    [-22, -22], [22, -22], [-22, 22], [22, 22], [-23, 0], [0, -23], [0, 23], [-38, 30], [-24, 40], [33, 24], [33, -30], [-44, 4],
  ];
  palms.forEach(([x, z], i) => L.spawn('palm', (b) => buildPalm(b, 6 + (i % 3), i + 1), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] }));
  const trees: [number, number][] = [[-30, -30], [16, -34], [-16, -36], [40, 40], [-48, -20], [46, -8]];
  trees.forEach(([x, z], i) => L.spawn('tree', (b) => buildTree(b, 5 + (i % 2), i + 3), { pos: [x, 0, z] }, { tags: ['tree'] }));
  const bushes: [number, number, number][] = [
    [-19, -8, 0xff4f6d], [-19, 8, 0xffc93c], [19, -8, 0xff7aa8], [19, 8, 0xff4f6d], [-8, -19, 0xffffff], [8, 19, 0xff7aa8], [-8, 19, 0xffc93c],
  ];
  bushes.forEach(([x, z, c], i) => L.spawn('bush', (b) => buildBush(b, 1.1, c, i + 9), { pos: [x, 0.12, z] }));
  L.spawn('grass', (b) => {
    for (const [x, z] of [[-30, 0], [30, 30], [-10, 45], [20, -40], [-45, -40], [40, -45], [-15, 30], [15, 30]] as const) {
      b.at({ pos: [x, 0, z] }, () => buildGrassPatch(b, 12, 12, 26, x * 13 + z));
    }
  });
  L.spawn('rocks', (b) => {
    for (const [x, z, s] of [[-26, -40, 1.4], [36, 14, 1], [-50, 20, 1.8], [10, -42, 1.1]] as const) b.at({ pos: [x, 0, z] }, () => buildRock(b, s, x));
  });
}

export const testPlaza: LevelDef = {
  id: 'test-plaza',
  name: 'Plaza Pagsubok',
  lighting: 'morning',
  spawn: { pos: [0, 0.3, 16], yaw: 0 },
  backdrop: { hills: true, volcano: true },
  goal: { pos: [-40, 3.2, -29], radius: 2.2 },
  missions: [
    {
      id: 'main',
      title: 'Ang Tulay',
      kind: 'main',
      desc: 'Sarado ang daan papunta sa Liwanag Portal. Gumawa ng tulay gamit ang litrato!',
      objectives: [
        { id: 'bridge', kind: 'placeInZone', text: 'Maglagay ng litrato ng tulay sa pagitan ng dalawang plataporma', tag: 'has_bridge', zone: { pos: [-40, 3.2, -23.5], radius: 3 } },
        { id: 'portal', kind: 'portal', text: 'Pumasok sa Liwanag Portal' },
      ],
    },
    { id: 'matipid', title: 'Matipid', kind: 'challenge', objectives: [{ id: 'photos', kind: 'maxPhotos', text: 'Tapusin gamit ang 1 litrato o mas kaunti', max: 1 }] },
    { id: 'kolektor', title: 'Kolektor ng Piso', kind: 'challenge', objectives: [{ id: 'coins', kind: 'collect', text: 'Pulutin ang 5 Piso', what: 'piso', count: 5 }] },
    { id: 'sarili', title: 'Walang Tulong', kind: 'challenge', objectives: [{ id: 'nohint', kind: 'noHints', text: 'Tapusin nang hindi humihingi ng hint kay Tarsi' }] },
  ],
  hints: [
    'Eeek! Yung Liwanag Portal ay nasa kabilang plataporma. Paano tayo tatawid?',
    'May tulay sa may lawa... at may poster sa taas ng plataporma. Hmm!',
    'Kunan mo ang tulay mula sa dulo nito, nakatingin sa kabila. Tapos ilagay mo ang litrato habang nakatayo sa gilid ng plataporma!',
  ],
  collectibles: [
    { id: 'c1', kind: 'piso', pos: [-12, 0.6, -6] },
    { id: 'c2', kind: 'piso', pos: [12.5, 0.2, -10] },
    { id: 'c3', kind: 'piso', pos: [-30, 0.2, 31] },
    { id: 'c4', kind: 'piso', pos: [0, 3.5, -50] },
    { id: 'c5', kind: 'piso', pos: [0, 0.2, 34] },
    { id: 'orb', kind: 'liwanag', pos: [-29, 0.2, 20] },
    { id: 'film', kind: 'film', pos: [-40, 3.2, -12] },
  ],
  parTime: 150,
  parPhotos: 2,
  posters: [
    {
      id: 'tulay-sa-lawa',
      title: 'Tulay sa Lawa',
      // Stand on platform A at (-37.5, 3.2, -11.4); picture center 1.75 up, on the front face.
      position: [-37.5, 4.95, -11.33],
      yaw: 0,
      stage: stageBridgeOverPond,
      shot: { pos: [-1.2, 1.7, 0], yaw: -Math.PI / 2, pitch: -0.3 },
      lighting: 'morning',
    },
  ],
  build() {
    const L = new LevelBuilder();
    ground(L);
    plaza(L);
    surroundings(L);
    greenery(L);
    return L.pieces;
  },
};

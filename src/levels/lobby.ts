/**
 * Plaza Silip: the third-person hub. A lively town plaza (fountain, gazebo,
 * flag poles, basketball court, banderitas) ringed by the Simbahan, Lola's
 * Workshop, the Sari-sari Store, Kuya Jun's Photo Studio, the Album Gallery,
 * the Bulletin Board and the Jeepney Terminal.
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import { LevelBuilder } from './spawn';
import { buildFountain } from '@/models/fountain';
import { buildBush, buildGrassPatch, buildPalm, buildTree } from '@/models/nature';
import { buildGazebo, buildSariSari } from '@/models/buildings';
import { buildBanderitas, buildBasketballHoop, buildBench, buildFlagPole, buildKarinderya, buildLampPost, buildStool } from '@/models/props';
import { buildCourt, buildGround, buildRoad } from '@/models/structures';
import { buildJeepney, JEEP_BLUE, JEEP_RED } from '@/models/jeepney';
import { buildChurch } from '@/models/church';
import { buildBulletinBoard, buildGallery, buildStudio, buildTerminal, buildWorkshop } from '@/models/lobbyBuildings';
import { buildTricycle } from '@/models/vehicles';
import type { LevelDef } from './types';

/** Where the lobby's points of interest are (used by NPC placement too). */
export const LOBBY_SPOTS = {
  church: new THREE.Vector3(0, 0, -36),
  workshop: new THREE.Vector3(-30, 0, -22),
  store: new THREE.Vector3(32, 0, -14),
  studio: new THREE.Vector3(30, 0, 16),
  gallery: new THREE.Vector3(-30, 0, 16),
  board: new THREE.Vector3(-12, 0.12, 12),
  terminal: new THREE.Vector3(0, 0, 38),
};

function build() {
  const L = new LevelBuilder();
  L.spawn('ground', (b) => buildGround(b, -110, 110, -110, 110));
  L.spawn('plaza-floor', (b) => {
    b.box(56, 0.24, 52, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0, 0] });
    b.box(8, 0.26, 10, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0, -29] }); // to the church steps
  });
  L.spawn('road', (b) => buildRoad(b, 160), { pos: [0, 0.05, 46], rot: [0, Math.PI / 2, 0] });

  // Center: fountain, lamps, benches, banderitas.
  L.spawn('fountain', (b) => buildFountain(b, 3.4), { pos: [0, 0.12, 0] }, { tags: ['fountain', 'has_water'] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    L.spawn('lamp', (b) => buildLampPost(b), { pos: [Math.sin(a) * 11, 0.12, Math.cos(a) * 11], rot: [0, a + Math.PI / 2, 0] }, { tags: ['has_light'] });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    L.spawn('bench', (b) => buildBench(b), { pos: [Math.sin(a) * 7.5, 0.12, Math.cos(a) * 7.5], rot: [0, a + Math.PI, 0] });
  }
  const corners = [new THREE.Vector3(-24, 6.5, -22), new THREE.Vector3(24, 6.5, -22), new THREE.Vector3(24, 6.5, 22), new THREE.Vector3(-24, 6.5, 22)];
  for (const c of corners) L.spawn('pole', (b) => b.cyl(0.13, 6.7, { color: PAL.bamboo, bevel: 0.04, radial: 8 }, { pos: [0, 3.35, 0] }), { pos: [c.x, 0.12, c.z] });
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 4; i++) buildBanderitas(b, corners[i], corners[(i + 1) % 4], 1.2, 0.5, i);
    buildBanderitas(b, corners[0], corners[2], 2.0, 0.55, 2);
    buildBanderitas(b, corners[1], corners[3], 2.0, 0.55, 3);
  });

  // Buildings.
  L.spawn('simbahan', (b) => buildChurch(b), { pos: [LOBBY_SPOTS.church.x, 0, LOBBY_SPOTS.church.z - 4] }, { tags: ['church'] });
  L.spawn('flag-a', (b) => buildFlagPole(b, 9, PAL.jeepBlue), { pos: [-8, 0.12, -22] });
  L.spawn('flag-b', (b) => buildFlagPole(b, 9, PAL.jeepRed), { pos: [8, 0.12, -22] });
  L.spawn('workshop', (b) => buildWorkshop(b), { pos: [LOBBY_SPOTS.workshop.x, 0, LOBBY_SPOTS.workshop.z], rot: [0, Math.PI / 3, 0] }, { tags: ['workshop'] });
  L.spawn('sari-sari', (b) => buildSariSari(b), { pos: [LOBBY_SPOTS.store.x, 0, LOBBY_SPOTS.store.z], rot: [0, -Math.PI / 2, 0] }, { tags: ['store'] });
  L.spawn('karinderya', (b) => {
    buildKarinderya(b);
    b.at({ pos: [-0.7, 0, 1.0] }, () => buildStool(b, PAL.plasticBlue));
    b.at({ pos: [0.6, 0, 1.1] }, () => buildStool(b, PAL.plasticRed));
  }, { pos: [30, 0, -4], rot: [0, -Math.PI / 2, 0] });
  L.spawn('studio', (b) => buildStudio(b), { pos: [LOBBY_SPOTS.studio.x, 0, LOBBY_SPOTS.studio.z], rot: [0, -Math.PI * 0.7, 0] }, { tags: ['studio'] });
  L.spawn('gallery', (b) => buildGallery(b), { pos: [LOBBY_SPOTS.gallery.x, 0, LOBBY_SPOTS.gallery.z], rot: [0, Math.PI * 0.7, 0] }, { tags: ['gallery'] });
  L.spawn('bulletin', (b) => buildBulletinBoard(b), { pos: [LOBBY_SPOTS.board.x, 0.12, LOBBY_SPOTS.board.z], rot: [0, Math.PI * 0.75, 0] });
  L.spawn('terminal', (b) => buildTerminal(b), { pos: [LOBBY_SPOTS.terminal.x, 0, LOBBY_SPOTS.terminal.z], rot: [0, Math.PI, 0] }, { tags: ['terminal'] });
  L.spawn('jeepney-red', (b) => buildJeepney(b, JEEP_RED), { pos: [-8, 0.1, 44], rot: [0, Math.PI / 2, 0] }, { tags: ['jeepney'] });
  L.spawn('jeepney-blue', (b) => buildJeepney(b, JEEP_BLUE), { pos: [9, 0.1, 48], rot: [0, -Math.PI / 2, 0] }, { tags: ['jeepney'] });
  L.spawn('tricycle', (b) => buildTricycle(b, PAL.jeepGreen), { pos: [22, 0.05, 43], rot: [0, -0.4, 0] });

  // West: gazebo + basketball court.
  L.spawn('gazebo', (b) => buildGazebo(b, 3.4), { pos: [-16, 0.12, -10], rot: [0, Math.PI / 4, 0] }, { tags: ['gazebo'] });
  L.spawn('court', (b) => buildCourt(b, 12, 18), { pos: [-46, 0.07, -2] });
  L.spawn('hoop-a', (b) => buildBasketballHoop(b), { pos: [-46, 0.1, -12.2], rot: [0, 0, 0] });
  L.spawn('hoop-b', (b) => buildBasketballHoop(b), { pos: [-46, 0.1, 8.2], rot: [0, Math.PI, 0] });

  // Greenery.
  const palms: [number, number][] = [[-26, -24], [26, -26], [-27, 26], [27, 27], [-27, 2], [28, 2], [-40, -30], [42, -28], [-44, 24], [44, 30], [14, -40], [-14, -42]];
  palms.forEach(([x, z], i) => L.spawn('palm', (b) => buildPalm(b, 6.5 + (i % 3), i + 21), { pos: [x, 0, z] }, { tags: ['tree', 'palm'] }));
  const trees: [number, number][] = [[-52, -30], [55, -10], [-58, 20], [50, 40], [0, -62], [-30, -50], [34, -50]];
  trees.forEach(([x, z], i) => L.spawn('tree', (b) => buildTree(b, 5.5 + (i % 2), i + 31), { pos: [x, 0, z] }, { tags: ['tree'] }));
  const bushes: [number, number, number][] = [[-12, -24, 0xff4f6d], [12, -24, 0xffc93c], [-27, -8, 0xff7aa8], [27, -6, 0xffffff], [-20, 24, 0xff4f6d], [20, 24, 0xffc93c]];
  bushes.forEach(([x, z, c], i) => L.spawn('bush', (b) => buildBush(b, 1.2, c, i + 41), { pos: [x, 0.12, z] }));
  L.spawn('grass', (b) => {
    for (const [x, z] of [[-40, -12], [40, 12], [-36, 38], [40, -36], [-60, 0], [60, 20], [0, -50]] as const) b.at({ pos: [x, 0, z] }, () => buildGrassPatch(b, 12, 12, 24, x * 7 + z));
  });
  return L.pieces;
}

export const lobby: LevelDef = {
  id: 'lobby',
  name: 'Plaza Silip',
  lighting: 'morning',
  spawn: { pos: [0, 0.4, 30], yaw: 0 },
  camera: 'third',
  hub: true,
  collectibles: [
    { id: 'l1', kind: 'piso', pos: [-16, 0.8, -10], value: 10 },
    { id: 'l2', kind: 'piso', pos: [0, 4.2, 0], value: 20 },
    { id: 'l3', kind: 'piso', pos: [-46, 0.2, -2], value: 10 },
    { id: 'l4', kind: 'piso', pos: [22, 0.2, 43], value: 10 },
    { id: 'l5', kind: 'piso', pos: [-30, 0.2, 22], value: 10 },
  ],
  backdrop: { hills: true, volcano: true },
  build,
};

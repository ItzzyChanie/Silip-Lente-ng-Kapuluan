/**
 * Plaza Silip — the town itself: the original plaza ring, the church up on
 * its platform, a barangay of streets with houses, the palengke street, the
 * school, barangay hall, gas stop, the coast with bangkas, the river and its
 * bridges, terraced rice paddies and the lookout tower on the hill.
 * Everything stands on the real terrain (see terrain.ts).
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import { LevelBuilder } from '../spawn';
import { buildFountain } from '@/models/fountain';
import { buildBush, buildPalm } from '@/models/nature';
import { buildGazebo, buildSariSari } from '@/models/buildings';
import { buildBanderitas, buildBasketballHoop, buildBench, buildFlagPole, buildKarinderya, buildLampPost, buildStool } from '@/models/props';
import { buildCourt } from '@/models/structures';
import { buildJeepney, JEEP_BLUE, JEEP_RED } from '@/models/jeepney';
import { buildChurch } from '@/models/church';
import { buildBulletinBoard, buildGallery, buildStudio, buildTerminal, buildWorkshop } from '@/models/lobbyBuildings';
import { buildBangka } from '@/models/vehicles';
import { buildStoneBridge } from '@/models/heritage';
import { buildBahayKubo, buildBahayNaBato, buildBarangayHall, buildConcreteHouse, buildGasStop, buildLookoutTower, buildSchool } from '@/models/houses';
import {
  buildBelen,
  buildClothesline,
  buildElectricPost,
  buildFishingNet,
  buildFoodCart,
  buildLightString,
  buildMarketStall,
  buildParol,
  buildPlasticTable,
  buildPottedPlant,
  buildRoosterCage,
  buildTrashBin,
  buildVideoke,
  buildWaitingShed,
  buildWaterDrum,
  buildWires,
} from '@/models/streetProps';
import { buildAcacia, buildBambooGrove, buildBanana, buildBoulder, buildFlowerShrub, buildLog, buildMango, buildNarra, buildPilapil } from '@/models/flora';
import { buildBicycle } from '@/models/streetVehicles';
import { isEventActive } from '@/game/events';
import { LOBBY_SPOTS } from './spots';
import { BRIDGE_Y, LOOKOUT, PADDIES, RIVER_X, lobbyH } from './terrain';

const FIXED = { flags: { anchored: true } };
type V3 = [number, number, number];
const on = (x: number, z: number, dy = 0): V3 => [x, lobbyH(x, z) + dy, z];

/** The original plaza ring (unchanged positions so every interaction still works). */
function plaza(L: LevelBuilder) {
  L.spawn('plaza-floor', (b) => {
    b.box(56, 0.24, 52, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0, 0] });
    b.box(8, 0.26, 10, { color: PAL.cobble, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0, -29] });
    // Plaza curb: the plaza sits a step above the streets around it.
    for (const [x, z, w, d] of [[0, 26.1, 56.4, 0.4], [-28.1, 0, 0.4, 52.4], [28.1, 0, 0.4, 52.4]] as const) b.box(w, 0.36, d, { color: PAL.stone, r: 0.06 }, { pos: [x, 0.02, z] });
  }, {}, FIXED);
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
  L.spawn('jeepney-red', (b) => buildJeepney(b, JEEP_RED), { pos: [-8, 0, 40], rot: [0, Math.PI / 2, 0] }, { tags: ['jeepney'] });
  L.spawn('gazebo', (b) => buildGazebo(b, 3.4), { pos: [-16, 0.12, -10], rot: [0, Math.PI / 4, 0] }, { tags: ['gazebo'] });
  L.spawn('court', (b) => buildCourt(b, 12, 18), { pos: [-46, 0.07, -2] }, FIXED);
  L.spawn('hoop-a', (b) => buildBasketballHoop(b), { pos: [-46, 0.1, -12.2] });
  L.spawn('hoop-b', (b) => buildBasketballHoop(b), { pos: [-46, 0.1, 8.2], rot: [0, Math.PI, 0] });
  const palms: [number, number][] = [[-26, -24], [26, -26], [-27, 26], [27, 27], [-27, 2], [28, 2]];
  palms.forEach(([x, z], i) => L.spawn('palm', (b) => buildPalm(b, 6.5 + (i % 3), i + 21), { pos: [x, 0, z] }, { group: 'flora', tags: ['tree', 'palm'] }));
  const bushes: [number, number, number][] = [[-12, -24, 0xff4f6d], [12, -24, 0xffc93c], [-27, -8, 0xff7aa8], [27, -6, 0xffffff], [-20, 24, 0xff4f6d], [20, 24, 0xffc93c]];
  bushes.forEach(([x, z, c], i) => L.spawn('bush', (b) => buildBush(b, 1.2, c, i + 41), { pos: [x, 0.12, z] }, { group: 'flora' }));
}

/** The church on its raised platform, reached by a grand stair from the plaza. */
function church(L: LevelBuilder) {
  L.spawn('church-wall', (b) => {
    // Stone retaining wall (z = -38.6) with the stair cut in the middle.
    for (const [x0, x1] of [[-24, -4.2], [4.2, 24]] as const) b.box(x1 - x0, 3.4, 1.2, { color: PAL.stone, pattern: Pattern.brick, r: 0.08 }, { pos: [(x0 + x1) / 2, 1.5, -38.6] });
    for (const s of [-1, 1]) b.box(1.2, 3.4, 30, { color: PAL.stone, pattern: Pattern.brick, r: 0.08 }, { pos: [s * 24.6, 1.5, -53.6] });
    for (const s of [-1, 1]) b.box(20.2, 0.4, 1.4, { color: PAL.stoneDark, r: 0.06 }, { pos: [s * 14.1, 3.25, -38.6] });
    // Balustrade on top.
    for (let x = -23; x <= 23; x += 1) if (Math.abs(x) > 4.5) b.box(0.18, 0.7, 0.18, { color: 0xf4ecd8, r: 0.04 }, { pos: [x, 3.8, -38.4] });
    for (const s of [-1, 1]) b.box(19.5, 0.16, 0.36, { color: 0xf4ecd8, r: 0.04 }, { pos: [s * 14.1, 4.2, -38.4] });
  }, {}, FIXED);
  L.spawn('church-stairs', (b) => {
    // 3 m up over 10 steps between z = -33.6 and -38.6.
    for (let i = 0; i < 10; i++) b.box(8.2, 0.3 * (i + 1), 0.5, { color: PAL.stone, r: 0.04 }, { pos: [0, 0.15 * (i + 1), -33.85 - i * 0.5] });
    for (const s of [-1, 1]) b.box(0.5, 3.6, 5.4, { color: PAL.stoneDark, r: 0.06 }, { pos: [s * 4.35, 1.3, -36.1] });
  }, {}, { ...FIXED, tags: ['stairs'] });
  L.spawn('simbahan', (b) => buildChurch(b), { pos: [0, 3, -54] }, { ...FIXED, tags: ['church'] });
  for (const [x, z] of [[-14, -44], [14, -44], [-18, -62], [18, -62]] as const) L.spawn('tree', (b) => buildAcacia(b, Math.abs(x + z), 0.7), { pos: [x, 3, z] }, { group: 'flora', tags: ['tree'] });
  for (const x of [-9, 9]) L.spawn('bench', (b) => buildBench(b), { pos: [x, 3, -42], rot: [0, Math.PI, 0] });
}

/** Houses along a street. `side` = which way the fronts face (yaw). */
function houseRow(L: LevelBuilder, pts: [number, number][], yaw: number, seed: number, kinds: ('concrete' | 'kubo' | 'bato' | 'concrete2')[]) {
  pts.forEach(([x, z], i) => {
    const k = kinds[i % kinds.length];
    const s = seed + i * 7;
    const y = lobbyH(x, z);
    L.spawn('house', (b) => {
      // Small concrete foundation pad so houses sit level on sloping ground.
      b.box(k === 'bato' ? 10 : 7.4, 1.2, k === 'bato' ? 9 : 7.4, { color: 0xb8b0a0, r: 0.06 }, { pos: [0, -0.5, 0] });
      if (k === 'kubo') buildBahayKubo(b, s);
      else if (k === 'bato') buildBahayNaBato(b, s, 8.6, 7.4);
      else buildConcreteHouse(b, s, k === 'concrete2' ? 2 : 1);
    }, { pos: [x, y, z], rot: [0, yaw, 0] }, { ...FIXED, group: 'houses', tags: ['house', k === 'kubo' ? 'bahay_kubo' : k === 'bato' ? 'bahay_na_bato' : 'bahay'] });
  });
}

function barangay(L: LevelBuilder, r: () => number) {
  // East street (x = 70): houses on its west side face east; hall + school on its east side.
  houseRow(L, [[62, -22], [62, -12], [62, -2], [62, 8], [62, 18], [62, 28]], Math.PI / 2, 3, ['concrete', 'concrete2', 'concrete', 'kubo', 'concrete2', 'concrete']);
  L.spawn('barangay-hall', (b) => buildBarangayHall(b), { pos: on(84, -28), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['barangay_hall'] });
  L.spawn('school', (b) => buildSchool(b, 4), { pos: on(100, 14), rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['school'] });
  L.spawn('school-flag', (b) => buildFlagPole(b, 8, PAL.jeepBlue), { pos: on(86, 14) }, FIXED);
  L.spawn('school-fence', (b) => {
    for (const z of [-1, 29]) b.box(28, 1.2, 0.2, { color: 0xf4f0d8, r: 0.03 }, { pos: [0, 0.6, z - 14] });
  }, { pos: on(95, 14) }, FIXED);
  // West street (x = -56): houses facing east.
  houseRow(L, [[-64, -22], [-64, -12], [-64, -2], [-64, 8], [-64, 18], [-64, 28]], -Math.PI / 2, 11, ['bato', 'concrete', 'concrete2', 'bato', 'concrete', 'kubo']);
  // Loop road south side (z = 62): houses facing north.
  houseRow(L, [[-44, 72], [-6, 72], [6, 72], [44, 72]], Math.PI, 21, ['concrete2', 'concrete', 'concrete', 'concrete2']);
  // Palengke street (x = -25): stalls both sides, houses behind them.
  const kinds = ['fruit', 'fish', 'veg', 'goods'] as const;
  for (let i = 0; i < 6; i++) {
    const z = 68 + i * 6;
    L.spawn('stall', (b) => buildMarketStall(b, kinds[i % 4], i), { pos: on(-30, z), rot: [0, Math.PI / 2, 0] }, { group: 'stalls', tags: ['palengke', 'market'] });
    L.spawn('stall', (b) => buildMarketStall(b, kinds[(i + 2) % 4], i + 3), { pos: on(-20, z), rot: [0, -Math.PI / 2, 0] }, { group: 'stalls', tags: ['palengke', 'market'] });
  }
  houseRow(L, [[-38, 82], [-38, 94], [-12, 84], [-12, 96]], 0, 31, ['concrete', 'concrete2', 'concrete', 'kubo']);
  // East coast street (x = 30).
  houseRow(L, [[22, 80], [22, 92], [38, 78], [38, 90]], 0, 41, ['concrete', 'kubo', 'concrete2', 'concrete']);
  houseRow(L, [[52, 82], [66, 84], [80, 82]], Math.PI, 51, ['concrete', 'concrete2', 'kubo']);
  // Carinderia + videoke corner (west of the palengke).
  L.spawn('carinderia', (b) => {
    buildKarinderya(b);
    for (const [x, z, s] of [[-2.5, 3, 0], [2.5, 3.2, 1], [0, 5.4, 2]] as const) b.at({ pos: [x, 0, z] }, () => buildPlasticTable(b, s));
    b.at({ pos: [4.5, 0, 0.5], rot: [0, -0.6, 0] }, () => buildVideoke(b));
    for (let i = 0; i < 6; i++) b.box(0.12, 0.3, 0.02, { color: [0xff4f6d, 0xffc93c, 0x3a6ad8][i % 3], r: 0, collide: false, sway: 0.4 }, { pos: [-2 + i * 0.8, 2.6, 2.2] });
  }, { pos: on(-48, 70), rot: [0, Math.PI, 0] }, { tags: ['carinderia', 'videoke'] });
  // Second sari-sari store + waiting shed by the loop road.
  L.spawn('sari-sari-2', (b) => buildSariSari(b), { pos: on(-4, 68), rot: [0, Math.PI, 0] }, { tags: ['store'] });
  L.spawn('waiting-shed', (b) => buildWaitingShed(b), { pos: on(18, 66.5), rot: [0, Math.PI, 0] });
  L.spawn('waiting-shed', (b) => buildWaitingShed(b), { pos: on(-80, 51), rot: [0, Math.PI, 0] });
  // Gas stop on the main road, east.
  L.spawn('gas-stop', (b) => buildGasStop(b), { pos: on(112, 60), rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['gas_station'] });
  L.spawn('jeepney-blue', (b) => buildJeepney(b, JEEP_BLUE), { pos: on(108, 59, 0.05), rot: [0, Math.PI / 2, 0] }, { tags: ['jeepney'] });
  // Yard life: clotheslines, water drums, rooster cages, bikes, potted plants, trash bins.
  for (let i = 0; i < 14; i++) {
    const x = [-70, -70, -70, 56, 56, 56, -44, 44, -16, 16, 28, 74, -8, 58][i];
    const z = [-17, 3, 23, -17, 3, 23, 78, 78, 90, 86, 96, 88, 78, 90][i];
    L.spawn('yard', (b) => {
      const k = i % 5;
      if (k === 0) buildClothesline(b, 3.5);
      else if (k === 1) buildWaterDrum(b, [PAL.jeepBlue, PAL.jeepRed][i % 2]);
      else if (k === 2) buildRoosterCage(b);
      else if (k === 3) buildBicycle(b, [PAL.jeepRed, PAL.jeepBlue][i % 2]);
      else buildPottedPlant(b, i);
    }, { pos: on(x, z), rot: [0, r() * 3, 0] }, { tags: ['yard'] });
  }
  for (const [x, z] of [[24, 30], [-24, 30], [52, 50], [-52, 50], [-22, 64], [26, 64]] as const) L.spawn('bin', (b) => buildTrashBin(b), { pos: on(x, z) }, { group: 'yard' });
  // Food carts around the plaza edge.
  L.spawn('fishball', (b) => buildFoodCart(b, 'fishball'), { pos: [8, 0, 28.5], rot: [0, Math.PI, 0] }, { tags: ['street_food'] });
  L.spawn('sorbetes', (b) => buildFoodCart(b, 'sorbetes'), { pos: [-18, 0.12, -18], rot: [0, 0.6, 0] }, { tags: ['street_food'] });
  L.spawn('balut', (b) => buildFoodCart(b, 'balut'), { pos: on(-20, 97.5, -0.42) });
  // Electric posts with tangled wires along the main road and streets.
  const posts: V3[] = [];
  for (let x = -92; x <= 132; x += 22) posts.push(on(x, 51.5));
  posts.forEach((p) => L.spawn('post', (b) => buildElectricPost(b), { pos: p }, { group: 'posts', tags: ['poste'] }));
  L.spawn('wires', (b) => {
    for (let i = 0; i < posts.length - 1; i++) buildWires(b, new THREE.Vector3(posts[i][0], posts[i][1] + 7.7, posts[i][2]), new THREE.Vector3(posts[i + 1][0], posts[i + 1][1] + 7.7, posts[i + 1][2]), 3, 0.8);
  });
  const ePosts: V3[] = [];
  for (let z = -40; z <= 40; z += 20) ePosts.push(on(66.5, z));
  ePosts.forEach((p) => L.spawn('post', (b) => buildElectricPost(b, 7), { pos: p }, { group: 'posts', tags: ['poste'] }));
  L.spawn('wires', (b) => {
    for (let i = 0; i < ePosts.length - 1; i++) buildWires(b, new THREE.Vector3(ePosts[i][0], ePosts[i][1] + 6.7, ePosts[i][2]), new THREE.Vector3(ePosts[i + 1][0], ePosts[i + 1][1] + 6.7, ePosts[i + 1][2]), 2, 0.6);
  });
  // Lane dashes on the main road (they follow the terrain).
  L.spawn('lane-dashes', (b) => {
    for (let x = -140; x <= 140; x += 5) b.box(2, 0.03, 0.22, { color: PAL.jeepYellow, r: 0, jitter: 0, collide: false, outline: false }, { pos: [x, lobbyH(x, 46) + 0.02, 46] });
  }, {}, FIXED);
}

function coast(L: LevelBuilder, r: () => number) {
  // Beached and moored bangkas, nets, a fishermen's pier.
  const boats: [number, number, number][] = [[-6, 112, 0.2], [8, 114, -0.15], [24, 112.5, 0.1], [40, 113, -0.25], [-24, 113, 0.3]];
  boats.forEach(([x, z, a], i) => L.spawn('bangka', (b) => buildBangka(b), { pos: on(x, z, 0.1), rot: [0, Math.PI / 2 + a, i % 2 ? 0.08 : -0.06] }, { group: 'boats', tags: ['bangka', 'boat'] }));
  for (const [x, z] of [[-14, 104.5], [16, 105], [32, 104.6]] as const) L.spawn('net', (b) => buildFishingNet(b), { pos: on(x, z), rot: [0, 0.1, 0] }, { group: 'yard', tags: ['nets'] });
  L.spawn('pier', (b) => {
    const y0 = lobbyH(60, 108);
    b.box(3, 0.25, 24, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [0, y0 + 0.6, 12] });
    for (let z = 0; z <= 24; z += 4) for (const x of [-1.3, 1.3]) b.cyl(0.14, 4, { color: PAL.narraDark, bevel: 0.03, radial: 6 }, { pos: [x, y0 - 1.2, z] });
  }, { pos: [60, 0, 104] }, { ...FIXED, tags: ['pier'] });
  // Fishermen's huts along the western beach.
  houseRow(L, [[-60, 98], [-74, 100]], 0, 61, ['kubo']);
  for (const [x, z] of [[-40, 102], [-90, 104], [80, 104], [96, 100], [110, 96], [-110, 100]] as const) L.spawn('palm', (b) => buildPalm(b, 6 + r() * 3, Math.abs(x)), { pos: on(x, z), rot: [0, r() * 6, 0] }, { group: 'flora', tags: ['tree', 'palm'] });
  for (const [x, z] of [[2, 106], [48, 107]] as const) L.spawn('log', (b) => buildLog(b, 2.6), { pos: on(x, z), rot: [0, r() * 3, 0] }, { group: 'flora' });
}

function river(L: LevelBuilder) {
  // Stone bridge on the main road + a bamboo footbridge north.
  // Deck level matches the leveled abutments on both banks (see terrain.ts).
  L.spawn('bridge', (b) => buildStoneBridge(b, 26, 9), { pos: [RIVER_X - 13, BRIDGE_Y - 0.2, 46], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['bridge', 'has_bridge'] });
  const yf = Math.max(lobbyH(RIVER_X - 11, -20), lobbyH(RIVER_X + 11, -20));
  L.spawn('footbridge', (b) => {
    b.box(24, 0.18, 2, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0, 0] });
    for (const s of [-1, 1]) b.box(24, 0.08, 0.08, { color: PAL.bamboo, r: 0.02 }, { pos: [0, 1, s * 0.95] });
    for (let x = -11; x <= 11; x += 2.75) for (const s of [-1, 1]) b.cyl(0.05, 1, { color: PAL.bamboo, bevel: 0.01, radial: 5 }, { pos: [x, 0.5, s * 0.95] });
  }, { pos: [RIVER_X, yf + 0.15, -20] }, { ...FIXED, tags: ['bridge', 'has_bridge'] });
  // Bamboo and reeds along the banks.
  for (const [x, z] of [[RIVER_X + 13, -60], [RIVER_X - 14, -40], [RIVER_X + 13, 20], [RIVER_X - 13, 80], [RIVER_X + 12, 96]] as const) L.spawn('bamboo', (b) => buildBambooGrove(b, Math.abs(z), 9), { pos: on(x, z) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (const [x, z] of [[RIVER_X + 9, -100], [RIVER_X - 10, 10], [RIVER_X + 9, 70]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.2, Math.abs(z), true), { pos: on(x, z) }, { group: 'flora' });
}

function farmland(L: LevelBuilder) {
  // Pilapil dikes around each paddy + a farmer's hut and the water buffalo's mud.
  L.spawn('pilapil', (b) => {
    for (const p of PADDIES) {
      const y = p.h;
      b.at({ pos: [p.x0, y, p.z0] }, () => buildPilapil(b, p.x1 - p.x0));
      b.at({ pos: [p.x0, y, p.z1] }, () => buildPilapil(b, p.x1 - p.x0));
      b.at({ pos: [p.x0, y, p.z0], rot: [0, -Math.PI / 2, 0] }, () => buildPilapil(b, p.z1 - p.z0));
      b.at({ pos: [p.x1, y, p.z0], rot: [0, -Math.PI / 2, 0] }, () => buildPilapil(b, p.z1 - p.z0));
    }
  }, {}, { ...FIXED, tags: ['rice_field', 'palayan'] });
  L.spawn('farm-hut', (b) => buildBahayKubo(b, 7), { pos: on(-104, 36), rot: [0, 0.4, 0] }, { tags: ['bahay_kubo'] });
  for (const [x, z] of [[-150, -130], [-150, -90], [-150, -50], [-150, -10], [-150, 30], [-150, 70], [-148, 110], [-132, 120]] as const) L.spawn('bamboo', (b) => buildBambooGrove(b, Math.abs(z) + 3, 14), { pos: on(x, z) }, { group: 'flora', tags: ['bamboo', 'tree'] });
  for (const [x, z] of [[-120, 60], [-108, 80], [-130, 84], [-96, 92]] as const) L.spawn('banana', (b) => buildBanana(b, Math.abs(x + z)), { pos: on(x, z) }, { group: 'flora', tags: ['banana', 'tree'] });
}

function hills(L: LevelBuilder, r: () => number) {
  // The lookout: hilltop tower with a view over the whole town.
  const top = lobbyH(LOOKOUT.x, LOOKOUT.z);
  L.spawn('lookout-tower', (b) => buildLookoutTower(b, 12), { pos: [LOOKOUT.x, top, LOOKOUT.z], rot: [0, 0, 0] }, { ...FIXED, tags: ['lookout', 'tower', 'stairs'] });
  // Coconut groves and big trees on the northern hills; the treeline is the town's edge.
  for (let i = 0; i < 26; i++) {
    const x = -60 + r() * 190;
    const z = -150 + r() * 60;
    if (Math.hypot(x - LOOKOUT.x, z - LOOKOUT.z) < 14 || Math.abs(x - RIVER_X) < 12) continue;
    L.spawn('palm', (b) => buildPalm(b, 7 + r() * 3, i + 80), { pos: on(x, z), rot: [0, r() * 6, 0] }, { group: 'flora', tags: ['tree', 'palm'] });
  }
  for (const [x, z] of [[-40, -78], [-20, -96], [30, -88], [44, -60], [-46, -60], [110, -40], [120, -110], [-30, -128], [20, -132]] as const) L.spawn('tree', (b) => (Math.abs(x) % 3 ? buildMango(b, Math.abs(z)) : buildNarra(b, Math.abs(z))), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  for (let x = -60; x <= 140; x += 9) L.spawn('treeline', (b) => buildAcacia(b, Math.abs(x) + 5, 0.9 + r() * 0.3), { pos: on(x, -146 + r() * 3) }, { group: 'flora', tags: ['tree'] });
  for (let z = -140; z <= 110; z += 10) L.spawn('treeline', (b) => (z % 20 ? buildMango(b, Math.abs(z)) : buildAcacia(b, Math.abs(z), 0.9)), { pos: on(137 + r() * 3, z) }, { group: 'flora', tags: ['tree'] });
  // Acacias shading the main road + flowering shrubs at house fronts.
  for (const [x, z] of [[-48, 40], [48, 40], [-100, 52], [86, 52], [120, 40]] as const) L.spawn('tree', (b) => buildAcacia(b, Math.abs(x), 0.8), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'acacia'] });
  const shrubs = ['gumamela', 'bougainvillea', 'sampaguita'] as const;
  for (let i = 0; i < 18; i++) {
    const x = [-58, -58, -58, 68, 68, 68, -36, -14, 20, 40, -2, 10, 90, 106, -66, -66, 76, 60][i];
    const z = [-27, -7, 13, -27, -7, 13, 76, 78, 76, 74, 80, 80, -12, 0, 33, -30, -16, 36][i];
    L.spawn('shrub', (b) => buildFlowerShrub(b, shrubs[i % 3], i + 5, 0.9), { pos: on(x, z) }, { group: 'flora', tags: ['flowers', shrubs[i % 3]] });
  }
  for (const [x, z] of [[40, -40], [-30, -70], [100, -70], [60, -110]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.5, Math.abs(x), true), { pos: on(x, z) }, { group: 'flora' });
}

/** Paskong Pinoy (December): parols on houses, lights on the wires, a big belen, a bibingka stall. */
function pasko(L: LevelBuilder) {
  L.spawn('belen', (b) => buildBelen(b, true), { pos: [16, 0.12, -16], rot: [0, -0.6, 0] }, { tags: ['belen', 'pasko'] });
  L.spawn('bibingka-stall', (b) => buildMarketStall(b, 'goods', 5), { pos: [-20, 0.12, 22], rot: [0, 0.4, 0] }, { tags: ['pasko', 'street_food'] });
  L.spawn('parols', (b) => {
    const spots: V3[] = [];
    for (const z of [-22, -12, -2, 8, 18, 28]) spots.push([66.2, lobbyH(66, z) + 3.4, z], [-67.8, lobbyH(-68, z) + 3.4, z]);
    for (const x of [-44, -6, 6, 44]) spots.push([x, lobbyH(x, 68) + 3.4, 68.4]);
    spots.forEach((p, i) => b.at({ pos: p }, () => buildParol(b, [PAL.jeepRed, PAL.jeepBlue, PAL.jeepGreen, 0xff7aa8][i % 4], 0.45)));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      b.at({ pos: [Math.sin(a) * 11, 4.2, Math.cos(a) * 11] }, () => buildParol(b, [PAL.jeepRed, PAL.jeepYellow][i % 2], 0.6));
    }
  }, {}, { tags: ['parol', 'pasko'] });
  L.spawn('xmas-lights', (b) => {
    const pts: V3[] = [];
    for (let x = -92; x <= 132; x += 22) pts.push([x, lobbyH(x, 51.5) + 7.2, 51.5]);
    for (let i = 0; i < pts.length - 1; i++) buildLightString(b, new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1]), 16);
    const c = [new THREE.Vector3(-24, 6.2, -22), new THREE.Vector3(24, 6.2, -22), new THREE.Vector3(24, 6.2, 22), new THREE.Vector3(-24, 6.2, 22)];
    for (let i = 0; i < 4; i++) buildLightString(b, c[i], c[(i + 1) % 4], 26);
  }, {}, { tags: ['pasko'] });
}

export function buildLobby() {
  const L = new LevelBuilder();
  const r = rng(2026);
  plaza(L);
  church(L);
  barangay(L, r);
  coast(L, r);
  river(L);
  farmland(L);
  hills(L, r);
  if (isEventActive('pasko')) pasko(L);
  return L.pieces;
}

/**
 * Manila's landmarks: the Central Post Office on the river, the National Museums of Anthropology
 * and of Natural History (enterable: the Tree of Life under its glass dome), City Hall and its
 * clock tower, the big mall (original name and logo; a stair up its north wall to the rooftop
 * parking), Rizal Park (the monument with its guards' plaza, the giant flag, the lagoon with
 * fountains, gardens, a pavilion, the open-air stage, a playground), the baywalk on Manila Bay,
 * Binondo (the Chinatown arch, red lanterns over Ongpin, a pagoda plaza), the Quiapo-style church
 * and its plaza of vendors, Mang Kanor's jeepney terminal, and three universities.
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPalm, buildBush } from '@/models/nature';
import { buildAcacia, buildFlowerShrub, buildNarra } from '@/models/flora';
import { buildBench, buildLampPost, buildPosterStand, buildFlagPole, buildBasketballHoop } from '@/models/props';
import { buildMarketStall, buildFoodCart } from '@/models/streetProps';
import { buildGazebo } from '@/models/buildings';
import { buildChurch } from '@/models/church';
import { buildFountain } from '@/models/fountain';
import { buildFiestaStage } from '@/models/heritage';
import { buildCourt } from '@/models/structures';
import { buildJeepney, JEEP_BLUE } from '@/models/jeepney';
import {
  buildAnthropology,
  buildChinatownArch,
  buildCityHall,
  buildGiantFlag,
  buildLanternString,
  buildMall,
  buildNaturalHistory,
  buildPostOffice,
  buildRizalMonument,
  buildSchoolGate,
} from '@/models/manila';
import { BAY, LAGOON, LUNETA, MONUMENT, NORTH, RIVER, road } from './terrain';
import { ANTHRO, BINONDO_PLAZA, CHURCH, CHURCH_PLAZA, CITY_HALL, MALL, MALL_STAIR, NATHIST, PLM, PNU, POST_OFFICE, TUP } from './layout';

const FIXED = { flags: { anchored: true } };
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const CREAM = 0xf0e8d6;

function museums(L: LevelBuilder) {
  L.spawn('post-office', (b) => buildPostOffice(b), { pos: [POST_OFFICE.x, 0, POST_OFFICE.z] }, { ...FIXED, tags: ['post_office', 'landmark', 'building'] });
  L.spawn('anthropology', (b) => buildAnthropology(b), { pos: [ANTHRO.x, 0, ANTHRO.z], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['museo_antropolohiya', 'museum', 'landmark'] });
  L.spawn('natural-history', (b) => buildNaturalHistory(b), { pos: [NATHIST.x, 0, NATHIST.z], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['museo_kalikasan', 'museum', 'landmark'] });
  // The Tree of Life's trunk as its own photo subject (a sleeve over the model's trunk).
  L.spawn('tree-of-life', (b) => b.cyl(1.24, 13.4, { color: 0xdcd6c8, bevel: 0.1, radial: 14, collide: false }), { pos: [NATHIST.x, 7.0, NATHIST.z] }, { ...FIXED, tags: ['tree_of_life', 'museo_kalikasan'] });
  // The museum lawn: a garden circle with a fountain, trees, and the field-trip bus.
  L.spawn('museum-lawn', (b) => {
    b.at({ pos: [-22, 0, -99] }, () => buildFountain(b, 3));
    for (const [x, z] of [[-32, -84], [-12, -84], [-32, -114], [-12, -114]] as const) b.at({ pos: [x, 0, z] }, () => buildNarra(b, Math.abs(x * z)));
    for (const [x, z] of [[-22, -88], [-22, -110], [-30, -99], [-14, -99]] as const) b.at({ pos: [x, 0, z] }, () => buildFlowerShrub(b, 'bougainvillea', Math.abs(x + z), 1));
  }, {}, { ...FIXED, group: 'museum-lawn', tags: ['garden'] });
  // Museum grounds (south-west), by the underpass exit.
  L.spawn('museum-grounds', (b) => {
    for (const [x, z] of [[-60, -164], [-44, -186], [-76, -186], [-40, -164]] as const) b.at({ pos: [x, 0, z] }, () => buildAcacia(b, Math.abs(x * 3 + z), 0.6));
    for (const [x, z] of [[-56, -178], [-48, -170]] as const) b.at({ pos: [x, 0, z] }, () => buildBench(b));
  }, {}, { ...FIXED, group: 'trees', tags: ['tree'] });
}

function cityHall(L: LevelBuilder) {
  L.spawn('city-hall', (b) => buildCityHall(b), { pos: [CITY_HALL.x, 0, CITY_HALL.z], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['city_hall', 'clock_tower', 'landmark'] });
  L.spawn('forecourt', (b) => {
    b.at({ pos: [64, 0, -154] }, () => buildFountain(b, 2.6));
    b.at({ pos: [64, 0, -142] }, () => buildFlagPole(b, 12, 0x1f3fa8));
    for (const z of [-134, -174]) b.at({ pos: [64, 0, z] }, () => buildLampPost(b));
    for (const z of [-146, -164]) b.at({ pos: [60, 0, z], rot: [0, Math.PI / 2, 0] }, () => buildBench(b));
    for (const z of [-136, -172]) b.at({ pos: [69, 0, z] }, () => buildFlowerShrub(b, 'gumamela', Math.abs(z), 1));
  }, {}, { ...FIXED, group: 'props', tags: ['city_hall'] });
}

/** The mall: a giant box with glass entrances and a lit name; an open stair to its rooftop parking. */
function mall(L: LevelBuilder) {
  L.spawn('mall', (b) => {
    buildMall(b, MALL.w, MALL.d, MALL.h);
    // The logo: a blue disc with a golden eight-rayed sun (original).
    b.at({ pos: [-MALL.w / 2 + 9, MALL.h - 5.5, MALL.d / 2 + 0.25] }, () => {
      b.add(S.roundedCylinder(2.4, 0.3, 0.05, 28), { color: 0x2f6fdb, collide: false }, { rot: [Math.PI / 2, 0, 0] });
      b.add(S.roundedCylinder(1, 0.35, 0.05, 20), { color: 0xffd23c, mat: 'glow', collide: false }, { pos: [0, 0, 0.05], rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        b.add(S.cone(0.35, 0.9, 3), { color: 0xffd23c, mat: 'glow', collide: false }, { pos: [Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.1], rot: [0, 0, -a] });
      }
    });
  }, { pos: [MALL.x, 0, MALL.z], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['mall', 'landmark', 'building'] });
  // The stair up the north wall: rises toward −X to a landing at roof level by the parapet opening.
  L.spawn('mall-stair', (b) => {
    const { z, x0, x1, h } = MALL_STAIR;
    const n = Math.round(h / 0.3);
    const run = (x0 - x1) / n;
    for (let i = 0; i < n; i++) {
      const top = (i + 1) * (h / n);
      b.box(run + 0.02, 0.2, 2.4, { color: 0x9aa0a8, r: 0 }, { pos: [x0 - (i + 0.5) * run, top - 0.1, z] });
    }
    b.box(10, 0.3, 2.6, { color: 0x9aa0a8, r: 0.02 }, { pos: [x1 - 5, h - 0.15, z + 0.1] }); // top landing, over the opening
    const len = Math.hypot(x0 - x1, h);
    const ang = Math.atan2(h, x0 - x1);
    b.box(len, 0.1, 0.1, { color: 0x3a3a42, r: 0 }, { pos: [(x0 + x1) / 2, h / 2 + 1, z + 1.25], rot: [0, 0, ang] });
    b.box(len, 1, 0.06, { color: 0xbfe8f4, mat: 'glass', r: 0 }, { pos: [(x0 + x1) / 2, h / 2 + 0.5, z + 1.25], rot: [0, 0, ang] });
    b.box(10, 1, 0.12, { color: 0x3a3a42, r: 0 }, { pos: [x1 - 5, h + 0.5, z + 1.35] });
    for (let k = 1; k < 4; k++) b.box(0.3, (k / 4) * h, 0.3, { color: 0x6a6a72, r: 0 }, { pos: [x0 - (k / 4) * (x0 - x1), ((k / 4) * h) / 2, z + 1] });
  }, {}, { ...FIXED, tags: ['mall', 'stairs'] });
  // Rooftop parking: a few parked cars and a cat-food bowl by the guardhouse (the lost-cat clue).
  L.spawn('mall-roof', (b) => {
    b.box(2.4, 2.4, 2.4, { color: 0xe8e8e2, pattern: Pattern.windows, r: 0.05 }, { pos: [MALL.x - 18, MALL.h + 1.2, MALL.z + 22] });
    b.cyl(0.18, 0.08, { color: 0xe23b3b, radial: 10 }, { pos: [MALL.x - 16.4, MALL.h + 0.04, MALL.z + 22] });
  }, {}, FIXED);
}

/** Rizal Park: monument plaza, giant flag, lagoon fountains, gardens, pavilion, stage, playground, mounds. */
function luneta(L: LevelBuilder) {
  const { x: mx, z: mz, y: my } = MONUMENT;
  L.spawn('rizal-monument', (b) => buildRizalMonument(b), { pos: [mx, my, mz], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['rizal_monument', 'monument', 'landmark'] });
  L.spawn('giant-flag', (b) => buildGiantFlag(b, 30), { pos: [mx - 11, my, mz] }, { ...FIXED, tags: ['watawat', 'flag', 'landmark'] });
  L.spawn('monument-plaza', (b) => {
    // Chains around the monument, sentry boxes, the guards' line, lamp posts around the circle.
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      b.cyl(0.08, 0.8, { color: 0x3a3a3a, radial: 6 }, { pos: [mx + Math.cos(a) * 6.5, my + 0.4, mz + Math.sin(a) * 6.5] });
    }
    for (const s of [-1, 1]) {
      b.box(1.4, 2.4, 1.4, { color: CREAM, r: 0.06 }, { pos: [mx + 8.5, my + 1.2, mz + s * 8.5] });
      b.add(S.hipRoof(1.8, 1.8, 0.8), { color: 0xa84a3a, pattern: Pattern.tiles }, { pos: [mx + 8.5, my + 2.4, mz + s * 8.5] });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      b.at({ pos: [mx + Math.cos(a) * 11.5, my, mz + Math.sin(a) * 11.5] }, () => buildLampPost(b));
    }
  }, {}, { ...FIXED, group: 'props', tags: ['rizal_monument'] });

  // The lagoon: a stone basin with water and fountain jets that glow at night.
  L.spawn('lagoon', (b) => {
    const { x0, x1, z0, z1 } = LAGOON;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z0 - z1;
    for (const s of [-1, 1]) {
      b.box(w + 1, 0.7, 0.6, { color: 0xd8d0c0, r: 0.05 }, { pos: [cx, 0.35, cz + s * (d / 2 + 0.3)] });
      b.box(0.6, 0.7, d, { color: 0xd8d0c0, r: 0.05 }, { pos: [cx + s * (w / 2 + 0.2), 0.35, cz] });
    }
    b.box(w - 0.2, 0.1, d - 0.2, { color: 0x5fa8c8, mat: 'water', r: 0, collide: false }, { pos: [cx, 0.45, cz] });
    b.box(w, 0.4, d, { color: 0x3a6a7a, r: 0, outline: false }, { pos: [cx, 0.15, cz] });
    for (let i = 0; i < 5; i++) {
      const x = x0 + 3 + i * ((w - 6) / 4);
      const h = i === 2 ? 4.5 : 2.4;
      b.cyl(0.18, h, { color: 0xe8f6ff, mat: 'glass', radial: 8, collide: false }, { pos: [x, 0.5 + h / 2, cz] });
      b.add(S.sphere(0.55, 10, 6), { color: 0xe8f6ff, mat: 'glass', collide: false, sway: 0.3 }, { pos: [x, 0.5 + h, cz], scale: [1, 0.5, 1] });
      b.box(0.5, 0.08, 0.5, { color: [0x3ab8ff, 0xff7aa8, 0xffd23c, 0x6ad84a, 0xc87aff][i], mat: 'glow', r: 0, collide: false }, { pos: [x, 0.52, cz] });
    }
  }, {}, { ...FIXED, tags: ['fountain', 'lagoon', 'luneta'] });

  // Gardens, trees, benches, the pavilion, the stage, the playground.
  const PARK = { ...FIXED, group: 'park', tags: ['luneta', 'park'] };
  const put = (name: string, x: number, z: number, fn: (b: B) => void, tags: string[] = []) => L.spawn(name, fn, { pos: [x, 0, z] }, { ...PARK, tags: [...PARK.tags, ...tags] });
  const r = rng(1898);
  // Flower beds along the central walk.
  for (let x = LUNETA.x0 + 26; x < LUNETA.x1 - 4; x += 7) {
    if (x > LAGOON.x0 - 2 && x < LAGOON.x1 + 2) continue;
    for (const s of [-1, 1]) {
      put('flower-bed', x, -150 + s * 4.6, (b) => {
        b.box(4.6, 0.35, 1.6, { color: 0x8a6a48, r: 0.04 }, { pos: [0, 0.17, 0] });
        b.at({ pos: [-1.2, 0.35, 0] }, () => buildFlowerShrub(b, 'gumamela', Math.round(x) + s, 0.7));
        b.at({ pos: [1.2, 0.35, 0] }, () => buildFlowerShrub(b, 'bougainvillea', Math.round(x) - s, 0.7));
      }, ['garden']);
    }
  }
  {
    // Trees around the edges and on the mounds.
    const spots: [number, number][] = [];
    for (let z = LUNETA.z0 - 8; z > LUNETA.z1 + 4; z -= 15) {
      if (Math.abs(z + 72) < 12 || Math.abs(z + 205) < 16) continue;
      spots.push([LUNETA.x0 + 4, z], [LUNETA.x1 - 4, z]);
    }
    spots.push([-124, -56], [-160, -96], [-128, -240], [-158, -244], [-130, -100], [-118, -186], [-150, -120], [-166, -178]);
    for (const [x, z] of spots) {
      const k = Math.abs(Math.round(x * 7 + z));
      L.spawn('tree', (b) => b.at({ pos: [0, groundAt(x, z), 0] }, () => (k % 3 === 0 ? buildNarra(b, k) : buildAcacia(b, k, 0.7))), { pos: [x, 0, z] }, { ...FIXED, group: 'trees', tags: ['tree', 'luneta'] });
    }
    for (let i = 0; i < 14; i++) {
      const x = LUNETA.x0 + 10 + r() * (LUNETA.x1 - LUNETA.x0 - 20);
      const z = -100 - r() * 30;
      const yaw = r() * 6;
      put('bush', x, z, (b) => b.at({ rot: [0, yaw, 0] }, () => buildBush(b, 0.9, [0xff4f6d, 0xffc93c, 0xffffff][i % 3], i)), ['garden']);
    }
    // Benches along the long walk.
    for (let x = LUNETA.x0 + 20; x < LUNETA.x1; x += 16) for (const s of [-1, 1]) put('bench', x, -150 + s * 2.6, (b) => b.at({ rot: [0, s > 0 ? Math.PI : 0, 0] }, () => buildBench(b)));
    // The Chinese-garden pavilion (north part) and the open-air stage (south part).
    put('pavilion', -150, -58, (b) => buildGazebo(b, 3.4));
    put('stage', -140, -246, (b) => {
      buildFiestaStage(b);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) b.at({ pos: [-6 + j * 3, 0, 14 + i * 2.4], rot: [0, Math.PI, 0] }, () => buildBench(b, 2));
    });
    // Playground: swings, a slide, a see-saw.
    put('playground', -118, -118, (b) => {
      for (const s of [-1, 1]) b.box(0.15, 2.6, 0.15, { color: PAL.jeepRed, r: 0.03 }, { pos: [s * 1.6, 1.3, 0] });
      b.box(3.4, 0.15, 0.15, { color: PAL.jeepRed, r: 0.03 }, { pos: [0, 2.6, 0] });
      for (const s of [-0.7, 0.7]) b.box(0.5, 0.06, 0.25, { color: PAL.jeepYellow, r: 0.02 }, { pos: [s, 0.6, 0] });
      b.add(S.wedge(0.8, 1.8, 3.2), { color: PAL.jeepBlue }, { pos: [5, 0, 0] });
      b.box(3.2, 0.12, 0.3, { color: PAL.jeepGreen, r: 0.03 }, { pos: [0, 0.5, 4], rot: [0, 0, 0.15] });
    }, ['playground']);
  }
}
/** Luneta mounds: terrain height (the park's raise features) for the trees on them. */
function groundAt(x: number, z: number) {
  const mounds: [number, number, number, number, number][] = [[-124, -56, 6, 2, 4], [-160, -96, 8, 2.4, 6], [-128, -240, 8, 2.8, 6], [-158, -244, 6, 2, 5]];
  for (const [cx, cz, r0, dh, bl] of mounds) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < r0 + bl) return Math.max(0, dh * Math.min(1, (r0 + bl - d) / (r0 + bl))) - 0.15;
  }
  return 0;
}

/** The baywalk on Manila Bay: lamps, benches facing the sunset, palms, a viewing deck. */
function baywalk(L: LevelBuilder) {
  const BW = { ...FIXED, group: 'baywalk', tags: ['baywalk'] };
  for (let z = -258; z < -32; z += 12) {
    L.spawn('baywalk-lamp', (b) => buildLampPost(b, 4), { pos: [BAY.x + 1.2, 0, z] }, BW);
    if (Math.round(z / 12) % 2 === 0) L.spawn('baywalk-bench', (b) => buildBench(b), { pos: [BAY.x + 3, 0, z + 6], rot: [0, -Math.PI / 2, 0] }, BW);
  }
  // A sunset viewing deck: a row of benches and a low wall plaque.
  L.spawn('viewing-deck', (b) => {
    for (let i = 0; i < 5; i++) b.at({ pos: [0, 0, i * 2.6], rot: [0, -Math.PI / 2, 0] }, () => buildBench(b, 2));
    b.box(3, 1, 0.3, { color: 0xd8d0c0, r: 0.04 }, { pos: [-201 - (BAY.x + 4), 0.5, -6] });
  }, { pos: [BAY.x + 4, 0, -146] }, BW);
  for (let z = -255; z < -36; z += 18) L.spawn('palm', (b) => buildPalm(b, 9, Math.abs(z), { lean: 0.15, dir: -Math.PI / 2 }), { pos: [-201.5, 0, z] }, { ...FIXED, group: 'trees', tags: ['tree', 'palm'] });
}

/** Binondo: the Chinatown arch at the north foot of Jones Bridge, red lanterns over Ongpin, the pagoda plaza. */
function binondo(L: LevelBuilder) {
  L.spawn('binondo-arch', (b) => buildChinatownArch(b, 13), { pos: [0, 0, 37 + NORTH] }, { ...FIXED, tags: ['binondo_arch', 'arch', 'landmark', 'binondo'] });
  L.spawn('binondo-arch-2', (b) => buildChinatownArch(b, 11), { pos: [-13, 0, road('ongpin').c], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['binondo_arch', 'arch', 'binondo'] });
  L.spawn('lanterns', (b) => {
    const rd = road('ongpin');
    const half = rd.w / 2 + 3;
    for (let x = -190; x < -12; x += 8) L.spawn('lanterns', (bb) => buildLanternString(bb, new THREE.Vector3(0, 7, -half), new THREE.Vector3(2, 7, half), 6), { pos: [x, 0, rd.c] }, { ...FIXED, group: 'lanterns', tags: ['lantern', 'binondo'] });
    void b;
    const [x0, z0, x1] = BINONDO_PLAZA;
    for (let i = 0; i < 4; i++) buildLanternString(b, new THREE.Vector3(x0 + 2, 5.5, z0 + 3 + i * 5), new THREE.Vector3(x1 - 2, 5.5, z0 + 5 + i * 5), 8);
  }, {}, { ...FIXED, tags: ['lantern', 'binondo'] });
  L.spawn('binondo-plaza', (b) => {
    const [x0, z0, x1, z1] = BINONDO_PLAZA;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // A red pagoda pavilion with a double tiled roof.
    b.box(7, 0.5, 7, { color: 0xb8b0a4, r: 0.05 }, { pos: [cx, 0.25, cz] });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.cyl(0.22, 3.6, { color: 0xc8281e, radial: 10 }, { pos: [cx + sx * 2.8, 2.3, cz + sz * 2.8] });
    b.add(S.hipRoof(8.4, 8.4, 1.6), { color: 0x2f8a5a, pattern: Pattern.tiles }, { pos: [cx, 4.1, cz] });
    b.add(S.hipRoof(5, 5, 1.4), { color: 0x2f8a5a, pattern: Pattern.tiles }, { pos: [cx, 5.6, cz] });
    b.add(S.sphere(0.35, 8, 6), { color: 0xffc93c }, { pos: [cx, 7.1, cz] });
    for (const [x, z] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]] as const) b.at({ pos: [x, 0, z] }, () => buildLampPost(b));
    for (const [x, z, k] of [[x0 + 5, z1 - 3, 'goods'], [x1 - 5, z1 - 3, 'fruit'], [x0 + 5, z0 + 3, 'veg']] as const) b.at({ pos: [x, 0, z] }, () => buildMarketStall(b, k, x));
  }, {}, { ...FIXED, tags: ['binondo', 'pagoda'] });
}

/** The Quiapo-style church and its plaza full of vendors. */
function quiapo(L: LevelBuilder) {
  L.spawn('quiapo-church', (b) => b.at({ scale: CHURCH.scale }, () => buildChurch(b)), { pos: [CHURCH.x, 0, CHURCH.z], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['simbahan', 'church', 'quiapo', 'landmark'] });
  L.spawn('quiapo-plaza', (b) => {
    const [x0, z0, x1, z1] = CHURCH_PLAZA;
    const kinds = ['goods', 'fruit', 'veg', 'goods', 'fruit'] as const;
    for (let i = 0; i < 5; i++) b.at({ pos: [x0 + 3, 0, z0 + 4 + i * 5.2], rot: [0, Math.PI / 2, 0] }, () => buildMarketStall(b, kinds[i], i + 3));
    for (let i = 0; i < 4; i++) b.at({ pos: [x1 - 3, 0, z0 + 6 + i * 6], rot: [0, -Math.PI / 2, 0] }, () => buildMarketStall(b, kinds[i + 1], i + 9));
    // Candle stands and sampaguita by the church steps.
    for (let i = 0; i < 3; i++) {
      b.box(1.6, 0.9, 0.6, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [x1 - 0.5, 0.45, (z0 + z1) / 2 - 4 + i * 4] });
      for (let k = 0; k < 6; k++) b.cyl(0.04, 0.3, { color: [0xffffff, 0xff4f6d, 0xffc93c][k % 3], radial: 5, collide: false }, { pos: [x1 - 1.1 + k * 0.24, 1.05, (z0 + z1) / 2 - 4 + i * 4] });
    }
    for (const [x, z] of [[x0 + 9, z0 + 2], [x0 + 9, z1 - 2]] as const) b.at({ pos: [x, 0, z] }, () => buildLampPost(b));
  }, {}, { ...FIXED, group: 'props', tags: ['quiapo', 'market'] });
}

/** Mang Kanor's jeepney terminal (north foot of Jones Bridge), with jeepneys waiting. */
function terminal(L: LevelBuilder) {
  L.spawn('terminal', (b) => {
    for (const [x, z] of [[5.5, 41], [5.5, 51], [11, 41], [11, 51]] as const) b.cyl(0.12, 3.2, { color: 0x6a6a72, radial: 8 }, { pos: [x, 1.6, z + NORTH] });
    b.box(7, 0.2, 12, { color: PAL.jeepBlue, r: 0.04 }, { pos: [8.25, 3.3, 46 + NORTH] });
    b.box(4, 0.45, 0.8, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [9.5, 0.45, 46 + NORTH] });
  }, {}, { ...FIXED, tags: ['terminal'] });
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [7, 0, 38 + NORTH], rot: [0, -Math.PI / 2, 0] }, FIXED);
  L.spawn('parked-jeeps', (b) => {
    b.at({ pos: [-2.5, 0, 53 + NORTH], rot: [0, Math.PI, 0] }, () => buildJeepney(b, JEEP_BLUE));
    b.at({ pos: [17, 0, 32 + NORTH], rot: [0, Math.PI / 2, 0] }, () => buildJeepney(b, { body: PAL.jeepGreen, accent: PAL.jeepYellow, stripe: PAL.jeepRed }));
  }, {}, { ...FIXED, tags: ['jeepney'] });
}

/** A school building facing +Z: w × d, floors, color; a corridor balcony per floor, a center tower. */
function schoolBlock(b: B, w: number, d: number, floors: number, wall: number, tower: boolean, columns: boolean) {
  const h = floors * 3.6;
  b.box(w, h, d, { color: wall, pattern: Pattern.windows, r: 0.08 }, { pos: [0, h / 2, 0] });
  b.box(w + 0.4, 0.6, d + 0.4, { color: 0xd8d0c0, r: 0.05 }, { pos: [0, h + 0.3, 0] });
  for (let f = 1; f < floors; f++) b.box(w, 0.2, 1.4, { color: 0xe8e4da, r: 0.02 }, { pos: [0, f * 3.6, d / 2 + 0.7] });
  if (columns) {
    for (let i = 0; i < 8; i++) b.cyl(0.45, h - 0.6, { color: 0xf8f4ea, bevel: 0.06, radial: 12 }, { pos: [(i - 3.5) * 2.4, (h - 0.6) / 2, d / 2 + 1.6] });
    b.box(20, 1, 2.6, { color: CREAM, r: 0.05 }, { pos: [0, h - 0.1, d / 2 + 1.4] });
    b.add(S.prism(20, 2.6, 2.6), { color: CREAM }, { pos: [0, h + 0.4, d / 2 + 1.4] });
  }
  if (tower) {
    b.box(6, h + 7, 6, { color: wall, pattern: Pattern.flats, r: 0.08 }, { pos: [0, (h + 7) / 2, d / 2 - 2] });
    b.add(S.roundedCylinder(1.3, 0.2, 0.04, 20), { color: 0xffffff, collide: false }, { pos: [0, h + 4.5, d / 2 + 1.05], rot: [Math.PI / 2, 0, 0] });
    b.add(S.hipRoof(6.6, 6.6, 2.4), { color: 0x8a3a2a, pattern: Pattern.tiles }, { pos: [0, h + 7, d / 2 - 2] });
  }
  b.box(3.2, 3, 0.2, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 1.5, d / 2 + 0.05] });
}

/** Campus fence along a line, with a gap for the gate. */
function fence(b: B, x0: number, z0: number, x1: number, z1: number, gap?: [number, number]) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const dx = (x1 - x0) / len, dz = (z1 - z0) / len;
  for (let t = 0; t < len; t += 3) {
    const m = t + 1.5;
    if (gap && m > gap[0] && m < gap[1]) continue;
    const x = x0 + dx * m, z = z0 + dz * m;
    b.box(Math.abs(dx) * 3 + 0.12, 0.6, Math.abs(dz) * 3 + 0.12, { color: 0xe8e0d0, r: 0.02 }, { pos: [x, 0.3, z] });
    b.box(Math.abs(dx) * 3 + 0.06, 1.2, Math.abs(dz) * 3 + 0.06, { color: 0x2f5a3a, r: 0, collide: true }, { pos: [x, 1.2, z] });
  }
}

function universities(L: LevelBuilder) {
  // Pamantasan ng Lungsod (PLM-inspired): a quad between a long main hall with a tower and a west wing.
  L.spawn('plm', (b) => {
    const [x0, z0, x1, z1] = PLM;
    b.at({ pos: [-24, 0, z0 + 9], rot: [0, 0, 0] }, () => schoolBlock(b, 70, 12, 4, 0xe8d8b8, true, false));
    b.at({ pos: [x0 + 8, 0, -244], rot: [0, Math.PI / 2, 0] }, () => schoolBlock(b, 28, 10, 3, 0xd8c8a8, false, false));
    b.at({ pos: [19, 0, -238], rot: [0, -Math.PI / 2, 0] }, () => {
      buildCourt(b, 12, 18);
      for (const s of [-1, 1]) b.at({ pos: [0, 0, s * 8], rot: [0, s > 0 ? Math.PI : 0, 0] }, () => buildBasketballHoop(b));
      for (const [x, z] of [[-6.5, -9.5], [6.5, -9.5], [-6.5, 9.5], [6.5, 9.5]] as const) b.box(0.3, 7, 0.3, { color: 0x6a6a72, r: 0 }, { pos: [x, 3.5, z] });
      b.box(14, 0.25, 20, { color: 0x2f6fdb, r: 0.02 }, { pos: [0, 7.1, 0] });
    });
    fence(b, x0, z1, x1, z1, [50, 58]);
    b.at({ pos: [-26, 0, z1] }, () => buildSchoolGate(b, 7));
    b.at({ pos: [-24, 0, -236] }, () => buildFlagPole(b, 10, 0x1f3fa8));
    for (const [x, z] of [[-40, -232], [-8, -232], [-40, -244], [-8, -244]] as const) b.at({ pos: [x, 0, z] }, () => buildAcacia(b, Math.abs(x + z), 0.55));
    for (const [x, z] of [[-34, -238], [-14, -238]] as const) b.at({ pos: [x, 0, z] }, () => buildBench(b));
  }, {}, { ...FIXED, tags: ['school', 'pamantasan', 'plm', 'landmark'] });
  // Pamantasang Normal (PNU-inspired): white columned hall facing Taft.
  L.spawn('pnu', (b) => {
    const [x0, z0, , z1] = PNU;
    b.at({ pos: [x0 + 28, 0, (z0 + z1) / 2], rot: [0, -Math.PI / 2, 0] }, () => schoolBlock(b, 22, 22, 4, 0xf4f0e6, false, true));
    fence(b, x0, z0, x0, z1, [10, 16]);
    b.at({ pos: [x0, 0, z0 + 13], rot: [0, -Math.PI / 2, 0] }, () => buildSchoolGate(b, 6));
    for (const [x, z] of [[x0 + 8, z0 + 4], [x0 + 8, z1 - 4]] as const) b.at({ pos: [x, 0, z] }, () => buildNarra(b, Math.abs(x)));
  }, {}, { ...FIXED, tags: ['school', 'normal', 'pnu', 'landmark'] });
  // Teknolohikal na Kolehiyo (TUP-inspired): a red-brick hall with workshops.
  L.spawn('tup', (b) => {
    const [x0, z0, x1, z1] = TUP;
    b.at({ pos: [x0 + 24, 0, (z0 + z1) / 2], rot: [0, -Math.PI / 2, 0] }, () => schoolBlock(b, 18, 14, 3, 0xb85a3a, true, false));
    b.box(20, 6, 14, { color: 0xc8c4bc, pattern: Pattern.windows, r: 0.06 }, { pos: [x1 - 14, 3, (z0 + z1) / 2] });
    b.add(S.prism(20, 2, 14), { color: 0x6a7a8a }, { pos: [x1 - 14, 6, (z0 + z1) / 2] });
    fence(b, x0, z0, x0, z1, [8, 14]);
    b.at({ pos: [x0, 0, z0 + 11], rot: [0, -Math.PI / 2, 0] }, () => buildSchoolGate(b, 6));
  }, {}, { ...FIXED, tags: ['school', 'teknolohikal', 'tup', 'landmark'] });
}

/** A riverside pocket park on the north quay, with a mural wall, and food carts around the city. */
function extras(L: LevelBuilder) {
  L.spawn('pocket-park', (b) => {
    for (const [x, z] of [[-120, 40], [-104, 40], [-112, 48]] as const) b.at({ pos: [x, 0, z + NORTH] }, () => buildAcacia(b, Math.abs(x), 0.55));
    for (const x of [-116, -108]) b.at({ pos: [x, 0, 35 + NORTH], rot: [0, Math.PI, 0] }, () => buildBench(b));
    for (let k = 0; k < 4; k++) b.box(5, 3, 0.3, { color: [0x2bc4b4, 0xffc93c, 0xff7aa8, 0x6ad84a][k], r: 0.02 }, { pos: [-121 + k * 5.2, 1.5, 51.5 + NORTH] });
  }, {}, { ...FIXED, group: 'park', tags: ['park', 'mural'] });
  // Murals on the quay wall above the esplanade.
  L.spawn('esplanade-murals', (b) => {
    const cols = [0x2f6fdb, 0xffc93c, 0xe23b3b, 0x2bc4b4, 0xff7aa8, 0x6ad84a];
    for (let i = 0; i < 9; i++) {
      const x = -120 + i * 12;
      if (x > -66 && x < -46) continue;
      b.box(8, 1.6, 0.06, { color: cols[i % 6], r: 0, collide: false }, { pos: [x, -1.3, RIVER.z1 - 0.03] });
      b.add(S.sphere(0.5, 10, 8), { color: 0xffffff, collide: false }, { pos: [x - 2, -1.2, RIVER.z1 - 0.08], scale: [1, 1, 0.1] });
    }
  }, {}, { ...FIXED, tags: ['mural', 'esplanade'] });
  L.spawn('food-carts', (b) => {
    const carts: [number, number, 'fishball' | 'taho' | 'sorbetes' | 'balut', number][] = [
      [30.5, -132, 'fishball', Math.PI / 2],
      [-198, -140, 'balut', Math.PI / 2],
      [-198, -164, 'sorbetes', Math.PI / 2],
      [-100, -150, 'fishball', -Math.PI / 2],
      [-6, -45, 'taho', 0],
      [62, 98 + NORTH, 'fishball', 0],
      [-26, -219, 'fishball', Math.PI],
      [57, -238, 'sorbetes', -Math.PI / 2],
      [-14, 66 + NORTH, 'taho', 0],
    ];
    for (const [x, z, k, yaw] of carts) L.spawn('food-cart', (bb) => buildFoodCart(bb, k), { pos: [x, 0, z], rot: [0, yaw, 0] }, { ...FIXED, group: 'props', tags: ['food_cart', 'vendor'] });
    void b;
  }, {}, FIXED);
}

export function buildLandmarks(L: LevelBuilder, r: () => number) {
  void r;
  museums(L);
  cityHall(L);
  mall(L);
  luneta(L);
  baywalk(L);
  binondo(L);
  quiapo(L);
  terminal(L);
  universities(L);
  extras(L);
}

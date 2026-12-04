/**
 * Intramuros (1880s) — the walled city: walls with a walkable top and ramps,
 * bastions and garitas, the Puerta Real (moat crossing), Plaza de Roma with
 * the cathedral and its belfry, the Ayuntamiento, a colegio, San Agustin and
 * its cloister, a Casa Manila-style block with Plaza San Luis and its
 * fountain, period shops and residences, Fort Santiago with the Rizal shrine,
 * the brass footsteps and the Baluarte de Santa Barbara over the Pasig.
 */
import { Pattern } from '@/art/builder';
import { rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildFountain } from '@/models/fountain';
import { buildBench, buildPosterStand } from '@/models/props';
import { buildCannon, buildParkedKalesa, buildPedestal } from '@/models/heritage';
import { buildBahayNaBato } from '@/models/houses';
import { buildCasaManila, buildMuseo, buildPalacio, buildRowHouses } from '@/models/colonialTown';
import { buildGasLamp, buildMarketStall } from '@/models/streetProps';
import { buildAcacia, buildBoulder, buildFlowerShrub, buildMango, buildNarra } from '@/models/flora';
import {
  buildAyuntamiento,
  buildBarko,
  buildBarrels,
  buildBelfry,
  buildCart,
  buildCityWall,
  buildCloister,
  buildColegio,
  buildFootprints,
  buildFortGate,
  buildGarita,
  buildManilaCathedral,
  buildPuerta,
  buildRamp,
  buildRizalShrine,
  buildRuinedGarita,
  buildSanAgustin,
  buildStatue,
  buildTrough,
  buildWell,
} from '@/models/colonial';
import { MOAT_F, MOAT_S, WATER_Y, iH } from './terrain';
import { YAPAK_STOPS, YAPAK_TRAIL } from './yapak';

const FIXED = { flags: { anchored: true } };
const NOPHOTO = { flags: { anchored: true, photographable: false } };
type V3 = [number, number, number];
const on = (x: number, z: number, dy = 0): V3 => [x, iH(x, z) + dy, z];

export const WALL_H = 7;
export const FORT_H = 9;
/** Gate-tower stairs (the 9 m stairs players copy to reach the fort's bastion). */
export const TOWER_STAIRS = { x: -10, z0: 61.6, steps: 26, rise: FORT_H };
/** Baluarte de Santa Barbara (portal on top), its courtyard face at z = -128. */
export const BASTION = { x0: -100, x1: -84, z0: -142, z1: -128 };

function walls(L: LevelBuilder) {
  // City walls (walkway at 7 m). Merlons face outward.
  L.spawn('wall-s', (b) => buildCityWall(b, 93, 8, WALL_H), { pos: [100, 0, 84], rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['muralla'] });
  L.spawn('wall-s', (b) => buildCityWall(b, 93, 8, WALL_H), { pos: [-7, 0, 84], rot: [0, Math.PI, 0] }, { ...FIXED, tags: ['muralla'] });
  L.spawn('wall-n', (b) => buildCityWall(b, 138, 8, WALL_H), { pos: [-30, 0, -94] }, { ...FIXED, tags: ['muralla'] });
  L.spawn('wall-e', (b) => buildCityWall(b, 186, 8, WALL_H), { pos: [104, 0, -98], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['muralla'] });
  L.spawn('wall-w', (b) => buildCityWall(b, 186, 8, WALL_H), { pos: [-104, 0, 88], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['muralla'] });
  // Corner bastions (baluartes) with garitas and cannons.
  for (const [x, z, a] of [[-104, 84, 1], [104, 84, 0], [104, -94, 3]] as const) {
    L.spawn('baluarte', (b) => {
      b.box(15, WALL_H, 15, { color: 0xc9b48e, pattern: Pattern.brick, r: 0.12 }, { pos: [0, WALL_H / 2, 0], rot: [0, Math.PI / 4, 0] });
      b.box(14.6, 0.15, 14.6, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.02 }, { pos: [0, WALL_H + 0.07, 0], rot: [0, Math.PI / 4, 0] });
      b.at({ pos: [0, WALL_H, 0] }, () => {
        b.at({ pos: [Math.cos(a * Math.PI / 2 + Math.PI / 4) * 8.6, 0, Math.sin(a * Math.PI / 2 + Math.PI / 4) * 8.6] }, () => buildGarita(b));
        for (const k of [-1, 1]) b.at({ pos: [Math.cos(a * Math.PI / 2 + Math.PI / 4 + k * 0.5) * 6, 0.07, Math.sin(a * Math.PI / 2 + Math.PI / 4 + k * 0.5) * 6], rot: [0, -(a * Math.PI / 2 + Math.PI / 4) + Math.PI / 2, 0] }, () => buildCannon(b));
      });
    }, { pos: [x, 0, z] }, { ...FIXED, tags: ['baluarte', 'cannon'] });
  }
  // Garitas along the walls + the ruined one on the east wall (side mission).
  for (const [x, z] of [[-60, 86.6], [60, 86.6], [-104, -40], [106.6, -50], [40, -96.6]] as const) L.spawn('garita', (b) => buildGarita(b), { pos: [x, WALL_H, z] }, { ...FIXED, group: 'garitas', tags: ['garita'] });
  L.spawn('garita-ruins', (b) => buildRuinedGarita(b), { pos: [106, WALL_H + 0.07, 10] }, { tags: ['garita_ruins'] });
  // Cannons on the south wall facing Bagumbayan.
  for (const x of [-80, -40, 30, 70]) L.spawn('cannon', (b) => buildCannon(b), { pos: [x, WALL_H + 0.07, 85.5], rot: [0, Math.PI, 0] }, { ...FIXED, group: 'cannons', tags: ['cannon'] });
  // Ramps up to the wall walk (inside).
  L.spawn('rampa', (b) => buildRamp(b, 26, WALL_H, 4), { pos: [-98, 0, 38] }, { ...FIXED, tags: ['rampa'] });
  L.spawn('rampa', (b) => buildRamp(b, 26, WALL_H, 4, -1), { pos: [98, 0, -42], rot: [0, 0, 0] }, { ...FIXED, tags: ['rampa'] });
  L.spawn('rampa', (b) => buildRamp(b, 26, WALL_H, 4), { pos: [-60, 0, 77.5], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['rampa'] });
  // The Puerta Real (south gate; its drawbridge is gone) and its tower with the 9 m stairs.
  L.spawn('puerta-real', (b) => buildPuerta(b, 14, 8, 9, 6), { pos: [0, 0, 84] }, { ...FIXED, tags: ['puerta', 'gate'] });
  L.spawn('gate-tower', (b) => {
    b.box(8, FORT_H, 8, { color: 0xc9b48e, pattern: Pattern.brick, r: 0.1 }, { pos: [0, FORT_H / 2, 0] });
    b.box(8.4, 0.2, 8.4, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.03 }, { pos: [0, FORT_H + 0.1, 0] });
    for (const [x, z, w, d] of [[4.1, 0, 0.3, 8.4], [-4.1, 0, 0.3, 8.4]] as const) b.box(w, 0.9, d, { color: 0xc9b48e, r: 0.04 }, { pos: [x, FORT_H + 0.55, z] });
  }, { pos: [-10, 0, 76] }, { ...FIXED, tags: ['torre'] }); // open toward the stairs (north) and the wall walk (south)
  L.spawn('gate-tower-stairs', (b) => b.stairs(3, TOWER_STAIRS.rise / TOWER_STAIRS.steps, 0.4, TOWER_STAIRS.steps, { color: 0xb8a47e, pattern: Pattern.cobble }), { pos: [TOWER_STAIRS.x, 0, TOWER_STAIRS.z0] }, { ...FIXED, tags: ['stairs', 'escalera'] });
  // Moat revetments (stone faces) + the outer bank wall.
  L.spawn('revetment', (b) => {
    const face = (x: number, z: number, len: number, rotY: number) => b.box(len, 3.6, 0.6, { color: 0x9a8466, pattern: Pattern.brick, r: 0.04 }, { pos: [x, -1.7, z], rot: [0, rotY, 0] });
    face(0, MOAT_S.z0 - 0.3, 240, 0);
    face(0, MOAT_S.z1 + 0.3, 240, 0);
    for (const s of [-1, 1]) {
      face(s * 109.7, -9, 218, Math.PI / 2);
      face(s * 120.3, -9, 218, Math.PI / 2);
    }
    // Fort Santiago's moat.
    face(-65, MOAT_F.z1 + 0.3, 22.6, 0);
    face(-65, MOAT_F.z0 - 0.3, 22.6, 0);
    face(MOAT_F.x0 - 0.3, (MOAT_F.z0 + MOAT_F.z1) / 2, 7.6, Math.PI / 2);
    face(MOAT_F.x1 + 0.3, (MOAT_F.z0 + MOAT_F.z1) / 2, 7.6, Math.PI / 2);
  }, {}, NOPHOTO);
  // Swimmers' exits: stone steps down into the moat on the OUTER banks only (you can't swim into the city).
  for (const [x, z, yaw] of [[36, 99.2, Math.PI / 2], [-36, 99.2, Math.PI / 2], [119, 20, Math.PI], [-119, -20, 0], [-75, MOAT_F.z1 - 0.8, Math.PI / 2]] as const) {
    L.spawn('moat-steps', (b) => {
      b.box(1.4, 2.1, 4, { color: 0x9a8466, pattern: Pattern.brick, r: 0.04 }, { pos: [0, -1.05, 2] }); // foundation down to the moat floor
      b.stairs(1.4, 0.2, 0.5, 8, { color: 0x9a8466, pattern: Pattern.brick });
    }, { pos: [x, -1.5, z], rot: [0, yaw, 0] }, { ...FIXED, group: 'moat-steps', tags: ['stairs', 'escalera'] });
  }
}

function fortSantiago(L: LevelBuilder) {
  // Fort walls are taller (9 m): you can't reach them from the city walls.
  L.spawn('fort-wall', (b) => buildCityWall(b, 36, 6, FORT_H), { pos: [-108, 0, -101] }, { ...FIXED, tags: ['fuerte'] });
  L.spawn('fort-wall', (b) => buildCityWall(b, 28, 6, FORT_H), { pos: [-58, 0, -101] }, { ...FIXED, tags: ['fuerte'] });
  L.spawn('fort-wall', (b) => buildCityWall(b, 78, 8, FORT_H), { pos: [-108, 0, -146] }, { ...FIXED, tags: ['fuerte'] });
  L.spawn('fort-wall', (b) => buildCityWall(b, 52, 8, FORT_H), { pos: [-104, 0, -98], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['fuerte'] });
  L.spawn('fort-wall', (b) => buildCityWall(b, 52, 8, FORT_H), { pos: [-34, 0, -150], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['fuerte'] });
  L.spawn('fort-gate', (b) => buildFortGate(b), { pos: [-65, 0, -101] }, { ...FIXED, tags: ['fort_gate', 'fort_santiago'] });
  // Baluarte de Santa Barbara: the Liwanag Portal waits on top. Its stairs collapsed.
  L.spawn('santa-barbara', (b) => {
    const w = BASTION.x1 - BASTION.x0;
    const d = BASTION.z1 - BASTION.z0;
    b.box(w, FORT_H, d, { color: 0xc9b48e, pattern: Pattern.brick, r: 0.12 }, { pos: [0, FORT_H / 2, 0] });
    b.box(w - 0.4, 0.15, d - 0.4, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.02 }, { pos: [0, FORT_H + 0.07, 0] });
    for (let x = -w / 2 + 1; x < w / 2; x += 2.4) b.box(1.3, 1.1, 0.8, { color: 0xc9b48e, r: 0.06 }, { pos: [x, FORT_H + 0.55, -d / 2 + 0.4] });
    b.at({ pos: [-w / 2 + 1.6, FORT_H, -d / 2 + 1.6] }, () => buildGarita(b));
  }, { pos: [(BASTION.x0 + BASTION.x1) / 2, 0, (BASTION.z0 + BASTION.z1) / 2] }, { ...FIXED, tags: ['baluarte', 'santa_barbara', 'fort_santiago'] });
  L.spawn('stair-rubble', (b) => {
    for (let i = 0; i < 9; i++) b.add(S.blob(0.5 + (i % 3) * 0.25, 0, 0.2, i + 5), { color: i % 2 ? 0xc9b48e : 0x9a8466 }, { pos: [(i % 4) - 1.5, 0.3, (i % 3) * 0.8 - 0.8] });
  }, { pos: [-92, 0, -126] }, { tags: ['rubble'] });
  // The Rizal shrine, old trees, and the brass footprints out through the gate.
  L.spawn('rizal-shrine', (b) => buildRizalShrine(b), { pos: [-60, 0, -126] }, { ...FIXED, tags: ['rizal_shrine', 'fort_santiago'] });
  for (const [x, z, k] of [[-80, -112, 0], [-44, -112, 1], [-48, -135, 0], [-75, -136, 1]] as const) L.spawn('tree', (b) => (k ? buildNarra(b, Math.abs(x)) : buildAcacia(b, Math.abs(z), 0.8)), { pos: on(x, z) }, { ...FIXED, group: 'flora', tags: ['tree'] });
  // Brass footprints along the whole Yapak ni Rizal trail (slightly above the ground; up the ramp and along the wall).
  L.spawn('footprints', (b) => {
    const trail = YAPAK_TRAIL;
    const yAt = (p: [number, number, number?], x: number, z: number) => (p[2] !== undefined ? p[2] : iH(x, z));
    for (let i = 0; i < trail.length - 1; i++) {
      const A = trail[i];
      const B = trail[i + 1];
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const yaw = Math.atan2(B[0] - A[0], B[1] - A[1]);
      for (let d = 0; d < len; d += 1.6) {
        const x = A[0] + Math.sin(yaw) * d;
        const z = A[1] + Math.cos(yaw) * d;
        const t = d / len;
        const ya = yAt(A, x, z);
        const yb = yAt(B, x, z);
        const y = A[2] !== undefined || B[2] !== undefined ? ya + (yb - ya) * t : iH(x, z);
        b.at({ pos: [x, y + 0.05 + (A[2] !== undefined ? 0.07 : 0), z], rot: [0, yaw, 0] }, () => buildFootprints(b));
      }
    }
    // Numbered stop plaques.
    for (const s of YAPAK_STOPS) {
      const y = s.pos[1] > 1 ? s.pos[1] : iH(s.pos[0], s.pos[2]);
      b.add(S.roundedCylinder(0.55, 0.06, 0.02, 20), { color: 0xc9962e, mat: 'glow', jitter: 0, collide: false }, { pos: [s.pos[0], y + 0.06, s.pos[2]] });
    }
  }, {}, { flags: { anchored: true, photographable: false }, tags: ['yapak'] });
  // The barko moored on the Pasig + a few river boats (seen from the walls).
  L.spawn('barko', (b) => buildBarko(b), { pos: [30, WATER_Y, -160], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['barko', 'boat'] });
}

function plazaDeRoma(L: LevelBuilder, r: () => number) {
  L.spawn('plaza-curb', (b) => {
    for (const [x, z, w, d] of [[0, -5, 40.4, 0.4], [-20, -20.5, 0.4, 31], [20, -20.5, 0.4, 31]] as const) b.box(w, 0.7, d, { color: 0xb8a47e, r: 0.05 }, { pos: [x, 0.15, z] });
    for (const [x, z] of [[0, -4.4], [-20.6, -20], [20.6, -20]] as const) b.box(x === 0 ? 6 : 0.9, 0.25, x === 0 ? 0.9 : 6, { color: 0xb8a47e, r: 0.04 }, { pos: [x, 0.12, z] });
  }, {}, FIXED);
  // The empty pedestal where the fountain belongs (main mission).
  L.spawn('pedestal', (b) => buildPedestal(b, 2.4), { pos: [0, 0.5, -20] }, { ...FIXED, tags: ['pedestal'] });
  for (const [x, z] of [[-12, -10], [12, -10], [-12, -30], [12, -30]] as const) L.spawn('tree', (b) => buildAcacia(b, Math.abs(x + z), 0.6), { pos: [x, 0.5, z] }, { ...FIXED, group: 'flora', tags: ['tree', 'acacia'] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    L.spawn('bench', (b) => buildBench(b), { pos: [Math.sin(a) * 7, 0.5, -20 + Math.cos(a) * 7], rot: [0, a + Math.PI, 0] }, { group: 'plaza-props' });
  }
  for (const [x, z] of [[-18, -7], [18, -7], [-18, -33], [18, -33], [-8, -7], [8, -7]] as const) L.spawn('lamp', (b) => buildGasLamp(b), { pos: [x, 0.5, z] }, { group: 'lamps', tags: ['has_light'] });
  // Cathedral + belfry on the north side; Ayuntamiento west; colegio east.
  L.spawn('catedral', (b) => buildManilaCathedral(b), { pos: [0, 0, -42] }, { ...FIXED, tags: ['cathedral', 'church', 'simbahan'] });
  L.spawn('belfry', (b) => buildBelfry(b, 22), { pos: [24, 0, -64] }, { ...FIXED, tags: ['belfry', 'church'] });
  L.spawn('ayuntamiento', (b) => buildAyuntamiento(b), { pos: [-38, 0, -20], rot: [0, Math.PI / 2, 0] }, { ...FIXED, tags: ['ayuntamiento'] });
  L.spawn('palacio', (b) => buildPalacio(b, 30, 16), { pos: [27, 0, -20], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['palacio', 'palacio_del_gobernador'] });
  void r;
}

/**
 * Rows of attached houses: [A, B, depth]. Fronts run along A→B and face
 * (−uz, ux) — always toward the street; bodies go d meters back from it.
 */
export const ROWS: [[number, number], [number, number], number][] = [
  // South-west blocks (between Calle del Cabildo z = 12 and the south wall street z = 70).
  [[-69.5, 66], [-69.5, 16.5], 10],
  [[-91, 16.5], [-91, 66], 10],
  [[-5.5, 16.5], [-60.5, 16.5], 10],
  [[-5.5, 50], [-5.5, 26.5], 10],
  [[-60.5, 26.5], [-60.5, 66], 10],
  [[-50.5, 66], [-20, 66], 10],
  [[8, 66], [18.5, 66], 8],
  [[31.5, 66], [43.5, 66], 8],
  // Middle blocks (z = -48 .. z = 12).
  [[-69.5, 7.5], [-69.5, -43.5], 10],
  [[-91, -43.5], [-91, 7.5], 10],
  [[-60.5, 7.5], [-26, 7.5], 9],
  [[-60.5, -43.5], [-60.5, -1.5], 8],
  [[-26, -43.5], [-52.5, -43.5], 9],
  [[20, 7.5], [43.5, 7.5], 9],
  [[52.5, -43.5], [52.5, 7.5], 10],
  [[62.5, 7.5], [91, 7.5], 9],
  [[91, -43.5], [62.5, -43.5], 9],
  [[91, -1.5], [91, -34.5], 9],
  // North blocks (z = -48 .. the north wall / Fort Santiago).
  [[-60.5, -85], [-60.5, -52.5], 10],
  [[-50.5, -52.5], [-15, -52.5], 10],
  [[-69.5, -52.5], [-69.5, -85], 10],
  [[-91, -85], [-91, -52.5], 10],
  [[43.5, -52.5], [43.5, -85], 10],
  [[52.5, -85], [52.5, -52.5], 10],
  [[91, -52.5], [91, -85], 6],
];

function rows(L: LevelBuilder) {
  ROWS.forEach(([[ax, az], [bx, bz], d], i) => {
    const len = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / len;
    const uz = (bz - az) / len;
    const yaw = Math.atan2(-uz, ux);
    let y = Infinity;
    for (let t = 0; t <= len; t += 4) for (const k of [0, d]) y = Math.min(y, iH(ax + ux * t + uz * k, az + uz * t - ux * k));
    L.spawn('row', (b) => buildRowHouses(b, len, d, i + 3), { pos: [ax, y - 0.05, az], rot: [0, yaw, 0] }, { ...FIXED, group: 'rows', tags: ['bahay_na_bato', 'house'] });
  });
}

function quarters(L: LevelBuilder, r: () => number) {
  // San Agustin (facing west onto the street) and its cloister.
  L.spawn('san-agustin', (b) => buildSanAgustin(b), { pos: [55, 0, 30], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['san_agustin', 'church', 'simbahan'] });
  L.spawn('cloister', (b) => buildCloister(b, 22), { pos: [70, 0, 62], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['cloister'] });
  L.spawn('cloister-garden', (b) => {
    buildWell(b);
    for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]] as const) b.at({ pos: [x, 0, z] }, () => buildFlowerShrub(b, 'bougainvillea', Math.abs(x * z), 0.8));
  }, { pos: [70, 0, 62] }, { group: 'flora' });
  // Plaza San Luis: an open garden with the fountain to copy.
  L.spawn('fountain-san-luis', (b) => buildFountain(b, 2.6), { pos: on(25, 30, 0.1) }, { tags: ['fountain', 'has_water'] });
  for (const [x, z] of [[16, 24], [34, 24], [16, 36], [34, 36]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, x > 20 ? 'gumamela' : 'sampaguita', Math.abs(x + z), 1), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
  // Casa Manila (museum) facing Calle Real's cross street, with houses around its courtyard.
  L.spawn('casa-manila', (b) => buildCasaManila(b, 13, 8), { pos: [25, 0, 66] }, { ...FIXED, tags: ['casa_manila', 'museo', 'bahay_na_bato'] });
  L.spawn('casa-manila-wings', (b) => {
    b.at({ pos: [-10, 0, 8], rot: [0, Math.PI / 2, 0] }, () => buildBahayNaBato(b, 2, 12, 8));
    b.at({ pos: [10, 0, 8], rot: [0, -Math.PI / 2, 0] }, () => buildBahayNaBato(b, 0, 12, 8));
  }, { pos: [25, 0, 44] }, { ...FIXED, tags: ['casa_manila', 'bahay_na_bato'] });
  L.spawn('casa-courtyard', (b) => {
    b.at({ pos: [0, 0, 0] }, () => buildWell(b));
    b.at({ pos: [-3, 0, 3] }, () => buildFlowerShrub(b, 'bougainvillea', 4, 1));
    b.at({ pos: [3, 0, 3] }, () => buildFlowerShrub(b, 'gumamela', 5, 1));
  }, { pos: [25, 0, 52] }, { group: 'flora' });
  // The neighborhood: rows of attached bahay na bato on every block, fronts on the street.
  rows(L);
  // Museo de Intramuros (an old church turned museum) on the north-east block.
  L.spawn('museo', (b) => buildMuseo(b, 18, 24), { pos: on(75, -53) }, { ...FIXED, tags: ['museo', 'museo_de_intramuros'] });
  // Backyard gardens inside the blocks (seen from the wall walk).
  for (const [x, z, k] of [[-40, 40, 0], [-28, 46, 1], [-22, 34, 0], [-75, -20, 1], [-75, -68, 0], [72, -18, 1], [-30, -70, 0], [72, -66, 1]] as const) L.spawn('tree', (b) => (k ? buildMango(b, Math.abs(x + z)) : buildAcacia(b, Math.abs(x - z), 0.6)), { pos: on(x, z) }, { ...FIXED, group: 'flora', tags: ['tree'] });
  // A colegio of the west quarter.
  L.spawn('colegio-oeste', (b) => buildColegio(b, 26), { pos: [-30, 0, -78], rot: [0, 0, 0] }, { ...FIXED, tags: ['colegio', 'school'] });
  // Street life: market stalls by the gate, carts, barrels, wells, troughs, statues, parked kalesas.
  for (let i = 0; i < 4; i++) L.spawn('stall', (b) => buildMarketStall(b, (['fruit', 'veg', 'goods', 'fish'] as const)[i], i), { pos: [6, 0, 50 + i * 4.5], rot: [0, -Math.PI / 2, 0] }, { group: 'stalls', tags: ['market'] });
  for (const [x, z, yaw] of [[9, 44, 0.4], [-60, 16, 1.2], [40, -45, 2]] as const) L.spawn('cart', (b) => buildCart(b), { pos: on(x, z), rot: [0, yaw, 0] }, { group: 'props', tags: ['cart'] });
  for (const [x, z] of [[12, 74.6], [52, 66], [-70.8, -47.5]] as const) L.spawn('barrels', (b) => buildBarrels(b, 3), { pos: on(x, z), rot: [0, r() * 3, 0] }, { group: 'props' });
  for (const [x, z] of [[-65, 40], [48, -60]] as const) L.spawn('well', (b) => buildWell(b), { pos: on(x, z) }, { group: 'props', tags: ['balon'] });
  for (const [x, z] of [[-26, -8], [6, 76]] as const) L.spawn('trough', (b) => buildTrough(b), { pos: on(x, z), rot: [0, Math.PI / 2, 0] }, { group: 'props' });
  for (const [x, z] of [[-9, -1], [9, -1], [-71, -87]] as const) L.spawn('statue', (b) => buildStatue(b), { pos: on(x, z) }, { group: 'props', tags: ['statue'] });
  for (const [x, z, yaw] of [[-27, -14, 0], [-27, -26, Math.PI], [-6, 70, Math.PI / 2]] as const) L.spawn('kalesa', (b) => buildParkedKalesa(b), { pos: on(x, z), rot: [0, yaw, 0] }, { group: 'kalesas', tags: ['kalesa'] });
  for (const [x, z] of [[-40, 70], [40, 70], [-65, 70], [64, -50], [-20, -51.5], [16, 2]] as const) L.spawn('lamp', (b) => buildGasLamp(b), { pos: on(x, z) }, { group: 'lamps', tags: ['has_light'] });
  for (const [x, z] of [[-90, 70], [0, -86], [86, 70], [-20, 74]] as const) L.spawn('tree', (b) => buildAcacia(b, Math.abs(x - z), 0.75), { pos: on(x, z) }, { group: 'flora', tags: ['tree', 'acacia'] });
  for (const [x, z] of [[-96, 0], [96, 40], [-96, -60], [60, 76]] as const) L.spawn('shrub', (b) => buildFlowerShrub(b, 'bougainvillea', Math.abs(z), 1.2), { pos: on(x, z) }, { group: 'flora', tags: ['flowers'] });
}

function outside(L: LevelBuilder, r: () => number) {
  // Bagumbayan field south of the moat: the poster stand, trees, a fruit vendor.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(8, 105) }, FIXED);
  // Lola's old photo of the garita, at the last Yapak stop on the east wall walk.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [106.5, WALL_H + 0.07, -4], rot: [0, -Math.PI / 2, 0] }, FIXED);
  // The fort bridge's old photo, at the end of Calle de Santiago.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(-61.5, -78), rot: [0, -Math.PI / 2, 0] }, FIXED);
  // Postcard of the Puerta Real tower stairs, beside the foot of the stair run.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: on(-4, 57) }, FIXED);
  for (let i = 0; i < 14; i++) {
    const x = -140 + i * 21 + r() * 6;
    const z = 120 + r() * 14;
    if (Math.abs(x) < 10) continue;
    L.spawn('tree', (b) => (i % 3 ? buildAcacia(b, i + 3, 0.9) : buildNarra(b, i + 3)), { pos: on(x, z) }, { group: 'flora', tags: ['tree'] });
  }
  for (const [x, z] of [[-30, 112], [36, 116], [-90, 108]] as const) L.spawn('boulder', (b) => buildBoulder(b, 1.1, Math.abs(x), false), { pos: on(x, z) }, { group: 'flora' });
  L.spawn('bagumbayan-stall', (b) => buildMarketStall(b, 'fruit', 2), { pos: on(-14, 112), rot: [0, Math.PI / 2, 0] }, { tags: ['market'] });
  // West beach: palms and a beached boat facing the bay.
  for (let i = 0; i < 8; i++) L.spawn('palm', (b) => buildAcacia(b, i + 50, 0.5), { pos: on(-130 - r() * 5, -120 + i * 30) }, { group: 'flora', tags: ['tree'] });
}

export function buildIntramuros() {
  const L = new LevelBuilder();
  const r = rng(1887);
  walls(L);
  fortSantiago(L);
  plazaDeRoma(L, r);
  quarters(L, r);
  outside(L, r);
  return L.pieces;
}


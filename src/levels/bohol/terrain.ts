/**
 * Bohol terrain (Carmen, present day): rolling green-brown country studded
 * with Chocolate Hills (steep domes you can't climb). South: the start, by the
 * Loboc-like river (steep banks; the giant toy bridge crosses it). West: the
 * Tarsier Sanctuary forest, split by a ravine its boardwalk crosses (missing a
 * section: gap 1). North: the big hill of the Chocolate Hills Complex with the
 * viewing deck on top, reached by a long stairway (missing its middle: gap 2).
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const WATER_Y = -2.4;
export const RIVER_LINE: [number, number][] = [
  [-170, 46],
  [-60, 42],
  [0, 44],
  [60, 47],
  [170, 43],
];
/** The crossing (where the giant toy bridge goes). */
export const CROSSING = { x: 20, zS: 52, zN: 36 };
/** The big hill with the viewing deck. */
export const BIG_HILL = { x: 0, z: -96, r: 26, h: 30 };
export const DECK_Y = BIG_HILL.h + 0.3;
/** Its stairway (straight up the south face, toward −Z), cut into the hill. */
export const HILL_STAIRS = { x: 0, z0: -56.7, w: 3.2, stepH: 0.3, stepD: 0.34 };
export const HILL_FOOT_Y = 1.0;
export const HILL_STEPS = Math.round((DECK_Y - HILL_FOOT_Y) / HILL_STAIRS.stepH);
/** The missing middle of the stairway (gap 2). */
export const HILL_GAP = { from: 34, to: 56 };
export const hillStepZ = (i: number) => HILL_STAIRS.z0 - (i + 0.5) * HILL_STAIRS.stepD;
const stairTopZ = hillStepZ(HILL_STEPS - 1) - 0.2;
/** The sanctuary ravine (N–S creek in the forest) and its boardwalk crossing. */
/** Starts on the river's center line (not past it: that would notch the river's far bank). */
export const RAVINE = { x: -60, w: 10, line: [[-60, 42], [-62, -40], [-58, -170]] as [number, number][] };
/** Where the ravine meets the river (both waters stay level here). */
export const JUNCTION: [number, number, number] = [-60, 38, 14];
/** Level with the river it joins, so the two waters meet without a step. */
export const RAVINE_WATER = WATER_Y;
export const BOARDWALK = { z: 0, y: 2.2, x0: -86, x1: -38, gap0: -67.4, gap1: -54.4 };

/** Chocolate Hills: [x, z, radius, height]. */
export const HILLS: [number, number, number, number][] = [
  [-110, -40, 14, 16], [-118, 0, 12, 13], [-96, -88, 16, 18], [-40, -110, 13, 15], [46, -120, 15, 17],
  [80, -80, 13, 14], [104, -36, 15, 16], [142, -62, 11, 12], [70, -34, 10, 11], [44, -50, 12, 13],
  [-20, -60, 9, 9], [-130, 70, 14, 14], [120, 80, 13, 13], [-80, 96, 12, 12], [80, 120, 11, 11],
  [-36, 120, 10, 10], [130, -130, 15, 16], [-140, -130, 16, 18],
];

/** The mahogany tree-tunnel road (east) to the creek, the creek, and the stone church beyond it. */
export const MAHOGANY = { z: 14, x0: 24, x1: 118 };
export const CREEK = { x: 122, z0: 30, z1: -175, w: 5 };
export const CHURCH = { x: 140, z: 14 };
/** The butterfly garden and its display table with a small mahogany log sample (the Zoom puzzle). */
export const GARDEN = { x: 92, z: -6 };
export const LOG_TABLE = { x: 100, z: 3, len: 3.6 };

/** Exclusion zones for the generated Chocolate Hills (roads, river, sanctuary, the big hill...). */
function hillFree(x: number, z: number, r: number) {
  const m = r + 3;
  if (Math.abs(x) > 150 - r || z > 140 - r || z < -160 + r) return false;
  if (z > 26 - m && z < 64 + m) return false; // the river and its banks
  if (z > 60 && Math.abs(x - CROSSING.x) < 30 + r) return false; // the start
  if (x > -108 - m && x < -32 + m && z > -52 - m && z < 40 + m) return false; // the sanctuary
  if (Math.abs(x - RAVINE.x) < RAVINE.w / 2 + 4 + r) return false; // the ravine's whole length (hills would dam it)
  if (Math.hypot(x - BIG_HILL.x, z - BIG_HILL.z) < BIG_HILL.r + 6 + r) return false;
  if (Math.abs(x) < 10 + r && z > -100 && z < -30) return false; // the stairway's approach
  if (Math.hypot(x - 60, z + 12) < 16 + r) return false; // the cave
  if (x > -2 - m && x < 32 + m && z > -48 && z < 30) return false; // the path north
  if (x > 18 - m && x < 130 + m && z > MAHOGANY.z - 12 - m && z < MAHOGANY.z + 12 + m) return false; // the mahogany road
  if (Math.abs(x - CREEK.x) < 6 + r) return false; // the creek
  if (Math.hypot(x - GARDEN.x, z - GARDEN.z) < 12 + r) return false;
  if (x > 124 - r && z > -8 && z < 36) return false; // the churchyard
  return true;
}
/** ~100 more small Chocolate Hills scattered over the open land (deterministic). */
export const SMALL_HILLS: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  let seed = 9091;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let tries = 0; tries < 4000 && out.length < 100; tries++) {
    const x = -150 + rnd() * 300;
    const z = -160 + rnd() * 300;
    const r = 5 + rnd() * 4;
    if (!hillFree(x, z, r)) continue;
    if ([...HILLS, ...out].some(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) < hr + r + 2.5)) continue;
    out.push([x, z, r, r * (0.9 + rnd() * 0.3)]);
  }
  return out;
})();
export const ALL_HILLS = [...HILLS, ...SMALL_HILLS];

function land(x: number, z: number) {
  return fbm(x * 0.02, z * 0.02, 3, 81) * 1.6 + 0.6;
}

const features: Feature[] = [
  { kind: 'river', line: RIVER_LINE, width: 16, bank: 1, bed: RIVER_LINE.map(() => -5.5), mat: 'riverbed' },
  // Flat level ground at the crossing (both banks the same height, so the bridge lies level).
  { kind: 'flat', shape: { rect: [CROSSING.x - 12, CROSSING.zN - 8, CROSSING.x + 12, CROSSING.zN - 1.5] }, h: 0.3, blend: 2 },
  { kind: 'flat', shape: { rect: [CROSSING.x - 12, CROSSING.zS + 1.5, CROSSING.x + 12, CROSSING.zS + 14] }, h: 0.3, blend: 2 },
  // The ravine in the sanctuary.
  { kind: 'river', line: RAVINE.line, width: RAVINE.w, bank: 0.8, bed: RAVINE.line.map(() => -5.5), mat: 'riverbed' },
  // Chocolate Hills (steep domes) and the big hill with its flat top.
  ...ALL_HILLS.map(([x, z, r, h]): Feature => ({ kind: 'raise', shape: { circle: [x, z, r] }, dh: h, blend: 0, profile: 'dome' })),
  { kind: 'raise', shape: { circle: [BIG_HILL.x, BIG_HILL.z, BIG_HILL.r] }, dh: BIG_HILL.h, blend: 0, profile: 'dome' },
  { kind: 'flat', shape: { circle: [BIG_HILL.x, BIG_HILL.z, 7] }, h: DECK_Y - 0.3, blend: 1.5, mat: 'dirt' },
  // The stairway's cutting through the dome, its landing at the foot, and the pit where the middle collapsed.
  { kind: 'flat', shape: { rect: [HILL_STAIRS.x - 6, HILL_STAIRS.z0 - 1, HILL_STAIRS.x + 6, HILL_STAIRS.z0 + 8] }, h: HILL_FOOT_Y, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[HILL_STAIRS.x, HILL_STAIRS.z0], [HILL_STAIRS.x, stairTopZ]], width: HILL_STAIRS.w + 1.2, blend: 1, mat: 'rock', h: [HILL_FOOT_Y - 0.1, DECK_Y - 0.4] },
  { kind: 'flat', shape: { rect: [HILL_STAIRS.x - 2.2, hillStepZ(HILL_GAP.to) - 0.2, HILL_STAIRS.x + 2.2, hillStepZ(HILL_GAP.from) + 0.2] }, h: HILL_FOOT_Y - 0.5, blend: 0.2, mat: 'rock' },
  // Paths.
  { kind: 'path', line: [[CROSSING.x, 130], [CROSSING.x, CROSSING.zS + 2]], width: 5, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[CROSSING.x, CROSSING.zN - 2], [CROSSING.x, 10], [BOARDWALK.x1 + 4, 0]], width: 4, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[BOARDWALK.x0 - 3, 0], [-98, -16]], width: 3, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[CROSSING.x, 10], [8, -40], [0, -56]], width: 4, blend: 1.5, mat: 'dirt' },
  // The mahogany road, level at the log table and at both banks of the creek; the churchyard.
  { kind: 'path', line: [[CROSSING.x + 4, MAHOGANY.z], [MAHOGANY.x1, MAHOGANY.z]], width: 5, blend: 1.5, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [LOG_TABLE.x - 7, LOG_TABLE.z - 4, CREEK.x - 1, MAHOGANY.z + 6] }, h: 1.0, blend: 2 },
  { kind: 'flat', shape: { rect: [CREEK.x + 1, -6, 156, 34] }, h: 1.0, blend: 2, mat: 'grass' },
  { kind: 'flat', shape: { circle: [GARDEN.x, GARDEN.z, 9] }, h: 1.0, blend: 2, mat: 'grass' },
  // The creek (fast water, steep banks) that cuts the church off.
  { kind: 'river', line: [[CREEK.x, CREEK.z0], [CREEK.x, CREEK.z1]], width: CREEK.w, bank: 0.6, bed: [-3.6, -3.6], mat: 'riverbed' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (h < WATER_Y + 0.6) return 'riverbed';
  for (const [hx, hz, r] of [...ALL_HILLS, [BIG_HILL.x, BIG_HILL.z, BIG_HILL.r] as const]) if (Math.hypot(x - hx, z - hz) < r * 0.95) return h > 3 ? 'dryGrass' : 'grass';
  if (x < -40 && x > -100 && z > -45 && z < 35) return fbm(x * 0.1, z * 0.1, 2, 82) > 0.2 ? 'grassDark' : 'dirt'; // forest floor
  if (slope > 0.6) return 'dirt';
  return fbm(x * 0.04, z * 0.04, 3, 83) > 0.4 ? 'dryGrass' : 'grass';
}

export const boholTerrain: TerrainSpec = {
  bounds: [-160, -170, 160, 150],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const hH = (x: number, z: number) => groundY(boholTerrain, x, z);

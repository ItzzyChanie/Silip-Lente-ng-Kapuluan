/**
 * Banaue terrain: real rice terraces carved along the mountain's contours.
 * The slope north of the river is quantized into STEP-high tiers: flat paddies
 * with steep stone risers (too steep to climb or jump); stone stairways are
 * the only way up. A landslide tore out a block of two tiers at the main
 * stairway (gap 2). Above the top tier, a cliff band rises to the ridge
 * village; the irrigation channel's ledge is the only path up (gap 3). South
 * of the gorge river (crossed by the broken hanging bridge: gap 1) is the start.
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const STEP = 2.6;
export const WATER_Y = -5;
export const RIVER_LINE: [number, number][] = [
  [-170, 100],
  [-60, 98],
  [0, 100],
  [60, 103],
  [170, 100],
];
/** Terraces run from the north bank (z ≈ 88) up to the top tier (z ≈ −56). */
const T_SOUTH = 88;

/** Un-quantized mountain height over the terraced slope. */
function raw(x: number, z: number) {
  return Math.max(0, (T_SOUTH - z) * 0.27 + fbm(x * 0.018, z * 0.018, 3, 71) * 7 + 0.6);
}
export const tierOf = (x: number, z: number) => Math.floor(raw(x, z) / STEP);
export const tierY = (t: number) => t * STEP + 0.3;

/** Riser positions at x (z where the tier changes going north), found once. */
function risersAt(x: number) {
  const out: { z: number; from: number; to: number }[] = [];
  let prev = tierOf(x, T_SOUTH);
  for (let z = T_SOUTH; z > -56; z -= 0.1) {
    const t = tierOf(x, z);
    if (t !== prev) {
      out.push({ z, from: prev, to: t });
      prev = t;
    }
  }
  return out;
}
/** The main stairway climbs at x = 0. */
export const SPINE_X = 0;
export const SPINE_RISERS = risersAt(SPINE_X);

/** The landslide (gap 2): two tiers torn out around the 6th riser of the main stairway. */
const R1 = SPINE_RISERS[Math.min(5, SPINE_RISERS.length - 2)];
const R2 = SPINE_RISERS[Math.min(6, SPINE_RISERS.length - 1)];
const R0 = SPINE_RISERS[Math.max(0, SPINE_RISERS.indexOf(R1) - 1)];
/** viewZ: on the floor tier, just past the previous flight (where the old photo was taken from). */
export const NOTCH = { x0: -7, x1: 7, z0: R2.z - 4.5, z1: R1.z + 0.3, floorTier: R1.from, r1: R1, r2: R2, viewZ: R0.z - 0.9 };

/** The top tier (one flat level) and the ridge plateau above the cliff band. */
export const TOP_TIER = tierOf(0, -58);
export const TOP_Y = tierY(TOP_TIER);
export const PLATEAU_Y = TOP_Y + 14;
export const TOP = { z0: -66, z1: -55 };
/** The irrigation channel's ledge along the cliff (rising toward +X). */
export const LEDGE = { z: -65, x0: -44, x1: 44, w: 1.8, gap0: -4, gap1: 12 };
export const ledgeY = (x: number) => TOP_Y + ((x - LEDGE.x0) / (LEDGE.x1 - LEDGE.x0)) * (PLATEAU_Y - TOP_Y);

function land(x: number, z: number) {
  if (z > 112) return 1 + (z - 112) * 0.06 + fbm(x * 0.02, z * 0.02, 3, 73) * 1.2; // south bank (the start)
  if (z > T_SOUTH + 2) return 0.3; // the gorge rim (the river feature carves it)
  return tierY(tierOf(x, z));
}

const features: Feature[] = [
  // The gorge river (swimmable, but its walls are sheer).
  { kind: 'river', line: RIVER_LINE, width: 20, bank: 1.5, bed: RIVER_LINE.map(() => -8), mat: 'riverbed' },
  // The landslide: two tiers torn out down to the lower tier's level.
  { kind: 'flat', shape: { rect: [NOTCH.x0, NOTCH.z0, NOTCH.x1, NOTCH.z1] }, h: tierY(NOTCH.floorTier) - 0.05, blend: 0.3, mat: 'mud' },
  // The top tier (where the elder lives) and the cliff-sided ridge plateau above it.
  { kind: 'flat', shape: { rect: [-62, TOP.z0, 62, TOP.z1] }, h: TOP_Y, blend: 0.3, mat: 'grass' },
  { kind: 'flat', shape: { rect: [-170, -215, 170, -68] }, h: PLATEAU_Y, blend: 2, mat: 'grassDark' },
  // Paths.
  { kind: 'path', line: [[8, 150], [8, 116]], width: 5, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[-40, -80], [60, -80]], width: 4, blend: 1, mat: 'dirt', h: [PLATEAU_Y, PLATEAU_Y] },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (z > 112) return slope > 0.6 ? 'dirt' : fbm(x * 0.05, z * 0.05, 3, 74) > 0.3 ? 'dryGrass' : 'grass';
  if (h < 0) return 'riverbed';
  if (slope > 1.1) return 'rock';
  if (z < -67) return 'grassDark';
  if (z <= TOP.z1 && z >= TOP.z0) return 'grass';
  // Terraces: flat tiers are paddies (a grass rim at the edge), risers are stone.
  if (slope > 0.45) return 'rock';
  return fbm(x * 0.2, z * 0.2, 2, 75) > 0.55 ? 'grass' : 'paddy';
}

export const banaueTerrain: TerrainSpec = {
  bounds: [-160, -210, 160, 160],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const bH = (x: number, z: number) => groundY(banaueTerrain, x, z);

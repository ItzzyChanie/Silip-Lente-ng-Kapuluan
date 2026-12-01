/**
 * Mayon terrain (Daraga/Cagsawa side, during an eruption). South: the barangay.
 * A deep lahar channel (mudflow from the volcano) crosses the land; its bridge
 * was swept away (gap 1). Further north a lava flow buried a stretch of the road
 * to Cagsawa (gap 2). Past the Cagsawa ruins, the church on the hill is the
 * evacuation center, reached by a stairway whose middle collapsed (gap 3).
 * The volcano itself towers in the north (scenery).
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

/** The lahar channel (W→E, gently curving) and its crossing on the main road. */
export const LAHAR_LINE: [number, number][] = [
  [-160, 72],
  [-60, 77],
  [0, 80],
  [60, 83],
  [160, 88],
];
export const LAHAR_Y = -3;
export const CROSSING = { x: 0, zS: 89.5, zN: 70.5, y: 0.4 };
/** The lava flow across the road to Cagsawa. */
export const LAVA = { z0: 14, z1: 30, y: -1.0, bed: -1.6, roadY: 0.3 };
/** The church hill (evacuation center on top). */
export const CHURCH_HILL = { x: 0, z: -112, r: 40, h: 18, top: 19 };
export const TOP_Y = CHURCH_HILL.h;
/** Its stairway (straight up the south face, toward −Z). */
export const STAIRS = { x: 0, w: 3.6, stepH: 0.3, stepD: 0.42, footY: 0.6 };
export const STEPS = Math.round((TOP_Y - STAIRS.footY) / STAIRS.stepH);
export const STAIRS_Z0 = CHURCH_HILL.z + CHURCH_HILL.top - 0.2 + STEPS * STAIRS.stepD;
export const stepZ = (i: number) => STAIRS_Z0 - (i + 0.5) * STAIRS.stepD;
/** The missing middle of the stairway (gap 3). */
export const STAIR_GAP = { from: 20, to: 36 };
/** The Cagsawa ruins and the Nuno's mound in front of the belfry. */
export const CAGSAWA = { x: 34, z: -22 };
export const PUNSO = { x: 24, z: -10 };

function land(x: number, z: number) {
  // The land rises gently toward the volcano (north) with low swells.
  return fbm(x * 0.018, z * 0.018, 3, 91) * 1.8 + 0.4 + Math.max(0, -z - 60) * 0.02;
}

const stairTopZ = stepZ(STEPS - 1) - 0.2;

const features: Feature[] = [
  // The lahar channel: steep banks, deep bed.
  { kind: 'river', line: LAHAR_LINE, width: 18, bank: 1, bed: LAHAR_LINE.map(() => -6), mat: 'mud' },
  // The road: barangay → lahar bridge → lava → Cagsawa → church hill.
  { kind: 'path', line: [[0, 150], [0, CROSSING.zS + 2]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, CROSSING.zN - 2], [0, LAVA.z1 + 1]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, LAVA.z0 - 1], [0, -20], [0, STAIRS_Z0 + 2]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, -8], [CAGSAWA.x - 10, CAGSAWA.z + 8]], width: 3, blend: 1.2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [CROSSING.x - 14, CROSSING.zN - 10, CROSSING.x + 14, CROSSING.zN - 1] }, h: CROSSING.y, blend: 2 },
  { kind: 'flat', shape: { rect: [CROSSING.x - 14, CROSSING.zS + 1, CROSSING.x + 14, CROSSING.zS + 12] }, h: CROSSING.y, blend: 2 },
  // The lava flow: a low band of black rock, the lava in it.
  { kind: 'flat', shape: { rect: [-170, LAVA.z0, 170, LAVA.z1] }, h: LAVA.bed, blend: 1.2, mat: 'rock' },
  { kind: 'flat', shape: { rect: [-14, LAVA.z1 + 0.8, 14, LAVA.z1 + 12] }, h: LAVA.roadY, blend: 2 },
  { kind: 'flat', shape: { rect: [-14, LAVA.z0 - 12, 14, LAVA.z0 - 0.8] }, h: LAVA.roadY, blend: 2 },
  // The church hill: a steep grassy dome with a flat top.
  { kind: 'raise', shape: { circle: [CHURCH_HILL.x, CHURCH_HILL.z, CHURCH_HILL.r] }, dh: TOP_Y - 1, blend: 0, profile: 'dome' },
  { kind: 'flat', shape: { circle: [CHURCH_HILL.x, CHURCH_HILL.z, CHURCH_HILL.top] }, h: TOP_Y, blend: 1, mat: 'cobble' },
  // The stairway's cutting, its landing at the foot, and the pit where the middle collapsed.
  { kind: 'flat', shape: { rect: [STAIRS.x - 7, STAIRS_Z0 - 1, STAIRS.x + 7, STAIRS_Z0 + 9] }, h: STAIRS.footY, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[STAIRS.x, STAIRS_Z0], [STAIRS.x, stairTopZ]], width: STAIRS.w + 1.4, blend: 1, mat: 'rock', h: [STAIRS.footY - 0.1, TOP_Y - 0.4] },
  { kind: 'flat', shape: { rect: [STAIRS.x - 2.4, stepZ(STAIR_GAP.to) - 0.2, STAIRS.x + 2.4, stepZ(STAIR_GAP.from) + 0.2] }, h: STAIRS.footY - 0.6, blend: 0.2, mat: 'rock' },
  // The Cagsawa ruins grounds.
  { kind: 'flat', shape: { rect: [CAGSAWA.x - 16, CAGSAWA.z - 16, CAGSAWA.x + 16, CAGSAWA.z + 14] }, h: 0.5, blend: 3, mat: 'grass' },
  // The barangay square.
  { kind: 'flat', shape: { rect: [-22, 112, 22, 136] }, h: 0.6, blend: 3, mat: 'concrete' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (z > LAVA.z0 - 0.5 && z < LAVA.z1 + 0.5 && h < LAVA.y + 0.6) return 'rock';
  if (h < -1.5) return 'mud';
  if (Math.hypot(x - CHURCH_HILL.x, z - CHURCH_HILL.z) < CHURCH_HILL.r) return slope > 0.9 ? 'dirt' : 'grass';
  if (slope > 0.7) return 'dirt';
  // Ash dusting increases toward the volcano.
  const ash = fbm(x * 0.05, z * 0.05, 2, 92) + Math.max(0, -z) * 0.004;
  return ash > 0.62 ? 'gravel' : ash > 0.45 ? 'dryGrass' : 'grass';
}

export const mayonTerrain: TerrainSpec = {
  bounds: [-150, -170, 150, 160],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const mH = (x: number, z: number) => groundY(mayonTerrain, x, z);

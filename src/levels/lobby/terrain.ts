/**
 * Plaza Silip terrain: a small town on gentle hills. The town center (plaza +
 * the building ring) sits on a level shelf; north the land climbs to a raised
 * church platform and wooded hills; east a hill carries the lookout tower;
 * west a river with little rapids separates the town from terraced rice
 * paddies; south the town slopes down past the palengke street to a beach and
 * the sea.
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const SEA_Y = -5.6;
export const RIVER_X = -82;
export const LOOKOUT = { x: 80, z: -78 };

/** Large-scale land shape (no features). */
export function lobbyBase(x: number, z: number) {
  let h = 0;
  if (z < -36) h += Math.pow((-36 - z) / 114, 1.25) * 17; // hills to the north
  if (z > 52) h -= Math.min(1, (z - 52) / 58) * 5; // slope down to the coast
  if (z > 110) h -= (z - 110) * 0.12; // beach into the sea
  const ex = Math.max(0, Math.abs(x) - 62);
  h -= Math.min(2.2, ex * 0.04); // side streets a bit lower than the plaza shelf
  if (x < -85) h += ((-85 - x) / 65) * 6; // rice hills west of the river
  return h;
}

/** Base + gentle noise (what paths sample to follow the land). */
function land(x: number, z: number) {
  const core = Math.max(0, 1 - Math.max(Math.abs(x) / 70, Math.max(z - 50, -30 - z) / 20 + 0.6));
  return lobbyBase(x, z) + fbm(x * 0.035, z * 0.035, 4, 7) * 0.9 * (1 - core);
}

export const riverLine: [number, number][] = [
  [RIVER_X, -152],
  [RIVER_X + 3, -60],
  [RIVER_X - 1, 0],
  [RIVER_X + 1, 60],
  [RIVER_X, 132],
];
/** River bed heights along the river line (land minus 2.4 m). */
const riverBed = riverLine.map(([x, z]) => Math.min(land(x, z), z > 100 ? SEA_Y : 99) - 2.4);
// Rivers only flow downhill (toward the sea at +z): the bed never rises downstream.
for (let i = 1; i < riverBed.length; i++) riverBed[i] = Math.min(riverBed[i], riverBed[i - 1] - 0.3);

/** Rice paddies west of the river: a grid of level fields stepping up the hill. */
export const PADDIES: { x0: number; z0: number; x1: number; z1: number; h: number }[] = [];
for (let i = 0; i < 3; i++)
  for (let j = 0; j < 5; j++) {
    const x0 = -146 + i * 16;
    const z0 = -100 + j * 24;
    const cx = x0 + 7;
    const cz = z0 + 11;
    PADDIES.push({ x0, z0, x1: x0 + 14, z1: z0 + 22, h: Math.round(land(cx, cz) * 4) / 4 });
  }

/** Lookout hilltop height (dome peak) and the leveled pad the tower stands on. */
export const LOOKOUT_TOP = Math.round((land(LOOKOUT.x, LOOKOUT.z) + 9) * 4) / 4;
/** Main-road bridge deck height: both river banks are leveled to it. */
export const BRIDGE_Y = Math.round(Math.max(land(RIVER_X - 14, 46), land(RIVER_X + 14, 46)) * 4) / 4;

const features: Feature[] = [
  // Town shelf (plaza + building ring) is level.
  { kind: 'flat', shape: { rect: [-60, -32, 60, 52] }, h: 0, blend: 14 },
  // Raised church platform (stone retaining wall + stairs are pieces).
  { kind: 'flat', shape: { rect: [-24, -68, 24, -38.6] }, h: 3, blend: 0.6, mat: 'cobble' },
  // Lookout hill with a flat top.
  { kind: 'raise', shape: { circle: [LOOKOUT.x, LOOKOUT.z, 26] }, dh: 9, blend: 6, profile: 'dome' },
  { kind: 'flat', shape: { circle: [LOOKOUT.x, LOOKOUT.z, 7.5] }, h: LOOKOUT_TOP, blend: 4 },
  // Rice paddies.
  ...PADDIES.map((p): Feature => ({ kind: 'flat', shape: { rect: [p.x0, p.z0, p.x1, p.z1] }, h: p.h, blend: 1.6, mat: 'paddy' })),
  // Roads (asphalt), streets (concrete), coastal road (gravel), trails (dirt).
  { kind: 'path', line: [[-150, 46], [150, 46]], width: 9, blend: 3, mat: 'asphalt' },
  { kind: 'path', line: [[-56, 46], [-56, 62], [56, 62], [56, 46]], width: 7, blend: 2.5, mat: 'asphalt' },
  { kind: 'path', line: [[-25, 50], [-25, 104]], width: 7, blend: 2.5, mat: 'concrete' },
  { kind: 'path', line: [[30, 62], [30, 104]], width: 6, blend: 2.5, mat: 'concrete' },
  { kind: 'path', line: [[-100, 104], [104, 104]], width: 6, blend: 2.5, mat: 'gravel' },
  { kind: 'path', line: [[70, 46], [70, -10], [64, -48]], width: 6, blend: 2.5, mat: 'concrete' },
  { kind: 'path', line: [[-56, -26], [-56, 46]], width: 5, blend: 2, mat: 'concrete' },
  { kind: 'path', line: [[56, -26], [56, 46]], width: 5, blend: 2, mat: 'concrete' },
  { kind: 'paint', shape: { line: [[64, -48], [72, -60], [80, -66]], width: 2.6 }, mat: 'dirt' },
  { kind: 'paint', shape: { line: [[-92, 46], [-97, 30], [-97, -10], [-97, -60], [-97, -104]], width: 2.6 }, mat: 'dirt' },
  { kind: 'paint', shape: { circle: [LOOKOUT.x, LOOKOUT.z, 6] }, mat: 'dirt' },
  // Basketball court + school yard + barangay hall plaza (concrete pads).
  { kind: 'flat', shape: { rect: [80, -2, 110, 30] }, h: Math.round(land(95, 14) * 4) / 4, blend: 4, mat: 'concrete' },
  { kind: 'flat', shape: { rect: [76, -40, 92, -16] }, h: Math.round(land(84, -28) * 4) / 4, blend: 4, mat: 'concrete' },
  { kind: 'flat', shape: { rect: [100, 52, 124, 72] }, h: Math.round(land(112, 62) * 4) / 4, blend: 3, mat: 'concrete' },
  // Bridge abutments (level with the deck), then the river.
  { kind: 'flat', shape: { rect: [RIVER_X - 20, 40, RIVER_X - 11, 52] }, h: BRIDGE_Y, blend: 7 },
  { kind: 'flat', shape: { rect: [RIVER_X + 11, 40, RIVER_X + 20, 52] }, h: BRIDGE_Y, blend: 7 },
  // River.
  { kind: 'river', line: riverLine, width: 12, bank: 5, bed: riverBed, mat: 'riverbed' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (h < SEA_Y + 1.6 && z > 96) return h < SEA_Y + 0.4 ? 'wetSand' : 'sand';
  if (slope > 0.75) return 'rock';
  if (slope > 0.45) return 'dirt';
  const n = fbm(x * 0.06, z * 0.06, 3, 21);
  if (z < -90 && n > 0.25) return 'grassDark';
  if (n > 0.42) return 'dryGrass';
  if (n < -0.45) return 'dirt';
  return 'grass';
}

export const lobbyTerrain: TerrainSpec = {
  bounds: [-152, -152, 142, 134],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

/** Ground height at (x, z) exactly as rendered (for placing things on the ground). */
export function lobbyH(x: number, z: number) {
  return groundY(lobbyTerrain, x, z);
}

/** Water surface of the river at z (stepped little rapids). */
export function riverWaterY(z: number) {
  let best = 0;
  let k = 0;
  for (let i = 0; i < riverLine.length - 1; i++) {
    const [, az] = riverLine[i];
    const [, bz] = riverLine[i + 1];
    if (z >= az && z <= bz) {
      best = i;
      k = (z - az) / (bz - az);
      break;
    }
  }
  return riverBed[best] + (riverBed[best + 1] - riverBed[best]) * k + 1.5;
}

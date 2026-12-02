/**
 * Mayon terrain (Daraga/Cagsawa side, during an eruption). South: the barrio
 * on Daang Rizal, with rice paddies to the west. A deep lahar channel (mudflow
 * from the volcano) crosses the land; its bridge was swept away (gap 1), and so
 * was the farm crossing to Mang Tonyo's pasture further west. Between the lahar
 * and a lava flow that buried the road (gap 2): the pasture (west) and an abaca
 * and coconut plantation (east). North of the lava: the Cagsawa ruins, a creek
 * with a bamboo bridge to the pili orchard (east), the lava-rock ATV trail that
 * spirals up Burol Tanawan to the volcano observatory (west), and the church on
 * the hill, the evacuation center, whose stairway lost its middle (gap 3).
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
/** Mang Tonyo's farm crossing over the lahar (its bamboo bridge was swept away). Same width as the main one. */
export const FARM = { x: -60, zS: 86.5, zN: 67.5, y: 0.4 };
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
/** Where Mayon stands right behind the belfry (the classic photo). */
export const PHOTO_SPOT = { x: 40, z: 4 };

/** Daang Rizal: the barrio's W–E road (the jeepney and tricycle route). */
export const ROAD_Z = 106;
/** The palengke east of the square, the school, the livestock corral by the farm crossing. */
export const MARKET = { x0: 28, z0: 112, x1: 58, z1: 130 };
export const SCHOOL = { x: 84, z: 144 };
export const CORRAL = { x: -92, z: 94 };
/** Mang Tonyo's pasture across the lahar (between the lahar and the lava). */
export const PASTURE = { x: -66, z: 46 };
/** Rice paddies west of the barrio (terraced gently down toward the east). */
export const PADDIES = [
  { x0: -136, z0: 114, x1: -118, z1: 131, h: 1.6 },
  { x0: -114, z0: 114, x1: -96, z1: 131, h: 1.2 },
  { x0: -92, z0: 114, x1: -76, z1: 131, h: 0.8 },
  { x0: -136, z0: 135, x1: -118, z1: 152, h: 1.6 },
  { x0: -114, z0: 135, x1: -96, z1: 152, h: 1.2 },
  { x0: -92, z0: 135, x1: -76, z1: 152, h: 0.8 },
];
/** The abaca + coconut plantation on a gentle rise (east, between the lahar and the lava). */
export const PLANTATION = { x: 96, z: 50, r: 34 };
/** A creek from the volcano's foot to the east edge; a bamboo bridge carries the path to the pili orchard. */
export const CREEK_LINE: [number, number][] = [
  [104, -172],
  [104, -110],
  [98, -70],
  [106, -40],
  [154, -28],
];
export const CREEK_BRIDGE = { x: 98.6, z: -70, len: 13 };
export const CREEK_Y = -0.7;
/** Burol Tanawan: the observatory hill, reached by a lava-rock trail that spirals up its side. */
/** A cone (about 30Â°, walkable) whose top is cut flat at `h`; `dh` is the cone's full rise. */
export const TANAW = { x: -96, z: -96, r: 46, dh: 28, h: 21, top: 11 };
const SPIRAL = { a0: 0.35, a1: 0.35 + 5.2, r0: 44, r1: 13 };
export const TRAIL_SPIRAL: [number, number][] = [];
export const TRAIL_SPIRAL_H: number[] = [];
for (let i = 0, n = 20; i <= n; i++) {
  const t = i / n;
  const a = SPIRAL.a0 + (SPIRAL.a1 - SPIRAL.a0) * t;
  const r = SPIRAL.r0 + (SPIRAL.r1 - SPIRAL.r0) * t;
  const x = TANAW.x + Math.cos(a) * r;
  const z = TANAW.z + Math.sin(a) * r;
  TRAIL_SPIRAL.push([x, z]);
  // Follow the cone's surface (a shelf cut across the slope), never above the flat top.
  TRAIL_SPIRAL_H.push(Math.min(TANAW.h - 0.2, land(x, z) + TANAW.dh * (1 - r / TANAW.r)));
}
/** The trail from the road to the foot of the hill (ATV rental at the trailhead). */
export const TRAIL_LINE: [number, number][] = [
  [-4, -2],
  [-26, -10],
  [-46, -28],
  [-54, -56],
  TRAIL_SPIRAL[0],
];
export const ATV_HUT = { x: -22, z: -20 };

function land(x: number, z: number) {
  // The land rises gently toward the volcano (north) with low swells.
  return fbm(x * 0.018, z * 0.018, 3, 91) * 1.8 + 0.4 + Math.max(0, -z - 60) * 0.02;
}

const stairTopZ = stepZ(STEPS - 1) - 0.2;

const features: Feature[] = [
  // Gentle rises: the plantation, coconut hills behind the school, the pili slope.
  { kind: 'raise', shape: { circle: [PLANTATION.x, PLANTATION.z, PLANTATION.r] }, dh: 3.5, blend: 0, profile: 'cone' },
  { kind: 'raise', shape: { circle: [126, 140, 26] }, dh: 5, blend: 0, profile: 'cone' },
  { kind: 'raise', shape: { circle: [130, -110, 30] }, dh: 4, blend: 0, profile: 'cone' },
  // Burol Tanawan (the observatory hill) + its flat top.
  { kind: 'raise', shape: { circle: [TANAW.x, TANAW.z, TANAW.r] }, dh: TANAW.dh, blend: 0, profile: 'cone' },
  { kind: 'flat', shape: { circle: [TANAW.x, TANAW.z, TANAW.top] }, h: TANAW.h, blend: 6, mat: 'gravel' },
  // The lahar channel: steep banks, deep bed.
  { kind: 'river', line: LAHAR_LINE, width: 18, bank: 1, bed: LAHAR_LINE.map(() => -6), mat: 'mud' },
  // The creek (shallow, swimmable) toward the east edge.
  { kind: 'river', line: CREEK_LINE, width: 8, bank: 1, bed: CREEK_LINE.map(() => -2.2), mat: 'riverbed' },
  // Rice paddies (before the roads so the road edges win).
  ...PADDIES.map((p): Feature => ({ kind: 'flat', shape: { rect: [p.x0, p.z0, p.x1, p.z1] }, h: p.h, blend: 1.6, mat: 'paddy' })),
  // Daang Rizal (barrio W–E road) + the main road: barangay → lahar bridge → lava → Cagsawa → church hill.
  { kind: 'path', line: [[-136, ROAD_Z], [136, ROAD_Z]], width: 7, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, 150], [0, CROSSING.zS + 2]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, CROSSING.zN - 2], [0, LAVA.z1 + 1]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, LAVA.z0 - 1], [0, -20], [0, STAIRS_Z0 + 2]], width: 6, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, -8], [CAGSAWA.x - 10, CAGSAWA.z + 8]], width: 3, blend: 1.2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [CROSSING.x - 14, CROSSING.zN - 10, CROSSING.x + 14, CROSSING.zN - 1] }, h: CROSSING.y, blend: 2 },
  { kind: 'flat', shape: { rect: [CROSSING.x - 14, CROSSING.zS + 1, CROSSING.x + 14, CROSSING.zS + 12] }, h: CROSSING.y, blend: 2 },
  // Farm lanes: the pasture lane from the main road, and the corral by the crossing.
  { kind: 'path', line: [[-4, 58], [-40, 56], [PASTURE.x, PASTURE.z + 6], [FARM.x, FARM.zN - 4]], width: 3, blend: 1.2, mat: 'dirt' },
  { kind: 'path', line: [[FARM.x, FARM.zS + 4], [CORRAL.x + 8, CORRAL.z]], width: 3, blend: 1.2, mat: 'dirt' },
  // The farm crossing's banks (same shape and height as the main crossing, so a photo of that bridge
  // fits here) and the corral: after the lanes, so the lanes can't lower them.
  { kind: 'flat', shape: { rect: [FARM.x - 14, FARM.zN - 10, FARM.x + 14, FARM.zN - 1] }, h: FARM.y, blend: 2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [FARM.x - 14, FARM.zS + 1, FARM.x + 14, FARM.zS + 12] }, h: FARM.y, blend: 2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [CORRAL.x - 9, CORRAL.z - 6, CORRAL.x + 9, CORRAL.z + 5] }, h: FARM.y, blend: 2, mat: 'dirt' },
  // Plantation lane (east of the main road, between the lahar and the lava).
  { kind: 'path', line: [[4, 50], [50, 48], [80, 52], [120, 46]], width: 3, blend: 1.2, mat: 'dirt' },
  // The lava flow: a low band of black rock, the lava in it.
  { kind: 'flat', shape: { rect: [-170, LAVA.z0, 170, LAVA.z1] }, h: LAVA.bed, blend: 1.2, mat: 'rock' },
  { kind: 'flat', shape: { rect: [-14, LAVA.z1 + 0.8, 14, LAVA.z1 + 12] }, h: LAVA.roadY, blend: 2 },
  { kind: 'flat', shape: { rect: [-14, LAVA.z0 - 12, 14, LAVA.z0 - 0.8] }, h: LAVA.roadY, blend: 2 },
  // The lava-rock ATV trail: road → foot of Burol Tanawan → spiralling up to the observatory.
  { kind: 'path', line: TRAIL_LINE, width: 4, blend: 1.5, mat: 'gravel' },
  { kind: 'path', line: TRAIL_SPIRAL, width: 4.2, blend: 2, mat: 'gravel', h: TRAIL_SPIRAL_H },
  { kind: 'flat', shape: { rect: [ATV_HUT.x - 7, ATV_HUT.z - 6, ATV_HUT.x + 7, ATV_HUT.z + 5] }, h: 0.8, blend: 2, mat: 'gravel' },
  // Path from Cagsawa east over the creek (bamboo bridge) to the pili orchard.
  { kind: 'path', line: [[CAGSAWA.x + 16, CAGSAWA.z - 4], [70, -46], [CREEK_BRIDGE.x - CREEK_BRIDGE.len / 2 - 1, CREEK_BRIDGE.z]], width: 3, blend: 1.2, mat: 'dirt' },
  { kind: 'path', line: [[CREEK_BRIDGE.x + CREEK_BRIDGE.len / 2 + 1, CREEK_BRIDGE.z], [122, -86], [130, -110]], width: 3, blend: 1.2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [CREEK_BRIDGE.x - CREEK_BRIDGE.len / 2 - 3, CREEK_BRIDGE.z - 2.5, CREEK_BRIDGE.x - CREEK_BRIDGE.len / 2 + 1.5, CREEK_BRIDGE.z + 2.5] }, h: 1.6, blend: 2, mat: 'dirt' },
  { kind: 'flat', shape: { rect: [CREEK_BRIDGE.x + CREEK_BRIDGE.len / 2 - 1.5, CREEK_BRIDGE.z - 2.5, CREEK_BRIDGE.x + CREEK_BRIDGE.len / 2 + 3, CREEK_BRIDGE.z + 2.5] }, h: 1.6, blend: 2, mat: 'dirt' },
  // The church hill: a steep grassy dome with a flat top.
  { kind: 'raise', shape: { circle: [CHURCH_HILL.x, CHURCH_HILL.z, CHURCH_HILL.r] }, dh: TOP_Y - 1, blend: 0, profile: 'dome' },
  { kind: 'flat', shape: { circle: [CHURCH_HILL.x, CHURCH_HILL.z, CHURCH_HILL.top] }, h: TOP_Y, blend: 1, mat: 'cobble' },
  // The stairway's cutting, its landing at the foot, and the pit where the middle collapsed.
  { kind: 'flat', shape: { rect: [STAIRS.x - 7, STAIRS_Z0 - 1, STAIRS.x + 7, STAIRS_Z0 + 9] }, h: STAIRS.footY, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[STAIRS.x, STAIRS_Z0], [STAIRS.x, stairTopZ]], width: STAIRS.w + 1.4, blend: 1, mat: 'rock', h: [STAIRS.footY - 0.1, TOP_Y - 0.4] },
  { kind: 'flat', shape: { rect: [STAIRS.x - 2.4, stepZ(STAIR_GAP.to) - 0.2, STAIRS.x + 2.4, stepZ(STAIR_GAP.from) + 0.2] }, h: STAIRS.footY - 0.6, blend: 0.2, mat: 'rock' },
  // The Cagsawa ruins grounds.
  { kind: 'flat', shape: { rect: [CAGSAWA.x - 16, CAGSAWA.z - 16, CAGSAWA.x + 16, CAGSAWA.z + 14] }, h: 0.5, blend: 3, mat: 'grass' },
  // The barangay square, the palengke, the school grounds.
  { kind: 'flat', shape: { rect: [-22, 112, 22, 136] }, h: 0.6, blend: 3, mat: 'concrete' },
  { kind: 'flat', shape: { rect: [MARKET.x0, MARKET.z0, MARKET.x1, MARKET.z1] }, h: 0.6, blend: 2.5, mat: 'concrete' },
  { kind: 'flat', shape: { rect: [SCHOOL.x - 17, SCHOOL.z - 16, SCHOOL.x + 17, SCHOOL.z + 8] }, h: 0.7, blend: 2.5, mat: 'concrete' },
];

const inTrail = (x: number, z: number) => {
  // A wide band of lava rock around the trail (the old lava field on the volcano side).
  const d = Math.hypot(x - TANAW.x, z - TANAW.z);
  return (x < -14 && x > -70 && z < -4 && z > -70) || (d > TANAW.r - 6 && d < TANAW.r + 10 && z > TANAW.z - 10);
};

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (z > LAVA.z0 - 0.5 && z < LAVA.z1 + 0.5 && h < LAVA.y + 0.6) return 'rock';
  if (h < -1.5) return 'mud';
  if (Math.hypot(x - CHURCH_HILL.x, z - CHURCH_HILL.z) < CHURCH_HILL.r) return slope > 0.9 ? 'dirt' : 'grass';
  if (Math.hypot(x - TANAW.x, z - TANAW.z) < TANAW.r) return slope > 0.85 ? 'rock' : fbm(x * 0.08, z * 0.08, 2, 93) > 0.55 ? 'rock' : 'dryGrass';
  if (inTrail(x, z) && fbm(x * 0.07, z * 0.07, 2, 94) > 0.35) return 'rock';
  if (slope > 0.7) return 'dirt';
  // Grey lahar sand along both banks of the channel.
  if (z > 55 && z < 100 && h < 0.2) return 'gravel';
  if (Math.hypot(x - PLANTATION.x, z - PLANTATION.z) < PLANTATION.r) return 'grassDark';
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

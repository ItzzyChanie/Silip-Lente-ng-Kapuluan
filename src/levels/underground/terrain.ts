/**
 * Underground River terrain (Sabang, Puerto Princesa). South: Sabang town on
 * the coast. The Sabang river mouth (strong current) cuts the town off; its
 * pier is broken (gap 1). Beyond, a mangrove swamp (swimmable) below a karst
 * shelf: the elevated mangrove boardwalk climbs to it, missing its middle
 * (gap 2). A jungle trail crosses the shelf and drops to the lagoon at the foot
 * of the karst massif, where Mang Islaw's bangka enters the cave. The cave
 * interior (tunnel, balete chamber, portal room) is built from rock pieces in a
 * pit cut into the massif; inside, the footbridge over a fissure is gap 3.
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const SHELF_Y = 4.8;
/** Sabang river mouth (W→E, strong current) and the pier across it. */
export const RIVER = { z0: 122, z1: 139, y: -0.6 };
export const PIER = { x: 10, y: 1.6, w: 3, z0: 112.5, z1: 147, gap0: 126, gap1: 134 };
/** The mangrove swamp and its elevated boardwalk up to the shelf. */
export const SWAMP = { z0: 92, z1: 112, y: 0, bed: -2.2 };
export const BOARDWALK = { x: -10, y: 1.4, w: 2.2, z0: 97, z1: 113, gap0: 101, gap1: 109 };
export const BW_STAIRS = { n: 11, rise: (SHELF_Y - 1.4) / 11, run: 0.38 };
/** The lagoon at the cave mouth and Islaw's dock. */
export const LAGOON = { x0: -30, x1: 30, z0: 14, z1: 40, y: -0.3 };
export const DOCK = { x: 0, z: 42, y: 0.2 };
/** Inside the cave: the chamber's fissure and its footbridge (gap 3). */
export const FISSURE = { x0: -20, x1: 22, z0: -82, z1: -76, y: -2 };
export const FOOTBRIDGE = { x: 0, w: 3.2 };

/** The cave interior (rock-built) sits in these pits. */
const PITS: [number, number, number, number][] = [
  [-19, -72, 7, 14],
  [-60, -107, 24, -65],
  [-8, -125, 8, -105],
];

function land(x: number, z: number) {
  return fbm(x * 0.03, z * 0.03, 3, 101) * 1.2 + 1.0;
}

const features: Feature[] = [
  // The karst massif (north) and the towers flanking the lagoon.
  { kind: 'flat', shape: { rect: [-130, -140, 130, 14] }, h: 18, blend: 1 },
  { kind: 'flat', shape: { rect: [-130, 14, -31, 46] }, h: 14, blend: 1.5 },
  { kind: 'flat', shape: { rect: [31, 14, 130, 46] }, h: 14, blend: 1.5 },
  ...PITS.map(([x0, z0, x1, z1]): Feature => ({ kind: 'flat', shape: { rect: [x0, z0, x1, z1] }, h: -4, blend: 0.3, mat: 'rock' })),
  // The lagoon and the dock's shore.
  { kind: 'flat', shape: { rect: [LAGOON.x0, LAGOON.z0, LAGOON.x1, LAGOON.z1] }, h: -3, blend: 1, mat: 'riverbed' },
  { kind: 'flat', shape: { rect: [DOCK.x - 8, DOCK.z - 1.5, DOCK.x + 8, DOCK.z + 6] }, h: DOCK.y, blend: 2, mat: 'sand' },
  // The karst shelf (jungle) and the trail's ramp down to the dock.
  { kind: 'flat', shape: { rect: [-130, 48, 130, 91] }, h: SHELF_Y, blend: 0.8 },
  { kind: 'path', line: [[0, 66], [0, DOCK.z + 4]], width: 5, blend: 1.2, mat: 'dirt', h: [SHELF_Y, DOCK.y + 0.1] },
  { kind: 'path', line: [[BOARDWALK.x, 88], [-6, 78], [0, 66]], width: 3.4, blend: 1.2, mat: 'dirt', h: [SHELF_Y, SHELF_Y, SHELF_Y] },
  // The mangrove swamp.
  { kind: 'flat', shape: { rect: [-130, SWAMP.z0, 130, SWAMP.z1] }, h: SWAMP.bed, blend: 1, mat: 'mud' },
  // The Sabang river mouth.
  { kind: 'river', line: [[-130, 130], [0, 130], [130, 131]], width: 14, bank: 1, bed: [-3.5, -3.5, -3.5], mat: 'riverbed' },
  // Paths in town and on the strip between the river and the swamp.
  { kind: 'path', line: [[-60, 162], [60, 162]], width: 6, blend: 1.5, mat: 'concrete' },
  { kind: 'path', line: [[PIER.x, 170], [PIER.x, PIER.z1]], width: 4, blend: 1.2, mat: 'concrete' },
  { kind: 'path', line: [[PIER.x, PIER.z0], [BOARDWALK.x, 117]], width: 3, blend: 1, mat: 'dirt' },
  // Level landings at both ends of the pier and at the boardwalk.
  { kind: 'flat', shape: { rect: [PIER.x - 10, PIER.z0, PIER.x + 10, RIVER.z0 - 0.5] }, h: 1.0, blend: 1 },
  { kind: 'flat', shape: { rect: [PIER.x - 10, RIVER.z1 + 0.5, PIER.x + 10, PIER.z1] }, h: 1.0, blend: 1.5 },
  { kind: 'flat', shape: { rect: [BOARDWALK.x - 6, SWAMP.z1 + 0.5, BOARDWALK.x + 6, RIVER.z0 - 0.5] }, h: 1.0, blend: 1 },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (z < 14 || h > 12) return 'rock';
  if (h < -1) return z > SWAMP.z0 - 1 && z < SWAMP.z1 + 1 ? 'mud' : 'riverbed';
  if (z > 145 && z < 152 && Math.abs(x) > 40) return 'sand';
  if (slope > 0.8) return 'rock';
  if (z > 46 && z < 92) return fbm(x * 0.1, z * 0.1, 2, 102) > 0.3 ? 'grassDark' : 'dirt';
  return fbm(x * 0.05, z * 0.05, 2, 103) > 0.5 ? 'grassDark' : 'grass';
}

export const undergroundTerrain: TerrainSpec = {
  bounds: [-120, -135, 120, 190],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const uH = (x: number, z: number) => groundY(undergroundTerrain, x, z);

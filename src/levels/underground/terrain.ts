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
// Give the stair a long enough run to overlap the shelf at its upper end.
export const BW_STAIRS = { n: 11, rise: (SHELF_Y - 1.4) / 11, run: 0.62 };
/** The lagoon at the cave mouth and Islaw's dock. */
export const LAGOON = { x0: -30, x1: 30, z0: 14, z1: 40, y: -0.3 };
export const DOCK = { x: 0, z: 42, y: 0.2 };
/** Inside the cave: the chamber's fissure and its footbridge (gap 3). */
export const FISSURE = { x0: -20, x1: 22, z0: -82, z1: -76, y: -0.7 };
export const FOOTBRIDGE = { x: 0, w: 3.2 };

/**
 * The dark Silid ng Katedral, west of the firefly grotto: an entry landing, a 30 m chasm of black
 * water crossed only by Diwata stones (lit by Flash photos), and the far landing with the Katedral.
 */
/** Water levels in the cave stay above the scenery sea plane (−0.8), which runs under the whole map. */
export const KATEDRAL = { x0: -104, x1: -60, z0: -101, z1: -67, entryX: -66, farX: -97.4, stoneZ: -84, water: -0.65 };
/** Diwata stones across the chasm (3.5 m apart: one Flash photo lights ~13 m of them). */
export const KATEDRAL_STONES: [number, number, number][] = Array.from({ length: 9 }, (_, i) => [KATEDRAL.entryX - 1.7 - i * 3.5, -0.2, KATEDRAL.stoneZ]);
/** Bato ng Unggoy: the karst pillar beside the trail where the cheeky macaque sits. */
export const MONKEY_ROCK = { x: -13, z: 60, h: 6.5 };
/** Sabang beach: east of the pier the town slopes down into the sea. */
export const BEACH = { x0: 60, x1: 110, z0: 141, z1: 151, drop: 4.2 };
export const SEA_Y = -0.8;

/** The cave interior (rock-built) sits in these pits. */
const PITS: [number, number, number, number][] = [
  [-19, -72, 7, 14],
  [-60, -107, 24, -65],
  [-8, -125, 8, -105],
  [-106, -103, -58, -65],
];
const inPit = (x: number, z: number, m: number) => PITS.some(([x0, z0, x1, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function land(x: number, z: number) {
  const h = fbm(x * 0.03, z * 0.03, 3, 101) * 1.2 + 1.0;
  // The beach east of town drops into the sea.
  return h - BEACH.drop * smooth(BEACH.x0, BEACH.x1, x) * smooth(BEACH.z0, BEACH.z1, z);
}

/** Karst pinnacles (cones) on the massif and the lagoon's flank towers: [x, z, r, h]. Deterministic. */
export const PINNACLES: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  let seed = 6061;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let tries = 0; tries < 3000 && out.length < 46; tries++) {
    const x = -114 + rnd() * 228;
    const z = -132 + rnd() * 176;
    const r = 5 + rnd() * 8;
    const h = 7 + rnd() * 20;
    if (z > 8 && z < 14) continue; // the massif's south face stays a cliff line
    if (z >= 14 && (Math.abs(x) < 36 + r || z > 44 - r * 0.5)) continue; // flank towers only, clear of the lagoon/trail
    if (z < 14 && Math.abs(x) < 34 && z > -4) continue; // above the cave mouth
    if (inPit(x, z, r + 3)) continue;
    if (out.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < (pr + r) * 0.7)) continue;
    out.push([x, z, r, h]);
  }
  return out;
})();

const features: Feature[] = [
  // The karst massif (north) and the towers flanking the lagoon.
  { kind: 'flat', shape: { rect: [-130, -140, 130, 14] }, h: 18, blend: 1 },
  { kind: 'flat', shape: { rect: [-130, 14, -31, 46] }, h: 14, blend: 1.5 },
  { kind: 'flat', shape: { rect: [31, 14, 130, 46] }, h: 14, blend: 1.5 },
  // Jagged pinnacles on top (before the pits, which cut through them).
  ...PINNACLES.map(([x, z, r, h]): Feature => ({ kind: 'raise', shape: { circle: [x, z, r] }, dh: h, blend: 0, profile: 'cone' })),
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
  if (x > BEACH.x0 - 4 && z > BEACH.z0 - 1) return h < SEA_Y + 0.5 ? 'wetSand' : 'sand';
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

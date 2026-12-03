/**
 * Boracay terrain (White Beach, present day). The sea is north (−Z). East: a
 * beach resort (the start), cut off from White Beach by a rocky ridge that
 * runs out into the sea; the resort's cliff deck around its tip is broken
 * (gap 1). White Beach in the middle: the sandbar to Willy's Rock appears at
 * low tide, but a channel washed out the stone path's middle (gap 2). West: a
 * mesa-like hill with the viewpoint, reached by a trail cut into its side
 * that crosses a gully on a missing plank bridge (gap 3).
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const SEA = { y: 0.35, yLow: -1.0, floor: -2.5 };
/** The ridge between the resort and White Beach. */
export const RIDGE = { x0: 28, x1: 40, z0: -24, h: 10 };
/** The resort's cliff deck around the ridge's tip. */
export const DECK = { y: 2.2, w: 2.4, xE: 43.5, xW: 24.5, zN: -28, zS: 8, gap0: 29, gap1: 39 };
/** The viewpoint hill and its trail (cut into the hill, toward −X). */
export const HILL = { x0: -140, x1: -74, z0: 30, z1: 125, h: 18 };
export const TRAIL = { z: 70, w: 4, xs: [-70, -90, -106, -134], hs: [1.4, 9, 9, 18] };
export const GULLY = { x0: -101, x1: -95 };
export const trailY = (x: number) => {
  const { xs, hs } = TRAIL;
  for (let i = 0; i < xs.length - 1; i++) {
    if (x <= xs[i] && x >= xs[i + 1]) return hs[i] + ((xs[i] - x) / (xs[i] - xs[i + 1])) * (hs[i + 1] - hs[i]);
  }
  return x > xs[0] ? hs[0] : hs[hs.length - 1];
};

/** The beachfront row of resorts (fronts on z = ROW_Z − 4), the market alley inland between two of them. */
export const ROW_Z = 60;
export const ALLEY = { x: -8, z0: 67, z1: 108 };
/** The quiet shell beach at the west end, under the viewpoint hill; tide pools in its shallows. */
export const PUKA = { x0: -136, x1: -78 };

/** Dry land never dips below this (the high-tide sea is a plane everywhere; land under it would show water). */
export const BEACH_Y = 0.6;
/** How much the lifeguard tower (absolute coordinates) is raised with the beach, so its photo still fits the notch. */
export const TOWER_LIFT = BEACH_Y;

function land(x: number, z: number) {
  // Sea floor in the north, rising to just above high tide at the shoreline (z = 12), the beach, the land inland.
  if (z < 4) return SEA.floor;
  if (z < 12) return SEA.floor + ((z - 4) / 8) * (SEA.y + 0.1 - SEA.floor);
  const edge = SEA.y + 0.1 + Math.min(1, (z - 12) / 2) * (BEACH_Y - SEA.y - 0.1);
  return edge + Math.max(0, z - 34) * 0.02 + (fbm(x * 0.04, z * 0.04, 2, 111) + 1) * 0.3 * Math.min(1, (z - 12) / 6);
}

const features: Feature[] = [
  // Paths first (flats after them keep their own heights).
  { kind: 'path', line: [[-60, 46], [26, 46]], width: 4, blend: 1.2, mat: 'sand' },
  { kind: 'path', line: [[48, 40], [120, 40]], width: 4, blend: 1.2, mat: 'cobble' },
  { kind: 'path', line: [[-60, 46], [TRAIL.xs[0], TRAIL.z]], width: 3.4, blend: 1.2, mat: 'dirt' },
  // The market alley inland, and the sand path west to the shell beach.
  { kind: 'path', line: [[ALLEY.x, 46], [ALLEY.x, ALLEY.z1]], width: 4.4, blend: 1.2, mat: 'adoquin' },
  // Low dunes behind the beach.
  ...([[-50, 40, 6, 1.1], [-36, 42, 5, 0.9], [2, 41, 6, 1.2], [20, 40, 5, 1], [-100, 27, 7, 1.2], [-122, 26, 6, 1]] as const).map(([x, z, r, h]): Feature => ({ kind: 'raise', shape: { circle: [x, z, r] }, dh: h, blend: 0, profile: 'cone', mat: 'sand' })),
  // The beach flat at 0 by the tower and the sandbar's start.
  { kind: 'flat', shape: { rect: [-60, 14.5, 26, 34] }, h: BEACH_Y, blend: 2.5, mat: 'sand' },
  { kind: 'flat', shape: { rect: [42, 14.5, 135, 26] }, h: BEACH_Y, blend: 2.5, mat: 'sand' },
  // The ridge (rock, forest on top).
  { kind: 'flat', shape: { rect: [RIDGE.x0, RIDGE.z0, RIDGE.x1, 135] }, h: RIDGE.h, blend: 0.6 },
  // The viewpoint hill, its trail cut into it, and the gully across the trail.
  { kind: 'flat', shape: { rect: [HILL.x0, HILL.z0, HILL.x1, HILL.z1] }, h: HILL.h, blend: 0.8 },
  { kind: 'path', line: TRAIL.xs.map((x): [number, number] => [x, TRAIL.z]), width: TRAIL.w, blend: 0.6, mat: 'dirt', h: TRAIL.hs },
  { kind: 'flat', shape: { rect: [GULLY.x0, TRAIL.z - TRAIL.w / 2 - 0.8, GULLY.x1, TRAIL.z + TRAIL.w / 2 + 0.8] }, h: BEACH_Y, blend: 0.2, mat: 'rock' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (h < -0.6) return 'wetSand';
  if (slope > 0.8) return 'rock';
  if (h > 8) return fbm(x * 0.08, z * 0.08, 2, 112) > 0.2 ? 'grassDark' : 'grass';
  if (z < 36) return h < 0.3 && z < 13 ? 'wetSand' : 'sand';
  return fbm(x * 0.06, z * 0.06, 2, 113) > 0.45 ? 'grassDark' : 'grass';
}

export const boracayTerrain: TerrainSpec = {
  bounds: [-140, -90, 140, 135],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const bH = (x: number, z: number) => groundY(boracayTerrain, x, z);

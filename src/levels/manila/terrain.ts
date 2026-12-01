/**
 * Manila terrain (finale). The Pasig river crosses the city W→E between stone
 * quay walls. North bank: Binondo-like streets, the jeepney terminal, and the
 * Pasig Esplanade (a riverside promenade below the street, missing a section:
 * gap 1). Jones Bridge carries the avenue south (its middle span is gone:
 * gap 2). South: the avenue under the light-rail viaduct (missing a segment:
 * side gap) to Plaza Liwanag and the city museum, whose entrance staircase is
 * broken (gap 3).
 */
import { type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const RIVER = { z0: -22, z1: 26, y: -5, bed: -7 };
/** The esplanade: a promenade deck along the north quay, below the street. */
export const ESPLANADE = { y: -2.4, z0: 20, z1: 25.6, x0: -124, x1: -12, gap0: -62, gap1: -50 };
export const ESP_STAIRS = { n: 8, x0: -12, run: 0.42 };
/** Jones Bridge (deck at street level), its missing middle span. */
export const BRIDGE = { x: 0, w: 10, gap0: -6, gap1: 8 };
/** The light-rail viaduct over the south avenue. */
export const LRT = { x: 24, y: 7, z0: -28, z1: -150, gap0: -62, gap1: -50, stationZ: -100 };
/** Plaza Liwanag and the museum's entrance staircase (toward −Z). */
export const PLAZA = { z0: -122, z1: -150 };
export const MUSEUM = { stairsZ0: -150.5, w: 10, stepH: 0.3, stepD: 0.5, steps: 17, terraceY: 5.1, gap0: 6, gap1: 11 };
export const museumStepZ = (i: number) => MUSEUM.stairsZ0 - (i + 0.5) * MUSEUM.stepD;

const features: Feature[] = [
  { kind: 'path', line: [[0, 140], [0, RIVER.z1 + 1]], width: 10, blend: 0.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, RIVER.z0 - 1], [0, PLAZA.z0]], width: 10, blend: 0.5, mat: 'asphalt' },
  { kind: 'path', line: [[-150, 60], [150, 60]], width: 8, blend: 0.5, mat: 'asphalt' },
  { kind: 'path', line: [[-150, -70], [150, -70]], width: 8, blend: 0.5, mat: 'asphalt' },
  { kind: 'paint', shape: { rect: [-34, PLAZA.z1 - 6, 34, PLAZA.z0] }, mat: 'adoquin' },
  { kind: 'paint', shape: { rect: [-150, RIVER.z1, 150, RIVER.z1 + 6] }, mat: 'cobble' },
  { kind: 'paint', shape: { rect: [-150, RIVER.z0 - 6, 150, RIVER.z0] }, mat: 'cobble' },
  // The Pasig: a deep channel between vertical quay walls (pieces).
  { kind: 'flat', shape: { rect: [-160, RIVER.z0, 160, RIVER.z1] }, h: RIVER.bed, blend: 0.2, mat: 'riverbed' },
];

function paint(_x: number, _z: number, h: number): GroundId {
  if (h < -1) return 'riverbed';
  return 'concrete';
}

export const manilaTerrain: TerrainSpec = {
  bounds: [-150, -195, 150, 140],
  cell: 1.25,
  tile: 32,
  base: () => 0,
  features,
  paint,
};

export const mH = (x: number, z: number) => groundY(manilaTerrain, x, z);

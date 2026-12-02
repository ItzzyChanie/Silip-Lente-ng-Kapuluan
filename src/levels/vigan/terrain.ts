/**
 * Vigan terrain (present day). South: farmland and the Govantes river (fast
 * current) crossed by the kalesa bridge (missing: gap 1). Calle Crisologo runs
 * north from the river between two enclosed blocks of bahay na bato; a stretch
 * of it is torn out over a void (gap 2). North: Plaza Salcedo, the cathedral,
 * Plaza Burgos, the Pagburnayan and Bantay hill (a cliff-sided mesa) with its
 * bell tower, reached by a long stairway (missing its middle: gap 3).
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const WATER_Y = -1.3;
/** River (west → east), the town's south edge. */
export const RIVER_LINE: [number, number][] = [
  [-170, 74],
  [-80, 70],
  [0, 70],
  [80, 72],
  [170, 69],
];
/** Calle Crisologo: x ∈ [-4.5, 4.5], from the river bank north to the plaza road. */
export const CRISOLOGO = { x0: -4.5, x1: 4.5, z0: -38, z1: 56 };
/** The torn-out stretch of the street (gap 2). */
export const STREET_GAP = { z0: -2, z1: 10 };
/** Bantay hill: a mesa with cliffs; its top is at HILL_TOP. */
export const HILL = { x: 45, z: -162, r: 18 };
export const HILL_TOP = 16;
/** The stairway up the hill (from its foot on the plaza side to the mesa edge). */
export const STAIRS = { x: 45, z0: -111, w: 4.4, stepH: 0.32, stepD: 0.62 };

/** Irrigation: the canal that cuts the tobacco fields off (its bridge is gone) and a dry farm ditch with an intact one. */
export const CANAL = { x: -92, z0: 86, z1: 170, w: 6, y: -0.8, crossZ: 110, gateZ: 86 };
export const DITCH = { x: 30, z0: 90, z1: 135, w: 4, y: -0.5, crossZ: 110 };

function land(x: number, z: number) {
  let h = fbm(x * 0.03, z * 0.03, 3, 61) * 0.6;
  if (z > 84) h += 0.4 + fbm(x * 0.02, z * 0.02, 2, 62) * 1.2; // farmland south of the river rolls a little
  if (x > 100 || x < -120) h += (Math.abs(x) - 100) * 0.03; // low hills at the far edges
  return h;
}

const features: Feature[] = [
  // The river (fast current: no swimming across).
  { kind: 'river', line: RIVER_LINE, width: 22, bank: 4, bed: RIVER_LINE.map(() => -4.5), mat: 'riverbed' },
  // Town ground: flat streets and plazas.
  { kind: 'flat', shape: { rect: [-50, -40, 50, 58] }, h: 0.05, blend: 2, mat: 'cobble' },
  { kind: 'flat', shape: { rect: [CRISOLOGO.x0, STREET_GAP.z0, CRISOLOGO.x1, STREET_GAP.z1] }, h: -40, blend: 0.25, mat: 'rock' },
  { kind: 'flat', shape: { rect: [-34, -76, 34, -44] }, h: 0.35, blend: 1, mat: 'adoquin' }, // Plaza Salcedo
  { kind: 'flat', shape: { rect: [-112, -76, -80, -50] }, h: 0.3, blend: 1, mat: 'adoquin' }, // Plaza Burgos
  { kind: 'path', line: [[-120, -40], [120, -40]], width: 7, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[-120, -78], [120, -78]], width: 7, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[-70, -40], [-70, -78]], width: 7, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[70, -40], [70, -78]], width: 7, blend: 1.5, mat: 'asphalt' },
  { kind: 'path', line: [[0, 140], [0, 84]], width: 7, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[-90, 110], [90, 110]], width: 6, blend: 1.5, mat: 'dirt' },
  { kind: 'path', line: [[-90, -40], [-90, 40]], width: 5, blend: 1.5, mat: 'dirt' }, // to the Pagburnayan
  { kind: 'path', line: [[80, -40], [80, 30]], width: 5, blend: 1.5, mat: 'adoquin' }, // to the mansion
  // Bantay hill: a mesa with cliffs all round (the stairway is the only way up).
  { kind: 'flat', shape: { circle: [HILL.x, HILL.z, HILL.r] }, h: HILL_TOP, blend: 3, mat: 'grassDark' },
  // Irrigation canal (fast water) and a farm ditch.
  { kind: 'river', line: [[CANAL.x, CANAL.z0], [CANAL.x, CANAL.z1]], width: CANAL.w, bank: 0.6, bed: [-2.6, -2.6], mat: 'riverbed' },
  { kind: 'river', line: [[DITCH.x, DITCH.z0], [DITCH.x, DITCH.z1]], width: DITCH.w, bank: 0.5, bed: [-1.4, -1.4], mat: 'dirt' },
  // Rice paddies south of the river.
  { kind: 'paint', shape: { rect: [-150, 116, -20, 160] }, mat: 'paddy' },
  { kind: 'paint', shape: { rect: [20, 116, 150, 160] }, mat: 'paddy' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (slope > 1.2) return 'rock';
  if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.r + 4) return slope > 0.6 ? 'rock' : 'grassDark';
  if (z > 60 && z < 84 && h < 0) return h < WATER_Y + 0.4 ? 'wetSand' : 'dirt';
  if (x < -76 && x > -110 && z > -30 && z < 30) return 'dirt'; // the pottery yard
  if (slope > 0.5) return 'dirt';
  return fbm(x * 0.05, z * 0.05, 3, 63) > 0.35 ? 'dryGrass' : 'grass';
}

export const viganTerrain: TerrainSpec = {
  bounds: [-160, -200, 160, 170],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const vH = (x: number, z: number) => groundY(viganTerrain, x, z);

/** Water surface along the river. */
export const riverSurface = () => WATER_Y;

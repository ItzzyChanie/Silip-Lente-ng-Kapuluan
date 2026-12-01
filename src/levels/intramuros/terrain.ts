/**
 * Intramuros terrain (1880s). The walled city (x∈[-100,100], z∈[-98,80]) is
 * a gently uneven cobbled town with a raised Plaza de Roma; Fort Santiago's
 * courtyard fills the north-west corner. Outside: a stone-lined moat on the
 * south, east and west (10 m wide at the Puerta Real), the Pasig River to the
 * north, the Bagumbayan field south of the walls and a beach into Manila Bay
 * west of the moat.
 */
import { fbm, type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

export const WATER_Y = -1.2;
/** South moat: z∈[90,100] (the poster's drawbridge spans exactly this). */
export const MOAT_S = { z0: 90, z1: 100 };
/** Fort Santiago moat (in front of the fort gate). */
export const MOAT_F = { x0: -76, x1: -54, z0: -97.5, z1: -90.5 };

function land(x: number, z: number) {
  let h = fbm(x * 0.04, z * 0.04, 3, 41) * 0.22; // uneven old cobbles
  if (x < -128) h -= (-128 - x) * 0.11; // beach down into the bay
  if (z > 100) h += fbm(x * 0.02, z * 0.02, 3, 43) * 0.6; // Bagumbayan field
  return h;
}

const features: Feature[] = [
  // Moats (sharp-edged; stone revetments are pieces).
  { kind: 'flat', shape: { rect: [-120, MOAT_S.z0, 120, MOAT_S.z1] }, h: -3.5, blend: 0.7, mat: 'mud' },
  { kind: 'flat', shape: { rect: [110, -118, 120, 100] }, h: -3.5, blend: 0.7, mat: 'mud' },
  { kind: 'flat', shape: { rect: [-120, -98, -110, 100] }, h: -3.5, blend: 0.7, mat: 'mud' },
  // Fort Santiago's own moat in front of its gate (its bridge is missing: a gap).
  { kind: 'flat', shape: { rect: [-76, -97.5, -54, -90.5] }, h: -3.5, blend: 0.6, mat: 'mud' },
  // The Pasig River along the north.
  { kind: 'flat', shape: { rect: [-178, -182, 168, -154] }, h: -4.5, blend: 3, mat: 'riverbed' },
  // Plaza de Roma (raised half a meter) + the cathedral's atrio.
  { kind: 'flat', shape: { rect: [-20, -36, 20, -5] }, h: 0.5, blend: 0.7, mat: 'adoquin' },
  // Streets.
  { kind: 'path', line: [[0, 88], [0, -5]], width: 8, blend: 1, mat: 'adoquin', h: [0, 0] },
  { kind: 'path', line: [[-100, 12], [100, 12]], width: 7, blend: 1, mat: 'adoquin', h: [0, 0] },
  { kind: 'path', line: [[-65, -89], [-65, 80]], width: 6, blend: 1, mat: 'adoquin', h: [0, 0] },
  { kind: 'path', line: [[48, -98], [48, 80]], width: 6, blend: 1, mat: 'adoquin', h: [0, 0] },
  { kind: 'path', line: [[-100, -48], [100, -48]], width: 6, blend: 1, mat: 'adoquin', h: [0, 0] },
  { kind: 'path', line: [[-100, 70], [100, 70]], width: 5, blend: 1, mat: 'adoquin', h: [0, 0] },
  // Plaza San Luis + the Casa Manila courtyard: gardens.
  { kind: 'paint', shape: { rect: [14, 22, 36, 38] }, mat: 'grass' },
  // Fort Santiago courtyard: grass with a stone walk where Rizal's footsteps run.
  { kind: 'paint', shape: { rect: [-100, -142, -38, -104] }, mat: 'grassDark' },
  { kind: 'paint', shape: { line: [[-60, -118], [-65, -104]], width: 3 }, mat: 'adoquin' },
  // Road from Bagumbayan to the Puerta Real.
  { kind: 'path', line: [[0, 142], [0, 104]], width: 7, blend: 1.5, mat: 'dirt' },
];

function paint(x: number, z: number, h: number, slope: number): GroundId {
  if (x < -124 && z > -150) return h < WATER_Y + 0.3 ? 'wetSand' : 'sand';
  if (z > 100 || (x < -110 || x > 110)) return slope > 0.6 ? 'dirt' : fbm(x * 0.05, z * 0.05, 3, 44) > 0.35 ? 'dryGrass' : 'grass';
  // Inside the walls: worn cobbles with patches of grass near the walls.
  const edge = Math.min(100 - Math.abs(x), z < -90 ? 99 : 80 - z, z + 98);
  if (edge < 6 && fbm(x * 0.1, z * 0.1, 2, 45) > 0.1) return 'grass';
  return 'cobble';
}

export const intramurosTerrain: TerrainSpec = {
  bounds: [-178, -182, 168, 142],
  cell: 1.25,
  tile: 32,
  base: land,
  features,
  paint,
};

export const iH = (x: number, z: number) => groundY(intramurosTerrain, x, z);

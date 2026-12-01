/**
 * One sampled grid per terrain spec, shared by the terrain mesh, the decor
 * scatter and level code that places things "on the ground". Heights are read
 * bilinearly from the same grid the mesh is built from, so props never float
 * or sink.
 */
import type { GroundId, TerrainSpec } from './heightfield';
import { sampleGrid } from './terrainPieces';

export type TerrainGrid = ReturnType<typeof sampleGrid>;

const cache = new WeakMap<TerrainSpec, TerrainGrid>();

export function terrainGrid(spec: TerrainSpec): TerrainGrid {
  let g = cache.get(spec);
  if (!g) {
    g = sampleGrid(spec);
    cache.set(spec, g);
  }
  return g;
}

function cellOf(g: TerrainGrid, x: number, z: number) {
  const fx = Math.min(g.nx - 1.0001, Math.max(0, (x - g.x0) / g.cell));
  const fz = Math.min(g.nz - 1.0001, Math.max(0, (z - g.z0) / g.cell));
  const i = Math.floor(fx);
  const j = Math.floor(fz);
  return { i, j, u: fx - i, v: fz - j };
}

/** Ground height exactly as the terrain mesh renders it (triangle-accurate). */
export function gridHeight(g: TerrainGrid, x: number, z: number) {
  const { i, j, u, v } = cellOf(g, x, z);
  const k = j * g.nx + i;
  const h00 = g.h[k];
  const h10 = g.h[k + 1];
  const h01 = g.h[k + g.nx];
  const h11 = g.h[k + g.nx + 1];
  // Same diagonal split as terrainPieces.
  if ((i + j) % 2 === 0) {
    return v >= u ? h00 + (h11 - h01) * u + (h01 - h00) * v : h00 + (h10 - h00) * u + (h11 - h10) * v;
  }
  return u + v <= 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
}

export function gridGround(g: TerrainGrid, x: number, z: number): GroundId {
  const { i, j, u, v } = cellOf(g, x, z);
  return g.g[(j + Math.round(v)) * g.nx + i + Math.round(u)] ?? 'grass';
}

export function gridSlope(g: TerrainGrid, x: number, z: number) {
  const e = g.cell;
  return Math.hypot(gridHeight(g, x + e, z) - gridHeight(g, x - e, z), gridHeight(g, x, z + e) - gridHeight(g, x, z - e)) / (2 * e);
}

/** Convenience for level code: height of the ground at (x, z). */
export function groundY(spec: TerrainSpec, x: number, z: number) {
  return gridHeight(terrainGrid(spec), x, z);
}

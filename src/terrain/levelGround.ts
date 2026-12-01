/** Ground height function for a level: its terrain if it has one, else flat y = 0. */
import type { LevelDef } from '@/levels/types';
import { gridHeight, terrainGrid } from './terrainCache';

const cache = new WeakMap<LevelDef, (x: number, z: number) => number>();

export function levelGround(level: LevelDef) {
  let f = cache.get(level);
  if (!f) {
    const spec = level.terrain;
    if (spec) {
      const grid = terrainGrid(spec);
      f = (x, z) => gridHeight(grid, x, z);
    } else f = () => 0;
    cache.set(level, f);
  }
  return f;
}

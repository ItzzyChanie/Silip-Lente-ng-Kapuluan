/**
 * Map (M) state: the top-down picture of the current level, explored cells
 * (for showing collectibles you've been near) and visited viewpoints (fast
 * travel targets). Reset per level.
 */
import { create } from 'zustand';

export const CELL = 24;

interface MapState {
  levelId: string;
  /** Top-down render (data URL) and the world rectangle it covers [x0, z0, x1, z1]. */
  image: string | null;
  bounds: [number, number, number, number];
  visited: Set<string>;
  viewpoints: Set<string>;
  /** Landmark preview pictures (place id → data URL). */
  thumbs: Record<string, string>;
}

export const useMap = create<MapState>()(() => ({ levelId: '', image: null, bounds: [-100, -100, 100, 100], visited: new Set(), viewpoints: new Set(), thumbs: {} }));

export function resetMap(levelId: string) {
  if (useMap.getState().levelId === levelId) return;
  useMap.setState({ levelId, image: null, visited: new Set(), viewpoints: new Set(), thumbs: {} });
}

export const cellKey = (x: number, z: number) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;

export function markVisited(x: number, z: number) {
  const s = useMap.getState();
  const k = cellKey(x, z);
  if (!s.visited.has(k)) s.visited.add(k);
}

export function explored(x: number, z: number) {
  const v = useMap.getState().visited;
  const cx = Math.floor(x / CELL);
  const cz = Math.floor(z / CELL);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (v.has(`${cx + dx},${cz + dz}`)) return true;
  return false;
}

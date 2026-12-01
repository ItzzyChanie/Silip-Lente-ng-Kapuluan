/**
 * Water volumes the player can swim in (rivers, moats, the sea, lagoons).
 * Levels register them (LevelHazards from `fluids`, scenery seas...). The
 * player controller asks for the surface under a point.
 */
export interface WaterVolume {
  min: [number, number];
  max: [number, number];
  /** Current surface height (tides move it). */
  surface: () => number;
  /** False: strong current / deep sea — no swimming, back to safe ground. */
  swim: boolean;
  /** Bottom of the water (to keep divers above it); defaults to surface − 6. */
  floor?: number;
}

const volumes = new Set<WaterVolume>();

export function registerWater(v: WaterVolume) {
  volumes.add(v);
  return () => volumes.delete(v);
}

/** The water volume containing (x, z) whose surface is above y − margin, if any. */
export function waterAt(x: number, z: number): WaterVolume | null {
  let best: WaterVolume | null = null;
  for (const v of volumes) {
    if (x < v.min[0] || x > v.max[0] || z < v.min[1] || z > v.max[1]) continue;
    if (!best || v.surface() > best.surface()) best = v;
  }
  return best;
}

export function allWater() {
  return volumes.values();
}

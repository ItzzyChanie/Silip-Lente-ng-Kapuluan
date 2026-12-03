/**
 * City traffic signals: one shared clock for every junction. Group 0 (traffic running along Z)
 * and group 1 (along X) take turns: green, yellow, then all-red for a moment before the other
 * group goes. Traffic stops at the junction while its group is not green; the signal heads in
 * CityLife show the same state.
 */
import { timeScale } from '@/engine/timeScale';

export const SIGNAL = { green: 11, yellow: 2.5, allRed: 1.5 };
const HALF = SIGNAL.green + SIGNAL.yellow + SIGNAL.allRed;

let clock = 0;
export function tickSignals(dt: number) {
  clock = (clock + dt * timeScale.value) % (HALF * 2);
}

/** 'green' | 'yellow' | 'red' for a group (0 = along Z, 1 = along X). */
export function signalState(group: 0 | 1): 'green' | 'yellow' | 'red' {
  const t = (clock - group * HALF + HALF * 2) % (HALF * 2);
  if (t < SIGNAL.green) return 'green';
  if (t < SIGNAL.green + SIGNAL.yellow) return 'yellow';
  return 'red';
}

/** A junction: center and half-size of the crossing box (where cars must not stop inside). */
export interface Junction {
  pos: [number, number];
  half: number;
}

let junctions: Junction[] = [];
export function setJunctions(j: Junction[]) {
  junctions = j;
}

/**
 * Should a vehicle at (x, z) heading (dx, dz) wait at a junction? Only before it enters the box
 * (once inside, it clears the junction), and only on red or (if far enough) yellow.
 */
export function mustWait(x: number, z: number, dx: number, dz: number, len: number) {
  const group: 0 | 1 = Math.abs(dz) >= Math.abs(dx) ? 0 : 1;
  const st = signalState(group);
  if (st === 'green') return false;
  for (const j of junctions) {
    const ox = j.pos[0] - x;
    const oz = j.pos[1] - z;
    const along = ox * dx + oz * dz;
    const side = Math.abs(ox * dz - oz * dx);
    if (side > j.half + 2) continue;
    // Distance from the vehicle's nose to the stop line (the box edge minus the crosswalk).
    const toLine = along - j.half - 2.2 - len / 2;
    if (toLine < -0.3) continue;
    if (st === 'yellow' ? toLine > 1 && toLine < 3.2 : toLine < 3.2) return true;
  }
  return false;
}

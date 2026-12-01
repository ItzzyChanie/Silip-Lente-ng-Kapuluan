/**
 * The current level's ground height function (set by WorldRoot when the level
 * has terrain). Walking NPCs, animals and vehicles use it to follow hills.
 */
let fn: ((x: number, z: number) => number) | null = null;

export function setActiveGround(f: ((x: number, z: number) => number) | null) {
  fn = f;
}

export function activeGround(x: number, z: number, fallback: number) {
  return fn ? fn(x, z) : fallback;
}

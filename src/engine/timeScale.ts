/**
 * Global "world time" scale (Slow-mo Snap skill). Moving things (NPCs, kalesa,
 * timers, hazards) multiply their frame delta by `timeScale.value`; the player
 * and the camera always run at real time.
 */
export const timeScale = {
  value: 1,
  update(target: number, dt: number) {
    const k = 1 - Math.exp(-dt * 10);
    this.value += (target - this.value) * k;
    if (Math.abs(this.value - target) < 0.002) this.value = target;
  },
  reset() {
    this.value = 1;
  },
};

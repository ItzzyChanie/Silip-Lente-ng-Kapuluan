/** Lightweight frame-rate tracking (read by the FPS counter and smoke tests). */
export const perf = {
  fps: 60,
  frameMs: 16.7,
  frames: 0,
  drawCalls: 0,
  triangles: 0,
};
/** The live scene (debug/perf tooling only). Non-enumerable so `perf` stays JSON-serializable. */
Object.defineProperty(perf, 'scene', { value: null, writable: true, enumerable: false });

export function tickPerf(dt: number) {
  perf.frames++;
  if (dt > 0) {
    perf.frameMs += (dt * 1000 - perf.frameMs) * 0.05;
    perf.fps = 1000 / perf.frameMs;
  }
}

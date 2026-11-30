/** Lightweight frame-rate tracking (read by the FPS counter and smoke tests). */
export const perf = {
  fps: 60,
  frameMs: 16.7,
  frames: 0,
  drawCalls: 0,
  triangles: 0,
};

export function tickPerf(dt: number) {
  perf.frames++;
  if (dt > 0) {
    perf.frameMs += (dt * 1000 - perf.frameMs) * 0.05;
    perf.fps = 1000 / perf.frameMs;
  }
}

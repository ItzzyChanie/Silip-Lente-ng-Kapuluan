/** Level timer + per-level counters (mutable; read by HUD and results). */
export const levelClock = {
  time: 0,
  running: false,
  photosTaken: 0,
  photosPlaced: 0,
  reset() {
    this.time = 0;
    this.running = false;
    this.photosTaken = 0;
    this.photosPlaced = 0;
  },
};

export function formatTime(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t % 1) * 100);
  return `${m}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
}

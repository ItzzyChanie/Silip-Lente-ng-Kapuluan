/**
 * World-build progress, so the loading screen can say what is happening
 * (and physics can wait until the floor exists).
 */
import { create } from 'zustand';

export type LoadStage = 'scene' | 'terrain' | 'build' | 'place' | 'paint' | 'finish' | 'ready';

/** Stages in order (the loading screen lists them). */
export const LOAD_STAGES: LoadStage[] = ['scene', 'terrain', 'build', 'place', 'paint', 'finish'];

interface LoadState {
  /** Level being built (the loading screen only trusts progress for its own level). */
  levelId: string;
  /** useGame levelEpoch of this build (each level start bumps it). */
  epoch: number;
  stage: LoadStage;
  /** Pieces placed so far / to place (the 'place' stage). */
  done: number;
  total: number;
  /** performance.now() when this build started. */
  startedAt: number;
  ready: boolean;
  /** The loading screen is up: the 3D scene for this level is about to mount. */
  prepare: (levelId: string, epoch: number) => void;
  /** The world build itself starts (keeps the clock of a matching prepare). */
  begin: (levelId: string, epoch: number) => void;
  set: (p: Partial<Omit<LoadState, 'prepare' | 'begin' | 'set'>>) => void;
}

export const useLoad = create<LoadState>()((set) => ({
  levelId: '',
  epoch: -1,
  stage: 'scene',
  done: 0,
  total: 0,
  startedAt: 0,
  ready: false,
  prepare: (levelId, epoch) => set({ levelId, epoch, stage: 'scene', done: 0, total: 0, startedAt: performance.now(), ready: false }),
  begin: (levelId, epoch) =>
    set((s) => ({ levelId, epoch, stage: 'terrain', done: 0, total: 0, ready: false, startedAt: s.levelId === levelId && s.epoch === epoch && s.stage === 'scene' ? s.startedAt : performance.now() })),
  set: (p) => set(p),
}));

/**
 * Let the browser paint (so the loading screen shows the new stage) before the
 * next heavy step. Falls back to a timer when rAF is throttled (hidden tab).
 */
export function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      resolve();
    };
    requestAnimationFrame(() => window.setTimeout(go, 0));
    window.setTimeout(go, 120);
  });
}

/**
 * Transient runtime game state (not persisted): current screen, pointer lock,
 * camera mode, lighting, active level, level results. High-frequency data
 * (player position) lives in engine/playerState.ts to avoid React re-renders.
 */
import { create } from 'zustand';
import type { LightPresetId } from '@/art/lightPresets';

export type CameraMode = 'first' | 'third';
export type Screen = 'title' | 'menu' | 'newGame' | 'load' | 'settings' | 'album' | 'credits' | 'howto' | 'loading' | 'game' | 'ending';

export interface LevelResult {
  levelId: string;
  stars: number;
  time: number;
  photosUsed: number;
  piso: number;
  liwanag: number;
  newBest: boolean;
  challenges?: { title: string; done: boolean; ever: boolean }[];
  /** First clear of a world: the album page it restored. */
  storyPage?: string;
  /** The finale was just completed for the first time: show the ending. */
  ending?: boolean;
}

interface GameState {
  screen: Screen;
  /** Screen to return to from Settings/Album (menus vs. pause). */
  returnTo: Screen;
  levelId: string;
  /** True after the player has entered the level at least once (pause vs. first "click to play"). */
  started: boolean;
  paused: boolean;
  locked: boolean;
  lockError: string | null;
  cameraMode: CameraMode;
  lightPreset: LightPresetId;
  devPanel: boolean;
  physicsDebug: boolean;
  contextLost: boolean;
  resetKey: number;
  result: LevelResult | null;
  levelTime: number;
  /** Bumped by startLevel so the world is rebuilt fresh each time a level starts. */
  levelEpoch: number;
  go: (screen: Screen, returnTo?: Screen) => void;
  startLevel: (levelId: string) => void;
  setStarted: (v: boolean) => void;
  setPaused: (v: boolean) => void;
  setLocked: (locked: boolean) => void;
  setLockError: (e: string | null) => void;
  setCameraMode: (m: CameraMode) => void;
  toggleCameraMode: () => void;
  setLightPreset: (p: LightPresetId) => void;
  toggleDevPanel: () => void;
  setPhysicsDebug: (v: boolean) => void;
  setContextLost: (v: boolean) => void;
  bumpReset: () => void;
  setResult: (r: LevelResult | null) => void;
}

export const useGame = create<GameState>()((set) => ({
  screen: 'title',
  returnTo: 'menu',
  levelId: 'test-plaza',
  started: false,
  paused: false,
  locked: false,
  lockError: null,
  cameraMode: 'third',
  lightPreset: 'morning',
  devPanel: false,
  physicsDebug: false,
  contextLost: false,
  resetKey: 0,
  result: null,
  levelTime: 0,
  levelEpoch: 0,
  go: (screen, returnTo) => set((s) => ({ screen, returnTo: returnTo ?? s.returnTo })),
  startLevel: (levelId) =>
    set((s) => ({ levelId, screen: 'loading', started: false, paused: false, result: null, levelTime: 0, levelEpoch: s.levelEpoch + 1 })),
  setStarted: (started) => set({ started }),
  setPaused: (paused) => set({ paused }),
  setLocked: (locked) => set((s) => ({ locked, lockError: locked ? null : s.lockError })),
  setLockError: (lockError) => set({ lockError }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () => set((s) => ({ cameraMode: s.cameraMode === 'first' ? 'third' : 'first' })),
  setLightPreset: (lightPreset) => set({ lightPreset }),
  toggleDevPanel: () => set((s) => ({ devPanel: !s.devPanel })),
  setPhysicsDebug: (physicsDebug) => set({ physicsDebug }),
  setContextLost: (contextLost) => set({ contextLost }),
  bumpReset: () => set((s) => ({ resetKey: s.resetKey + 1 })),
  setResult: (result) => set({ result }),
}));

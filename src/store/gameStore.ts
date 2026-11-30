/**
 * Transient runtime game state (not persisted): current screen, pointer lock,
 * camera mode, lighting, etc. High-frequency data (player position) lives in
 * engine/playerState.ts instead to avoid React re-renders.
 */
import { create } from 'zustand';
import type { LightPresetId } from '@/art/lightPresets';

export type CameraMode = 'first' | 'third';
export type Screen = 'game';

interface GameState {
  screen: Screen;
  locked: boolean;
  lockError: string | null;
  cameraMode: CameraMode;
  lightPreset: LightPresetId;
  devPanel: boolean;
  physicsDebug: boolean;
  contextLost: boolean;
  /** Bumped when the level restarts (posters, pickups reset). */
  resetKey: number;
  bumpReset: () => void;
  setPhysicsDebug: (v: boolean) => void;
  setLocked: (locked: boolean) => void;
  setLockError: (e: string | null) => void;
  setCameraMode: (m: CameraMode) => void;
  toggleCameraMode: () => void;
  setLightPreset: (p: LightPresetId) => void;
  toggleDevPanel: () => void;
  setContextLost: (v: boolean) => void;
}

export const useGame = create<GameState>()((set) => ({
  screen: 'game',
  locked: false,
  lockError: null,
  cameraMode: 'third',
  lightPreset: 'morning',
  devPanel: false,
  physicsDebug: false,
  contextLost: false,
  resetKey: 0,
  bumpReset: () => set((s) => ({ resetKey: s.resetKey + 1 })),
  setPhysicsDebug: (physicsDebug) => set({ physicsDebug }),
  setLocked: (locked) => set((s) => ({ locked, lockError: locked ? null : s.lockError })),
  setLockError: (lockError) => set({ lockError }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () => set((s) => ({ cameraMode: s.cameraMode === 'first' ? 'third' : 'first' })),
  setLightPreset: (lightPreset) => set({ lightPreset }),
  toggleDevPanel: () => set((s) => ({ devPanel: !s.devPanel })),
  setContextLost: (contextLost) => set({ contextLost }),
}));

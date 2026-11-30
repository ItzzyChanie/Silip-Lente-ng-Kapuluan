/**
 * Player settings, persisted to localStorage. Applied live by the engine/UI.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GraphicsPreset } from '@/engine/graphics';
import { DEFAULT_BINDINGS, type Action, type Bindings } from '@/engine/bindings';

export interface SettingsState {
  graphics: GraphicsPreset;
  fov: number;
  sensitivity: number;
  invertY: boolean;
  musicVolume: number;
  sfxVolume: number;
  hudScale: number;
  reduceMotion: boolean;
  showFps: boolean;
  bindings: Bindings;
  set: (patch: Partial<Omit<SettingsState, 'set' | 'rebind' | 'resetBindings'>>) => void;
  rebind: (action: Action, codes: string[]) => void;
  resetBindings: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      graphics: 'medium',
      fov: 75,
      sensitivity: 1,
      invertY: false,
      musicVolume: 0.6,
      sfxVolume: 0.8,
      hudScale: 1,
      reduceMotion: false,
      showFps: false,
      bindings: DEFAULT_BINDINGS,
      set: (patch) => set(patch),
      rebind: (action, codes) => set((s) => ({ bindings: { ...s.bindings, [action]: codes } })),
      resetBindings: () => set({ bindings: DEFAULT_BINDINGS }),
    }),
    {
      name: 'silip-settings',
      version: 1,
      // Fill in bindings for actions added in newer versions.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SettingsState>;
        return { ...current, ...p, bindings: { ...DEFAULT_BINDINGS, ...(p.bindings ?? {}) } };
      },
    },
  ),
);

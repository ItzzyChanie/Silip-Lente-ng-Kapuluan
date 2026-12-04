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
  /** How far floating place names reach: always, only near the player ('off' = legacy, see showPlaceLabels). */
  labels: 'always' | 'nearby' | 'off';
  /** Floating names of places: buildings, shops, houses, landmarks. */
  showPlaceLabels: boolean;
  /** Guides: "Ilagay dito ang litrato ng…", "Kunan: …", the portal sign, the objective light pillar and edge arrow. */
  showGuides: boolean;
  /** Name tags above people (NPCs). */
  showNpcNames: boolean;
  /** Text size multiplier for labels and dialogue. */
  textScale: number;
  /** Colorblind-friendly markers (shapes + high-contrast colors). */
  colorblind: boolean;
  /** Welcome cards and tutorial steps. */
  tutorials: boolean;
  /** Time of day: auto cycle or locked; cycle length in minutes. */
  timeMode: 'auto' | 'umaga' | 'tanghali' | 'hapon' | 'gabi';
  cycleMinutes: number;
  weather: 'auto' | 'clear' | 'fog' | 'rain';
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
      labels: 'always',
      showPlaceLabels: true,
      showGuides: true,
      showNpcNames: true,
      textScale: 1,
      colorblind: false,
      tutorials: true,
      timeMode: 'auto',
      cycleMinutes: 20,
      weather: 'auto',
      bindings: DEFAULT_BINDINGS,
      set: (patch) => set(patch),
      rebind: (action, codes) => set((s) => ({ bindings: { ...s.bindings, [action]: codes } })),
      resetBindings: () => set({ bindings: DEFAULT_BINDINGS }),
    }),
    {
      name: 'silip-settings',
      migrate: (s) => s as SettingsState,
      version: 2,
      // Fill in bindings for actions added in newer versions.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SettingsState>;
        const b = { ...DEFAULT_BINDINGS, ...(p.bindings ?? {}) };
        // v2: H opens the Gabay guide book; Tarsi's hint moved to T.
        if (b.hint.length === 1 && b.hint[0] === 'KeyH') b.hint = ['KeyT'];
        // v3: labels 'off' becomes the separate show/hide switches.
        const off = p.labels === 'off' && p.showPlaceLabels === undefined;
        const lab = off ? { labels: 'always' as const, showPlaceLabels: false, showGuides: false } : {};
        return { ...current, ...p, ...lab, bindings: b };
      },
    },
  ),
);

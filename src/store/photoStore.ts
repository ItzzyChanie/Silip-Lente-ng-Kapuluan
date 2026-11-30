/**
 * Photo UI state: tool mode, held photo slots, lens, film and one-shot FX keys.
 * Heavy photo data (geometry, canvases) lives in photo/session.ts.
 */
import { create } from 'zustand';
import type { LensId } from '@/photo/lenses';
import type { PhotoMeta } from '@/photo/types';

export const MAX_SLOTS = 5;

export type PhotoMode = 'idle' | 'aim' | 'hold';

export interface PhotoUIState {
  mode: PhotoMode;
  slots: PhotoMeta[];
  selected: number | null;
  lens: LensId;
  unlockedLenses: LensId[];
  film: number;
  filmMax: number;
  unlimitedFilm: boolean;
  /** Viewfinder frame half-size in NDC (0..1). */
  frame: { hw: number; hh: number };
  flashKey: number;
  print: { key: number; meta: PhotoMeta } | null;
  placeFx: { key: number; meta: PhotoMeta } | null;
  undoKey: number;
  canUndo: boolean;
  /** A placement is being computed. */
  busy: boolean;
  toast: { key: number; text: string } | null;
  set: (patch: Partial<PhotoUIState>) => void;
  showToast: (text: string) => void;
}

export const usePhotoUI = create<PhotoUIState>()((set) => ({
  mode: 'idle',
  slots: [],
  selected: null,
  lens: 'standard',
  unlockedLenses: ['standard'],
  film: 24,
  filmMax: 24,
  unlimitedFilm: false,
  frame: { hw: 0.6, hh: 0.76 },
  flashKey: 0,
  print: null,
  placeFx: null,
  undoKey: 0,
  canUndo: false,
  busy: false,
  toast: null,
  set: (patch) => set(patch),
  showToast: (text) => set((s) => ({ toast: { key: (s.toast?.key ?? 0) + 1, text } })),
}));

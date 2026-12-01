/**
 * Photo UI state: tool mode, held photo slots, lens, film and one-shot FX keys.
 * Heavy photo data (geometry, canvases) lives in photo/session.ts.
 */
import { create } from 'zustand';
import type { LensId } from '@/photo/lenses';
import type { PhotoMeta } from '@/photo/types';
import { toast } from './hudStore';

export const MAX_SLOTS = 5;

export type PhotoMode = 'idle' | 'aim' | 'hold';

export interface PhotoUIState {
  mode: PhotoMode;
  slots: PhotoMeta[];
  selected: number | null;
  lens: LensId;
  unlockedLenses: LensId[];
  /** Zoom lens magnification: placed content is scaled by this (0.5–3). */
  zoom: number;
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
  zoom: 1,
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
  showToast: (text) => toast('warning', text),
}));

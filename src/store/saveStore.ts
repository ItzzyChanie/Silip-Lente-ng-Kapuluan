/**
 * Save system: 3 slots + auto-save, persisted to localStorage with a schema
 * version for migrations. Only one slot is "active" while playing; gameplay
 * code updates it through `useSave.getState().update(...)`.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DifficultyId } from '@/game/difficulty';

export const SAVE_VERSION = 1;
export const ALBUM_CAP = 60;
export const SLOT_COUNT = 3;

export interface LevelRecord {
  completed: boolean;
  stars: number;
  bestTime: number | null;
  coins: string[];
  challenges: string[];
  tarsiFound: boolean;
}

export interface AlbumEntry {
  id: string;
  /** Compressed small JPEG dataURL. */
  thumb: string;
  levelId: string;
  date: number;
  kind: 'photo' | 'photomode' | 'story';
  title?: string;
}

export interface SaveData {
  version: number;
  createdAt: number;
  updatedAt: number;
  playTime: number;
  name: string;
  difficulty: DifficultyId;
  currentLevel: string;
  unlockedLevels: string[];
  levels: Record<string, LevelRecord>;
  piso: number;
  liwanag: number;
  owned: string[];
  equipped: Record<string, string>;
  /** Consumables (e.g. film rolls) by id. */
  inventory: Record<string, number>;
  skills: string[];
  achievements: string[];
  album: AlbumEntry[];
  storyPages: string[];
  tutorialsSeen: string[];
  stats: Record<string, number>;
}

export function newSave(name: string, difficulty: DifficultyId): SaveData {
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    playTime: 0,
    name,
    difficulty,
    currentLevel: 'lobby',
    unlockedLevels: ['lobby', 'test-plaza'],
    levels: {},
    piso: 0,
    liwanag: 0,
    owned: [],
    equipped: {},
    inventory: {},
    skills: [],
    achievements: [],
    album: [],
    storyPages: [],
    tutorialsSeen: [],
    stats: {},
  };
}

/** Bring older saves up to the current schema. */
function migrate(s: Partial<SaveData>): SaveData {
  const base = newSave(s.name ?? 'Litratista', s.difficulty ?? 'normal');
  return { ...base, ...s, version: SAVE_VERSION } as SaveData;
}

interface SaveState {
  slots: (SaveData | null)[];
  active: number | null;
  lastPlayed: number | null;
  /** Start a new game in a slot (overwrites). */
  create: (slot: number, name: string, difficulty: DifficultyId) => void;
  load: (slot: number) => boolean;
  remove: (slot: number) => void;
  /** Patch the active save (no-op if none). */
  update: (fn: (s: SaveData) => Partial<SaveData>) => void;
  close: () => void;
}

export const useSave = create<SaveState>()(
  persist(
    (set, get) => ({
      slots: [null, null, null],
      active: null,
      lastPlayed: null,
      create: (slot, name, difficulty) =>
        set((st) => {
          const slots = [...st.slots];
          slots[slot] = newSave(name, difficulty);
          return { slots, active: slot, lastPlayed: slot };
        }),
      load: (slot) => {
        const s = get().slots[slot];
        if (!s) return false;
        set({ active: slot, lastPlayed: slot });
        return true;
      },
      remove: (slot) =>
        set((st) => {
          const slots = [...st.slots];
          slots[slot] = null;
          return { slots, active: st.active === slot ? null : st.active, lastPlayed: st.lastPlayed === slot ? null : st.lastPlayed };
        }),
      update: (fn) =>
        set((st) => {
          if (st.active === null || !st.slots[st.active]) return {};
          const cur = st.slots[st.active]!;
          const slots = [...st.slots];
          slots[st.active] = { ...cur, ...fn(cur), updatedAt: Date.now() };
          return { slots };
        }),
      close: () => set({ active: null }),
    }),
    {
      name: 'silip-saves',
      version: SAVE_VERSION,
      partialize: (s) => ({ slots: s.slots, lastPlayed: s.lastPlayed }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<SaveState>;
        const slots = Array.from({ length: SLOT_COUNT }, (_, i) => (p.slots?.[i] ? migrate(p.slots[i]!) : null));
        return { ...current, slots, lastPlayed: p.lastPlayed ?? null };
      },
    },
  ),
);

export function activeSave(): SaveData | null {
  const s = useSave.getState();
  return s.active === null ? null : s.slots[s.active];
}

export function levelRecord(save: SaveData, id: string): LevelRecord {
  return save.levels[id] ?? { completed: false, stars: 0, bestTime: null, coins: [], challenges: [], tarsiFound: false };
}

/** Shrink a thumbnail for the album (keeps localStorage small). */
export async function compressThumb(dataUrl: string, maxW = 200): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const scale = Math.min(1, maxW / img.width);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7);
}

/** Add a photo to the active save's album (oldest regular photos drop past the cap). */
export async function addToAlbum(entry: Omit<AlbumEntry, 'thumb'> & { thumb: string }) {
  if (useSave.getState().active === null) return;
  const thumb = await compressThumb(entry.thumb);
  useSave.getState().update((s) => {
    let album = [{ ...entry, thumb }, ...s.album];
    if (album.length > ALBUM_CAP) {
      const story = album.filter((a) => a.kind === 'story');
      const rest = album.filter((a) => a.kind !== 'story').slice(0, Math.max(0, ALBUM_CAP - story.length));
      album = [...rest, ...story].sort((a, b) => b.date - a.date);
    }
    return { album };
  });
}

/** Live mission/objective state for the current level (shown by the HUD). */
import { create } from 'zustand';

export interface ObjectiveState {
  id: string;
  text: string;
  done: boolean;
  progress?: number;
  target?: number;
}

export interface MissionState {
  id: string;
  title: string;
  kind: 'main' | 'challenge' | 'side';
  desc?: string;
  objectives: ObjectiveState[];
  done: boolean;
  failed?: boolean;
  /** Seconds left for timed missions. */
  timeLeft?: number;
}

interface MissionStore {
  levelId: string | null;
  missions: MissionState[];
  setAll: (levelId: string, missions: MissionState[]) => void;
  patch: (id: string, fn: (m: MissionState) => MissionState) => void;
}

export const useMissions = create<MissionStore>()((set) => ({
  levelId: null,
  missions: [],
  setAll: (levelId, missions) => set({ levelId, missions }),
  patch: (id, fn) => set((s) => ({ missions: s.missions.map((m) => (m.id === id ? fn(m) : m)) })),
}));

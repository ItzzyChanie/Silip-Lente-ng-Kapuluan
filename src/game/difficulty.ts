/** Difficulty levels (chosen per save; can be lowered but never raised). */
export type DifficultyId = 'chill' | 'normal' | 'mahirap' | 'batikan';

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  tagline: string;
  desc: string;
  /** Film per level; Infinity = unlimited. */
  film: number;
  /** Tarsi hints per level; Infinity = anytime. */
  hints: number;
  timers: boolean;
  speedrunTimer: boolean;
  rank: number;
  color: string;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyDef> = {
  chill: {
    id: 'chill',
    name: 'Chill',
    tagline: 'Petiks lang',
    desc: 'Unlimited film, Tarsi hints anytime, no timers. Perfect for exploring.',
    film: Infinity,
    hints: Infinity,
    timers: false,
    speedrunTimer: false,
    rank: 0,
    color: '#7cc04b',
  },
  normal: {
    id: 'normal',
    name: 'Normal',
    tagline: 'Sakto lang',
    desc: 'Generous film and 3 hints per level. The way the game is meant to be played.',
    film: 30,
    hints: 3,
    timers: false,
    speedrunTimer: false,
    rank: 1,
    color: '#2f6fdb',
  },
  mahirap: {
    id: 'mahirap',
    name: 'Mahirap',
    tagline: 'Medyo hard',
    desc: 'Limited film, 1 hint per level and timers on some missions.',
    film: 14,
    hints: 1,
    timers: true,
    speedrunTimer: false,
    rank: 2,
    color: '#ff8a3d',
  },
  batikan: {
    id: 'batikan',
    name: 'Batikan',
    tagline: 'Pro mode',
    desc: 'Strict film, no hints and a speedrun timer that never stops. Finish to unlock the golden camera.',
    film: 8,
    hints: 0,
    timers: true,
    speedrunTimer: true,
    rank: 3,
    color: '#e23b3b',
  },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ['chill', 'normal', 'mahirap', 'batikan'];

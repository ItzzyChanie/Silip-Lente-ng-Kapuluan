/** Difficulty levels (chosen per save; can be lowered but never raised). */
export type DifficultyId = 'chill' | 'normal' | 'mahirap' | 'batikan';

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  tagline: string;
  desc: string;
  /** Film per level; Infinity = unlimited. */
  film: number;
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
    desc: 'Unlimited film, no timers, and the hint shop is always available for Liwanag.',
    film: Infinity,
    timers: false,
    speedrunTimer: false,
    rank: 0,
    color: '#7cc04b',
  },
  normal: {
    id: 'normal',
    name: 'Normal',
    tagline: 'Sakto lang',
    desc: 'Generous film and no timers. Buy Tarsi’s hints with Liwanag when you need them.',
    film: 30,
    timers: false,
    speedrunTimer: false,
    rank: 1,
    color: '#2f6fdb',
  },
  mahirap: {
    id: 'mahirap',
    name: 'Mahirap',
    tagline: 'Medyo hard',
    desc: 'Limited film and timers on some missions. Buy Tarsi’s hints with Liwanag when you need them.',
    film: 14,
    timers: true,
    speedrunTimer: false,
    rank: 2,
    color: '#ff8a3d',
  },
  batikan: {
    id: 'batikan',
    name: 'Batikan',
    tagline: 'Pro mode',
    desc: 'Strict film and a speedrun timer that never stops. Buy Tarsi’s hints with Liwanag if needed; finish to unlock the golden camera.',
    film: 8,
    timers: true,
    speedrunTimer: true,
    rank: 3,
    color: '#e23b3b',
  },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ['chill', 'normal', 'mahirap', 'batikan'];

/**
 * Data-driven avatar looks. New skins are just new config entries.
 */
import { PAL } from '@/art/palette';
import type { FaceMood } from './face';

export type HairStyle = 'short' | 'long' | 'bun' | 'bald';
export type HatStyle = 'none' | 'cap' | 'salakot' | 'santa';

export interface Outfit {
  skin: number;
  hair: number;
  hairStyle: HairStyle;
  shirt: number;
  /** Optional second shirt color for stripes/trim (jersey, barong embroidery...). */
  shirtTrim?: number;
  sleeves: 'short' | 'long';
  pants: number;
  shoes: number;
  hat: HatStyle;
  hatColor?: number;
  eye: string;
  mood: FaceMood;
  blush: boolean;
}

export const DEFAULT_OUTFIT: Outfit = {
  skin: PAL.skin,
  hair: PAL.hair,
  hairStyle: 'short',
  shirt: PAL.jeepYellow,
  shirtTrim: PAL.jeepRed,
  sleeves: 'short',
  pants: PAL.jeepBlueDark,
  shoes: 0xf2f2f2,
  hat: 'none',
  eye: '#3b2418',
  mood: 'happy',
  blush: true,
};

/**
 * Data-driven avatar looks. New skins are just new config entries.
 */
import { PAL } from '@/art/palette';
import type { FaceMood } from './face';

export type HairStyle = 'short' | 'long' | 'bun' | 'bald';
export type HatStyle = 'none' | 'cap' | 'salakot' | 'santa' | 'shako';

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
  /** Something carried on the back (a guard's slung rifle). */
  back?: 'rifle';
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

const base = (o: Partial<Outfit>): Outfit => ({ ...DEFAULT_OUTFIT, shirtTrim: undefined, ...o });

/** Player outfits (shop / studio). Partial patches over the player's base look. */
export const OUTFITS: Record<string, { name: string; patch: Partial<Outfit>; price: number; event?: string }> = {
  default: { name: 'Pang-araw-araw', patch: {}, price: 0 },
  barong: { name: 'Barong Tagalog', patch: { shirt: 0xf4ead2, shirtTrim: 0xd8c89a, sleeves: 'long', pants: 0x2a2a30, shoes: 0x2a1f1a }, price: 300 },
  filipiniana: { name: 'Filipiniana', patch: { shirt: 0xf3d6e6, shirtTrim: 0xffffff, sleeves: 'short', pants: 0xc8557a, hairStyle: 'bun' }, price: 300 },
  jersey: { name: 'Basketball Jersey', patch: { shirt: PAL.jeepBlue, shirtTrim: PAL.jeepYellow, pants: PAL.jeepBlue, shoes: PAL.jeepRed }, price: 200 },
  driver: { name: 'Jeepney Driver', patch: { shirt: 0xffffff, shirtTrim: PAL.jeepRed, hat: 'cap', hatColor: PAL.jeepRed, pants: 0x4a5a6a }, price: 250 },
  fisherman: { name: 'Mangingisda', patch: { shirt: 0x5fa8c8, sleeves: 'long', pants: 0x6a5a40, hat: 'salakot' }, price: 250 },
  sakada: { name: 'Sakada', patch: { shirt: 0xe0d2b0, sleeves: 'long', pants: 0x5e4a36, hat: 'salakot', hatColor: 0xc9a25a, shoes: 0x5e3a24 }, price: 250 },
  school: { name: 'School Uniform', patch: { shirt: 0xffffff, shirtTrim: 0x2f4f9a, pants: 0x2f4f9a, shoes: 0x2a1f1a }, price: 150 },
  santa: { name: 'Santa (Paskong Pinoy)', patch: { shirt: 0xe23b3b, shirtTrim: 0xffffff, sleeves: 'long', pants: 0xe23b3b, hat: 'santa', shoes: 0x2a1f1a }, price: 400, event: 'pasko' },
};

/** NPC looks. */
export const NPC_OUTFITS = {
  lolaRemy: base({ skin: 0xc99872, hair: 0xd9d9d9, hairStyle: 'bun', shirt: 0xb8a6d9, shirtTrim: 0xffffff, sleeves: 'long', pants: 0x6a4a8a, shoes: 0x5e3a24, blush: true }),
  alingNena: base({ skin: 0xd19a70, hair: 0x2b1d17, hairStyle: 'bun', shirt: 0xff9fb8, shirtTrim: 0xffffff, pants: 0x3a5a8a, shoes: 0xf0473f }),
  mangKanor: base({ skin: 0xb87d55, hair: 0x3a3a3a, hairStyle: 'short', shirt: 0xffffff, shirtTrim: PAL.jeepRed, pants: 0x4a5a6a, hat: 'cap', hatColor: PAL.jeepYellow, mood: 'happy' }),
  kuyaJun: base({ skin: 0xd9a37a, hair: 0x1a1a1a, hairStyle: 'short', shirt: 0x2b2b30, shirtTrim: PAL.pink, pants: 0x3a3f47, shoes: 0xffffff }),
  tourist: base({ skin: 0xf0c9a8, hair: 0xd9b26a, hairStyle: 'long', shirt: 0x6ad1c8, pants: 0xf0e0c0, hat: 'cap', hatColor: 0xffffff, eye: '#2f6fdb' }),
  tourist2: base({ skin: 0xe8b890, hair: 0x6a3a20, hairStyle: 'short', shirt: 0xff8a3d, shirtTrim: 0xffffff, pants: 0x3a6a4a }),
  kid1: base({ skin: 0xd9a37a, hair: 0x1a1a1a, shirt: PAL.jeepRed, pants: 0x2f6fdb, mood: 'wow' }),
  kid2: base({ skin: 0xc48a60, hair: 0x2b1d17, hairStyle: 'long', shirt: PAL.jeepGreen, pants: 0xffc93c }),
  kid3: base({ skin: 0xd9a37a, hair: 0x2b1d17, shirt: 0xffffff, shirtTrim: 0x2f4f9a, pants: 0x2f4f9a }),
  kutsero: base({ skin: 0xb87d55, hair: 0x2b1d17, shirt: 0xe0d2b0, sleeves: 'long', pants: 0x5e4a36, hat: 'salakot' }),
  vendor: base({ skin: 0xc99872, hair: 0x2b1d17, shirt: 0xffffff, pants: 0x3a3f47, hat: 'cap', hatColor: 0x2bc4b4 }),
} satisfies Record<string, Outfit>;

export function outfitFor(id: string | undefined, baseLook: Outfit = DEFAULT_OUTFIT): Outfit {
  const o = (id && OUTFITS[id]) || OUTFITS.default;
  return { ...baseLook, ...o.patch };
}

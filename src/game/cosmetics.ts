/**
 * Cosmetics catalog (data-driven: a new skin is just a new entry) plus the
 * buy / equip helpers used by the Sari-sari Store and the Photo Studio.
 * Owned items live in save.owned as "<slot>:<id>", equipped ones in
 * save.equipped[slot]. Free items (price 0, no unlock rule) are always owned.
 */
import { DEFAULT_OUTFIT, OUTFITS, outfitFor, type HairStyle, type Outfit } from '@/characters/outfits';
import { activeSave, levelRecord, useSave, type SaveData } from '@/store/saveStore';
import { isEventActive, EVENT_NAMES, type EventId } from './events';
import { emit } from './progressEvents';

export type CosmeticSlot = 'outfit' | 'camera' | 'frame' | 'shutter' | 'tarsi';

export type UnlockRule = { kind: 'event'; id: EventId } | { kind: 'achievement'; id: string; label: string } | { kind: 'level'; id: string; label: string };

export interface CosmeticDef {
  key: string; // "<slot>:<id>"
  slot: CosmeticSlot;
  id: string;
  name: string;
  desc: string;
  price: number;
  /** Event items are sold only during the event; achievement/level items are earned, not sold. */
  unlock?: UnlockRule;
  /** Swatch color for the item card. */
  color: string;
}

const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

function item(slot: CosmeticSlot, id: string, name: string, desc: string, price: number, color: string, unlock?: UnlockRule): CosmeticDef {
  return { key: `${slot}:${id}`, slot, id, name, desc, price, color, unlock };
}

export const COSMETICS: CosmeticDef[] = [
  ...Object.entries(OUTFITS).map(([id, o]) =>
    item('outfit', id, o.name, id === 'default' ? 'Ang paborito mong pang-gala.' : 'Bagong porma para sa biyahe!', o.price, hex(o.patch.shirt ?? 0xffc93c), o.event ? { kind: 'event', id: o.event as EventId } : undefined),
  ),
  item('camera', 'classic', 'Kamera ni Lola', 'Ang orihinal. Matibay at maaasahan.', 0, '#2b2b30'),
  item('camera', 'chrome', 'Chrome Jeepney', 'Kumikinang na parang hood ng jeep.', 350, '#c8d2dc'),
  item('camera', 'banig', 'Banig Weave', 'Hinabing banig, gawang-kamay.', 250, '#d9b26a'),
  item('camera', 'capiz', 'Capiz Shell', 'Parang bintana ng lumang bahay.', 300, '#f3efe6'),
  item('camera', 'parol', 'Parol', 'Umiilaw na parang parol sa Pasko!', 400, '#ff4f6d', { kind: 'event', id: 'pasko' }),
  item('camera', 'golden', 'Golden Batikan', 'Para lang sa tunay na batikan.', 0, '#e8b84a', { kind: 'achievement', id: 'batikan', label: 'Finish the campaign on Batikan' }),
  item('frame', 'none', 'Simple', 'Walang frame, malinis na litrato.', 0, '#ffffff'),
  item('frame', 'polaroid', 'Polaroid', 'Puting border at petsa sa ibaba.', 120, '#fdfbf4'),
  item('frame', 'sepia', "Lola's Album", 'Kulay-luma, parang litrato ni Lola.', 150, '#c9a25a'),
  item('frame', 'vaporwave', 'Vaporwave Manila', 'Pink at cyan na neon na alaala.', 200, '#ff7ad9'),
  item('frame', 'fiesta', 'Fiesta Confetti', 'Banderitas at confetti, pang-pista!', 0, '#ffc93c', { kind: 'level', id: 'vigan', label: 'Complete Vigan' }),
  item('shutter', 'classic', 'Klasik', 'Click-chk!', 0, '#2b2b30'),
  item('shutter', 'tricycle', 'Busina ng Tricycle', 'Beep-beep! Tabi po!', 100, '#2f6fdb'),
  item('shutter', 'rooster', 'Tik-tilaok', 'Gising na, litrato na!', 100, '#e23b3b'),
  item('shutter', 'cheese', '"Cheese!"', 'Smile ka diyan!', 150, '#ffc93c'),
  item('tarsi', 'none', 'Walang suot', 'Si Tarsi, natural lang.', 0, '#a7825f'),
  item('tarsi', 'salakot', 'Maliit na Salakot', 'Pang-bukid na sumbrero.', 150, '#d8b56a'),
  item('tarsi', 'barong', 'Mini Barong', 'Pormal na si Tarsi!', 200, '#f4ead2'),
  item('tarsi', 'santa', 'Santa Hat', 'Maligayang Pasko, Tarsi!', 250, '#e23b3b', { kind: 'event', id: 'pasko' }),
  item('tarsi', 'shades', 'Shades', 'Cool na tarsier.', 0, '#2b2b30', { kind: 'achievement', id: 'tarsi-hunter', label: 'Find the hidden Tarsi in any world' }),
];

export const SLOT_DEFAULT: Record<CosmeticSlot, string> = { outfit: 'default', camera: 'classic', frame: 'none', shutter: 'classic', tarsi: 'none' };

export const COSMETIC_BY_KEY = new Map(COSMETICS.map((c) => [c.key, c]));

/** Consumables sold by Aling Nena. */
export const FILM_ROLL = { id: 'film', name: 'Film Roll', desc: '+3 film in your next level (used automatically).', price: 60, amount: 3, max: 5 };

/** Earned automatically (achievement / level rule met). */
function earned(save: SaveData, c: CosmeticDef) {
  const u = c.unlock;
  if (!u) return false;
  if (u.kind === 'achievement') return save.achievements.includes(u.id);
  if (u.kind === 'level') return levelRecord(save, u.id).completed;
  return false;
}

export function isOwned(save: SaveData | null, c: CosmeticDef) {
  if (c.price === 0 && !c.unlock) return true;
  if (!save) return false;
  return save.owned.includes(c.key) || earned(save, c);
}

/** Why an item can't be bought right now (null = buyable). */
export function buyBlocker(save: SaveData | null, c: CosmeticDef): string | null {
  if (!save) return 'No save loaded.';
  if (isOwned(save, c)) return 'Owned';
  if (c.unlock?.kind === 'achievement' || c.unlock?.kind === 'level') return `Unlock: ${c.unlock.label}`;
  if (c.unlock?.kind === 'event' && !isEventActive(c.unlock.id)) return `${EVENT_NAMES[c.unlock.id]} only`;
  if (save.piso < c.price) return `Need ₱${c.price - save.piso} more`;
  return null;
}

export function buy(key: string): boolean {
  const c = COSMETIC_BY_KEY.get(key);
  const save = activeSave();
  if (!c || buyBlocker(save, c)) return false;
  useSave.getState().update((s) => ({ piso: s.piso - c.price, owned: [...s.owned, c.key], stats: { ...s.stats, purchases: (s.stats.purchases ?? 0) + 1 } }));
  emit({ type: 'shop', action: 'buy', id: c.key });
  return true;
}

export function equip(key: string): boolean {
  const c = COSMETIC_BY_KEY.get(key);
  const save = activeSave();
  if (!c || !isOwned(save, c)) return false;
  useSave.getState().update((s) => ({ equipped: { ...s.equipped, [c.slot]: c.id } }));
  emit({ type: 'shop', action: 'equip', id: c.key });
  return true;
}

export function equippedId(save: SaveData | null, slot: CosmeticSlot): string {
  const id = save?.equipped[slot];
  const c = id ? COSMETIC_BY_KEY.get(`${slot}:${id}`) : undefined;
  return c && isOwned(save, c) ? c.id : SLOT_DEFAULT[slot];
}

export function equippedNow(slot: CosmeticSlot) {
  return equippedId(activeSave(), slot);
}

export function filmRolls(save: SaveData | null) {
  return save?.inventory?.[FILM_ROLL.id] ?? 0;
}

export function buyFilmRoll(): boolean {
  const save = activeSave();
  if (!save || save.piso < FILM_ROLL.price || filmRolls(save) >= FILM_ROLL.max) return false;
  useSave.getState().update((s) => ({ piso: s.piso - FILM_ROLL.price, inventory: { ...s.inventory, [FILM_ROLL.id]: filmRolls(s) + 1 }, stats: { ...s.stats, purchases: (s.stats.purchases ?? 0) + 1 } }));
  emit({ type: 'shop', action: 'buy', id: FILM_ROLL.id });
  return true;
}

/** Use one film roll (level start). Returns the film it adds (0 if none). */
export function consumeFilmRoll(): number {
  const save = activeSave();
  if (!save || filmRolls(save) <= 0) return 0;
  useSave.getState().update((s) => ({ inventory: { ...s.inventory, [FILM_ROLL.id]: filmRolls(s) - 1 } }));
  return FILM_ROLL.amount;
}

/** Base look the player picks in the studio (free): stored in save.equipped. */
export const SKIN_TONES = [0xf0c9a8, 0xe0a982, 0xc98e64, 0x9a6440];
export const HAIR_COLORS = [0x2b1d17, 0x5a3a22, 0x1a1a1a, 0xa0522d];
export const HAIR_STYLES = ['short', 'long', 'bun', 'bald'] as const;

/** The player's full look: studio base (skin, hair) + equipped outfit. */
export function playerOutfit(save: SaveData | null): Outfit {
  const e = save?.equipped ?? {};
  const pick = <T,>(list: readonly T[], v: string | undefined, fallback: T) => (v !== undefined && list[+v] !== undefined ? list[+v] : fallback);
  const base: Outfit = {
    ...DEFAULT_OUTFIT,
    skin: pick(SKIN_TONES, e.skin, DEFAULT_OUTFIT.skin),
    hair: pick(HAIR_COLORS, e.hair, DEFAULT_OUTFIT.hair),
    hairStyle: (HAIR_STYLES as readonly string[]).includes(e.hairStyle ?? '') ? (e.hairStyle as HairStyle) : DEFAULT_OUTFIT.hairStyle,
  };
  return outfitFor(equippedId(save, 'outfit'), base);
}

/** Stable key for the player's look (rebuild the avatar when it changes). */
export function lookKey(save: SaveData | null) {
  const e = save?.equipped ?? {};
  return [equippedId(save, 'outfit'), e.skin, e.hair, e.hairStyle].join('|');
}

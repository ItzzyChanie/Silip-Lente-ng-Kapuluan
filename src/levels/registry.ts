/** All playable levels by id. Worlds are added here as they are built. */
import type { LevelDef } from './types';
import { testPlaza } from './testPlaza';

export const LEVELS: Record<string, LevelDef> = {
  [testPlaza.id]: testPlaza,
};

/** Level used behind the title screen and menus. */
export const MENU_LEVEL = testPlaza;

export function getLevel(id: string): LevelDef {
  return LEVELS[id] ?? testPlaza;
}

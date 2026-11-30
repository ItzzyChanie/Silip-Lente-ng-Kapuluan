/** All playable levels by id. Worlds are added here as they are built. */
import type { LevelDef } from './types';
import { testPlaza } from './testPlaza';
import { lobby } from './lobby';
import { LOBBY_NPCS } from './lobbyNpcs';

lobby.npcs = LOBBY_NPCS;

export const LEVELS: Record<string, LevelDef> = {
  [lobby.id]: lobby,
  [testPlaza.id]: testPlaza,
};

/** Level used behind the title screen and menus. */
export const MENU_LEVEL = lobby;

export function getLevel(id: string): LevelDef {
  return LEVELS[id] ?? lobby;
}

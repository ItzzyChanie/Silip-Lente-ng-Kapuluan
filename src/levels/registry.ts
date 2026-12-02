/** All playable levels by id. Worlds are added here as they are built. */
import type { LevelDef } from './types';
import { testPlaza } from './testPlaza';
import { lobby } from './lobby';
import { LOBBY_NPCS } from './lobby/npcs';
import { TOWNSFOLK } from './lobby/life';
import { intramuros } from './intramuros';
import { banaue } from './banaue';
import { bohol } from './bohol';
import { vigan } from './vigan';
import { mayon } from './mayon';
import { underground } from './underground';
import { boracay } from './boracay';
import { manila } from './manila';

lobby.npcs = [...LOBBY_NPCS, ...TOWNSFOLK.map((n) => (n.interact || n.talk ? n : { ...n, ambient: true }))];

export const LEVELS: Record<string, LevelDef> = {
  [lobby.id]: lobby,
  [testPlaza.id]: testPlaza,
  [intramuros.id]: intramuros,
  [banaue.id]: banaue,
  [bohol.id]: bohol,
  [vigan.id]: vigan,
  [mayon.id]: mayon,
  [underground.id]: underground,
  [boracay.id]: boracay,
  [manila.id]: manila,
};

/** Level used behind the title screen and menus. */
export const MENU_LEVEL = lobby;

export function getLevel(id: string): LevelDef {
  return LEVELS[id] ?? lobby;
}

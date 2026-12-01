/** NPC definitions: look, routine, chatter and interaction. */
import type { Outfit } from './outfits';
import type { EmoteId } from './poses';

export type NpcRoutine =
  | { kind: 'idle'; emote?: EmoteId }
  /** Walk a looping path of [x, z] points, pausing at each. */
  | { kind: 'path'; points: [number, number][]; speed?: number; pause?: number; emoteAtStops?: EmoteId }
  /** Sit (on a bench, a step, the ground). */
  | { kind: 'sit' }
  /** Run around a circle (kids playing). */
  | { kind: 'circle'; center: [number, number]; radius: number; speed: number };

export interface NpcDef {
  id: string;
  name: string;
  outfit: Outfit;
  pos: [number, number, number];
  yaw: number;
  routine: NpcRoutine;
  /** Random ambient lines shown in a speech bubble now and then (Taglish). */
  chatter?: string[];
  /** Talk/use interaction. `action` is handled by the level (e.g. open a panel). */
  interact?: { prompt: string; line: string; action?: string; dialogue?: string };
  /** Floating marker above the head. */
  marker?: '!' | '?';
  /** Show the floating name tag. */
  nameTag?: boolean;
  /** Size multiplier (the Kapre is a giant). */
  scale?: number;
}

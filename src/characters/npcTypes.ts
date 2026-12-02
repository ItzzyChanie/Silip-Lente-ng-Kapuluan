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

/** One condition-based talk state (see game/talkStates). */
export interface NpcTalkState {
  /** Id for one-time rewards. */
  id?: string;
  /** All of these ("mission:objective" or "mission") must be done... */
  done?: string[];
  /** ...and none of these. */
  notDone?: string[];
  /** Dialogue script to play, or a single line. */
  dialogue?: string;
  line?: string;
  /** Marker above the NPC in this state (undefined = default). */
  marker?: '!' | '?' | '✓' | null;
  reward?: { piso?: number };
  /** Set a level flag when talked to in this state (e.g. 'returned to the guide'). */
  setFlag?: string;
  /** Start following this mission with the waypoint/tracker. */
  track?: string;
}

export interface NpcDef {
  /** Background townsfolk: thinned out on lower graphics presets (never story NPCs). */
  ambient?: boolean;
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
  /** Condition-based talk (first matching state wins). */
  talk?: NpcTalkState[];
}

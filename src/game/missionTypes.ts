/** Data-driven mission & objective definitions (levels declare these). */
export type Zone = { pos: [number, number, number]; radius: number };

/** Guidance shared by every objective kind. */
export interface ObjectiveGuide {
  /** Where the objective happens: a place id from the level's registry, or a position (for the waypoint). */
  at?: string | [number, number, number];
  /** Tiered hints Tarsi gives when the player is stuck: 1) where to go, 2) what to do there, 3) exactly how. */
  hints?: string[];
  /** Where to get what the objective needs first (e.g. the fountain to photograph). The waypoint points
   *  there until a photo carrying the objective's tag is in the roll. */
  from?: string;
  /** Display name of the thing involved ("Fuente"), used in labels like "Ilagay dito ang litrato ng Fuente". */
  subject?: string;
  /** "mission:objective" that must be done before this one shows labels/waypoints (it can still complete). */
  after?: string;
}

export type ObjectiveDef = ObjectiveGuide & (
  /** Walk into a zone. */
  | { id: string; kind: 'reach'; text: string; zone: Zone }
  /** Take photos containing something with this tag. */
  | { id: string; kind: 'photograph'; text: string; tag: string; count?: number; lens?: string }
  /** Place a photo (optionally containing a tag) whose content lands in a zone. */
  | {
      id: string;
      kind: 'placeInZone';
      text: string;
      zone: Zone;
      tag?: string;
      allTags?: string[];
      lens?: string;
      /** Missing Object Slot: only the tagged object is placed, whole, set on the slot (zone.pos; base at y). */
      slot?: { y?: number; yaw?: number; range?: number; minVisible?: number };
    }
  /** Talk to an NPC while holding a photo with this tag. */
  | { id: string; kind: 'deliver'; text: string; npc: string; tag: string }
  /** Collect coins / orbs. */
  | { id: string; kind: 'collect'; text: string; what: 'piso' | 'liwanag' | 'any'; count: number }
  | { id: string; kind: 'talk'; text: string; npc: string }
  /** Reach the Liwanag Portal. */
  | { id: string; kind: 'portal'; text: string }
  /** Challenge: finish using at most N photos. */
  | { id: string; kind: 'maxPhotos'; text: string; max: number }
  /** Challenge: finish within N seconds. */
  | { id: string; kind: 'underTime'; text: string; seconds: number }
  /** Challenge: finish without asking Tarsi for hints. */
  | { id: string; kind: 'noHints'; text: string }
  | { id: string; kind: 'emote'; text: string; emote: string }
  /** Place a Zoom photo whose scale is >= min or <= max. */
  | { id: string; kind: 'placeScaled'; text: string; min?: number; max?: number }
  /** Done when a level-script flag is set (e.g. 'lowtide'). */
  | { id: string; kind: 'flag'; text: string; flag: string }
  /** End-of-level: done if this flag was never set (e.g. never angered the Nuno). */
  | { id: string; kind: 'noFlag'; text: string; flag: string }
);

export interface MissionDef {
  id: string;
  title: string;
  kind: 'main' | 'challenge' | 'side';
  desc?: string;
  objectives: ObjectiveDef[];
  /** Seconds; only enforced on difficulties with timers. */
  timer?: number;
  reward?: { piso?: number; liwanag?: number };
}

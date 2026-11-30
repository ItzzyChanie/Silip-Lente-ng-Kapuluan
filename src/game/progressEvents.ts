/**
 * Gameplay event bus. Systems emit what happened (photo taken, placed, item
 * collected, NPC talked to, zone reached); missions & achievements listen.
 */
export type GameEvent =
  | { type: 'photoTaken'; tags: string[]; lens: string; timeOfDay: string }
  | { type: 'photoPlaced'; tags: string[]; at: [number, number, number]; source: string }
  | { type: 'undo' }
  | { type: 'collect'; levelId: string; kind: 'piso' | 'liwanag' | 'film'; id: string }
  | { type: 'talk'; npcId: string }
  | { type: 'reach'; zoneId: string }
  | { type: 'deliver'; npcId: string; tags: string[] }
  | { type: 'levelComplete'; levelId: string; stars: number; time: number; photos: number }
  | { type: 'emote'; emote: string }
  | { type: 'hint' };

type Listener = (e: GameEvent) => void;
const listeners = new Set<Listener>();

export function emit(e: GameEvent) {
  listeners.forEach((l) => {
    try {
      l(e);
    } catch (err) {
      console.warn('[silip] event listener failed', err);
    }
  });
}

export function subscribe(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function onCollect(levelId: string, d: { kind: 'piso' | 'liwanag' | 'film'; id: string }) {
  emit({ type: 'collect', levelId, kind: d.kind, id: d.id });
}

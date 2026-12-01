/**
 * Gameplay event bus. Systems emit what happened (photo taken, placed, item
 * collected, NPC talked to, zone reached); missions & achievements listen.
 */
export type GameEvent =
  | { type: 'photoTaken'; tags: string[]; lens: string; timeOfDay: string; pieces: number }
  /** `boxes`: world bounding boxes [minX,minY,minZ,maxX,maxY,maxZ] of the placed content. */
  | { type: 'photoPlaced'; tags: string[]; boxes: number[][]; source: string; scale: number; lens: string; light?: [number, number, number]; timeOfDay?: string; frustum?: { cam: number[]; params: { vFov: number; aspect: number; near: number; far: number } } }
  | { type: 'undo' }
  /** `repeat`: an already-collected (ghost) coin picked up again on a replay. */
  | { type: 'collect'; levelId: string; kind: 'piso' | 'liwanag' | 'film'; id: string; repeat?: boolean }
  | { type: 'talk'; npcId: string }
  | { type: 'reach'; zoneId: string }
  | { type: 'deliver'; npcId: string; tags: string[] }
  | { type: 'levelComplete'; levelId: string; stars: number; time: number; photos: number }
  | { type: 'emote'; emote: string }
  | { type: 'panel'; panel: string }
  | { type: 'ride'; levelId: string }
  | { type: 'poster'; id: string }
  | { type: 'tarsiFound'; levelId: string }
  | { type: 'hint' }
  | { type: 'shop'; action: 'buy' | 'equip' | 'skill'; id: string }
  | { type: 'flag'; flag: string; on: boolean }
  | { type: 'objective'; missionId: string; objId: string }
  | { type: 'nunoAngry' };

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
  return () => {
    listeners.delete(l);
  };
}

export function onCollect(levelId: string, d: { kind: 'piso' | 'liwanag' | 'film'; id: string }, repeat = false) {
  emit({ type: 'collect', levelId, kind: d.kind, id: d.id, repeat });
}

/**
 * Condition-based NPC talk: what an NPC says depends on the mission state.
 * An NPC lists states in order; the first whose condition matches is used.
 * Conditions name objectives as "mission:objective" (or just "mission" for the
 * whole mission). A state can give a one-time reward and sets the NPC's marker
 * ("!" = has something for you, "?" = waiting on you, "✓" = all done, null = none).
 *
 * NPCs without explicit states get a sensible default: "!" while one of their
 * talk/deliver objectives is open, nothing afterwards.
 */
import { useMissions } from '@/store/missionStore';
import { activeSave, useSave } from '@/store/saveStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { useGame } from '@/store/gameStore';
import type { NpcDef, NpcTalkState } from '@/characters/npcTypes';
import { objDef } from './missions';

function isDone(key: string) {
  const [mid, oid] = key.split(':');
  const m = useMissions.getState().missions.find((x) => x.id === mid);
  if (!m) return false;
  if (!oid) return m.done;
  return !!m.objectives.find((o) => o.id === oid)?.done;
}

function matches(s: NpcTalkState) {
  return (s.done ?? []).every(isDone) && (s.notDone ?? []).every((k) => !isDone(k));
}

/** The NPC's current talk state (explicit states only). */
export function talkState(def: NpcDef): NpcTalkState | null {
  return def.talk?.find(matches) ?? null;
}

/** Does any open objective want the player to talk to / deliver to this NPC? */
function wantedBy(def: NpcDef) {
  for (const m of useMissions.getState().missions) {
    if (m.done || m.failed) continue;
    for (const o of m.objectives) {
      if (o.done) continue;
      const d = objDef(m.id, o.id);
      if ((d?.kind === 'talk' || d?.kind === 'deliver') && d.npc === def.id) return true;
    }
  }
  return false;
}

/** The marker to show above the NPC right now. */
export function npcMarker(def: NpcDef): '!' | '?' | '✓' | null {
  const s = talkState(def);
  if (s && s.marker !== undefined) return s.marker;
  if (wantedBy(def)) return '!';
  // Story NPCs keep their marker only while they still matter to an open mission.
  if (def.marker && !def.talk && missionLinked(def)) return null;
  return def.marker ?? null;
}

/** NPCs referenced by any objective (talk/deliver) are mission NPCs. */
function missionLinked(def: NpcDef) {
  for (const m of useMissions.getState().missions)
    for (const o of m.objectives) {
      const d = objDef(m.id, o.id);
      if ((d?.kind === 'talk' || d?.kind === 'deliver') && d.npc === def.id) return true;
    }
  return false;
}

/** Give a state's one-time reward (remembered per save + level). */
export function claimTalkReward(def: NpcDef, s: NpcTalkState) {
  if (!s.reward || !s.id) return;
  const save = activeSave();
  const key = `talk_${useGame.getState().levelId}_${def.id}_${s.id}`;
  if (!save || save.stats[key]) return;
  useSave.getState().update((x) => ({ piso: x.piso + (s.reward!.piso ?? 0), stats: { ...x.stats, [key]: 1 } }));
  sfx.pickup();
  toast('reward', `Salamat mula kay ${def.name}!`, `+₱${s.reward.piso ?? 0}`);
}

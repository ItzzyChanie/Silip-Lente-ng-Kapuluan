/**
 * Mission engine: turns a level's MissionDefs into live state, advances
 * objectives from gameplay events and per-frame checks (zones, timers), gates
 * the Liwanag Portal on the main mission, and scores challenges at the end.
 */
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { levelClock } from '@/engine/levelClock';
import { useMissions, type MissionState, type ObjectiveState } from '@/store/missionStore';
import { toast } from '@/store/hudStore';
import { activeSave, useSave } from '@/store/saveStore';
import { sfx } from '@/audio/sfx';
import { DIFFICULTIES } from './difficulty';
import { emit, type GameEvent } from './progressEvents';
import { hasFlag } from './levelScript';
import type { MissionDef, ObjectiveDef, Zone } from './missionTypes';
import { useSettings } from '@/store/settingsStore';
import type { LevelDef } from '@/levels/types';

/** Objectives judged only when the level ends. */
const END_KINDS = new Set(['portal', 'maxPhotos', 'underTime', 'noHints', 'noFlag']);

const runtime = {
  defs: [] as MissionDef[],
  hintsUsed: 0,
  onMainFailed: null as null | (() => void),
};

export function defaultMissions(level: LevelDef): MissionDef[] {
  // The lobby's first-steps tutorial only until it's done (or Intramuros was already cleared).
  if (level.hub) {
    const save = activeSave();
    const done = !!save?.stats.lobbyTour || !!save?.levels?.intramuros?.completed || !useSettings.getState().tutorials;
    return done ? [] : level.missions ?? [];
  }
  if (level.missions?.length) return level.missions;
  if (!level.goal) return [];
  return [{ id: 'main', title: 'Hanapin ang daan', kind: 'main', objectives: [{ id: 'portal', kind: 'portal', text: 'Abutin ang Liwanag Portal' }] }];
}

export function objDef(missionId: string, objId: string): ObjectiveDef | undefined {
  return runtime.defs.find((m) => m.id === missionId)?.objectives.find((o) => o.id === objId);
}

export function startMissions(level: LevelDef, onMainFailed?: () => void) {
  runtime.defs = defaultMissions(level);
  runtime.hintsUsed = 0;
  runtime.onMainFailed = onMainFailed ?? null;
  const timers = DIFFICULTIES[activeSave()?.difficulty ?? 'normal'].timers;
  const states: MissionState[] = runtime.defs.map((m) => ({
    id: m.id,
    title: m.title,
    kind: m.kind,
    desc: m.desc,
    done: false,
    timeLeft: m.timer && timers ? m.timer : undefined,
    objectives: m.objectives.map(
      (o): ObjectiveState => ({
        id: o.id,
        text: o.text,
        done: false,
        target: o.kind === 'collect' ? o.count : o.kind === 'photograph' && (o.count ?? 1) > 1 ? o.count : undefined,
        progress: o.kind === 'collect' || o.kind === 'photograph' ? 0 : undefined,
      }),
    ),
  }));
  useMissions.getState().setAll(level.id, states);
}

function inZone(z: Zone, p: THREE.Vector3) {
  const dx = p.x - z.pos[0];
  const dy = p.y - z.pos[1];
  const dz = p.z - z.pos[2];
  return dx * dx + dy * dy + dz * dz < z.radius * z.radius;
}

function boxHitsZone(b: number[], z: Zone) {
  const cx = Math.max(b[0], Math.min(z.pos[0], b[3]));
  const cy = Math.max(b[1], Math.min(z.pos[1], b[4]));
  const cz = Math.max(b[2], Math.min(z.pos[2], b[5]));
  const dx = cx - z.pos[0];
  const dy = cy - z.pos[1];
  const dz = cz - z.pos[2];
  return dx * dx + dy * dy + dz * dz < z.radius * z.radius;
}

/** Mark objectives done; finishes missions whose objectives are all done. */
function complete(missionId: string, objId: string, progress?: number) {
  const st = useMissions.getState();
  const m = st.missions.find((x) => x.id === missionId);
  if (!m || m.done || m.failed) return;
  const o = m.objectives.find((x) => x.id === objId);
  if (!o || o.done) return;
  const reached = o.target === undefined || (progress ?? 0) >= o.target;
  st.patch(missionId, (mm) => ({
    ...mm,
    objectives: mm.objectives.map((x) => (x.id === objId ? { ...x, progress: progress ?? x.progress, done: reached } : x)),
  }));
  if (!reached) return;
  sfx.pickup();
  toast('info', m.kind === 'main' ? 'Objective complete!' : m.kind === 'side' ? `${m.title}` : 'Kuha Challenge progress!', o.text);
  checkMissionDone(missionId);
  emit({ type: 'objective', missionId, objId });
}

function checkMissionDone(missionId: string) {
  const m = useMissions.getState().missions.find((x) => x.id === missionId);
  if (!m || m.done) return;
  if (m.objectives.every((o) => o.done)) {
    useMissions.getState().patch(missionId, (mm) => ({ ...mm, done: true, timeLeft: undefined }));
    const def = runtime.defs.find((d) => d.id === missionId);
    if (def?.reward) {
      useSave.getState().update((s) => ({ piso: s.piso + (def.reward!.piso ?? 0), liwanag: s.liwanag + (def.reward!.liwanag ?? 0) }));
    }
    if (m.kind === 'challenge') toast('reward', `Kuha Challenge: ${m.title}`, 'Nagawa mo!');
    if (m.kind === 'side') toast('reward', `Side mission: ${m.title}`, def?.reward?.piso ? `Tapos na! +₱${def.reward.piso}` : 'Tapos na!');
  }
}

export function missionEvent(e: GameEvent) {
  if (e.type === 'hint') runtime.hintsUsed++;
  for (const m of useMissions.getState().missions) {
    if (m.done || m.failed) continue;
    for (const o of m.objectives) {
      if (o.done) continue;
      const d = objDef(m.id, o.id);
      if (!d) continue;
      if (d.kind === 'photograph' && e.type === 'photoTaken' && e.tags.includes(d.tag) && (!d.lens || e.lens === d.lens)) complete(m.id, o.id, (o.progress ?? 0) + 1);
      else if (d.kind === 'placeScaled' && e.type === 'photoPlaced' && (d.min === undefined || e.scale >= d.min) && (d.max === undefined || e.scale <= d.max)) complete(m.id, o.id);
      else if (
        d.kind === 'placeInZone' &&
        e.type === 'photoPlaced' &&
        (!d.tag || e.tags.includes(d.tag)) &&
        (!d.allTags || d.allTags.every((t) => e.tags.includes(t))) &&
        (!d.lens || e.lens === d.lens) &&
        e.boxes.some((b) => boxHitsZone(b, d.zone))
      )
        complete(m.id, o.id);
      else if (d.kind === 'deliver' && e.type === 'deliver' && e.npcId === d.npc && e.tags.includes(d.tag)) complete(m.id, o.id);
      else if (d.kind === 'talk' && e.type === 'talk' && e.npcId === d.npc) complete(m.id, o.id);
      else if (d.kind === 'emote' && e.type === 'emote' && e.emote === d.emote) complete(m.id, o.id);
      else if (d.kind === 'collect' && e.type === 'collect' && (d.what === 'any' || d.what === e.kind)) complete(m.id, o.id, (o.progress ?? 0) + 1);
    }
  }
}

/** Per-frame: zones and timers. */
export function updateMissions(dt: number) {
  const st = useMissions.getState();
  for (const m of st.missions) {
    if (m.done || m.failed) continue;
    for (const o of m.objectives) {
      const d = objDef(m.id, o.id);
      if (!o.done && d?.kind === 'reach' && inZone(d.zone, playerState.position)) complete(m.id, o.id);
      else if (!o.done && d?.kind === 'flag' && hasFlag(d.flag)) complete(m.id, o.id);
    }
    if (m.timeLeft !== undefined && levelClock.running) {
      const left = m.timeLeft - dt;
      if (left <= 0) {
        st.patch(m.id, (mm) => ({ ...mm, timeLeft: 0, failed: true }));
        sfx.error();
        toast('warning', 'Naubos ang oras!', m.kind === 'main' ? 'Subukan ulit!' : m.title);
        if (m.kind === 'main') window.setTimeout(() => runtime.onMainFailed?.(), 1800);
      } else if (Math.floor(left) !== Math.floor(m.timeLeft)) {
        st.patch(m.id, (mm) => ({ ...mm, timeLeft: left }));
      } else {
        m.timeLeft = left; // silent tick (no re-render every frame)
      }
    }
  }
}

/** The portal opens once every non-end objective of the main mission is done. */
export function portalOpen() {
  const main = useMissions.getState().missions.find((m) => m.kind === 'main');
  if (!main) return true;
  return main.objectives.every((o) => o.done || END_KINDS.has(objDef(main.id, o.id)?.kind ?? ''));
}

/** Judge end-of-level objectives. Returns ids of challenges completed this run. */
export function finalizeMissions(time: number, photos: number): string[] {
  const st = useMissions.getState();
  for (const m of st.missions) {
    if (m.done || m.failed) continue;
    for (const o of m.objectives) {
      if (o.done) continue;
      const d = objDef(m.id, o.id);
      if (!d) continue;
      const ok =
        d.kind === 'portal' ||
        (d.kind === 'maxPhotos' && photos <= d.max) ||
        (d.kind === 'underTime' && time <= d.seconds) ||
        (d.kind === 'noHints' && runtime.hintsUsed === 0) ||
        (d.kind === 'noFlag' && !hasFlag(d.flag));
      if (ok) st.patch(m.id, (mm) => ({ ...mm, objectives: mm.objectives.map((x) => (x.id === o.id ? { ...x, done: true } : x)) }));
    }
    checkMissionDone(m.id);
  }
  return useMissions.getState().missions.filter((m) => m.kind === 'challenge' && m.done).map((m) => m.id);
}

export function challengeCount() {
  return runtime.defs.filter((m) => m.kind === 'challenge').length;
}

export function hintsUsed() {
  return runtime.hintsUsed;
}

/** Debug/test hook: complete all non-end objectives of the main mission. */
export function debugCompleteMain() {
  const main = useMissions.getState().missions.find((m) => m.kind === 'main');
  if (!main) return;
  useMissions.getState().patch(main.id, (mm) => ({
    ...mm,
    objectives: mm.objectives.map((o) => (END_KINDS.has(objDef(main.id, o.id)?.kind ?? '') ? o : { ...o, done: true })),
  }));
}

/** Zones of unfinished "place a photo here" objectives (drawn as glowing rings). */
export function activeZones(): { id: string; zone: Zone }[] {
  const out: { id: string; zone: Zone }[] = [];
  const missions = useMissions.getState().missions;
  // An objective waiting for a prerequisite (`after`) shows no ring yet.
  const ready = (ref?: string) => {
    if (!ref) return true;
    const [mid, oid] = ref.split(':');
    const m = missions.find((x) => x.id === mid);
    return !!m && (m.done || !!m.objectives.find((x) => x.id === oid)?.done);
  };
  for (const m of missions) {
    if (m.done || m.failed) continue;
    for (const o of m.objectives) {
      const d = objDef(m.id, o.id);
      if (!o.done && d?.kind === 'placeInZone' && m.kind !== 'challenge' && ready(d.after)) out.push({ id: `${m.id}:${o.id}`, zone: d.zone });
    }
  }
  return out;
}

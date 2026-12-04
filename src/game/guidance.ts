/**
 * Player guidance: which objective is current, where it is in the world, and
 * the names to call it (from the level's location registry). Used by the
 * objective beacon, the screen-edge arrow, the mission tracker, place/zone/
 * photo-target labels and the map.
 */
import * as THREE from 'three';
import { world } from '@/engine/world';
import { useMissions } from '@/store/missionStore';
import { usePhotoUI } from '@/store/photoStore';
import { session } from '@/photo/session';
import { activeSubjects } from '@/life/subjects';
import type { LevelDef, PlaceDef } from '@/levels/types';
import type { ObjectiveDef } from './missionTypes';
import { objDef, portalOpen } from './missions';

/** Live NPC positions (kept up to date by the NPC components). */
export const npcLive = new Map<string, THREE.Vector3>();

const END = new Set(['maxPhotos', 'underTime', 'noHints', 'noFlag']);

export interface CurrentObjective {
  missionId: string;
  def: ObjectiveDef;
  progress?: number;
  target?: number;
}

/** A side mission the player chose to follow (an NPC gave it); the waypoint then guides it. */
export const tracking = { id: null as string | null };

/** The mission the tracker/waypoint follows: a tracked side mission, else the main one. */
export function trackedMission() {
  const ms = useMissions.getState().missions;
  const t = tracking.id ? ms.find((m) => m.id === tracking.id && !m.done && !m.failed) : undefined;
  return t ?? ms.find((m) => m.kind === 'main' && !m.done && !m.failed);
}

/** The first unfinished objective of the followed mission (the portal once everything else is done). */
export function currentObjective(): CurrentObjective | null {
  const main = trackedMission();
  if (!main) return null;
  for (const o of main.objectives) {
    if (o.done) continue;
    const d = objDef(main.id, o.id);
    if (!d || END.has(d.kind)) continue;
    if (d.kind === 'portal' && !portalOpen()) continue;
    return { missionId: main.id, def: d, progress: o.progress, target: o.target };
  }
  return null;
}

/** Every unfinished objective of active main + side missions. */
export function openObjectives(): CurrentObjective[] {
  const out: CurrentObjective[] = [];
  const missions = useMissions.getState().missions;
  const isDone = (ref: string) => {
    const [mid, oid] = ref.split(':');
    const m = missions.find((x) => x.id === mid);
    return !!m && (m.done || !!m.objectives.find((x) => x.id === oid)?.done);
  };
  for (const m of missions) {
    if (m.done || m.failed || m.kind === 'challenge') continue;
    for (const o of m.objectives) {
      if (o.done) continue;
      const d = objDef(m.id, o.id);
      if (d && !END.has(d.kind) && (!d.after || isDone(d.after))) out.push({ missionId: m.id, def: d, progress: o.progress, target: o.target });
    }
  }
  return out;
}

export function placeById(level: LevelDef, id: string): PlaceDef | undefined {
  return level.places?.find((p) => p.id === id);
}

let tagCache: { version: number; map: Map<string, THREE.Vector3 | null> } = { version: -1, map: new Map() };
const _box = new THREE.Box3();

/** Center-top of the first world piece carrying a tag (cached per world version). */
export function pieceWithTag(tag: string): THREE.Vector3 | null {
  if (tagCache.version !== world.version) tagCache = { version: world.version, map: new Map() };
  if (tagCache.map.has(tag)) return tagCache.map.get(tag)!;
  let found: THREE.Vector3 | null = null;
  for (const p of world.pieces) {
    if (!p.tags.includes(tag)) continue;
    p.geometry.computeBoundingBox();
    _box.copy(p.geometry.boundingBox!);
    found = new THREE.Vector3((_box.min.x + _box.max.x) / 2, _box.max.y, (_box.min.z + _box.max.z) / 2);
    break;
  }
  tagCache.map.set(tag, found);
  return found;
}

export interface GuideTarget {
  pos: THREE.Vector3;
  /** Registry name shown with the distance. */
  name: string;
}

/** Where an objective happens (null when it has no single place, e.g. "collect 5 coins"). */
export function objectiveTarget(level: LevelDef, d: ObjectiveDef): GuideTarget | null {
  // Multi-photo objectives guide the player to each source in order, then to the placement target.
  if (d.sources?.length) {
    const slots = usePhotoUI.getState().slots;
    const nextSource = d.sources.find((source) => !slots.some((slot) => slot.tags.includes(source.tag)));
    if (nextSource) {
      const pl = placeById(level, nextSource.place);
      if (pl) return { pos: new THREE.Vector3(...pl.pos), name: pl.name };
    }
  }
  // A flag task may need a pre-made postcard before it can be placed. Lead to
  // its stand until that exact poster is in the player's photo slots.
  if (d.kind === 'flag' && d.from) {
    const source = placeById(level, d.from);
    const poster = source && level.posters?.map((item) => ({ item, distance: Math.hypot(item.position[0] - source.pos[0], item.position[2] - source.pos[2]) }))
      .sort((a, b) => a.distance - b.distance)[0]?.item;
    const hasPoster = poster && usePhotoUI.getState().slots.some((slot) => session.photos.get(slot.id)?.posterId === poster.id);
    if (source && poster && !hasPoster) return { pos: new THREE.Vector3(...source.pos), name: source.name };
  }
  // First go get what's needed (e.g. photograph the fountain), then bring it to the slot.
  if (d.from && 'tag' in d && d.tag && !usePhotoUI.getState().slots.some((s) => s.tags.includes(d.tag!))) {
    const pl = placeById(level, d.from);
    if (pl) return { pos: new THREE.Vector3(...pl.pos), name: pl.name };
  }
  if (d.at) {
    if (typeof d.at === 'string') {
      const pl = placeById(level, d.at);
      if (pl) return { pos: new THREE.Vector3(...pl.pos), name: d.subject ?? pl.name };
    } else return { pos: new THREE.Vector3(...d.at), name: d.subject ?? '' };
  }
  switch (d.kind) {
    case 'reach':
    case 'placeInZone':
      return { pos: new THREE.Vector3(...d.zone.pos), name: '' };
    case 'talk':
    case 'deliver': {
      const npc = level.npcs?.find((n) => n.id === d.npc);
      const live = npcLive.get(d.npc);
      if (live) return { pos: live.clone().add(new THREE.Vector3(0, 2, 0)), name: npc?.name ?? '' };
      if (npc) return { pos: new THREE.Vector3(npc.pos[0], npc.pos[1] + 2, npc.pos[2]), name: npc.name };
      return null;
    }
    case 'photograph': {
      const pl = placeById(level, d.tag);
      if (pl) return { pos: new THREE.Vector3(...pl.pos), name: pl.name };
      const p = pieceWithTag(d.tag);
      if (p) return { pos: p, name: '' };
      const s = activeSubjects().find((x) => x.tags.includes(d.tag));
      return s ? { pos: s.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), name: '' } : null;
    }
    case 'portal':
      return level.goal ? { pos: new THREE.Vector3(level.goal.pos[0], level.goal.pos[1] + 1.6, level.goal.pos[2]), name: 'Liwanag Portal' } : null;
    default:
      return null;
  }
}

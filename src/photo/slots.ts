/**
 * Missing Object Slots: "put the fountain back on its pedestal". When a photo
 * is snapped while such an objective is open, the WHOLE tagged objects in the
 * frame are remembered (unclipped, with how much of each was visible). Placing
 * the photo while facing the slot extracts only the needed object and sets it
 * exactly on the slot, grounded; ground, buildings, trees, people and animals
 * in the photo are ignored. A photo showing too little of the object is
 * refused without using it up.
 */
import * as THREE from 'three';
import { makePiece, world, type WorldPiece } from '@/engine/world';
import { openObjectives } from '@/game/guidance';
import type { ObjectiveDef } from '@/game/missionTypes';
import type { FrustumParams } from './frustum';
import { worldFrustum } from './frustum';
import type { Photo, WholeObject } from './types';

type SlotObjective = Extract<ObjectiveDef, { kind: 'placeInZone' }> & { slot: NonNullable<Extract<ObjectiveDef, { kind: 'placeInZone' }>['slot']>; tag: string };

function openSlots(): SlotObjective[] {
  return openObjectives()
    .map((o) => o.def)
    .filter((d): d is SlotObjective => d.kind === 'placeInZone' && !!d.slot && !!d.tag);
}

const _p = new THREE.Vector3();

/** At snap time: remember whole objects that open slots need, with their visible fraction. */
export function captureWhole(camWorld: THREE.Matrix4, params: FrustumParams): WholeObject[] {
  const tags = new Set(openSlots().map((s) => s.tag));
  if (!tags.size) return [];
  const fr = worldFrustum(params, camWorld);
  const out: WholeObject[] = [];
  for (const p of world.pieces) {
    if (!p.flags.photographable || !p.tags.some((t) => tags.has(t))) continue;
    // Share of the object's vertices inside the frustum ≈ how much of it is in the photo.
    const pos = p.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 600));
    let inside = 0;
    let total = 0;
    for (let i = 0; i < pos.count; i += step) {
      total++;
      if (fr.containsPoint(_p.fromBufferAttribute(pos, i))) inside++;
    }
    if (!inside) continue;
    out.push({ name: p.name, tags: [...p.tags], geometry: p.geometry.clone(), mat: p.mat, collide: p.collide, castShadow: p.castShadow, visible: inside / Math.max(1, total), count: total });
  }
  return out;
}

export type SlotPick = { pieces: WorldPiece[]; def: SlotObjective } | { incomplete: string } | null;

/**
 * At placement: if the player faces an open slot and the photo holds its object,
 * return the piece to add (the object set on the slot). `incomplete` when the
 * object is only partly in the photo. null = not a slot placement.
 */
export function pickSlot(photo: Photo, camWorld: THREE.Matrix4): SlotPick {
  const cam = new THREE.Vector3().setFromMatrixPosition(camWorld);
  const fwd = new THREE.Vector3(0, 0, -1).transformDirection(camWorld);
  for (const d of openSlots()) {
    const at = new THREE.Vector3(...d.zone.pos);
    const to = at.clone().sub(cam);
    const dist = to.length();
    if (dist > (d.slot.range ?? 45) || fwd.angleTo(to.normalize()) > THREE.MathUtils.degToRad(32)) continue;
    // One object can be several pieces (stone + water): group them by their spawn name.
    const groups = new Map<string, WholeObject[]>();
    for (const w of photo.whole ?? []) if (w.tags.includes(d.tag)) groups.set(w.name, [...(groups.get(w.name) ?? []), w]);
    if (!groups.size) continue;
    const vis = (g: WholeObject[]) => g.reduce((a, w) => a + w.visible * w.count, 0) / Math.max(1, g.reduce((a, w) => a + w.count, 0));
    const best = [...groups.values()].sort((a, b) => vis(b) - vis(a))[0];
    if (vis(best) < (d.slot.minVisible ?? 0.8)) return { incomplete: d.subject ?? d.tag };
    const box = new THREE.Box3();
    for (const w of best) {
      w.geometry.computeBoundingBox();
      box.union(w.geometry.boundingBox!);
    }
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    const m = new THREE.Matrix4().makeTranslation(-cx, 0, -cz);
    if (d.slot.yaw) m.premultiply(new THREE.Matrix4().makeRotationY(d.slot.yaw));
    m.premultiply(new THREE.Matrix4().makeTranslation(at.x, (d.slot.y ?? at.y) - box.min.y, at.z));
    const pieces = best.map((w) => {
      const g = w.geometry.clone().applyMatrix4(m);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      return makePiece({ name: `slot:${w.name}`, geometry: g, mat: w.mat, collide: w.collide, castShadow: w.castShadow, tags: w.tags, flags: { photographable: true, anchored: false } });
    });
    return { pieces, def: d };
  }
  return null;
}

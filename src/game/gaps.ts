/**
 * Gaps ("Puwang"): cut-out parts of a world (a missing bridge, stairs, a
 * street) that must be restored with the matching pre-made photo (a poster /
 * postcard / Lola's old photo) found somewhere in the level.
 *
 * The poster's staged scene is shot from a camera placed exactly like the
 * gap's world viewpoint relative to the missing piece, so placing it from that
 * viewpoint rebuilds the piece where it belongs. Alignment assist: holding the photo near the viewpoint shows a
 * ghost; within tolerance the frame turns green and the placement SNAPS to the
 * exact viewpoint (looser on easy difficulties, tight on Batikan). Filling a
 * gap sets the flag `gap:<id>` (main missions use it) and a checkpoint.
 */
import * as THREE from 'three';
import { activeSave } from '@/store/saveStore';
import type { LevelDef } from '@/levels/types';
import { cameraMatrix, type PosterDef } from '@/photo/posters';

export interface GapDef {
  id: string;
  /** Display name ("Tulay ng Puerta Real"). */
  title: string;
  /** The empty region (glowing outline + floating dust until filled). */
  box: { min: [number, number, number]; max: [number, number, number] };
  /** The pre-made photo that restores it. */
  poster: PosterDef;
  /** World viewpoint (eye position, yaw, pitch) the photo was "taken" from. */
  view: { pos: [number, number, number]; yaw: number; pitch: number };
  /** Optional ride gate that opens as soon as this route gap is restored. */
  restoreFlag?: string;
  /** Always place the matching poster from this saved view, regardless of the live camera angle. */
  alwaysSnap?: boolean;
}

/** Live alignment state for the HUD (green frame) and the stand-here marker. */
export const gapAssist = { gap: null as GapDef | null, ready: false, dist: 0, angle: 0 };

export function gapFlag(id: string) {
  return `gap:${id}`;
}

export function gapForPoster(level: LevelDef, posterId: string | undefined) {
  return posterId ? level.gaps?.find((g) => g.poster.id === posterId) ?? null : null;
}

/** Position/angle tolerance by difficulty (Batikan = weak assist). */
export function tolerance() {
  const d = activeSave()?.difficulty ?? 'normal';
  return d === 'batikan' ? { pos: 0.9, deg: 7 } : d === 'mahirap' ? { pos: 1.4, deg: 11 } : { pos: 2.4, deg: 18 };
}

const _f = new THREE.Vector3();
const _g = new THREE.Vector3();

/** How far the current camera is from a gap's viewpoint (meters, degrees). */
export function alignment(gap: GapDef, camWorld: THREE.Matrix4) {
  const view = cameraMatrix(gap.view.pos, gap.view.yaw, gap.view.pitch);
  const dist = new THREE.Vector3().setFromMatrixPosition(camWorld).distanceTo(new THREE.Vector3().setFromMatrixPosition(view));
  _f.set(0, 0, -1).transformDirection(camWorld);
  _g.set(0, 0, -1).transformDirection(view);
  return { dist, angle: THREE.MathUtils.radToDeg(_f.angleTo(_g)), view };
}

export function gapCenter(g: GapDef) {
  return new THREE.Vector3((g.box.min[0] + g.box.max[0]) / 2, (g.box.min[1] + g.box.max[1]) / 2, (g.box.min[2] + g.box.max[2]) / 2);
}

/** Does a placed piece box fill a good part of the gap? */
export function boxFillsGap(g: GapDef, b: number[]) {
  const ix = Math.max(0, Math.min(b[3], g.box.max[0]) - Math.max(b[0], g.box.min[0]));
  const iy = Math.max(0, Math.min(b[4], g.box.max[1]) - Math.max(b[1], g.box.min[1]));
  const iz = Math.max(0, Math.min(b[5], g.box.max[2]) - Math.max(b[2], g.box.min[2]));
  const gv = (g.box.max[0] - g.box.min[0]) * (g.box.max[2] - g.box.min[2]);
  return (ix * iz) / Math.max(1e-3, gv) > 0.35 && iy > 0;
}

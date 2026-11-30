/**
 * Camera placement for first- and third-person modes. Third-person uses a ray
 * cast against the physics world so walls never block the view of the player.
 */
import * as THREE from 'three';
import type RAPIER_NS from '@dimforge/rapier3d-compat';
import { playerState } from './playerState';

type Rapier = typeof RAPIER_NS;

const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _pivot = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

export const TP_DISTANCE = 4.4;
export const TP_PIVOT_HEIGHT = 1.5;
export const TP_SHOULDER = 0.35;

export interface CamRigState {
  tpDist: number;
  pivotY: number;
  bobPhase: number;
  /** 0 = first person, 1 = third person (blends during the V toggle). */
  blend: number;
}

export function createCamRigState(): CamRigState {
  return { tpDist: TP_DISTANCE, pivotY: playerState.position.y, bobPhase: 0, blend: 1 };
}

/** Look direction from yaw/pitch (yaw 0 looks toward -Z). */
export function lookDir(yaw: number, pitch: number, out = new THREE.Vector3()) {
  return out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
}

export function updateCamera(
  camera: THREE.PerspectiveCamera,
  st: CamRigState,
  dt: number,
  thirdPerson: boolean,
  reduceMotion: boolean,
  physics: RAPIER_NS.World,
  rapier: Rapier,
  playerBody: RAPIER_NS.RigidBody | null,
) {
  const p = playerState.position;
  st.blend += ((thirdPerson ? 1 : 0) - st.blend) * (1 - Math.exp(-dt * 10));
  if (Math.abs(st.blend - (thirdPerson ? 1 : 0)) < 0.002) st.blend = thirdPerson ? 1 : 0;

  // Smooth only the vertical follow so stairs/steps don't jolt the view.
  st.pivotY += (p.y - st.pivotY) * (1 - Math.exp(-dt * 18));
  if (Math.abs(p.y - st.pivotY) > 2) st.pivotY = p.y;

  // First-person eye with optional head bob.
  const moving = playerState.grounded && playerState.speed01 > 0.1;
  if (moving) st.bobPhase += dt * (playerState.locomotion === 'run' ? 13 : 9.5);
  const steady = playerState.fovOverride !== null; // camera raised: no head bob
  const bobAmt = reduceMotion || !moving || steady ? 0 : 0.035 * playerState.speed01;
  const eyeY = st.pivotY + playerState.eyeHeight + Math.sin(st.bobPhase * 2) * bobAmt;

  lookDir(playerState.yaw, playerState.pitch, _dir);
  _right.set(Math.cos(playerState.yaw), 0, -Math.sin(playerState.yaw));

  if (st.blend < 0.001) {
    camera.position.set(p.x, eyeY, p.z);
  } else {
    _pivot.set(p.x, st.pivotY + TP_PIVOT_HEIGHT, p.z).addScaledVector(_right, TP_SHOULDER * st.blend);
    // Cast from pivot backwards to keep the camera out of walls.
    let want = TP_DISTANCE * st.blend;
    const ray = new rapier.Ray({ x: _pivot.x, y: _pivot.y, z: _pivot.z }, { x: -_dir.x, y: -_dir.y, z: -_dir.z });
    const hit = physics.castRay(ray, want + 0.3, true, undefined, undefined, undefined, playerBody ?? undefined);
    if (hit) want = Math.max(0.3, Math.min(want, hit.timeOfImpact - 0.3));
    // Snap in quickly when blocked, ease back out.
    const k = want < st.tpDist ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * 4);
    st.tpDist += (want - st.tpDist) * k;
    const fpEye = _pivot.clone().set(p.x, eyeY, p.z);
    const tpPos = _pivot.clone().addScaledVector(_dir, -st.tpDist);
    camera.position.lerpVectors(fpEye, tpPos, Math.min(1, st.blend));
  }
  // Shutter shake: quick decaying jitter.
  let sx = 0;
  let sy = 0;
  if (playerState.shake > 0.001 && !reduceMotion) {
    const s = playerState.shake * 0.02;
    sx = (Math.random() - 0.5) * s;
    sy = (Math.random() - 0.5) * s;
  }
  playerState.shake *= Math.exp(-dt * 9);
  _euler.set(playerState.pitch + sx, playerState.yaw + sy, 0, 'YXZ');
  camera.quaternion.setFromEuler(_euler);
}

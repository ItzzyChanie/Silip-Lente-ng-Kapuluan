/**
 * Player safety after a placement: if new geometry overlaps (or swallowed) the
 * player's capsule, find the nearest free spot (prefer straight up, then rings
 * around) so the player can never get trapped inside a photo.
 */
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import type { WorldPiece } from '@/engine/world';
import { PLAYER_HALF_HEIGHT, PLAYER_RADIUS } from '@/engine/playerState';

type BVHGeo = THREE.BufferGeometry & { boundsTree?: MeshBVH };

function bvhOf(g: BVHGeo) {
  if (!g.boundsTree) g.boundsTree = new MeshBVH(g, { indirect: true });
  return g.boundsTree;
}

const DIRS = [
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0),
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(-1, 0, 0),
  new THREE.Vector3(0, 0, 1),
  new THREE.Vector3(0, 0, -1),
];
const _ray = new THREE.Ray();
const _target = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 };

/** Majority vote of rays: does the nearest hit face point away from us (= inside)? */
function insideSolid(p: THREE.Vector3, bvh: MeshBVH) {
  let inside = 0;
  let votes = 0;
  for (const d of DIRS) {
    _ray.origin.copy(p);
    _ray.direction.copy(d);
    const hit = bvh.raycastFirst(_ray, THREE.DoubleSide);
    if (!hit || !hit.face) continue;
    votes++;
    if (hit.face.normal.dot(d) > 0) inside++;
  }
  return votes >= 3 && inside / votes > 0.5;
}

function capsuleClear(feet: THREE.Vector3, bvhs: MeshBVH[]) {
  // Negative margin: merely touching a surface (standing on new ground) is fine.
  const margin = -0.07;
  const centers = [
    new THREE.Vector3(feet.x, feet.y + PLAYER_RADIUS, feet.z),
    new THREE.Vector3(feet.x, feet.y + PLAYER_RADIUS + PLAYER_HALF_HEIGHT, feet.z),
    new THREE.Vector3(feet.x, feet.y + PLAYER_RADIUS + PLAYER_HALF_HEIGHT * 2, feet.z),
  ];
  for (const bvh of bvhs) {
    for (const c of centers) {
      const hit = bvh.closestPointToPoint(c, _target, 0, PLAYER_RADIUS + margin);
      if (hit && hit.distance < PLAYER_RADIUS + margin) return false;
    }
    if (insideSolid(centers[1], bvh)) return false;
  }
  return true;
}

/**
 * Returns a new feet position if the player must be moved, or null if fine.
 * Only the newly ADDED pieces can trap the player (cuts only remove volume).
 */
export function findSafeSpot(feet: THREE.Vector3, added: WorldPiece[]): THREE.Vector3 | null {
  const near = added.filter((p) => {
    if (!p.collide) return false;
    const bb = p.geometry.boundingBox;
    return !!bb && bb.distanceToPoint(feet) < 12;
  });
  if (!near.length) return null;
  const bvhs = near.map((p) => bvhOf(p.geometry as BVHGeo));
  if (capsuleClear(feet, bvhs)) return null;

  const c = new THREE.Vector3();
  // 1) Straight up (ends up standing on top of whatever appeared).
  for (let dy = 0.25; dy <= 12; dy += 0.25) {
    c.set(feet.x, feet.y + dy, feet.z);
    if (capsuleClear(c, bvhs)) return c.clone();
  }
  // 2) Rings around at a few heights.
  for (let r = 0.6; r <= 8; r += 0.6) {
    for (const dy of [0, 1, 2.5, -1]) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        c.set(feet.x + Math.cos(ang) * r, feet.y + dy, feet.z + Math.sin(ang) * r);
        if (capsuleClear(c, bvhs)) return c.clone();
      }
    }
  }
  return null;
}

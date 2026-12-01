import * as THREE from 'three';

/** Where the lobby's points of interest are (NPC placement, interactions). */
export const LOBBY_SPOTS = {
  church: new THREE.Vector3(0, 3, -52),
  workshop: new THREE.Vector3(-30, 0, -22),
  store: new THREE.Vector3(32, 0, -14),
  studio: new THREE.Vector3(30, 0, 16),
  gallery: new THREE.Vector3(-30, 0, 16),
  board: new THREE.Vector3(-12, 0.12, 12),
  terminal: new THREE.Vector3(0, 0, 38),
};

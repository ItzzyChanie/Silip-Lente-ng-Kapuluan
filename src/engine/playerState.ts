/**
 * High-frequency player state shared between systems (controller, camera, avatar,
 * lights, photo system). Mutated every frame; never put this in React state.
 */
import * as THREE from 'three';
import { activeGround } from '@/terrain/activeGround';

export type Locomotion = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'swim' | 'tread';

export const playerState = {
  /** Feet position (bottom of the capsule). */
  position: new THREE.Vector3(0, 2, 8),
  velocity: new THREE.Vector3(),
  /** Look angles (radians). yaw 0 looks toward -Z. */
  yaw: Math.PI,
  pitch: -0.1,
  /** Direction the avatar body faces (third-person turns smoothly toward movement). */
  bodyYaw: Math.PI,
  grounded: true,
  locomotion: 'idle' as Locomotion,
  /** 0..1 horizontal speed fraction (for animation blending). */
  speed01: 0,
  /** Seconds since the last landing (for land squash). */
  sinceLand: 10,
  /** Head height above feet in first-person. */
  eyeHeight: 1.55,
  spawn: new THREE.Vector3(0, 2, 8),
  spawnYaw: Math.PI,
  /** Set to make the controller teleport the physics body to `teleportTarget`. */
  pendingTeleport: false,
  teleportTarget: new THREE.Vector3(0, 2, 8),
  /** Where lights/shadows center (the player, or the menu flyover's orbit center). */
  focus: new THREE.Vector3(),
  /** Camera FOV forced by the photo tool (viewfinder framing), or null. */
  fovOverride: null as number | null,
  /** Camera shake amount (decays). */
  shake: 0,
  /** Movement disabled (dialogue, cutscenes). */
  frozen: false,
  /** Seat position (feet) while riding a vehicle; the vehicle updates it every frame. */
  ride: null as THREE.Vector3 | null,
  /** Installed by the active rideable vehicle; E uses it to dismount. */
  dismountRide: null as (() => void) | null,
  /** Swimming (in a water volume deeper than the player). */
  swimming: false,
  /** The camera is below a water surface (blue tint, muffled sound). */
  underwater: false,
  /** Last place the player stood on solid ground (respawn after falling out of the world / getting stuck). */
  safe: null as THREE.Vector3 | null,
  safeYaw: Math.PI,
};

/** Teleport the player (feet position) on the next physics frame. */
export function teleportPlayer(pos: THREE.Vector3, yaw?: number) {
  playerState.position.copy(pos);
  playerState.teleportTarget.copy(pos);
  playerState.velocity.set(0, 0, 0);
  if (yaw !== undefined) {
    playerState.yaw = yaw;
    playerState.bodyYaw = yaw;
  }
  playerState.pendingTeleport = true;
}

export const PLAYER_RADIUS = 0.35;
export const PLAYER_HALF_HEIGHT = 0.5; // capsule cylinder half-length
export const PLAYER_HEIGHT = PLAYER_HALF_HEIGHT * 2 + PLAYER_RADIUS * 2; // 1.7m

/** Back to the last checkpoint (level spawn or the last checkpoint reached). */
export function respawnPlayer() {
  playerState.swimming = false;
  // Spawn above the sampled ground so uneven terrain or a stale checkpoint Y
  // cannot put the capsule inside the floor. Gravity gives the player a short,
  // visible drop back onto the checkpoint.
  // Never below the checkpoint's own height: some spawns stand on built decks
  // above the terrain (Manila's Esplanade), which the terrain height can't see.
  const landing = playerState.spawn.clone();
  landing.y = Math.max(activeGround(landing.x, landing.z, landing.y) + 0.9, playerState.spawn.y + 0.5);
  teleportPlayer(landing, playerState.spawnYaw);
}

/** Back to the last safe ground the player stood on (falls / stuck), else the checkpoint. */
export function respawnSafe() {
  playerState.swimming = false;
  if (playerState.safe) {
    const landing = playerState.safe.clone();
    landing.y = activeGround(landing.x, landing.z, landing.y) + 0.9;
    teleportPlayer(landing, playerState.safeYaw);
  }
  else respawnPlayer();
}

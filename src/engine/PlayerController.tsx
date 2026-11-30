/**
 * Player: kinematic capsule driven by Rapier's character controller (slopes,
 * auto-step, snap-to-ground), with coyote time + jump buffering for a forgiving
 * feel. Also drives the camera (first/third person) and the avatar animation.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { input } from './input';
import { playerState, PLAYER_HALF_HEIGHT, PLAYER_RADIUS, respawnPlayer } from './playerState';
import { createCamRigState, updateCamera } from './cameraRig';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { BlockyRig } from '@/characters/rig';

const WALK_SPEED = 4.4;
const RUN_SPEED = 7.4;
const GRAVITY = -24;
const JUMP_VELOCITY = 8.4;
const COYOTE = 0.12;
const JUMP_BUFFER = 0.14;
const KILL_Y = -30;
const CENTER_OFFSET = PLAYER_HALF_HEIGHT + PLAYER_RADIUS;

const _wish = new THREE.Vector3();

export function PlayerController() {
  const { world, rapier } = useRapier();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const body = useRef<RapierRigidBody>(null);
  const rig = useMemo(() => new BlockyRig(), []);
  const cam = useMemo(() => createCamRigState(), []);
  const timers = useRef({ sinceGrounded: 0, sinceJumpPress: 10, airTime: 0 });

  const controllerRef = useRef<ReturnType<typeof world.createCharacterController> | null>(null);

  // Created in an effect (not useMemo) so React StrictMode's mount/unmount/mount
  // cycle never leaves us holding a freed WASM controller.
  useEffect(() => {
    const c = world.createCharacterController(0.02);
    c.setUp({ x: 0, y: 1, z: 0 });
    c.enableAutostep(0.4, 0.2, false);
    c.enableSnapToGround(0.35);
    c.setMaxSlopeClimbAngle((50 * Math.PI) / 180);
    c.setMinSlopeSlideAngle((60 * Math.PI) / 180);
    c.setSlideEnabled(true);
    c.setApplyImpulsesToDynamicBodies(true);
    controllerRef.current = c;
    return () => {
      controllerRef.current = null;
      world.removeCharacterController(c);
    };
  }, [world]);

  useEffect(() => () => rig.dispose(), [rig]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const rb = body.current;
    const controller = controllerRef.current;
    if (!rb || !controller) return;
    const settings = useSettings.getState();
    const game = useGame.getState();
    const t = timers.current;

    if (playerState.pendingTeleport) {
      const s = playerState.position;
      rb.setTranslation({ x: s.x, y: s.y + CENTER_OFFSET, z: s.z }, true);
      rb.setNextKinematicTranslation({ x: s.x, y: s.y + CENTER_OFFSET, z: s.z });
      playerState.pendingTeleport = false;
      cam.pivotY = s.y;
      return;
    }

    // ----- Look -----
    if (input.locked) {
      const sens = 0.0022 * settings.sensitivity;
      playerState.yaw -= input.mouseDX * sens;
      playerState.pitch -= input.mouseDY * sens * (settings.invertY ? -1 : 1);
      const third = game.cameraMode === 'third';
      playerState.pitch = THREE.MathUtils.clamp(playerState.pitch, third ? -1.2 : -1.48, third ? 0.85 : 1.48);
      if (input.pressed('toggleView')) game.toggleCameraMode();
    }

    // ----- Move -----
    const axes = input.locked ? input.moveAxes() : { x: 0, y: 0 };
    const yaw = playerState.yaw;
    _wish.set(axes.x * Math.cos(yaw) - axes.y * Math.sin(yaw), 0, -axes.x * Math.sin(yaw) - axes.y * Math.cos(yaw));
    if (_wish.lengthSq() > 1) _wish.normalize();
    const running = input.isDown('run');
    const speed = running ? RUN_SPEED : WALK_SPEED;
    const v = playerState.velocity;
    const accel = playerState.grounded ? 14 : 4.5;
    const k = 1 - Math.exp(-accel * dt);
    v.x += (_wish.x * speed - v.x) * k;
    v.z += (_wish.z * speed - v.z) * k;

    t.sinceGrounded = playerState.grounded ? 0 : t.sinceGrounded + dt;
    t.sinceJumpPress = input.pressed('jump') ? 0 : t.sinceJumpPress + dt;
    let jumped = false;
    if (t.sinceJumpPress < JUMP_BUFFER && t.sinceGrounded < COYOTE) {
      v.y = JUMP_VELOCITY;
      t.sinceJumpPress = 10;
      t.sinceGrounded = 10;
      jumped = true;
    }
    v.y += GRAVITY * dt;
    if (playerState.grounded && !jumped && v.y < -2) v.y = -2;

    const collider = rb.collider(0);
    const desired = { x: v.x * dt, y: v.y * dt, z: v.z * dt };
    controller.computeColliderMovement(collider, desired);
    const mv = controller.computedMovement();
    const wasGrounded = playerState.grounded;
    playerState.grounded = controller.computedGrounded() && !jumped;
    if (playerState.grounded && v.y < 0) v.y = -2;
    // Bonk head on ceilings.
    if (v.y > 0 && mv.y < desired.y * 0.5) v.y = 0;
    // Kill horizontal velocity into walls so we don't "stick" with stored speed.
    if (Math.abs(mv.x) < Math.abs(desired.x) * 0.5) v.x *= 0.5;
    if (Math.abs(mv.z) < Math.abs(desired.z) * 0.5) v.z *= 0.5;

    const cur = rb.translation();
    const next = { x: cur.x + mv.x, y: cur.y + mv.y, z: cur.z + mv.z };
    if (next.y < KILL_Y) {
      respawnPlayer();
    } else {
      rb.setNextKinematicTranslation(next);
      playerState.position.set(next.x, next.y - CENTER_OFFSET, next.z);
    }

    // ----- Locomotion state for animation -----
    const hSpeed = Math.hypot(v.x, v.z);
    playerState.speed01 = Math.min(1, hSpeed / RUN_SPEED * (running ? 1 : 1.3));
    if (!playerState.grounded) t.airTime += dt;
    if (playerState.grounded && !wasGrounded && t.airTime > 0.25) playerState.sinceLand = 0;
    if (playerState.grounded) t.airTime = 0;
    playerState.sinceLand += dt;
    playerState.locomotion = !playerState.grounded
      ? v.y > 0
        ? 'jump'
        : t.airTime > 0.2
          ? 'fall'
          : 'idle'
      : hSpeed > 0.4
        ? running && hSpeed > WALK_SPEED * 0.9
          ? 'run'
          : 'walk'
        : 'idle';

    // Body faces movement in third person, look direction in first person.
    const third = game.cameraMode === 'third';
    if (third && hSpeed > 0.4) {
      const target = Math.atan2(-v.x, -v.z);
      let d = target - playerState.bodyYaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      playerState.bodyYaw += d * (1 - Math.exp(-dt * 12));
    } else if (!third) {
      playerState.bodyYaw = playerState.yaw;
    }

    // ----- Camera -----
    const fov = third ? settings.fov - 5 : settings.fov;
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov += (fov - camera.fov) * (1 - Math.exp(-dt * 8));
      camera.updateProjectionMatrix();
    }
    updateCamera(camera, cam, dt, third, settings.reduceMotion, world, rapier, rb);

    // ----- Avatar -----
    rig.root.position.copy(playerState.position);
    rig.root.position.y = cam.pivotY;
    rig.root.rotation.y = playerState.bodyYaw + Math.PI;
    rig.setVisible(cam.blend > 0.35);
    rig.update({ locomotion: playerState.locomotion, speed01: playerState.speed01, sinceLand: playerState.sinceLand, dt });
  });

  const s = playerState.position;
  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" colliders={false} position={[s.x, s.y + CENTER_OFFSET, s.z]} enabledRotations={[false, false, false]}>
        <CapsuleCollider args={[PLAYER_HALF_HEIGHT, PLAYER_RADIUS]} />
      </RigidBody>
      <primitive object={rig.root} />
    </>
  );
}

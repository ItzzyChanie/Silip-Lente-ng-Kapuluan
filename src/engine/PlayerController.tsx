/**
 * Player: kinematic capsule driven by Rapier's character controller (slopes,
 * auto-step, snap-to-ground), with coyote time + jump buffering for a forgiving
 * feel. Also drives the camera (first/third person) and the avatar animation.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useLoad } from '@/store/loadStore';
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { input } from './input';
import { respawnSafe, playerState, PLAYER_HALF_HEIGHT, PLAYER_RADIUS } from './playerState';
import { createCamRigState, updateCamera } from './cameraRig';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { BlockyRig } from '@/characters/rig';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { WHEEL_EMOTES } from '@/characters/poses';
import { useHud } from '@/store/hudStore';
import { dismissTutorial } from '@/game/tutorials';
import { emit } from '@/game/progressEvents';
import { useSave } from '@/store/saveStore';
import { lookKey, playerOutfit } from '@/game/cosmetics';
import { hasSkill, STEADY_FACTOR } from '@/game/skills';
import { usePhotoUI } from '@/store/photoStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { sparkleBurst } from '@/game/Sparkles';
import { surfaceOf, waterAt } from './water';

const WALK_SPEED = 4.4;
const RUN_SPEED = 7.4;
const GRAVITY = -24;
const JUMP_VELOCITY = 8.4;
const COYOTE = 0.12;
const JUMP_BUFFER = 0.14;
const KILL_Y = -30;
const CENTER_OFFSET = PLAYER_HALF_HEIGHT + PLAYER_RADIUS;

const _wish = new THREE.Vector3();
const STEP_ASSIST_MAX = 0.55;

/**
 * Height (above the feet) of a walkable surface just ahead, if it is low enough
 * to hop onto and there is headroom above it; otherwise null.
 */
function ledgeTop(
  physics: ReturnType<typeof useRapier>['world'],
  rapier: ReturnType<typeof useRapier>['rapier'],
  rb: RapierRigidBody,
  dir: THREE.Vector3,
  maxH = STEP_ASSIST_MAX,
): number | null {
  const c = rb.translation();
  const feetY = c.y - CENTER_OFFSET;
  const d = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const probe = { x: c.x + d.x * (PLAYER_RADIUS + 0.25), y: feetY + maxH + 0.05, z: c.z + d.z * (PLAYER_RADIUS + 0.25) };
  const down = new rapier.Ray(probe, { x: 0, y: -1, z: 0 });
  const hit = physics.castRay(down, maxH + 0.05, true, undefined, undefined, undefined, rb);
  if (!hit || hit.timeOfImpact < 0.01) return null; // probe started inside geometry: too tall
  const top = maxH + 0.05 - hit.timeOfImpact;
  if (top < 0.03) return null;
  // Headroom check above the ledge.
  const up = new rapier.Ray({ x: probe.x, y: feetY + top + 0.05, z: probe.z }, { x: 0, y: 1, z: 0 });
  if (physics.castRay(up, 1.6, true, undefined, undefined, undefined, rb)) return null;
  return top;
}

/** Capsule center position on top of a ledge, if the capsule fits there. */
function stepUpTarget(
  physics: ReturnType<typeof useRapier>['world'],
  rapier: ReturnType<typeof useRapier>['rapier'],
  rb: RapierRigidBody,
  dir: THREE.Vector3,
  top: number,
) {
  const c = rb.translation();
  const d = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const target = { x: c.x + d.x * 0.22, y: c.y + top + 0.06, z: c.z + d.z * 0.22 };
  const shape = new rapier.Capsule(PLAYER_HALF_HEIGHT, PLAYER_RADIUS - 0.02);
  const hit = physics.intersectionWithShape(target, { x: 0, y: 0, z: 0, w: 1 }, shape, undefined, undefined, undefined, rb);
  return hit ? null : target;
}

export function PlayerController() {
  const { world, rapier } = useRapier();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const body = useRef<RapierRigidBody>(null);
  // The avatar wears the save's outfit; rebuilt when the look changes (studio).
  const look = useSave((s) => lookKey(s.active !== null ? s.slots[s.active] : null));
  const rig = useMemo(() => {
    const save = useSave.getState();
    const r = new BlockyRig(playerOutfit(save.active !== null ? save.slots[save.active] : null));
    // The player's own avatar never shows up in photos.
    r.root.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    return r;
  }, [look]); // eslint-disable-line react-hooks/exhaustive-deps
  const cam = useMemo(() => createCamRigState(), []);
  const timers = useRef({ sinceGrounded: 0, sinceJumpPress: 10, airTime: 0, swimTime: 0, safeT: 0, tip: false });
  const wheel = useRef({ open: false, vx: 0, vy: 0 });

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
      const s = playerState.position.copy(playerState.teleportTarget);
      rb.setTranslation({ x: s.x, y: s.y + CENTER_OFFSET, z: s.z }, true);
      rb.setNextKinematicTranslation({ x: s.x, y: s.y + CENTER_OFFSET, z: s.z });
      playerState.pendingTeleport = false;
      cam.pivotY = s.y;
      return;
    }
    // While the level is still loading, its ground colliders may not exist yet:
    // hold the player at the spawn point instead of letting them sink through it
    // (which used to end in a "Nahulog ka!" rescue right after every world loaded).
    const load = useLoad.getState();
    if (game.screen === 'loading' || !load.ready || load.levelId !== game.levelId) {
      playerState.velocity.set(0, 0, 0);
      return;
    }

    // ----- Emote wheel (hold G, flick the mouse, release) -----
    const w = wheel.current;
    if (input.locked && input.isDown('emote') && !playerState.frozen) {
      if (!w.open) {
        w.open = true;
        w.vx = 0;
        w.vy = 0;
        useHud.setState({ emoteWheel: true, wheelSel: -1 });
        dismissTutorial('emote');
      }
      w.vx += input.mouseDX;
      w.vy += input.mouseDY;
      const len = Math.hypot(w.vx, w.vy);
      if (len > 120) {
        w.vx *= 120 / len;
        w.vy *= 120 / len;
      }
      const sector = (Math.PI * 2) / WHEEL_EMOTES.length;
      const sel = len > 25 ? ((Math.round(Math.atan2(w.vx, -w.vy) / sector) % WHEEL_EMOTES.length) + WHEEL_EMOTES.length) % WHEEL_EMOTES.length : -1;
      if (sel !== useHud.getState().wheelSel) useHud.setState({ wheelSel: sel });
    } else if (w.open) {
      w.open = false;
      const sel = useHud.getState().wheelSel;
      useHud.setState({ emoteWheel: false, wheelSel: -1 });
      if (sel >= 0) {
        rig.playEmote(WHEEL_EMOTES[sel]);
        emit({ type: 'emote', emote: WHEEL_EMOTES[sel] });
      }
    }

    // ----- Look -----
    if (input.locked && !w.open) {
      // "Matatag na Kamay" skill: finer aim while the camera is raised.
      const steady = usePhotoUI.getState().mode === 'aim' && hasSkill('body-steady') ? STEADY_FACTOR : 1;
      const sens = 0.0022 * settings.sensitivity * steady;
      playerState.yaw -= input.mouseDX * sens;
      playerState.pitch -= input.mouseDY * sens * (settings.invertY ? -1 : 1);
      const third = game.cameraMode === 'third';
      playerState.pitch = THREE.MathUtils.clamp(playerState.pitch, third ? -1.2 : -1.48, third ? 0.85 : 1.48);
      if (input.pressed('toggleView')) game.toggleCameraMode();
    }

    /**
     * Swimming: in water deeper than the player, float at the surface, move with
     * WASD, Space to rise / climb out at a low edge, Ctrl/C to dive a little.
     * Returns true when this frame was a swimming frame.
     */
    const swimUpdate = () => {
      const p = playerState.position;
      const water = waterAt(p.x, p.z);
      const surf = water && water.swim ? surfaceOf(water, p.x, p.z) : -Infinity;
      const depth = surf - p.y;
      if (!playerState.swimming) {
        if (!water?.swim || depth < 1.25) return false;
        playerState.swimming = true;
        t.swimTime = 0;
        sparkleBurst(new THREE.Vector3(p.x, surf + 0.1, p.z), 0xd8f4ff, 36);
        sfx.place();
        if (usePhotoUI.getState().mode !== 'idle') usePhotoUI.setState({ mode: 'idle' });
        if (!t.tip) {
          t.tip = true;
          toast('info', 'Lumalangoy ka!', input.touch ? 'Joystick para lumangoy · ⇧ pataas / umakyat sa gilid · ⌄ sumisid.' : 'WASD lumangoy · Space pataas / umakyat sa gilid · Ctrl o C sumisid.');
        }
      } else if (!water?.swim || depth < 0.7) {
        playerState.swimming = false;
        return false;
      }
      t.swimTime += dt;
      const axes = input.locked && !playerState.frozen ? input.moveAxes() : { x: 0, y: 0 };
      const yaw = playerState.yaw;
      _wish.set(axes.x * Math.cos(yaw) - axes.y * Math.sin(yaw), 0, -axes.x * Math.sin(yaw) - axes.y * Math.cos(yaw));
      if (_wish.lengthSq() > 1) _wish.normalize();
      const fast = input.isDown('run');
      const sp = fast ? 4.0 : 2.8;
      const v = playerState.velocity;
      const k = 1 - Math.exp(-3 * dt);
      v.x += (_wish.x * sp - v.x) * k;
      v.z += (_wish.z * sp - v.z) * k;
      // Float with the head above water; dive while holding the dive key.
      const floatY = surf - 1.3 + Math.sin(t.swimTime * 2) * 0.05;
      const diving = input.locked && input.isDown('dive');
      const up = input.locked && input.isDown('jump');
      const targetVy = diving ? -2.2 : THREE.MathUtils.clamp((floatY + (up ? 0.25 : 0) - p.y) * 3, -2.5, 2.5);
      v.y += (targetVy - v.y) * (1 - Math.exp(-5 * dt));
      // Climb out over a low edge: Space while swimming into it.
      if (up && _wish.lengthSq() > 0.25) {
        const top = ledgeTop(world, rapier, rb, _wish, Math.max(0.6, depth + 1.15));
        if (top !== null) {
          const tgt = stepUpTarget(world, rapier, rb, _wish, top + 0.05);
          if (tgt) {
            rb.setNextKinematicTranslation(tgt);
            playerState.position.set(tgt.x, tgt.y - CENTER_OFFSET, tgt.z);
            playerState.swimming = false;
            v.set(0, 0, 0);
            sfx.place();
            return true;
          }
        }
      }
      const collider = rb.collider(0);
      const desired = { x: v.x * dt, y: v.y * dt, z: v.z * dt };
      controller.computeColliderMovement(collider, desired);
      const mv = controller.computedMovement();
      const cur = rb.translation();
      const next = { x: cur.x + mv.x, y: Math.min(cur.y + mv.y, surf - 1.0 + CENTER_OFFSET), z: cur.z + mv.z };
      rb.setNextKinematicTranslation(next);
      p.set(next.x, next.y - CENTER_OFFSET, next.z);
      playerState.focus.copy(p);
      playerState.grounded = false;
      const hSpeed = Math.hypot(v.x, v.z);
      playerState.speed01 = Math.min(1, hSpeed / 4);
      playerState.locomotion = hSpeed > 0.5 ? 'swim' : 'tread';
      if (game.cameraMode === 'third' && hSpeed > 0.4) {
        let d = Math.atan2(-v.x, -v.z) - playerState.bodyYaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        playerState.bodyYaw += d * (1 - Math.exp(-dt * 8));
      } else if (game.cameraMode !== 'third') playerState.bodyYaw = playerState.yaw;
      // Stuck in the water for too long (no way out): back to safe ground.
      if (t.swimTime > 75) {
        toast('warning', 'Pagod ka na sa paglangoy!', 'Ibabalik kita sa huling ligtas na lugar.');
        respawnSafe();
      }
      return true;
    };

    // ----- Riding (boat, jeepney): carried by the vehicle, camera still free -----
    if (playerState.ride) {
      const r = playerState.ride;
      playerState.velocity.set(0, 0, 0);
      rb.setNextKinematicTranslation({ x: r.x, y: r.y + CENTER_OFFSET, z: r.z });
      playerState.position.copy(r);
      playerState.focus.copy(r);
      playerState.grounded = true;
      playerState.locomotion = 'idle';
      playerState.speed01 = 0;
      playerState.bodyYaw = playerState.yaw;
    } else if (swimUpdate()) {
      // (swimming handled above)
    } else {
      // ----- Move -----
      const axes = input.locked && !playerState.frozen ? input.moveAxes() : { x: 0, y: 0 };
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
      // Step assist: photo seams leave small lips/wedges the auto-step can't climb.
      // If we're pushing into something low with a walkable top, hop onto it.
      const blocked = Math.hypot(mv.x, mv.z) < Math.hypot(desired.x, desired.z) * 0.35;
      let stepped: { x: number; y: number; z: number } | null = null;
      if (playerState.grounded && blocked && _wish.lengthSq() > 0.25 && v.y <= 0) {
        const top = ledgeTop(world, rapier, rb, _wish);
        if (top !== null) stepped = stepUpTarget(world, rapier, rb, _wish, top);
      }
      // Kill horizontal velocity into walls so we don't "stick" with stored speed.
      if (Math.abs(mv.x) < Math.abs(desired.x) * 0.5) v.x *= 0.5;
      if (Math.abs(mv.z) < Math.abs(desired.z) * 0.5) v.z *= 0.5;

      const cur = rb.translation();
      const next = stepped ?? { x: cur.x + mv.x, y: cur.y + mv.y, z: cur.z + mv.z };
      if (next.y < KILL_Y) {
        // Fell out of the world: back to the last safe ground.
        toast('warning', 'Nahulog ka!', 'Ibinalik kita sa huling ligtas na lugar.');
        respawnSafe();
      } else {
        rb.setNextKinematicTranslation(next);
        playerState.position.set(next.x, next.y - CENTER_OFFSET, next.z);
        playerState.focus.copy(playerState.position);
      }

      // ----- Locomotion state for animation -----
      const hSpeed = Math.hypot(v.x, v.z);
      playerState.speed01 = Math.min(1, hSpeed / RUN_SPEED * (running ? 1 : 1.3));
      if (!playerState.grounded) t.airTime += dt;
      if (playerState.grounded && !wasGrounded && t.airTime > 0.25) playerState.sinceLand = 0;
      if (playerState.grounded) t.airTime = 0;
      // Remember safe ground (solid, not water) every half second.
      t.safeT += dt;
      if (playerState.grounded && t.safeT > 0.5 && !waterAt(playerState.position.x, playerState.position.z)) {
        t.safeT = 0;
        playerState.safe = (playerState.safe ?? new THREE.Vector3()).copy(playerState.position).add(new THREE.Vector3(0, 0.3, 0));
        playerState.safeYaw = playerState.yaw;
      }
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
      if (game.cameraMode === 'third' && hSpeed > 0.4) {
        const target = Math.atan2(-v.x, -v.z);
        let d = target - playerState.bodyYaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        playerState.bodyYaw += d * (1 - Math.exp(-dt * 12));
      } else if (game.cameraMode !== 'third') {
        playerState.bodyYaw = playerState.yaw;
      }
    }

    // ----- Camera -----
    const third = game.cameraMode === 'third';
    const fov = playerState.fovOverride ?? (third ? settings.fov - 5 : settings.fov);
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov += (fov - camera.fov) * (1 - Math.exp(-dt * (playerState.fovOverride ? 16 : 8)));
      if (Math.abs(camera.fov - fov) < 0.05) camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    updateCamera(camera, cam, dt, third, settings.reduceMotion, world, rapier, rb);
    const wcam = waterAt(camera.position.x, camera.position.z);
    playerState.underwater = !!wcam && camera.position.y < surfaceOf(wcam, camera.position.x, camera.position.z) - 0.05;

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

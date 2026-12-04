/**
 * PhotoSystem: per-frame controller for the camera tool.
 *  Right Click (hold) → raise camera (viewfinder), Left Click → snap
 *  1–5 / wheel → hold a photo, Left Click → place it, Q → put away, R → undo
 * Raising the camera or a photo always switches to first person (restored after).
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import { input } from '@/engine/input';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { usePhotoUI, type PhotoMode } from '@/store/photoStore';
import { sfx } from '@/audio/sfx';
import { LENSES, LENS_ORDER, frameFit } from './lenses';
import { hasSkill, lensDef, SLOWMO_SCALE, zoomRange } from '@/game/skills';
import { timeScale } from '@/engine/timeScale';
import { toast, useHud } from '@/store/hudStore';

/** Switch to the next unlocked lens. */
export function cycleLens() {
  const ui = usePhotoUI.getState();
  const list = LENS_ORDER.filter((l) => ui.unlockedLenses.includes(l));
  if (list.length < 2) {
    toast('info', 'Isa pa lang ang lente mo', 'Makakakuha ka ng bagong lente sa mga susunod na lugar!');
    return;
  }
  const next = list[(list.indexOf(ui.lens) + 1) % list.length];
  usePhotoUI.setState({ lens: next });
  sfx.select();
  toast('info', `Lente: ${LENSES[next].name}`, LENSES[next].desc);
}
import { session } from './session';
import { placeSelected, snapPhoto, undoPlacement } from './actions';

const SLOT_ACTIONS = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5'] as const;

export function PhotoSystem() {
  const { gl, scene, camera, size } = useThree();
  const prevCamMode = useRef<'first' | 'third' | null>(null);
  const cooldown = useRef(0);

  // Release the FOV override if the system unmounts.
  useEffect(() => () => {
    playerState.fovOverride = null;
  }, []);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const ui = usePhotoUI.getState();
    const game = useGame.getState();
    const missionLogOpen = useHud.getState().missionLog;
    cooldown.current = Math.max(0, cooldown.current - dt);
    let mode: PhotoMode = ui.mode;
    let selected = ui.selected;

    if (!input.locked || playerState.frozen || (playerState.swimming && !playerState.ride)) {
      // The camera is put away while swimming (no photos underwater).
      if (mode === 'aim' || (playerState.swimming && mode === 'hold')) mode = 'idle';
    } else {
      // ----- Raise / lower camera -----
      const aimHeld = input.isDown('aim');
      if (aimHeld && mode !== 'aim') {
        mode = 'aim';
        sfx.raise();
      } else if (!aimHeld && mode === 'aim') {
        mode = selected !== null ? 'hold' : 'idle';
      }

      // ----- Choose a photo -----
      const slots = ui.slots.length;
      SLOT_ACTIONS.forEach((a, i) => {
        if (input.pressed(a) && i < slots) {
          selected = selected === i && mode === 'hold' ? null : i;
          sfx.select();
        }
      });
      if (!missionLogOpen && slots > 0 && mode !== 'aim') {
        if (input.codePressed('WheelUp')) {
          selected = selected === null ? slots - 1 : (selected + slots - 1) % slots;
          sfx.select();
        } else if (input.codePressed('WheelDown')) {
          selected = selected === null ? 0 : (selected + 1) % slots;
          sfx.select();
        }
      }
      // ----- Lenses: C cycles unlocked lenses; wheel sets Zoom magnification while aiming -----
      if (input.pressed('lens')) cycleLens();
      if (!missionLogOpen && mode === 'aim' && ui.lens === 'zoom' && (input.codePressed('WheelUp') || input.codePressed('WheelDown'))) {
        const [zMin, zMax] = zoomRange();
        const z = Math.round(Math.min(zMax, Math.max(zMin, ui.zoom + (input.codePressed('WheelUp') ? 0.25 : -0.25))) * 100) / 100;
        if (z !== ui.zoom) {
          usePhotoUI.setState({ zoom: z });
          sfx.select();
        }
      }
      if (selected !== null && selected >= slots) selected = slots ? slots - 1 : null;
      if (mode !== 'aim') mode = selected !== null ? 'hold' : 'idle';
      if (input.pressed('putAway')) {
        selected = null;
        mode = 'idle';
      }

      // ----- Snap / place / undo -----
      if (input.pressed('shoot') && cooldown.current <= 0) {
        if (mode === 'aim') {
          snapPhoto(gl, scene, cam);
          cooldown.current = 0.45;
        } else if (mode === 'hold') {
          usePhotoUI.setState({ selected, mode });
          if (placeSelected(cam)) {
            cooldown.current = 0.6;
            mode = 'idle';
            selected = null;
          }
        }
      }
      if (input.pressed('undo') && cooldown.current <= 0) {
        if (undoPlacement()) cooldown.current = 0.4;
        mode = 'idle';
        selected = null;
      }
    }

    // Re-read slot info in case an action changed it.
    const after = usePhotoUI.getState();
    if (selected !== null && selected >= after.slots.length) selected = null;
    if (mode === 'hold' && selected === null) mode = 'idle';

    // Keep the placed photo's framing until its dissolve effect finishes.
    if (mode === 'idle' && after.placeFx) {
      if (mode !== after.mode || selected !== after.selected) usePhotoUI.setState({ mode, selected });
      return;
    }

    // ----- First-person while the camera/photo is up -----
    if (mode !== 'idle') {
      if (prevCamMode.current === null) prevCamMode.current = game.cameraMode;
      if (game.cameraMode !== 'first') game.setCameraMode('first');
    } else if (prevCamMode.current !== null) {
      if (prevCamMode.current === 'third') game.setCameraMode('third');
      prevCamMode.current = null;
    }

    // ----- Viewfinder framing (FOV + overlay frame) -----
    if (mode === 'idle') {
      playerState.fovOverride = null;
    } else {
      const L = lensDef(after.lens);
      let vFov = L.vFov;
      let aspect = L.aspect;
      if (mode === 'hold' && selected !== null) {
        const p = session.photos.get(after.slots[selected].id);
        if (p) {
          vFov = p.vFov;
          aspect = p.aspect;
        }
      }
      const screenAspect = size.width / Math.max(1, size.height);
      playerState.fovOverride = frameFit(vFov, aspect, screenAspect).cameraFov;
      // Overlay uses the camera's ACTUAL fov so the card lines up even mid-zoom.
      const tCam = Math.tan((cam.fov * Math.PI) / 360);
      const tv = Math.tan((vFov * Math.PI) / 360);
      const hh = tv / tCam;
      const hw = (tv * aspect) / (tCam * screenAspect);
      if (Math.abs(hh - after.frame.hh) > 0.0005 || Math.abs(hw - after.frame.hw) > 0.0005) {
        usePhotoUI.setState({ frame: { hw, hh } });
      }
    }

    if (mode !== after.mode || selected !== after.selected) usePhotoUI.setState({ mode, selected });
  });

  // Slow-mo Snap skill: the world slows down while the camera is raised.
  useFrame((_, dt) => {
    const target = usePhotoUI.getState().mode === 'aim' && hasSkill('body-slowmo') ? SLOWMO_SCALE : 1;
    timeScale.update(target, dt);
  });

  return null;
}

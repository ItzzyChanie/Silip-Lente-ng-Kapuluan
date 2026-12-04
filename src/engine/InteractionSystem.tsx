/** Finds the best interactable each frame and triggers it on E. */
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { input } from './input';
import { playerState } from './playerState';
import { interactables, useInteract, type Interactable } from './interact';
import { usePhotoUI } from '@/store/photoStore';
import { useRideHud } from '@/game/rideHud';

const _fwd = new THREE.Vector3();
const _to = new THREE.Vector3();

export function InteractionSystem() {
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    const st = useInteract.getState();
    const busy = usePhotoUI.getState().mode === 'aim' || playerState.frozen;
    if (playerState.ride) {
      const canDismount = !!playerState.dismountRide && useRideHud.getState().canDismount;
      const prompt = canDismount ? 'Bumaba sa sasakyan' : null;
      if (st.targetId !== 'ride-exit' || st.prompt !== prompt) useInteract.setState({ targetId: prompt ? 'ride-exit' : null, prompt });
      if (canDismount && !busy && input.locked && input.pressed('interact')) playerState.dismountRide?.();
      return;
    }
    camera.getWorldDirection(_fwd);
    let best: Interactable | null = null;
    let bestScore = -Infinity;
    if (!busy) {
      for (const it of interactables()) {
        if (it.enabled && !it.enabled()) continue;
        _to.copy(it.position).sub(playerState.position);
        _to.y -= 1;
        const d = _to.length();
        if (d > it.radius) continue;
        _to.copy(it.position).sub(camera.position).normalize();
        const facing = _to.dot(_fwd);
        if (facing < 0.35) continue;
        const score = facing * 2 - d / it.radius;
        if (score > bestScore) {
          bestScore = score;
          best = it;
        }
      }
    }
    if ((best?.id ?? null) !== st.targetId) useInteract.setState({ targetId: best?.id ?? null, prompt: best?.prompt ?? null });
    if (best && input.locked && input.pressed('interact')) best.onInteract();
  });
  return null;
}

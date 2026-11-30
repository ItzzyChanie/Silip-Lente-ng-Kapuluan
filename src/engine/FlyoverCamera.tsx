/** Slow cinematic orbit used behind the title screen and menus. */
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from './playerState';

const _target = new THREE.Vector3();

export function FlyoverCamera({ center = [0, 2, 0] as [number, number, number], radius = 24, height = 8 }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.05;
    const r = radius + Math.sin(t * 1.7) * 4;
    camera.position.set(center[0] + Math.cos(t) * r, center[1] + height + Math.sin(t * 2.3) * 1.5, center[2] + Math.sin(t) * r);
    _target.set(center[0] + Math.sin(t * 0.7) * 3, center[1] + 1, center[2] + Math.cos(t * 0.5) * 3);
    camera.lookAt(_target);
    if (Math.abs(camera.fov - 55) > 0.1) {
      camera.fov = 55;
      camera.updateProjectionMatrix();
    }
    // Shadows/lights follow the orbit center (never touch the player's position:
    // a late flyover frame would overwrite a freshly set spawn point).
    playerState.focus.set(center[0], 0, center[2]);
  });
  return null;
}

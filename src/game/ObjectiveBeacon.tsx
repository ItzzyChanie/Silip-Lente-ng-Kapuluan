/**
 * The current objective's waypoint: a tall pillar of light with a bobbing
 * arrow above the target, a compass marker, and the screen position for the
 * HUD's edge arrow (with distance). Hidden when the player is right there.
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { registerPoi } from '@/engine/pois';
import { activeGround } from '@/terrain/activeGround';
import { useSettings } from '@/store/settingsStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import type { LevelDef } from '@/levels/types';
import { currentObjective, objectiveTarget } from './guidance';

/** Shared with the HUD arrow (read every animation frame, no React re-render). */
export const guideScreen = { active: false, onScreen: true, x: 0.5, y: 0.5, angle: 0, dist: 0, name: '', text: '' };

const H = 70;

export function ObjectiveBeacon({ level }: { level: LevelDef }) {
  const camera = useThree((s) => s.camera);
  const parts = useMemo(() => {
    const g = new THREE.Group();
    const pillarMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms: { uColor: { value: new THREE.Color(1.0, 0.85, 0.35) }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
        void main(){ float fade = (1.0 - vUv.y) * smoothstep(0.0, 0.04, vUv.y);
          float band = 0.75 + 0.25 * sin(vUv.y * 60.0 - uTime * 3.0);
          float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
          gl_FragColor = vec4(uColor * band, fade * 0.55 * (0.4 + edge * 0.6)); }`,
    });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, H, 16, 1, true), pillarMat);
    pillar.position.y = H / 2;
    const arrowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, 0.4), toneMapped: false });
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4), arrowMat);
    arrow.rotation.x = Math.PI; // pointing down
    g.add(pillar, arrow);
    g.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    g.visible = false;
    return { g, pillar, arrow, pillarMat, arrowMat };
  }, []);
  const poiPos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => registerPoi({ id: 'objective', pos: poiPos, kind: 'mission', label: 'Objective' }), [poiPos]);
  useEffect(
    () => () => {
      guideScreen.active = false;
    },
    [],
  );

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const cur = currentObjective();
    const t = cur && useSettings.getState().showGuides ? objectiveTarget(level, cur.def) : null;
    if (!t) {
      parts.g.visible = false;
      guideScreen.active = false;
      poiPos.set(1e6, 0, 1e6);
      return;
    }
    poiPos.copy(t.pos);
    const P = playerState.position;
    const dist = Math.hypot(t.pos.x - P.x, t.pos.z - P.z);
    const ground = Math.min(t.pos.y - 0.5, activeGround(t.pos.x, t.pos.z, t.pos.y - 2) + 0.05);
    parts.g.position.set(t.pos.x, ground, t.pos.z);
    parts.pillar.visible = dist > 6;
    parts.arrow.position.y = t.pos.y - ground + 1.4 + Math.sin(clock.elapsedTime * 3) * 0.25;
    parts.arrow.rotation.y = clock.elapsedTime * 1.5;
    parts.g.visible = dist > 2.5;
    parts.pillarMat.uniforms.uTime.value = clock.elapsedTime;
    const cb = useSettings.getState().colorblind;
    parts.pillarMat.uniforms.uColor.value.set(cb ? 0x3aa0ff : 0xffd860).multiplyScalar(cb ? 1.3 : 1.1);
    // Screen position for the edge arrow.
    tmp.copy(t.pos).project(camera);
    const behind = tmp.z > 1;
    let x = tmp.x;
    let y = tmp.y;
    if (behind) {
      x = -x;
      y = -y;
    }
    const onScreen = !behind && Math.abs(x) < 0.92 && Math.abs(y) < 0.88;
    guideScreen.active = true;
    guideScreen.onScreen = onScreen;
    guideScreen.dist = dist;
    guideScreen.name = t.name;
    guideScreen.text = cur!.def.text;
    if (onScreen) {
      guideScreen.x = (x + 1) / 2;
      guideScreen.y = (1 - y) / 2;
    } else {
      // Clamp to the screen edge along the direction from the center.
      const a = Math.atan2(y, x);
      // Keep clear of the photo bar at the bottom and the tracker/compass at the top.
      const vy = Math.sin(a) < 0 ? 0.62 : 0.7;
      const k = Math.min(0.88 / Math.max(1e-3, Math.abs(Math.cos(a))), vy / Math.max(1e-3, Math.abs(Math.sin(a))));
      guideScreen.x = (Math.cos(a) * k + 1) / 2;
      guideScreen.y = (1 - Math.sin(a) * k) / 2;
      guideScreen.angle = -a;
    }
  });

  return <primitive object={parts.g} />;
}

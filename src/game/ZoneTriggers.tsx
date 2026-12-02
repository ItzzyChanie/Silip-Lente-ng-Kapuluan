/**
 * Level zone triggers (LevelDef.triggers): walking into a zone — while holding
 * a photo with the needed tag, if any — sets a flag once, can take held photos
 * away (a macaque snatches one) and shows a toast. Also the cave drips
 * (LevelDef.drips): small drops falling from the ceiling, never in photos.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { usePhotoUI } from '@/store/photoStore';
import { toast } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { hasFlag, setFlag } from './levelScript';
import type { LevelDef } from '@/levels/types';

export function ZoneTriggers({ level }: { level: LevelDef }) {
  const t = useRef(0);
  useFrame((_, dt) => {
    const defs = level.triggers;
    if (!defs?.length) return;
    t.current -= dt;
    if (t.current > 0) return;
    t.current = 0.2;
    const g = useGame.getState();
    if (!g.started || g.result) return;
    const p = playerState.position;
    for (const d of defs) {
      if (hasFlag(d.flag)) continue;
      if (Math.hypot(p.x - d.zone.pos[0], p.z - d.zone.pos[2]) > d.zone.radius || Math.abs(p.y - d.zone.pos[1]) > 4) continue;
      const ui = usePhotoUI.getState();
      if (d.needTag && !ui.slots.some((m) => m.tags.includes(d.needTag!))) continue;
      setFlag(d.flag);
      if (d.takeTag) usePhotoUI.setState({ slots: ui.slots.filter((m) => !m.tags.includes(d.takeTag!)), selected: null, mode: 'idle' });
      if (d.toast) toast('warning', ...d.toast);
    }
  });
  return null;
}

const DROP = new THREE.CylinderGeometry(0.02, 0.035, 0.18, 5);
const DROP_MAT = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.75, toneMapped: false });

export function CaveDrips({ level }: { level: LevelDef }) {
  const boxes = level.drips;
  const { mesh, drops } = useMemo(() => {
    const all = (boxes ?? []).flatMap((b) =>
      Array.from({ length: b.count }, () => ({
        x: b.min[0] + Math.random() * (b.max[0] - b.min[0]),
        z: b.min[2] + Math.random() * (b.max[2] - b.min[2]),
        top: b.max[1],
        bottom: b.min[1],
        y: b.min[1] + Math.random() * (b.max[1] - b.min[1]),
        v: 0,
        wait: Math.random() * 3,
      })),
    );
    const m = new THREE.InstancedMesh(DROP, DROP_MAT, Math.max(1, all.length));
    m.layers.set(LAYER_NO_PHOTO);
    m.frustumCulled = false;
    return { mesh: m, drops: all };
  }, [boxes]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    drops.forEach((d, i) => {
      if (d.wait > 0) {
        d.wait -= dt;
        dummy.position.set(d.x, d.top, d.z);
        dummy.scale.setScalar(Math.max(0.2, 1 - d.wait));
      } else {
        d.v += 14 * dt;
        d.y -= d.v * dt;
        if (d.y < d.bottom) {
          d.y = d.top;
          d.v = 0;
          d.wait = 1 + Math.random() * 4;
        }
        dummy.position.set(d.x, d.y, d.z);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  if (!drops.length) return null;
  return <primitive object={mesh} />;
}

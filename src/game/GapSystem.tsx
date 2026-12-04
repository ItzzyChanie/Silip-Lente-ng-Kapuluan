/**
 * Gap visuals + logic (see gaps.ts): glowing edges and floating dust around
 * each empty region, a "stand here" ring while holding the matching photo
 * (not on Batikan), live alignment for the green-frame assist, and filling
 * detection (flag + checkpoint + celebration).
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { usePhotoUI } from '@/store/photoStore';
import { activeSave } from '@/store/saveStore';
import { toast } from '@/store/hudStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { session } from '@/photo/session';
import { sfx } from '@/audio/sfx';
import type { LevelDef } from '@/levels/types';
import { hasFlag, setFlag, useLevelFlags } from './levelScript';
import { subscribe } from './progressEvents';
import { sparkleBurst } from './Sparkles';
import { alignment, gapAssist, gapCenter, gapFlag, tolerance, type GapDef } from './gaps';

function GapVisual({ gap }: { gap: GapDef }) {
  const parts = useMemo(() => {
    const g = new THREE.Group();
    const size = new THREE.Vector3(gap.box.max[0] - gap.box.min[0], gap.box.max[1] - gap.box.min[1], gap.box.max[2] - gap.box.min[2]);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.4, 1.2, 2.2), transparent: true, toneMapped: false }));
    // Shimmering inner veil so the void reads as "missing", not a bug.
    const veil = new THREE.Mesh(
      new THREE.BoxGeometry(size.x, size.y, size.z),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.7, 1.2), transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    const n = Math.min(260, Math.round(size.x * size.y * size.z * 0.6) + 40);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * size.x;
      pos[i * 3 + 1] = (Math.random() - 0.5) * size.y;
      pos[i * 3 + 2] = (Math.random() - 0.5) * size.z;
    }
    const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0xe8e0ff, size: 0.09, transparent: true, opacity: 0.8, depthWrite: false }));
    g.add(edges, veil, dust);
    g.position.copy(gapCenter(gap));
    g.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    return { g, edges, dust, size };
  }, [gap]);
  useFrame(({ clock }, dt) => {
    (parts.edges.material as THREE.LineBasicMaterial).opacity = 0.55 + Math.sin(clock.elapsedTime * 3) * 0.35;
    const a = parts.dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      let y = a.getY(i) + dt * 0.25;
      if (y > parts.size.y / 2) y -= parts.size.y;
      a.setY(i, y);
    }
    a.needsUpdate = true;
  });
  return <primitive object={parts.g} />;
}

/** Glowing ring + arrow where to stand with the matching photo. */
function StandHere() {
  const parts = useMemo(() => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 8, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.6, 0.8), toneMapped: false }));
    ring.rotation.x = Math.PI / 2;
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.6, 0.8), toneMapped: false }));
    arrow.rotation.x = Math.PI;
    g.add(ring, arrow);
    g.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    g.visible = false;
    return { g, ring, arrow };
  }, []);
  useFrame(({ clock }) => {
    const gap = gapAssist.gap;
    const show = !!gap && (activeSave()?.difficulty ?? 'normal') !== 'batikan';
    parts.g.visible = show;
    if (!show) return;
    const [x, y, z] = gap!.view.pos;
    parts.g.position.set(x, y - playerState.eyeHeight + 0.05, z);
    parts.arrow.position.y = 2.2 + Math.sin(clock.elapsedTime * 3) * 0.2;
    (parts.ring.material as THREE.MeshBasicMaterial).color.setRGB(gapAssist.ready ? 0.6 : 1.6, 1.6, gapAssist.ready ? 0.8 : 0.5);
  });
  return <primitive object={parts.g} />;
}

export function GapSystem({ level }: { level: LevelDef }) {
  const camera = useThree((s) => s.camera);
  const flags = useLevelFlags((s) => s.flags);
  const epoch = useGame((s) => s.levelEpoch);
  const open = (level.gaps ?? []).filter((g) => !flags.includes(gapFlag(g.id)));

  // Filling: a placed photo covering the gap restores it.
  useEffect(() => {
    if (!level.gaps?.length) return;
    return subscribe((e) => {
      if (e.type !== 'photoPlaced') return;
      for (const g of level.gaps!) {
        if (hasFlag(gapFlag(g.id))) continue;
        // Coverage of the gap's footprint by everything just placed.
        const area = (g.box.max[0] - g.box.min[0]) * (g.box.max[2] - g.box.min[2]);
        let cover = 0;
        for (const b of e.boxes) {
          const ix = Math.max(0, Math.min(b[3], g.box.max[0]) - Math.max(b[0], g.box.min[0]));
          const iz = Math.max(0, Math.min(b[5], g.box.max[2]) - Math.max(b[2], g.box.min[2]));
          const iy = Math.min(b[4], g.box.max[1]) - Math.max(b[1], g.box.min[1]);
          if (iy > 0) cover += ix * iz;
        }
        if (cover / Math.max(1e-3, area) < 0.4) continue;
        setFlag(gapFlag(g.id));
        if (g.restoreFlag) setFlag(g.restoreFlag);
        const c = gapCenter(g);
        sparkleBurst(c, 0xc8b8ff, 60);
        sfx.place();
        toast('unlock', `Naibalik ang ${g.title}!`, 'Checkpoint! Tuloy ang paglalakbay.');
        playerState.spawn.copy(playerState.position);
        playerState.spawnYaw = playerState.yaw;
      }
    });
  }, [level, epoch]);

  // Alignment assist while holding the matching photo.
  useFrame(() => {
    const ui = usePhotoUI.getState();
    const meta = ui.selected !== null ? ui.slots[ui.selected] : null;
    const photo = meta ? session.photos.get(meta.id) : undefined;
    const gap = photo?.posterId ? open.find((g) => g.poster.id === photo.posterId) ?? null : null;
    gapAssist.gap = ui.mode === 'hold' ? gap : null;
    const activeGap = gapAssist.gap;
    if (!activeGap) {
      gapAssist.ready = false;
      return;
    }
    camera.updateMatrixWorld();
    const a = alignment(activeGap, camera.matrixWorld);
    const tol = tolerance();
    gapAssist.dist = a.dist;
    gapAssist.angle = a.angle;
    gapAssist.ready = activeGap.alwaysSnap || (a.dist < tol.pos && a.angle < tol.deg);
  });

  return (
    <>
      {open.map((g) => (
        <GapVisual key={g.id} gap={g} />
      ))}
      <StandHere />
    </>
  );
}

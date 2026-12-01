/**
 * Live 3D preview on a rotating platform (Sari-sari Store, Photo Studio,
 * Lola's Workshop): the avatar in the chosen outfit, Tarsi in his outfit and
 * the camera skin. Drag to spin; the view zooms to the focused item.
 */
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BlockyRig } from '@/characters/rig';
import { buildTarsi } from '@/characters/Tarsi3D';
import type { Outfit } from '@/characters/outfits';
import type { EmoteId } from '@/characters/poses';
import { buildCameraModel, disposeGroup } from '@/models/cameraModel';
import { roundedCylinder } from '@/art/shapes';
import { characterToon } from '@/art/materials';

export type PreviewFocus = 'avatar' | 'camera' | 'tarsi';

export interface PreviewProps {
  outfit: Outfit;
  camera: string;
  tarsi: string;
  focus: PreviewFocus;
  /** Changing this replays a little emote (e.g. after buying / equipping). */
  cheer?: number;
}

const VIEWS: Record<PreviewFocus, { pos: [number, number, number]; look: [number, number, number] }> = {
  avatar: { pos: [0, 1.35, 4.1], look: [0, 0.95, 0] },
  camera: { pos: [0, 1.32, 1.25], look: [0, 1.1, 0] },
  tarsi: { pos: [0, 0.85, 2.0], look: [0, 0.5, 0] },
};

function Platform({ spin, p }: { spin: { v: number; a: number }; p: PreviewProps }) {
  const g = useRef<THREE.Group>(null);
  const disc = useMemo(() => {
    const grp = new THREE.Group();
    const colors = [0xe23b3b, 0xffc93c, 0x2f6fdb];
    colors.forEach((c, i) => {
      const m = new THREE.Mesh(roundedCylinder(1.45 - i * 0.12, 0.12, 0.04, 40), characterToon(c));
      m.position.y = -0.06 + i * 0.02;
      grp.add(m);
    });
    return grp;
  }, []);
  useFrame((_, dt) => {
    spin.a += spin.v * dt;
    spin.v += (0.35 - spin.v) * Math.min(1, dt * 1.5); // settle back to a slow auto-spin
    if (g.current) g.current.rotation.y = spin.a;
  });
  return (
    <group ref={g}>
      <primitive object={disc} />
      <Contents {...p} />
    </group>
  );
}

function Contents({ outfit, camera, tarsi, cheer, focus }: PreviewProps) {
  const outfitKey = JSON.stringify(outfit);
  const rig = useMemo(() => new BlockyRig(outfit), [outfitKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const cam = useMemo(() => buildCameraModel(camera), [camera]);
  const tar = useMemo(() => buildTarsi(tarsi), [tarsi]);
  useEffect(() => () => rig.dispose(), [rig]);
  useEffect(() => () => disposeGroup(cam), [cam]);
  useEffect(() => () => disposeGroup(tar.root), [tar]);
  useEffect(() => {
    if (cheer) rig.playEmote((['cheer', 'peace', 'pogi', 'wave'] as EmoteId[])[cheer % 4]);
  }, [cheer, rig]);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    rig.update({ locomotion: 'idle', speed01: 0, sinceLand: 9, dt });
    // The focused item sits alone in the middle of the platform; otherwise
    // the camera floats by the avatar's hand and Tarsi sits at their feet.
    const solo = focus !== 'avatar';
    rig.root.visible = !solo;
    cam.visible = focus !== 'tarsi';
    tar.root.visible = focus !== 'camera';
    if (focus === 'camera') {
      cam.position.set(0, 1.1 + Math.sin(t.current * 1.6) * 0.02, 0);
      cam.rotation.set(0.15, Math.PI, 0);
      cam.scale.setScalar(3.4);
    } else {
      cam.position.set(0.55, 1.2 + Math.sin(t.current * 1.6) * 0.03, 0.1);
      cam.rotation.set(0, -0.5 + Math.sin(t.current * 0.8) * 0.25, 0);
      cam.scale.setScalar(2.2);
    }
    if (focus === 'tarsi') {
      tar.root.position.set(0, 0.02, 0);
      tar.root.rotation.y = 0;
      tar.root.scale.setScalar(2.3);
    } else {
      tar.root.position.set(-0.75, 0.02, 0.15);
      tar.root.rotation.y = 0.35;
      tar.root.scale.setScalar(1.7);
    }
    tar.body.scale.set(1, 1 + Math.sin(t.current * 3) * 0.02, 1);
    tar.head.rotation.y = Math.sin(t.current * 0.7) * 0.5;
  });
  useEffect(() => {
    // Previews render on layer 0 (game avatars live on the no-photo layer).
    for (const o of [rig.root, tar.root, cam]) o.traverse((c) => c.layers.set(0));
  }, [rig, tar, cam]);
  return (
    <>
      <primitive object={rig.root} />
      <primitive object={tar.root} />
      <primitive object={cam} />
    </>
  );
}

function Rig({ focus }: { focus: PreviewFocus }) {
  const camera = useThree((s) => s.camera);
  const look = useMemo(() => new THREE.Vector3(...VIEWS.avatar.look), []);
  useFrame((_, dt) => {
    const v = VIEWS[focus];
    const k = 1 - Math.exp(-dt * 5);
    camera.position.lerp(new THREE.Vector3(...v.pos), k);
    look.lerp(new THREE.Vector3(...v.look), k);
    camera.lookAt(look);
  });
  return null;
}

export function Preview3D(p: PreviewProps & { className?: string }) {
  const spin = useMemo(() => ({ v: 0.35, a: -0.4 }), []);
  const drag = useRef<number | null>(null);
  return (
    <div
      className={`relative cursor-grab overflow-hidden rounded-2xl border-4 border-ink/70 bg-gradient-to-b from-[#bfe6ff] to-[#fff1d6] active:cursor-grabbing ${p.className ?? ''}`}
      onPointerDown={(e) => {
        drag.current = e.clientX;
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return;
        spin.v = (e.clientX - drag.current) * 0.6;
        spin.a += (e.clientX - drag.current) * 0.012;
        drag.current = e.clientX;
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      data-preview
    >
      <Canvas dpr={[1, 1.5]} camera={{ fov: 35, position: VIEWS.avatar.pos }} gl={{ alpha: true, antialias: true }}>
        <hemisphereLight args={[0xfff4e0, 0x8a6a4a, 1.6]} />
        <directionalLight position={[3, 5, 4]} intensity={1.8} />
        <Platform spin={spin} p={p} />
        <Rig focus={p.focus} />
      </Canvas>
      <span className="pointer-events-none absolute bottom-1.5 left-0 right-0 text-center text-[11px] font-bold text-ink/50">↔ i-drag para iikot</span>
    </div>
  );
}

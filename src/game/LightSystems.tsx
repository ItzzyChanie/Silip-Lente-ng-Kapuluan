/**
 * Light-driven level features:
 *  - LightZones: areas with their own lighting (a sunny lagoon outside a dark cave).
 *  - FlashLights: a Flash-lens photo taken in daylight carries the light with it;
 *    placing it adds a glowing light volume (removed again by undo / restart).
 *  - DiwataPaths: invisible, intangible platforms that appear only inside light.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PERIOD_PRESET, setPeriod, useTime } from './timeWeather';
import { create } from 'zustand';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { session } from '@/photo/session';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { subscribe } from './progressEvents';
import { hasFlag, setFlag } from './levelScript';
import { toast } from '@/store/hudStore';
import type { LevelDef } from '@/levels/types';

export const FLASH_RADIUS = 13;

interface FlashLight {
  id: number;
  pos: [number, number, number];
  /** Undo-stack depth right after the placement that made it. */
  stack: number;
}

/** Daylight boxes of the current level (read by the photo tool at snap time). */
export const lightState = { daylight: [] as { min: [number, number, number]; max: [number, number, number] }[] };

export function inDaylight(p: THREE.Vector3) {
  return lightState.daylight.some((b) => p.x >= b.min[0] && p.x <= b.max[0] && p.y >= b.min[1] && p.y <= b.max[1] && p.z >= b.min[2] && p.z <= b.max[2]);
}

export const useFlashLights = create<{ lights: FlashLight[] }>()(() => ({ lights: [] }));
let nextLight = 1;

export function LightZones({ level }: { level: LevelDef }) {
  const t = useRef(0);
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  useEffect(() => {
    lightState.daylight = level.daylight ?? [];
    return () => {
      lightState.daylight = [];
    };
  }, [level]);
  // Sunset photos bring the low tide (Boracay) — and so does the afternoon itself, when it comes.
  useEffect(() => {
    if (!level.sunsetTide) return;
    const offPhoto = subscribe((e) => {
      if (e.type === 'photoPlaced' && e.timeOfDay === 'sunset' && !hasFlag('lowtide')) {
        setFlag('lowtide');
        setPeriod('hapon');
        useGame.getState().setLightPreset('sunset');
        toast('unlock', 'Lumubog ang araw...', 'Bumaba ang tubig! Lumitaw ang sandbar papunta sa isla.');
      }
    });
    const offTime = useTime.subscribe((s, prev) => {
      if (s.period === 'hapon' && prev.period !== 'hapon' && !hasFlag('lowtide') && useGame.getState().started) {
        setFlag('lowtide');
        toast('unlock', 'Hapon na: low tide!', 'Bumaba ang tubig kasabay ng paglubog ng araw. Lumitaw ang sandbar.');
      }
    });
    return () => {
      offPhoto();
      offTime();
    };
  }, [level, epoch, resetKey]);
  useFrame((_, dt) => {
    const zones = level.lightZones;
    if (!zones?.length) return;
    t.current -= dt;
    if (t.current > 0) return;
    t.current = 0.2;
    const p = playerState.position;
    const z = zones.find((b) => p.x >= b.min[0] && p.x <= b.max[0] && p.y >= b.min[1] && p.y <= b.max[1] && p.z >= b.min[2] && p.z <= b.max[2]);
    const tw = useTime.getState();
    const preset = z?.preset ?? (tw.fixed ? level.lighting : PERIOD_PRESET[tw.period]);
    if (useGame.getState().lightPreset !== preset) useGame.getState().setLightPreset(preset);
  });
  return (
    <>
      {level.daylight?.map((b, i) => (
        <SunBeam key={i} min={b.min} max={b.max} />
      ))}
    </>
  );
}

/** A soft shaft of sunlight falling through a hole in the cave roof. */
function SunBeam({ min, max }: { min: [number, number, number]; max: [number, number, number] }) {
  const cx = (min[0] + max[0]) / 2;
  const cz = (min[2] + max[2]) / 2;
  const r = Math.min(max[0] - min[0], max[2] - min[2]) / 2;
  const h = 14;
  return (
    <group position={[cx, min[1], cz]}>
      <mesh position={[0, h / 2, 0]} layers={LAYER_NO_PHOTO}>
        <cylinderGeometry args={[r * 0.8, r, h, 24, 1, true]} />
        <meshBasicMaterial color={0xfff1b0} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} layers={LAYER_NO_PHOTO}>
        <circleGeometry args={[r, 28]} />
        <meshBasicMaterial color={0xfff6d8} transparent opacity={0.45} depthWrite={false} toneMapped={false} />
      </mesh>
      <spotLight position={[0, h, 0]} angle={0.35} penumbra={0.6} intensity={60} distance={h + 6} color={0xfff1c4} />
    </group>
  );
}

export function FlashLights() {
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const lights = useFlashLights((s) => s.lights);

  useEffect(() => useFlashLights.setState({ lights: [] }), [epoch, resetKey]);
  useEffect(
    () =>
      subscribe((e) => {
        if (e.type === 'photoPlaced' && e.light) {
          useFlashLights.setState((s) => ({ lights: [...s.lights, { id: nextLight++, pos: e.light!, stack: session.stack.length }] }));
        } else if (e.type === 'undo') {
          useFlashLights.setState((s) => ({ lights: s.lights.filter((l) => l.stack <= session.stack.length) }));
        }
      }),
    [],
  );

  return (
    <>
      {lights.map((l) => (
        <FlashLightOrb key={l.id} pos={l.pos} />
      ))}
    </>
  );
}

function FlashLightOrb({ pos }: { pos: [number, number, number] }) {
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    const k = Math.min(1, t.current / 0.8); // fade in
    if (light.current) light.current.intensity = k * (38 + Math.sin(t.current * 2.3) * 3);
    if (glow.current) glow.current.scale.setScalar(k * (1 + Math.sin(t.current * 3) * 0.06));
  });
  return (
    <group position={pos}>
      <pointLight ref={light} color={0xfff1c4} intensity={0} distance={FLASH_RADIUS * 1.6} decay={1.2} />
      <mesh ref={glow} layers={LAYER_NO_PHOTO}>
        <sphereGeometry args={[0.45, 16, 12]} />
        <meshBasicMaterial color={0xfff6d8} toneMapped={false} />
      </mesh>
    </group>
  );
}

const _c = new THREE.Vector3();

function useLit(center: [number, number, number]) {
  const lights = useFlashLights((s) => s.lights);
  return useMemo(() => {
    _c.set(...center);
    return lights.some((l) => _c.distanceTo(new THREE.Vector3(...l.pos)) < FLASH_RADIUS);
  }, [lights, center]);
}

export function DiwataPaths({ level }: { level: LevelDef }) {
  return (
    <>
      {level.diwata?.map((d, i) => (
        <DiwataStone key={i} pos={d.pos} size={d.size} />
      ))}
    </>
  );
}

function DiwataStone({ pos, size }: { pos: [number, number, number]; size: [number, number, number] }) {
  const lit = useLit(pos);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const hint = useRef<THREE.Mesh>(null);
  const [shown, setShown] = useState(false);
  const t = useRef(Math.random() * 6);
  useEffect(() => {
    if (lit) setShown(true);
    else setShown(false);
  }, [lit]);
  useFrame((_, dt) => {
    t.current += dt;
    if (mat.current) mat.current.opacity = Math.min(0.85, mat.current.opacity + dt * 1.5);
    // Unlit: a faint shimmer hints that something is there.
    if (hint.current) hint.current.visible = !shown && Math.sin(t.current * 2) > 0.6;
  });
  return (
    <group position={pos}>
      <mesh ref={hint} layers={LAYER_NO_PHOTO}>
        <boxGeometry args={[size[0] * 0.3, 0.05, size[2] * 0.3]} />
        <meshBasicMaterial color={0x9fe8ff} transparent opacity={0.35} depthWrite={false} />
      </mesh>
      {shown && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
          <mesh layers={LAYER_NO_PHOTO}>
            <boxGeometry args={size} />
            <meshBasicMaterial ref={mat} color={0x9fe8ff} transparent opacity={0} toneMapped={false} />
          </mesh>
          <mesh layers={LAYER_NO_PHOTO} position={[0, size[1] / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[Math.min(size[0], size[2]) * 0.2, Math.min(size[0], size[2]) * 0.32, 24]} />
            <meshBasicMaterial color={0xffffff} toneMapped={false} />
          </mesh>
        </RigidBody>
      )}
    </group>
  );
}

/**
 * Beach life (LevelDef.sailboats / surf / footprints):
 *  - Sailboats: paraws sailing an ellipse offshore, bobbing on the water at the current tide level;
 *    photo subjects ("paraw"), plus a sunset tag while it is the afternoon (hapon).
 *  - Surf: a band of foam along the waterline that washes in and out; it finds the shoreline for
 *    the current tide (high/low) by scanning the terrain, so it never floats over sand or sea.
 *  - Footprints: walking on sand leaves prints; the oldest give way to new ones (never in photos).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { meshFrom } from '@/art/meshFrom';
import { buildParaw } from '@/models/streetVehicles';
import { playerState } from '@/engine/playerState';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { registerSubject } from '@/life/subjects';
import { activeGround } from '@/terrain/activeGround';
import { groundAt as groundMat } from '@/terrain/heightfield';
import { hasFlag, useLevelFlags } from './levelScript';
import { useTime } from './timeWeather';
import type { LevelDef } from '@/levels/types';

/** The sea level right now (the level's first water fluid, at low or high tide). */
function seaY(level: LevelDef) {
  const f = level.fluids?.find((w) => w.kind === 'water');
  if (!f) return 0;
  return f.lowFlag && f.yLow !== undefined && hasFlag(f.lowFlag) ? f.yLow : f.y;
}

const SAILS = [0xffffff, 0xff7aa8, 0xffc93c, 0x2bc4b4, 0xff8a3d];

export function Sailboats({ level }: { level: LevelDef }) {
  const def = level.sailboats!;
  const boats = useMemo(
    () =>
      Array.from({ length: def.count }, (_, i) => {
        const g = meshFrom((b) => buildParaw(b, SAILS[i % SAILS.length]));
        g.traverse((o) => o.layers.set(0));
        return { g, phase: (i / def.count) * Math.PI * 2, speed: 0.035 + (i % 3) * 0.008, pos: new THREE.Vector3() };
      }),
    [def],
  );
  useEffect(() => {
    const offs = boats.flatMap((bt) => [
      registerSubject({ pos: bt.pos, tags: ['paraw', 'sailboat', ...(def.tags ?? [])], active: () => true }),
      ...(def.sunsetTag ? [registerSubject({ pos: bt.pos, tags: [def.sunsetTag], active: () => useTime.getState().period === 'hapon' })] : []),
    ]);
    return () => offs.forEach((o) => o());
  }, [boats, def]);
  const t = useRef(0);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    t.current += dt;
    const y = seaY(level);
    boats.forEach((bt, i) => {
      const a = bt.phase + t.current * bt.speed;
      const rx = def.rx * (0.8 + (i % 3) * 0.12);
      const rz = def.rz * (0.8 + (i % 2) * 0.2);
      bt.pos.set(def.center[0] + Math.cos(a) * rx, y + 0.9, def.center[1] + Math.sin(a) * rz);
      bt.g.position.set(bt.pos.x, y - 0.05 + Math.sin(t.current * 1.4 + i) * 0.08, bt.pos.z);
      // Heading along the ellipse (the paraw's bow is +Z), heeling a little in the wind.
      bt.g.rotation.set(0, Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz), Math.sin(t.current * 0.9 + i) * 0.05);
    });
  });
  return (
    <>
      {boats.map((bt, i) => (
        <primitive key={i} object={bt.g} />
      ))}
    </>
  );
}

/** Foam along the waterline: N segments across x, each placed where the terrain meets the water. */
export function Surf({ level }: { level: LevelDef }) {
  const def = level.surf!;
  const flags = useLevelFlags((s) => s.flags);
  const N = Math.max(2, Math.round((def.x1 - def.x0) / 2));
  const shore = useMemo(() => {
    void flags;
    const y = seaY(level);
    const pts: { x: number; z: number }[] = [];
    for (let i = 0; i < N; i++) {
      const x = def.x0 + ((i + 0.5) / N) * (def.x1 - def.x0);
      const dir = Math.sign(def.toZ - def.fromZ);
      let z = def.toZ;
      for (let s = def.fromZ; dir > 0 ? s <= def.toZ : s >= def.toZ; s += dir * 0.25) {
        if (activeGround(x, s, -99) >= y) {
          z = s;
          break;
        }
      }
      pts.push({ x, z });
    }
    return { pts, y, dir: Math.sign(def.toZ - def.fromZ) };
  }, [def, level, N, flags]);
  const mesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.2, 1.6);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
    const m = new THREE.InstancedMesh(geo, mat, N);
    m.layers.set(LAYER_NO_PHOTO);
    m.frustumCulled = false;
    m.renderOrder = 2;
    return m;
  }, [N]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const t = useRef(0);
  useFrame((_, raw) => {
    t.current += Math.min(raw, 0.1);
    shore.pts.forEach((p, i) => {
      // Wash up the beach and back (on the water, never past the dry sand).
      const k = (Math.sin(t.current * 0.9 + i * 0.35) + 1) / 2;
      dummy.position.set(p.x, shore.y + 0.03, p.z - shore.dir * (0.4 + k * 1.4));
      dummy.scale.set(1, 1, 0.5 + k * 0.6);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    (mesh.material as THREE.MeshBasicMaterial).opacity = 0.45 + Math.sin(t.current * 0.9) * 0.15;
  });
  return <primitive object={mesh} />;
}

const PRINTS = 70;

export function Footprints({ level }: { level: LevelDef }) {
  const mats = level.footprints!;
  const mesh = useMemo(() => {
    const geo = new THREE.CircleGeometry(0.11, 10);
    geo.scale(1, 1.6, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x8a7a5a, transparent: true, opacity: 0.35, depthWrite: false });
    const m = new THREE.InstancedMesh(geo, mat, PRINTS);
    m.layers.set(LAYER_NO_PHOTO);
    m.frustumCulled = false;
    m.count = 0;
    return m;
  }, []);
  const st = useRef({ last: new THREE.Vector3(1e9, 0, 0), i: 0, side: 1 });
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const p = playerState.position;
    const s = st.current;
    if (Math.hypot(p.x - s.last.x, p.z - s.last.z) < 0.7) return;
    const dx = p.x - s.last.x;
    const dz = p.z - s.last.z;
    s.last.set(p.x, p.y, p.z);
    if (!level.terrain) return;
    const g = activeGround(p.x, p.z, -99);
    if (Math.abs(p.y - g) > 0.15 || !mats.includes(groundMat(level.terrain, p.x, p.z))) return;
    const yaw = Math.atan2(dx, dz);
    s.side = -s.side;
    dummy.position.set(p.x + Math.cos(yaw) * 0.14 * s.side, g + 0.02, p.z - Math.sin(yaw) * 0.14 * s.side);
    dummy.rotation.set(0, yaw, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(s.i % PRINTS, dummy.matrix);
    s.i++;
    mesh.count = Math.min(PRINTS, s.i);
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={mesh} />;
}

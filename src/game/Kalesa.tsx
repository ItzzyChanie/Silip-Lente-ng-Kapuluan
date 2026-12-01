/**
 * Animated kalesa: horse (swinging legs, bobbing head) pulling the carriage
 * (spinning wheels) around a rounded-rectangle route, with a seated kutsero.
 */
import { useEffect, useMemo, useRef } from 'react';
import { timeScale } from '@/engine/timeScale';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { ModelBuilder } from '@/art/builder';
import { worldMaterials } from '@/art/materials';
import { makeOutline } from '@/art/outline';
import { buildCarriageWheel, buildHorseBody, buildHorseLeg, buildKalesaBody } from '@/models/vehicles';
import { BlockyRig } from '@/characters/rig';
import { NPC_OUTFITS } from '@/characters/outfits';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';

export function meshFrom(build: (b: ModelBuilder) => void) {
  const b = new ModelBuilder(5);
  build(b);
  const g = new THREE.Group();
  for (const part of b.build()) {
    const m = new THREE.Mesh(part.geometry, worldMaterials()[part.mat]);
    m.castShadow = true;
    g.add(m);
    if (part.mat === 'toon') g.add(makeOutline(part.geometry));
  }
  return g;
}

/** Point on a rounded rectangle path (perimeter parameter u in [0,1)). */
function routePoint(u: number, hx: number, hz: number, r: number, out: THREE.Vector3) {
  const sx = 2 * (hx - r);
  const sz = 2 * (hz - r);
  const arc = (Math.PI / 2) * r;
  const per = 2 * sx + 2 * sz + 4 * arc;
  let d = (((u % 1) + 1) % 1) * per;
  const segs: [number, (t: number) => [number, number]][] = [
    [sx, (t) => [-hx + r + t, -hz]],
    [arc, (t) => { const a = -Math.PI / 2 + t / r; return [hx - r + Math.cos(a) * r, -hz + r + Math.sin(a) * r]; }],
    [sz, (t) => [hx, -hz + r + t]],
    [arc, (t) => { const a = t / r; return [hx - r + Math.cos(a) * r, hz - r + Math.sin(a) * r]; }],
    [sx, (t) => [hx - r - t, hz]],
    [arc, (t) => { const a = Math.PI / 2 + t / r; return [-hx + r + Math.cos(a) * r, hz - r + Math.sin(a) * r]; }],
    [sz, (t) => [-hx, hz - r - t]],
    [arc, (t) => { const a = Math.PI + t / r; return [-hx + r + Math.cos(a) * r, -hz + r + Math.sin(a) * r]; }],
  ];
  for (const [len, f] of segs) {
    if (d <= len) {
      const [x, z] = f(d);
      return out.set(x, 0, z);
    }
    d -= len;
  }
  return out.set(-hx + r, 0, -hz);
}

export function Kalesa({ y = 0.12, hx = 21, hz = 19, radius = 6, speed = 2.4, center = [0, 0] as [number, number] }) {
  const parts = useMemo(() => {
    const root = new THREE.Group();
    const carriage = meshFrom(buildKalesaBody);
    root.add(carriage);
    const wheels = [-0.85, 0.85].map((x) => {
      const w = meshFrom(buildCarriageWheel);
      w.position.set(x, 0.5, -0.25);
      root.add(w);
      return w;
    });
    const horse = new THREE.Group();
    horse.position.set(0, 0, 3.0);
    horse.add(meshFrom((b) => buildHorseBody(b)));
    const legs = [
      [-0.17, 0.55],
      [0.17, 0.55],
      [-0.17, -0.5],
      [0.17, -0.5],
    ].map(([x, z]) => {
      const l = meshFrom((b) => buildHorseLeg(b));
      l.position.set(x, 1.0, z);
      horse.add(l);
      return l;
    });
    root.add(horse);
    const driver = new BlockyRig(NPC_OUTFITS.kutsero);
    driver.root.position.set(0, 0.73, 0.85);
    driver.playEmote('sit');
    root.add(driver.root);
    root.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    return { root, wheels, legs, horse, driver };
  }, []);
  const body = useRef<RapierRigidBody>(null);
  const st = useRef({ u: 0.1, t: 0 });
  const p = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => () => parts.driver.dispose(), [parts]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1) * timeScale.value;
    const s = st.current;
    s.t += dt;
    const per = 2 * (2 * (hx - radius) + 2 * (hz - radius)) + 2 * Math.PI * radius;
    s.u += (speed * dt) / per;
    routePoint(s.u, hx, hz, radius, p);
    routePoint(s.u + 0.004, hx, hz, radius, q);
    const yaw = Math.atan2(q.x - p.x, q.z - p.z);
    parts.root.position.set(p.x + center[0], y, p.z + center[1]);
    parts.root.rotation.y = yaw;
    const gait = s.t * 7;
    parts.legs.forEach((l, i) => (l.rotation.x = Math.sin(gait + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.45));
    parts.horse.position.y = Math.abs(Math.sin(gait)) * 0.05;
    parts.horse.rotation.x = Math.sin(gait * 2) * 0.02;
    parts.wheels.forEach((w) => (w.rotation.x += (speed * dt) / 0.5));
    parts.driver.update({ locomotion: 'idle', speed01: 0, sinceLand: 10, dt });
    const c = new THREE.Vector3(0, 1.2, 1.3).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw).add(parts.root.position);
    body.current?.setNextKinematicTranslation(c);
    body.current?.setNextKinematicRotation(new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw));
  });

  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" colliders={false}>
        <CuboidCollider args={[0.8, 1.1, 2.6]} />
      </RigidBody>
      <primitive object={parts.root} />
    </>
  );
}

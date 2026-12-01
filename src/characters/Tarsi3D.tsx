/**
 * Tarsi the tarsier: fluffy round body, huge shiny eyes, big ears and a long
 * curly tail. Rides on the player's shoulder in the hub (third person) and
 * hops along behind the player everywhere else.
 */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { blob, cone, roundedBox, roundedCylinder, sphere } from '@/art/shapes';
import { useSave } from '@/store/saveStore';
import { equippedId } from '@/game/cosmetics';
import { characterToon } from '@/art/materials';
import { makeOutline } from '@/art/outline';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';

const FUR = 0xa7825f;
const FUR_LIGHT = 0xc9a98a;

/** @param outfit Tarsi cosmetic id: none | salakot | barong | santa | shades */
export function buildTarsi(outfit = 'none') {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const add = (geo: THREE.BufferGeometry, color: number, pos: [number, number, number], scale?: [number, number, number], outline = true, parent: THREE.Object3D = body) => {
    const m = new THREE.Mesh(geo, characterToon(color));
    m.position.set(...pos);
    if (scale) m.scale.set(...scale);
    if (outline) m.add(makeOutline(geo));
    parent.add(m);
    return m;
  };
  add(blob(0.15, 1, 0.06, 4), FUR, [0, 0.14, 0], [1, 1.08, 0.95]);
  add(blob(0.1, 1, 0.05, 5), FUR_LIGHT, [0, 0.12, 0.07], [1, 1, 0.6], false);
  const head = new THREE.Group();
  head.position.set(0, 0.33, 0.02);
  body.add(head);
  add(sphere(0.14, 16, 12), FUR, [0, 0, 0], [1.08, 0.95, 0.95], true, head);
  for (const s of [-1, 1]) {
    add(roundedCylinder(0.075, 0.02, 0.008, 14), FUR, [s * 0.13, 0.1, -0.01], undefined, true, head).rotation.set(Math.PI / 2, 0, s * 0.5);
    add(roundedCylinder(0.045, 0.022, 0.006, 12), 0xe3a3a3, [s * 0.13, 0.1, 0.0], undefined, false, head).rotation.set(Math.PI / 2, 0, s * 0.5);
    add(sphere(0.068, 14, 10), 0xfff8e6, [s * 0.058, 0.01, 0.1], undefined, true, head);
    add(sphere(0.052, 12, 10), 0x3b2418, [s * 0.058, 0.0, 0.135], undefined, false, head);
    const hl = new THREE.Mesh(sphere(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hl.position.set(s * 0.058 + 0.018, 0.025, 0.182);
    head.add(hl);
    add(sphere(0.035, 8, 6), FUR_LIGHT, [s * 0.08, 0.04, 0.06], undefined, false); // hands
    add(sphere(0.04, 8, 6), FUR_LIGHT, [s * 0.07, 0.01, 0.04], [1, 0.6, 1.4], false); // feet
  }
  add(sphere(0.014, 8, 6), 0x5e3a24, [0, -0.055, 0.14], undefined, false, head);
  // Long curly tail.
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = 0.08 + t * 0.15;
    const z = -0.12 - t * 0.28;
    const curl = t > 0.6 ? (t - 0.6) / 0.4 : 0;
    pts.push(new THREE.Vector3(Math.sin(curl * Math.PI * 2) * 0.07 * curl, y + Math.cos(curl * Math.PI * 2) * 0.05 * curl, z));
  }
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.014, 6, false);
  add(tail, FUR, [0, 0, 0], undefined, false);
  add(sphere(0.03, 8, 6), FUR_LIGHT, [pts[24].x, pts[24].y, pts[24].z], undefined, false);
  // Outfits (Sari-sari Store / Photo Studio).
  if (outfit === 'salakot') {
    add(cone(0.19, 0.1, 14), 0xd8b56a, [0, 0.17, 0], undefined, true, head);
    add(sphere(0.02, 8, 6), 0x8a5a2b, [0, 0.225, 0], undefined, false, head);
  } else if (outfit === 'santa') {
    add(roundedCylinder(0.1, 0.035, 0.012, 14), 0xffffff, [0, 0.12, 0], undefined, true, head);
    const tip = add(cone(0.09, 0.17, 12), 0xe23b3b, [0, 0.22, -0.02], undefined, true, head);
    tip.rotation.x = -0.35;
    add(sphere(0.03, 8, 6), 0xffffff, [0, 0.3, -0.07], undefined, false, head);
  } else if (outfit === 'shades') {
    for (const s of [-1, 1]) add(roundedBox(0.085, 0.05, 0.02, 0.012, 1), 0x1a1a1a, [s * 0.058, 0.01, 0.18], undefined, false, head);
    add(roundedBox(0.04, 0.012, 0.012, 0.004, 1), 0x1a1a1a, [0, 0.025, 0.18], undefined, false, head);
  } else if (outfit === 'barong') {
    add(roundedCylinder(0.158, 0.17, 0.05, 16), 0xf4ead2, [0, 0.12, 0], [1, 1, 0.95]);
    for (let i = 0; i < 3; i++) add(sphere(0.012, 6, 4), 0xd8c89a, [0, 0.17 - i * 0.04, 0.152], undefined, false);
  }
  root.traverse((o) => {
    o.layers.set(LAYER_NO_PHOTO);
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return { root, body, head };
}

const _target = new THREE.Vector3();
const _off = new THREE.Vector3();

export function TarsiCompanion({ hub }: { hub: boolean }) {
  const outfit = useSave((s) => equippedId(s.active !== null ? s.slots[s.active] : null, 'tarsi'));
  const t = useMemo(() => buildTarsi(outfit), [outfit]);
  const st = useMemo(() => ({ hopT: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), hopping: false, time: 0, onShoulder: hub }), [hub]);

  useEffect(() => {
    t.root.position.copy(playerState.position);
    return () => {
      t.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) (m.material as THREE.Material).dispose();
      });
    };
  }, [t]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    st.time += dt;
    const third = useGame.getState().cameraMode === 'third';
    const p = playerState.position;
    const yaw = playerState.bodyYaw + Math.PI;
    st.onShoulder = hub && third;

    if (st.onShoulder) {
      // Ride on the right shoulder, swaying with the walk.
      _off.set(0.3, 1.42 + Math.abs(Math.sin(st.time * 9)) * 0.02 * playerState.speed01, -0.02).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
      _target.copy(p).add(_off);
      t.root.position.lerp(_target, 1 - Math.exp(-dt * 25));
      t.root.rotation.y = yaw;
      t.body.scale.setScalar(1);
      t.root.scale.setScalar(0.9);
    } else {
      // Hop along behind and to the side of the player.
      t.root.scale.setScalar(1.2);
      _off.set(-0.9, 0, 1.3).applyAxisAngle(THREE.Object3D.DEFAULT_UP, playerState.yaw);
      _target.copy(p).add(_off);
      if (!st.hopping) {
        const d = Math.hypot(_target.x - t.root.position.x, _target.z - t.root.position.z);
        if (d > 0.6 || Math.abs(t.root.position.y - p.y) > 0.5) {
          st.hopping = true;
          st.hopT = 0;
          st.from.copy(t.root.position);
          const step = Math.min(d, 1.6);
          st.to.copy(t.root.position).lerp(_target, d > 0 ? step / d : 1);
          st.to.y = p.y;
          if (d > 12) st.from.copy(_target); // teleported: catch up instantly
        }
      }
      if (st.hopping) {
        st.hopT += dt / 0.32;
        const k = Math.min(1, st.hopT);
        t.root.position.lerpVectors(st.from, st.to, k);
        t.root.position.y += Math.sin(k * Math.PI) * 0.35;
        t.body.scale.set(1, 1 + Math.sin(k * Math.PI) * 0.12, 1);
        if (k >= 1) st.hopping = false;
      } else {
        t.body.scale.set(1, 1 + Math.sin(st.time * 3) * 0.02, 1);
      }
      const look = Math.atan2(p.x - t.root.position.x, p.z - t.root.position.z);
      t.root.rotation.y = st.hopping ? Math.atan2(st.to.x - st.from.x, st.to.z - st.from.z) : look;
    }
    // Head looks around curiously; big blinks.
    t.head.rotation.y = Math.sin(st.time * 0.7) * 0.5;
    t.head.rotation.z = Math.sin(st.time * 0.45) * 0.12;
  });

  return <primitive object={t.root} />;
}

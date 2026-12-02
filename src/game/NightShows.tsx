/**
 * Night fountain shows (Vigan's Plaza Salcedo): at Gabi, glowing water jets
 * dance along a long fountain, cycling colors to a slow rhythm. While a show
 * runs it is a photo subject (its tag counts for photograph objectives), so the
 * player has to come back at night (or skip time with Lola's Orasan).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { registerSubject } from '@/life/subjects';
import { toast } from '@/store/hudStore';
import type { LevelDef } from '@/levels/types';
import { useTime } from './timeWeather';

export interface NightShowDef {
  /** Center of the fountain (water surface height). */
  pos: [number, number, number];
  /** Length along X and width along Z of the jet field. */
  length: number;
  width: number;
  /** Photo tag while the show runs. */
  tag: string;
  /** Shown when the show starts. */
  name: string;
}

const COLORS = [0xff4f8b, 0x4fc3ff, 0xffd84f, 0x7bff8a, 0xc58bff, 0xffffff];
const PER_JET = 9;

function Show({ def }: { def: NightShowDef }) {
  const period = useTime((s) => s.period);
  const on = period === 'gabi';
  const jets = useMemo(() => {
    const out: { x: number; z: number; phase: number }[] = [];
    const n = Math.max(4, Math.round(def.length / 2.2));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) out.push({ x: -def.length / 2 + (i + 0.5) * (def.length / n), z: (s * def.width) / 4, phase: i * 0.45 + (s > 0 ? 1.6 : 0) });
    return out;
  }, [def]);
  const mesh = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.16, 8, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
    const m = new THREE.InstancedMesh(geo, mat, jets.length * PER_JET);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.position.set(...def.pos);
    return m;
  }, [jets, def]);
  const light = useMemo(() => {
    const l = new THREE.PointLight(0xffffff, 0, Math.max(def.length, 18), 1.6);
    l.position.set(def.pos[0], def.pos[1] + 3, def.pos[2]);
    return l;
  }, [def]);
  const t = useRef(0);
  const c = useMemo(() => new THREE.Color(), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);

  useEffect(() => () => {
    mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();
  }, [mesh]);
  useEffect(() => {
    if (on) toast('info', `✨ ${def.name}`, 'Nagsimula na ang palabas ng tubig at ilaw!');
  }, [on, def]);
  useEffect(() => {
    const off = registerSubject({ pos: new THREE.Vector3(def.pos[0], def.pos[1] + 2, def.pos[2]), tags: [def.tag, 'fountain'], active: () => useTime.getState().period === 'gabi' });
    return () => {
      off();
    };
  }, [def]);

  useFrame((_, dt) => {
    mesh.visible = on;
    light.intensity = on ? 2.2 : 0;
    if (!on) return;
    t.current += dt;
    const T = t.current;
    const beat = Math.floor(T / 4); // the pattern changes every 4 s
    jets.forEach((j, ji) => {
      const h = 2.2 + 2.6 * (0.5 + 0.5 * Math.sin(T * 1.7 + j.phase + beat));
      c.setHex(COLORS[(beat + ji) % COLORS.length]);
      for (let k = 0; k < PER_JET; k++) {
        const u = k / (PER_JET - 1);
        const y = h * (1 - (2 * u - 1) * (2 * u - 1)); // a parabola up and back down
        const s = 1.2 - u * 0.5;
        m4.makeScale(s, s, s).setPosition(j.x + (u - 0.5) * 1.1 * Math.sin(T + j.phase), y, j.z);
        mesh.setMatrixAt(ji * PER_JET + k, m4);
        mesh.setColorAt(ji * PER_JET + k, c);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    light.color.setHex(COLORS[beat % COLORS.length]);
  });

  return (
    <>
      <primitive object={mesh} />
      <primitive object={light} />
    </>
  );
}

export function NightShows({ level }: { level: LevelDef }) {
  return <>{level.nightShows?.map((d, i) => <Show key={i} def={d} />)}</>;
}

/** Pooled sparkle bursts (pickups, placements). Call `sparkleBurst(pos, color)`. */
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';

const MAX = 600;
const LIFE = 0.9;

interface Particle {
  p: THREE.Vector3;
  v: THREE.Vector3;
  t: number;
  c: THREE.Color;
}
const particles: Particle[] = [];

export function sparkleBurst(pos: THREE.Vector3 | [number, number, number], color = 0xffd27a, count = 28) {
  const origin = Array.isArray(pos) ? new THREE.Vector3(...pos) : pos.clone();
  const c = new THREE.Color(color).multiplyScalar(2.2);
  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX) particles.shift();
    const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.3, Math.random() - 0.5).normalize().multiplyScalar(2 + Math.random() * 3);
    particles.push({ p: origin.clone(), v, t: 0, c });
  }
}

export function Sparkles() {
  const { geo, mat, points } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3));
    const mat = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.layers.set(LAYER_NO_PHOTO);
    return { geo, mat, points };
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;
    let n = 0;
    for (let i = particles.length - 1; i >= 0; i--) {
      const q = particles[i];
      q.t += dt;
      if (q.t > LIFE) {
        particles.splice(i, 1);
        continue;
      }
      q.v.y -= 6 * dt;
      q.v.multiplyScalar(1 - dt * 1.5);
      q.p.addScaledVector(q.v, dt);
      const fade = 1 - q.t / LIFE;
      pos.setXYZ(n, q.p.x, q.p.y, q.p.z);
      col.setXYZ(n, q.c.r * fade, q.c.g * fade, q.c.b * fade);
      n++;
    }
    geo.setDrawRange(0, n);
    pos.needsUpdate = true;
    col.needsUpdate = true;
    void mat;
  });

  return <primitive object={points} />;
}

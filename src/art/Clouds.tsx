/**
 * Puffy toon clouds drifting across the sky (instanced, a few draw calls total).
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelBuilder } from './builder';
import { blob } from './shapes';
import { rng } from './palette';
import { toonGradient } from './materials';
import { skyUniforms } from './SkyDome';

function cloudGeometry(seed: number) {
  const b = new ModelBuilder(seed);
  const r = rng(seed);
  const puffs = 5 + Math.floor(r() * 3);
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1) - 0.5;
    const size = 2.2 + r() * 1.6 - Math.abs(t) * 1.4;
    b.add(blob(size, 1, 0.08, seed + i), { color: 0xffffff, jitter: 0 }, { pos: [t * 9, r() * 1.2 + (0.5 - Math.abs(t)) * 1.5, (r() - 0.5) * 3] });
  }
  b.add(blob(2.6, 1, 0.05, seed), { color: 0xf3f6fb, jitter: 0 }, { pos: [0, -0.6, 0], scale: [2.4, 0.55, 1.2] });
  return b.build()[0].geometry;
}

interface Props {
  count: number;
  radius?: number;
  height?: number;
  tint?: number;
}

export function Clouds({ count, radius = 160, height = 55, tint = 0xffffff }: Props) {
  const variants = useMemo(() => [cloudGeometry(11), cloudGeometry(23), cloudGeometry(37)], []);
  const material = useMemo(
    () => new THREE.MeshToonMaterial({ color: tint, vertexColors: true, gradientMap: toonGradient(), emissive: 0xcfe0f2, emissiveIntensity: 0.55, fog: false }),
    [tint],
  );
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const data = useMemo(() => {
    const r = rng(99);
    return Array.from({ length: count }, (_, i) => ({
      v: i % 3,
      angle: r() * Math.PI * 2,
      dist: radius * (0.45 + r() * 0.55),
      y: height + (r() - 0.5) * 18,
      s: 0.9 + r() * 1.3,
      speed: 0.004 + r() * 0.006,
    }));
  }, [count, radius, height]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    // Clouds pick up the sky's horizon tint (warm at sunset, dim blue at night).
    material.emissive.copy(skyUniforms.uHorizon.value).lerp(skyUniforms.uTop.value, 0.25);
    const idx = [0, 0, 0];
    for (const c of data) {
      c.angle += c.speed * dt;
      const mesh = refs.current[c.v];
      if (!mesh) continue;
      dummy.position.set(Math.cos(c.angle) * c.dist, c.y, Math.sin(c.angle) * c.dist);
      dummy.rotation.set(0, -c.angle + Math.PI / 2, 0);
      dummy.scale.setScalar(c.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx[c.v]++, dummy.matrix);
    }
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.count = idx[i];
      m.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group userData={{ noMap: true }}>
      {variants.map((g, i) => (
        <instancedMesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          args={[g, material, Math.max(1, count)]}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}

/**
 * Distant scenery ring (not photographable): rolling hills and a perfect-cone
 * volcano with a lazy smoke plume. Fog blends it into the sky for depth.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelBuilder, Pattern } from './builder';
import { PAL, rng } from './palette';
import * as S from './shapes';
import { makeToon, toonGradient } from './materials';
import { makeOutline } from './outline';
import { skyUniforms } from './SkyDome';

interface Props {
  hills?: boolean;
  volcano?: boolean;
}

function buildBackdrop(hills: boolean, volcano: boolean) {
  const b = new ModelBuilder(42);
  const r = rng(42);
  if (hills) {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + r() * 0.1;
      const d = 120 + r() * 30;
      const h = 14 + r() * 18;
      b.add(S.blob(1, 2, 0.08, i), { color: i % 2 ? PAL.grassDark : PAL.leaf, pattern: Pattern.grass, jitter: 0.08 }, {
        pos: [Math.cos(a) * d, -2, Math.sin(a) * d],
        scale: [22 + r() * 14, h, 22 + r() * 14],
      });
    }
  }
  if (volcano) {
    b.add(S.cone(70, 62, 28), { color: 0x6f8f62, pattern: Pattern.grass }, { pos: [-60, 26, -170] });
    b.add(S.cone(25, 22.2, 20), { color: 0x8a8578 }, { pos: [-60, 46.2, -170] });
    b.add(S.roundedCylinder(3, 0.6, 0.1, 14), { color: 0xff8a3a, jitter: 0, collide: false }, { pos: [-60, 56.9, -170] }); // crater glow
  }
  const g = b.build()[0]?.geometry ?? null;
  if (g) {
    // Aerial perspective: pre-tint distant scenery toward a soft haze.
    const col = g.attributes.color as THREE.BufferAttribute;
    const haze = new THREE.Color(0xbcd6e6);
    const c = new THREE.Color();
    for (let i = 0; i < col.count; i++) {
      c.fromBufferAttribute(col, i).lerp(haze, 0.38);
      col.setXYZ(i, c.r, c.g, c.b);
    }
  }
  return g;
}

let backdropMat: THREE.Material | null = null;
function backdropMaterial() {
  backdropMat ??= makeToon({ fog: false });
  return backdropMat;
}

export function Backdrop({ hills = true, volcano = false }: Props) {
  const geometry = useMemo(() => buildBackdrop(hills, volcano), [hills, volcano]);
  const outline = useMemo(() => (geometry ? makeOutline(geometry) : null), [geometry]);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const smoke = useMemo(() => {
    const g = S.blob(1, 1, 0.15, 3);
    const m = new THREE.MeshToonMaterial({ color: 0xe8e6e2, emissive: 0x9a958e, emissiveIntensity: 0.4, gradientMap: toonGradient(), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    return { g, m, n: 10 };
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = smokeRef.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    smoke.m.emissive.setRGB(0.55, 0.53, 0.5).lerp(skyUniforms.uHorizon.value, 0.15);
    for (let i = 0; i < smoke.n; i++) {
      const life = ((t * 0.035 + i / smoke.n) % 1);
      dummy.position.set(-60 + life * 30 + Math.sin(i * 3 + t * 0.2) * 2, 58 + life * 45, -170 + life * 10);
      dummy.scale.setScalar(2.2 + life * 6); // a thin, light plume
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!geometry) return null;
  return (
    <group>
      <mesh geometry={geometry} material={backdropMaterial()} />
      {outline && <primitive object={outline} />}
      {volcano && <instancedMesh ref={smokeRef} args={[smoke.g, smoke.m, smoke.n]} frustumCulled={false} />}
    </group>
  );
}

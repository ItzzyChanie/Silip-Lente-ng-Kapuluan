/**
 * Liwanag Portal: the glowing level exit. A capiz-white ring with a swirling
 * golden core, orbiting sparkles and a soft light.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { globalUniforms } from '@/art/materials';
import { portalOpen } from './missions';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';

export function LiwanagPortal({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const core = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: { uTime: globalUniforms.uTime, uOpen: { value: 1 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uOpen; varying vec2 vUv;
          void main(){
            vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
            float swirl = sin(a * 5.0 + r * 9.0 - uTime * (0.6 + uOpen * 2.4)) * 0.5 + 0.5;
            float glow = smoothstep(1.0, 0.0, r);
            vec3 col = mix(vec3(1.0, 0.75, 0.3), vec3(1.0, 0.97, 0.85), swirl) * (1.2 + glow * 1.8);
            col = mix(vec3(0.35, 0.38, 0.45) * (0.8 + swirl * 0.3), col, uOpen);
            float alpha = smoothstep(1.0, 0.85, r) * (0.55 + swirl * 0.35) * (0.45 + uOpen * 0.55);
            gl_FragColor = vec4(col, alpha);
          }`,
      }),
    [],
  );
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8), toneMapped: false }), []);
  const beamMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.1, 0.5), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }), []);
  const sparks = useMemo(() => {
    const n = 24;
    const pos = new Float32Array(n * 3);
    return { n, geo: new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)) };
  }, []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const u = core.uniforms.uOpen;
    u.value += ((portalOpen() ? 1 : 0) - u.value) * Math.min(1, dt * 3);
    sparks.geo.setDrawRange(0, Math.round(sparks.n * u.value));
    // Locked: a dim grey ring. Open: bright gold with a light beam.
    ringMat.color.setRGB(0.45 + u.value * 1.75, 0.45 + u.value * 1.65, 0.5 + u.value * 1.3);
    beamMat.opacity = u.value * (0.22 + Math.sin(t * 2) * 0.05);
    if (group.current) {
      group.current.rotation.y = t * 0.6;
      group.current.position.y = position[1] + 1.6 + Math.sin(t * 1.5) * 0.08;
    }
    const a = sparks.geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sparks.n; i++) {
      const ang = t * (0.8 + (i % 5) * 0.15) + i * 1.7;
      const r = 1.1 + Math.sin(t * 2 + i) * 0.2;
      a.setXYZ(i, Math.cos(ang) * r, Math.sin(ang * 1.3) * 1.1, Math.sin(ang) * r * 0.3);
    }
    a.needsUpdate = true;
  });

  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh material={beamMat} position={[0, 20, 0]} layers={LAYER_NO_PHOTO}>
        <cylinderGeometry args={[0.9, 1.4, 40, 20, 1, true]} />
      </mesh>
      <group ref={group}>
        <mesh material={ringMat}>
          <torusGeometry args={[1.15, 0.12, 12, 48]} />
        </mesh>
        <mesh material={core}>
          <circleGeometry args={[1.08, 48]} />
        </mesh>
        <points geometry={sparks.geo}>
          <pointsMaterial color={new THREE.Color(2.5, 2.0, 1.0)} size={0.12} toneMapped={false} transparent depthWrite={false} />
        </points>
      </group>
    </group>
  );
}

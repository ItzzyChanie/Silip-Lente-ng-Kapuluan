/**
 * Stylized gradient sky dome with a soft sun disc, horizon glow and twinkling
 * stars at night. Follows the camera so it is always "infinitely" far away.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { globalUniforms } from './materials';

export const skyUniforms = {
  uTop: { value: new THREE.Color(0x5fb2ff) },
  uHorizon: { value: new THREE.Color(0xffe5c4) },
  uBottom: { value: new THREE.Color(0xd7ecf7) },
  uSunDir: { value: new THREE.Vector3(0.6, 0.45, 0.35).normalize() },
  uSunColor: { value: new THREE.Color(0xfff1c9) },
  uStars: { value: 0 },
};

export function SkyDome() {
  const ref = useRef<THREE.Mesh>(null);
  const material = useMemo(() => createSkyMaterial(), []);

  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position);
  });

  return (
    <mesh ref={ref} material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
}

/** Sky shader material bound to the live sky uniforms (also used by poster staging). */
export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { ...skyUniforms, uTime: globalUniforms.uTime },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww; // push to far plane
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uTop, uHorizon, uBottom, uSunColor, uSunDir;
          uniform float uStars, uTime;
          varying vec3 vDir;
          float h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          void main() {
            vec3 d = normalize(vDir);
            float y = d.y;
            vec3 col = y > 0.0
              ? mix(uHorizon, uTop, pow(smoothstep(0.0, 0.65, y), 0.7))
              : mix(uHorizon, uBottom, smoothstep(0.0, -0.25, y));
            float sd = max(dot(d, normalize(uSunDir)), 0.0);
            col += uSunColor * pow(sd, 18.0) * 0.35;                 // glow
            col = mix(col, uSunColor * 1.6, smoothstep(0.9965, 0.998, sd)); // disc
            if (uStars > 0.0 && y > 0.0) {
              vec3 cell = floor(d * 220.0);
              float s = h(cell);
              float tw = 0.6 + 0.4 * sin(uTime * 2.0 + s * 40.0);
              col += step(0.9975, s) * tw * uStars * smoothstep(0.0, 0.25, y);
            }
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
  });
}

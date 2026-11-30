/**
 * "Living world" ambience, fully GPU-animated so it costs almost nothing:
 *  - Flyers: butterflies (low, colorful) and birds (high, circling flock)
 *  - Motes: floating dust in daylight, blinking fireflies at night
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { globalUniforms } from './materials';
import { rng, FESTIVE } from './palette';

const FLYER_VERT = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  attribute vec4 aOrbit;   // center.xyz, radius
  attribute vec3 aParams;  // phase, speed, flapSpeed
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uBob;
  varying vec3 vColor;
  void main() {
    float t = uTime * aParams.y + aParams.x;
    vec3 c = aOrbit.xyz;
    float r = aOrbit.w;
    vec3 p = c + vec3(cos(t) * r, sin(t * 2.3) * uBob, sin(t * 1.3) * r * 0.7);
    vec3 fwd = normalize(vec3(-sin(t) * r, 0.001, cos(t * 1.3) * r * 0.91));
    float flap = sin(uTime * aParams.z + aParams.x * 7.0) * 0.9;
    vec3 v = position;
    float side = sign(v.x);
    float ang = flap * side;
    v = vec3(v.x * cos(ang), abs(v.x) * sin(flap), v.z);
    // orient: local z = forward
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
    vec3 up = cross(fwd, right);
    vec3 world = p + right * v.x + up * v.y + fwd * v.z;
    vColor = aColor;
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;

const FLYER_FRAG = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

function wingGeometry(span: number, chord: number, vShape: boolean) {
  // Two wing triangles/quads hinged on the body axis (x = 0).
  const s = span / 2;
  const verts = vShape
    ? [0, 0, chord * 0.5, s, 0, -chord * 0.2, 0, 0, -chord * 0.5, 0, 0, chord * 0.5, 0, 0, -chord * 0.5, -s, 0, -chord * 0.2]
    : [0, 0, chord * 0.6, s, 0, chord * 0.5, s * 0.8, 0, -chord * 0.4, 0, 0, chord * 0.6, s * 0.8, 0, -chord * 0.4, 0, 0, -chord * 0.3,
       0, 0, chord * 0.6, -s * 0.8, 0, -chord * 0.4, -s, 0, chord * 0.5, 0, 0, chord * 0.6, 0, 0, -chord * 0.3, -s * 0.8, 0, -chord * 0.4];
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return g;
}

interface FlyersProps {
  kind: 'butterfly' | 'bird';
  count: number;
  center?: [number, number, number];
  area?: number;
  seed?: number;
}

export function Flyers({ kind, count, center = [0, 0, 0], area = 30, seed = 5 }: FlyersProps) {
  const { geometry, material } = useMemo(() => {
    const bird = kind === 'bird';
    const g = wingGeometry(bird ? 1.1 : 0.32, bird ? 0.35 : 0.22, bird);
    const r = rng(seed);
    const orbit = new Float32Array(count * 4);
    const params = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      orbit.set(
        bird
          ? [center[0] + (r() - 0.5) * 10, center[1] + 28 + r() * 10, center[2] + (r() - 0.5) * 10, 18 + r() * 16]
          : [center[0] + (r() - 0.5) * area, center[1] + 0.8 + r() * 1.6, center[2] + (r() - 0.5) * area, 0.8 + r() * 2.2],
        i * 4,
      );
      params.set([r() * 100, bird ? 0.12 + r() * 0.05 : 0.5 + r() * 0.6, bird ? 5 + r() * 2 : 16 + r() * 8], i * 3);
      c.setHex(bird ? 0x3b3440 : FESTIVE[i % FESTIVE.length]);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('aOrbit', new THREE.InstancedBufferAttribute(orbit, 4));
    g.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 3));
    g.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    g.instanceCount = count;
    const m = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uBob: { value: bird ? 2.5 : 0.5 } }]),
      vertexShader: FLYER_VERT,
      fragmentShader: FLYER_FRAG,
    });
    m.uniforms.uTime = globalUniforms.uTime;
    return { geometry: g, material: m };
  }, [kind, count, center, area, seed]);

  if (count <= 0) return null;
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

interface MotesProps {
  count: number;
  center?: [number, number, number];
  area?: number;
  height?: number;
  color?: number;
  size?: number;
  /** Fireflies blink and glow; dust just drifts. */
  firefly?: boolean;
}

export function Motes({ count, center = [0, 0, 0], area = 40, height = 6, color = 0xfff3c4, size = 6, firefly = false }: MotesProps) {
  const { geometry, material } = useMemo(() => {
    const r = rng(firefly ? 77 : 13);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([center[0] + (r() - 0.5) * area, center[1] + 0.3 + r() * height, center[2] + (r() - 0.5) * area], i * 3);
      seed[i] = r() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: globalUniforms.uTime,
        uColor: { value: new THREE.Color(color) },
        uSize: { value: size },
        uFirefly: { value: firefly ? 1 : 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime, uSize, uFirefly, uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.3 + aSeed) * 0.8;
          p.y += sin(uTime * 0.5 + aSeed * 1.7) * 0.5;
          p.z += cos(uTime * 0.25 + aSeed * 2.3) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPixelRatio * (10.0 / max(-mv.z, 0.5));
          float blink = uFirefly > 0.5 ? smoothstep(0.2, 1.0, sin(uTime * 1.7 + aSeed * 5.0)) : 0.55;
          vAlpha = blink * smoothstep(60.0, 20.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vAlpha;
          gl_FragColor = vec4(uColor * (1.0 + a), a);
        }`,
    });
    return { geometry: g, material: m };
  }, [count, center, area, height, color, size, firefly]);

  if (count <= 0) return null;
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

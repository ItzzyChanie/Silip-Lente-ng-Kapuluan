/**
 * Shared materials. All world geometry uses a handful of shared material instances
 * (keeps draw-state changes and shader compiles low):
 *  - toon:  MeshToonMaterial + vertex colors + wind sway + procedural world-space
 *           patterns (cobblestone, planks, banig weave, ...) + a stepped rim light.
 *  - glow:  unlit, over-bright vertex colors so Bloom picks them up (parols, lamps).
 *  - glass: translucent toon (capiz windows, jeepney windshield).
 *  - water: stylized animated water (see water.ts).
 *  - outline: inverted-hull outline drawn behind every piece.
 */
import * as THREE from 'three';
import { PATTERN_GLSL } from './patterns.glsl';
import { createWaterMaterial } from './water';
import type { MatKey } from './builder';

/** Uniforms shared by every animated material; ticked once per frame. */
export const globalUniforms = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uRimColor: { value: new THREE.Color(0xfff1d6) },
  uRimStrength: { value: 0.22 },
  /** 0 by day, ~0.5 at sunset, 1 at night: city windows light up. */
  uNight: { value: 0 },
};

let gradient: THREE.DataTexture | null = null;
/** 4-band toon ramp. Nearest filtering gives the crisp cel bands. */
export function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([105, 165, 215, 255]);
  gradient = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

const VERT_PARS = /* glsl */ `
attribute float sway;
attribute float pattern;
uniform float uTime;
uniform float uWind;
varying vec3 vWorldPos;
varying vec3 vWorldNrm;
varying float vPattern;
`;

/** Wind displacement shared by the toon and outline shaders. */
export const SWAY_GLSL = /* glsl */ `
{
  vec3 swWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  float ph = swWorld.x * 0.35 + swWorld.z * 0.27;
  transformed.x += sin(uTime * 1.6 + ph) * sway * 0.12 * uWind;
  transformed.z += cos(uTime * 1.25 + ph * 1.3) * sway * 0.08 * uWind;
  transformed.y += sin(uTime * 2.1 + ph * 0.7) * sway * 0.02 * uWind;
}
`;

function patchToon(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.uniforms.uTime = globalUniforms.uTime;
  shader.uniforms.uWind = globalUniforms.uWind;
  shader.uniforms.uRimColor = globalUniforms.uRimColor;
  shader.uniforms.uRimStrength = globalUniforms.uRimStrength;
  shader.uniforms.uNight = globalUniforms.uNight;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
${SWAY_GLSL}
vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWorldNrm = normalize(mat3(modelMatrix) * objectNormal);
vPattern = pattern;`,
    );
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uNight;
varying vec3 vWorldPos;
varying vec3 vWorldNrm;
varying float vPattern;
${PATTERN_GLSL}`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
diffuseColor.rgb *= patternFactor(vPattern, vWorldPos, normalize(vWorldNrm));`,
    )
    .replace(
      '#include <opaque_fragment>',
      `{
  float rim = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.0);
  rim = smoothstep(0.62, 0.78, rim);
  outgoingLight += uRimColor * rim * uRimStrength * (0.4 + diffuseColor.rgb);
  if (vPattern > 8.5 && vPattern < 11.5) {
    vec3 wn = normalize(vWorldNrm);
    float wl = pWindowLight(vPattern, vWorldPos, wn, uNight);
    outgoingLight = mix(outgoingLight, pWindowColor(vPattern, vWorldPos, wn) * 1.9, wl);
  }
}
#include <opaque_fragment>`,
    );
}

export function makeToon(params: THREE.MeshToonMaterialParameters = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), ...params });
  m.onBeforeCompile = patchToon;
  // Same program for every toon instance with identical defines.
  m.customProgramCacheKey = () => `silip-toon-${m.transparent ? 't' : 'o'}`;
  return m;
}

function makeGlow() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  m.color.setScalar(2.2); // push past 1.0 so Bloom catches it
  return m;
}

/** Build the outline (inverted hull) material: screen-space constant thickness. */
export function createOutlineMaterial(thicknessPx = 2.2, color = 0x2a1f1a) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uThickness: { value: thicknessPx },
        uResolution: { value: new THREE.Vector2(1280, 720) },
        uColor: { value: new THREE.Color(color) },
      },
    ]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float sway;
      uniform float uTime;
      uniform float uWind;
      uniform float uThickness;
      uniform vec2 uResolution;
      void main() {
        vec3 transformed = position;
        ${SWAY_GLSL}
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        vec4 clip = projectionMatrix * mvPosition;
        vec3 vn = normalize(normalMatrix * normal);
        // Thinner outlines in the distance so far scenery doesn't get muddy.
        float k = clamp(14.0 / max(clip.w, 0.001), 0.35, 1.0);
        clip.xy += vn.xy * uThickness * k * 2.0 / uResolution * clip.w;
        gl_Position = clip;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

let shared: Record<MatKey, THREE.Material> | null = null;
let outline: THREE.ShaderMaterial | null = null;

/** Shared material set for world pieces (created lazily, reused across levels). */
export function worldMaterials(): Record<MatKey, THREE.Material> {
  if (shared) return shared;
  shared = {
    toon: makeToon(),
    glow: makeGlow(),
    glass: makeToon({ transparent: true, opacity: 0.55, depthWrite: false }),
    water: createWaterMaterial(),
  };
  (shared.water as THREE.ShaderMaterial).uniforms.uTime = globalUniforms.uTime;
  return shared;
}

export function outlineMaterial(): THREE.ShaderMaterial {
  if (!outline) {
    outline = createOutlineMaterial();
    outline.uniforms.uTime = globalUniforms.uTime;
    outline.uniforms.uWind = globalUniforms.uWind;
  }
  return outline;
}

/** Standalone toon material for animated characters (solid color, no vertex colors). */
export function characterToon(color: number, map?: THREE.Texture) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() });
  if (map) m.map = map;
  return m;
}

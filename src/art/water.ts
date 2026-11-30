/**
 * Stylized toon water: banded color, moving caustic lines, sparkles and a foam
 * band. Foam strength comes from the vertex `sway` attribute (builder sets it to 1
 * at shorelines/rims) so it survives photo cutting like everything else.
 */
import * as THREE from 'three';

export const waterUniforms = {
  uShallow: { value: new THREE.Color(0x5fd3e6) },
  uDeep: { value: new THREE.Color(0x1f86b5) },
  uFoam: { value: new THREE.Color(0xf4fbff) },
};

export function createWaterMaterial() {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 } }]);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    fog: true,
    uniforms,
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float sway;
      attribute vec3 color;
      uniform float uTime;
      varying vec3 vWP;
      varying float vFoam;
      varying vec3 vCol;
      void main() {
        vec3 p = position;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        // Only the top-facing surface ripples.
        float up = step(0.7, normal.y);
        wp.y += up * (sin(wp.x * 1.3 + uTime * 1.6) + cos(wp.z * 1.1 + uTime * 1.2)) * 0.025;
        vWP = wp.xyz;
        vFoam = sway;
        vCol = color;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime;
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uFoam;
      varying vec3 vWP;
      varying float vFoam;
      varying vec3 vCol;
      float h(vec2 p){ p = fract(p*vec2(234.34,435.345)); p += dot(p,p+34.23); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
      void main() {
        vec2 uv = vWP.xz;
        float body = n(uv * 0.35 + uTime * 0.05);
        vec3 col = mix(uDeep, uShallow, smoothstep(0.3, 0.7, body));
        col *= mix(vec3(1.0), vCol * 1.4, 0.35);
        // Toon caustic lines: thresholded warped noise.
        float c = n(uv * 1.6 + vec2(uTime * 0.25, -uTime * 0.18) + n(uv * 0.8 - uTime * 0.1) * 1.5);
        col += step(0.72, c) * step(c, 0.76) * 0.25;
        // Sparkles.
        float s = h(floor(uv * 7.0) + floor(uTime * 3.0));
        col += step(0.985, s) * 0.8;
        // Foam band.
        float foamNoise = n(uv * 4.0 + uTime * 0.6);
        float foam = smoothstep(0.55, 0.75, vFoam + foamNoise * 0.35 - 0.12);
        col = mix(col, uFoam, foam);
        gl_FragColor = vec4(col, mix(0.82, 0.95, foam));
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.uniforms.uShallow = waterUniforms.uShallow;
  m.uniforms.uDeep = waterUniforms.uDeep;
  m.uniforms.uFoam = waterUniforms.uFoam;
  return m;
}

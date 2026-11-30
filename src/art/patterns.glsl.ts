/**
 * Procedural surface patterns, evaluated in WORLD space so they stay continuous
 * across merged meshes and survive photo cutting/placing without UVs.
 * patternFactor() returns a brightness multiplier around 1.0.
 * Pattern ids match `Pattern` in builder.ts.
 */
export const PATTERN_GLSL = /* glsl */ `
float pHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float pNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(pHash(i), pHash(i + vec2(1, 0)), u.x), mix(pHash(i + vec2(0, 1)), pHash(i + vec2(1, 1)), u.x), u.y);
}
vec2 pProj(vec3 p, vec3 n) {
  vec3 a = abs(n);
  if (a.y > a.x && a.y > a.z) return p.xz;
  if (a.x > a.z) return p.zy;
  return p.xy;
}
// Cobblestones: voronoi cells with dark mortar gaps and per-stone tint.
float pCobble(vec2 uv) {
  uv *= 2.4;
  vec2 i = floor(uv), f = fract(uv);
  float d1 = 8.0, d2 = 8.0; float id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = vec2(pHash(i + g), pHash(i + g + 17.0)) * 0.7 + 0.15;
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = pHash(i + g + 3.1); } else if (d < d2) { d2 = d; }
  }
  float edge = smoothstep(0.04, 0.12, d2 - d1);
  return mix(0.68, 0.94 + id * 0.12, edge);
}
float pPlanks(vec2 uv) {
  float w = 0.32;
  float row = floor(uv.y / w);
  float gap = smoothstep(0.0, 0.035, fract(uv.y / w)) * smoothstep(1.0, 0.94, fract(uv.y / w));
  float seg = floor((uv.x + pHash(vec2(row, 1.0)) * 3.0) / 2.2);
  float tint = 0.9 + pHash(vec2(row, seg)) * 0.16;
  float grain = 0.97 + 0.04 * sin(uv.x * 14.0 + pNoise(uv * vec2(1.0, 8.0)) * 6.0);
  return mix(0.62, tint * grain, gap);
}
float pWeave(vec2 uv) {
  vec2 c = floor(uv * 5.0);
  vec2 f = fract(uv * 5.0);
  float checker = mod(c.x + c.y, 2.0);
  float strand = checker > 0.5 ? f.x : f.y;
  return 0.84 + 0.16 * checker + 0.05 * sin(strand * 6.2831);
}
float pThatch(vec2 uv) {
  float streak = pNoise(vec2(uv.x * 22.0, uv.y * 1.5));
  float rows = smoothstep(0.0, 0.08, fract(uv.y * 2.2));
  return (0.8 + streak * 0.28) * mix(0.8, 1.0, rows);
}
float pBrick(vec2 uv) {
  vec2 b = uv / vec2(0.5, 0.22);
  b.x += step(1.0, mod(floor(b.y), 2.0)) * 0.5;
  vec2 f = fract(b);
  float m = smoothstep(0.0, 0.06, f.x) * smoothstep(1.0, 0.94, f.x) * smoothstep(0.0, 0.1, f.y) * smoothstep(1.0, 0.9, f.y);
  return mix(0.72, 0.92 + pHash(floor(b)) * 0.14, m);
}
float pTiles(vec2 uv) {
  vec2 b = uv / vec2(0.34, 0.26);
  b.x += step(1.0, mod(floor(b.y), 2.0)) * 0.5;
  vec2 f = fract(b);
  float scallop = length(vec2(f.x - 0.5, (1.0 - f.y) * 0.9));
  return mix(0.95, 0.75, smoothstep(0.42, 0.55, scallop)) * (0.94 + pHash(floor(b)) * 0.1);
}
float pGrass(vec2 uv) {
  float n = pNoise(uv * 1.3) * 0.6 + pNoise(uv * 6.0) * 0.4;
  float speck = step(0.93, pHash(floor(uv * 9.0)));
  return 0.86 + n * 0.22 + speck * 0.08;
}
float pStripes(vec2 uv) {
  return 0.9 + 0.12 * step(0.5, fract(uv.y * 3.0));
}
float patternFactor(float id, vec3 wp, vec3 n) {
  int p = int(id + 0.5);
  if (p == 0) return 1.0;
  vec2 uv = pProj(wp, n);
  if (p == 1) return pCobble(uv);
  if (p == 2) return pPlanks(uv);
  if (p == 3) return pWeave(uv);
  if (p == 4) return pThatch(uv);
  if (p == 5) return pBrick(uv);
  if (p == 6) return pTiles(uv);
  if (p == 7) return pGrass(uv);
  if (p == 8) return pStripes(uv);
  return 1.0;
}
`;

/**
 * Terrain heightfield: a level describes its land as a base shape + noise and
 * a list of hand-shaped FEATURES (flat pads, raised hills, roads that follow
 * the land, carved rivers, ramps). The same function drives the terrain mesh,
 * the scatter system (grass, flowers, pebbles) and anything placed "on the
 * ground", so everything sits exactly on the surface.
 */
import { Pattern, type PatternId } from '@/art/builder';

// ---------------------------------------------------------------- noise ----

function hash2(x: number, z: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise in [0,1]. */
export function vnoise(x: number, z: number, seed = 1) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2(xi, zi, seed);
  const b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed);
  const d = hash2(xi + 1, zi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Fractal noise in roughly [-1,1]. */
export function fbm(x: number, z: number, octaves = 4, seed = 1) {
  let amp = 1;
  let f = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += (vnoise(x * f, z * f, seed + i * 17) * 2 - 1) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------ materials ----

/** Ground materials: base color + toon surface pattern. */
export const GROUND = {
  grass: { color: 0x7cbf4f, pattern: Pattern.grass },
  grassDark: { color: 0x5ea444, pattern: Pattern.grass },
  dryGrass: { color: 0xb8b45a, pattern: Pattern.grass },
  dirt: { color: 0xa9825a, pattern: Pattern.none },
  mud: { color: 0x7a5a3e, pattern: Pattern.none },
  sand: { color: 0xf2e2b8, pattern: Pattern.none },
  wetSand: { color: 0xd8c294, pattern: Pattern.none },
  gravel: { color: 0x9a948a, pattern: Pattern.cobble },
  cobble: { color: 0xc9b8a0, pattern: Pattern.cobble },
  adoquin: { color: 0xb59a80, pattern: Pattern.cobble },
  concrete: { color: 0xcfcac0, pattern: Pattern.tiles },
  asphalt: { color: 0x5c5c63, pattern: Pattern.none },
  rock: { color: 0x8d8a84, pattern: Pattern.none },
  paddy: { color: 0x8fd05a, pattern: Pattern.grass },
  riverbed: { color: 0x6f7a62, pattern: Pattern.none },
} satisfies Record<string, { color: number; pattern: PatternId }>;
export type GroundId = keyof typeof GROUND;

// ------------------------------------------------------------- features ----

export type Shape = { rect: [number, number, number, number] } | { circle: [number, number, number] } | { line: [number, number][]; width: number };

export type Feature =
  /** Set the height inside a shape (blending out over `blend` m). */
  | { kind: 'flat'; shape: Shape; h: number; blend: number; mat?: GroundId }
  /** Add height inside a shape (hills, mounds); `profile` 'dome' or 'cone'. */
  | { kind: 'raise'; shape: Shape; dh: number; blend: number; profile?: 'dome' | 'cone' | 'plateau'; mat?: GroundId }
  /** A road/path that follows the land but levels it across its width (and caps the slope). */
  | { kind: 'path'; line: [number, number][]; width: number; blend: number; mat: GroundId; h?: number[] }
  /** Paint a material without changing the height (trails up a hillside, plaza patches). */
  | { kind: 'paint'; shape: Shape; mat: GroundId }
  /** A river/channel cut `depth` below the given water height. */
  | { kind: 'river'; line: [number, number][]; width: number; bank: number; bed: number[]; mat?: GroundId };

export interface TerrainSpec {
  /** Playable terrain bounds [x0, z0, x1, z1]. */
  bounds: [number, number, number, number];
  /** Grid cell size (m). */
  cell: number;
  /** Tile size (m): one world piece + collider per tile. */
  tile: number;
  /** Large-scale land shape (before features). */
  base: (x: number, z: number) => number;
  noise?: { amp: number; scale: number; octaves?: number; seed?: number };
  features: Feature[];
  /** Natural ground material by height / slope (features with `mat` paint over it). */
  paint: (x: number, z: number, h: number, slope: number) => GroundId;
}

/** Distance from p to a polyline + parameter info. */
function lineInfo(line: [number, number][], x: number, z: number) {
  let best = Infinity;
  let seg = 0;
  let t = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i];
    const [bx, bz] = line[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const l2 = dx * dx + dz * dz || 1;
    const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l2));
    const px = ax + dx * k - x;
    const pz = az + dz * k - z;
    const d = px * px + pz * pz;
    if (d < best) {
      best = d;
      seg = i;
      t = k;
    }
  }
  return { d: Math.sqrt(best), seg, t };
}

/** Signed distance to a shape (negative inside). */
function shapeDist(s: Shape, x: number, z: number) {
  if ('rect' in s) {
    const [x0, z0, x1, z1] = s.rect;
    const dx = Math.max(x0 - x, x - x1);
    const dz = Math.max(z0 - z, z - z1);
    return dx > 0 || dz > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) : Math.max(dx, dz);
  }
  if ('circle' in s) {
    const [cx, cz, r] = s.circle;
    return Math.hypot(x - cx, z - cz) - r;
  }
  return lineInfo(s.line, x, z).d - s.width / 2;
}

function shapeRadius(s: Shape) {
  if ('circle' in s) return s.circle[2];
  if ('rect' in s) return Math.min(s.rect[2] - s.rect[0], s.rect[3] - s.rect[1]) / 2;
  return s.width / 2;
}

export interface Sample {
  h: number;
  /** Feature material override and its strength (0..1). */
  mat: GroundId | null;
  matW: number;
}

/** Height + material at (x, z). Pure function of the spec. */
export function sampleTerrain(spec: TerrainSpec, x: number, z: number, out: Sample = { h: 0, mat: null, matW: 0 }): Sample {
  let h = spec.base(x, z);
  if (spec.noise) h += fbm(x * spec.noise.scale, z * spec.noise.scale, spec.noise.octaves ?? 4, spec.noise.seed ?? 3) * spec.noise.amp;
  let mat: GroundId | null = null;
  let matW = 0;
  for (const f of spec.features) {
    if (f.kind === 'flat') {
      const d = shapeDist(f.shape, x, z);
      if (d > f.blend) continue;
      const w = 1 - smoothstep(0, f.blend, d);
      h = h + (f.h - h) * w;
      if (f.mat && w > matW * 0.99) {
        mat = f.mat;
        matW = d <= 0 ? 1 : w;
      }
    } else if (f.kind === 'raise') {
      const d = shapeDist(f.shape, x, z);
      if (d > f.blend) continue;
      const r = shapeRadius(f.shape);
      // q: 0 at the shape's edge → 1 at its center (or deepest point).
      const q = d < 0 ? Math.min(1, -d / r) : 0;
      let k: number;
      if (f.profile === 'plateau') k = d < 0 ? 1 : 1 - smoothstep(0, f.blend, d); // flat top, soft skirt
      else if (f.profile === 'cone') k = q;
      else k = Math.sqrt(q * (2 - q)); // dome
      h += f.dh * k;
      if (f.mat && d < 0) {
        mat = f.mat;
        matW = 1;
      }
    } else if (f.kind === 'path') {
      const li = lineInfo(f.line, x, z);
      const half = f.width / 2;
      if (li.d > half + f.blend) continue;
      // Road height: explicit per-vertex heights, or the land under the center line.
      let target: number;
      if (f.h) target = f.h[li.seg] + (f.h[li.seg + 1] - f.h[li.seg]) * li.t;
      else {
        const [ax, az] = f.line[li.seg];
        const [bx, bz] = f.line[li.seg + 1];
        const cx = ax + (bx - ax) * li.t;
        const cz = az + (bz - az) * li.t;
        target = spec.base(cx, cz);
      }
      const w = 1 - smoothstep(half, half + f.blend, li.d);
      h = h + (target - h) * w;
      const mw = li.d <= half ? 1 : 1 - smoothstep(half, half + 0.8, li.d);
      if (mw > 0.01 && mw >= matW) {
        mat = f.mat;
        matW = mw;
      }
    } else if (f.kind === 'paint') {
      const d = shapeDist(f.shape, x, z);
      if (d <= 0) {
        mat = f.mat;
        matW = 1;
      }
    } else if (f.kind === 'river') {
      const li = lineInfo(f.line, x, z);
      const half = f.width / 2;
      if (li.d > half + f.bank) continue;
      const bed = f.bed[li.seg] + (f.bed[li.seg + 1] - f.bed[li.seg]) * li.t;
      const w = 1 - smoothstep(half * 0.6, half + f.bank, li.d);
      h = h + (Math.min(h, bed) - h) * w;
      if (li.d < half) {
        mat = f.mat ?? 'riverbed';
        matW = 1;
      }
    }
  }
  out.h = h;
  out.mat = mat;
  out.matW = matW;
  return out;
}

const _s = { h: 0, mat: null as GroundId | null, matW: 0 };

export function heightAt(spec: TerrainSpec, x: number, z: number) {
  return sampleTerrain(spec, x, z, _s).h;
}

/** Ground material at a point (feature paint wins over natural paint). */
export function groundAt(spec: TerrainSpec, x: number, z: number): GroundId {
  const s = sampleTerrain(spec, x, z, _s);
  if (s.mat && s.matW > 0.5) return s.mat;
  const e = 0.75;
  const hx = heightAt(spec, x + e, z) - heightAt(spec, x - e, z);
  const hz = heightAt(spec, x, z + e) - heightAt(spec, x, z - e);
  const slope = Math.hypot(hx, hz) / (2 * e);
  return spec.paint(x, z, s.h, slope);
}

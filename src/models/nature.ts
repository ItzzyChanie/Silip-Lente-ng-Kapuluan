/**
 * Nature models: coconut palm, mango tree, bushes, flower beds, grass tufts, rocks.
 * Foliage uses the `sway` attribute so it moves in the wind (vertex shader).
 */
import { ModelBuilder } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';

/** Coconut palm with a gently curved, ringed trunk and drooping V-folded fronds. */
/** A coconut palm. `opts.lean` (m of lean at the top) and `opts.dir` (angle, x = cos / z = sin) set how it leans. */
export function buildPalm(b: ModelBuilder, height = 7, seed = 1, opts?: { lean?: number; dir?: number }) {
  const r = rng(seed);
  const segs = 9;
  const lean0 = 0.6 + r() * 0.9;
  const dir0 = r() * Math.PI * 2;
  const lean = opts?.lean ?? lean0;
  const leanDir = opts?.dir ?? dir0;
  let x = 0;
  let z = 0;
  let y = 0;
  const segH = height / segs;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const rad = 0.24 - t * 0.08;
    const dx = Math.cos(leanDir) * lean * (2 * t + 1 / segs) / segs;
    const dz = Math.sin(leanDir) * lean * (2 * t + 1 / segs) / segs;
    const tilt = Math.atan2(Math.hypot(dx, dz), segH);
    b.add(S.roundedCylinder(rad, segH * 1.08, 0.05, 10), { color: i % 2 ? PAL.palmTrunk : 0x8a6747, sway: [t * 0.35, (t + 1 / segs) * 0.35] }, {
      pos: [x + dx / 2, y + segH / 2, z + dz / 2],
      rot: [tilt, Math.atan2(dx, dz), 0],
    });
    x += dx;
    z += dz;
    y += segH;
  }
  const top: [number, number, number] = [x, y, z];
  // Coconuts.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r();
    b.add(S.sphere(0.17, 10, 8), { color: i % 2 ? 0x6b8f2a : 0x7a5a2e, sway: 0.35 }, { pos: [top[0] + Math.cos(a) * 0.2, top[1] - 0.25, top[2] + Math.sin(a) * 0.2] });
  }
  b.add(S.sphere(0.28, 10, 8), { color: PAL.leaf, sway: 0.4 }, { pos: top });
  // Fronds.
  const fronds = 8;
  for (let f = 0; f < fronds; f++) {
    const yaw = (f / fronds) * Math.PI * 2 + r() * 0.3;
    const lift = 0.5 + r() * 0.35;
    b.at({ pos: top, rot: [0, yaw, 0] }, () => {
      let px = 0;
      let py = 0;
      let pitch = lift;
      const segLen = 0.55;
      for (let s = 0; s < 6; s++) {
        const w = 0.55 - s * 0.07;
        const cx = px + Math.cos(pitch) * segLen * 0.5;
        const cy = py + Math.sin(pitch) * segLen * 0.5;
        const sway = 0.5 + s * 0.15;
        const color = s % 2 ? PAL.leaf : PAL.leafLight;
        for (const side of [-1, 1]) {
          b.box(w, 0.035, segLen + 0.05, { color, sway, collide: false, r: 0.012 }, {
            pos: [side * w * 0.42, cy, cx],
            rot: [-pitch, 0, side * 0.38],
          });
        }
        px += Math.cos(pitch) * segLen;
        py += Math.sin(pitch) * segLen;
        pitch -= 0.32;
      }
    });
  }
}

/** Broad mango/acacia tree with a lumpy toon canopy. */
export function buildTree(b: ModelBuilder, height = 5, seed = 2) {
  const r = rng(seed);
  b.add(S.roundedCylinder(0.32, height * 0.55, 0.08, 10), { color: PAL.narra, sway: [0, 0.1] }, { pos: [0, height * 0.275, 0] });
  for (const a of [0.6, 2.4, 4.3]) {
    b.add(S.roundedCylinder(0.12, 1.4, 0.04, 8), { color: PAL.narra, sway: 0.15 }, {
      pos: [Math.cos(a) * 0.45, height * 0.6, Math.sin(a) * 0.45],
      rot: [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7],
    });
  }
  const blobs = 6;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + r();
    const d = i === 0 ? 0 : 1.1 + r() * 0.5;
    const s = 1.5 + r() * 0.6;
    b.add(S.blob(s, 1, 0.14, seed * 10 + i), { color: i % 2 ? PAL.leaf : PAL.grassDark, sway: 0.35, collide: i === 0 }, {
      pos: [Math.cos(a) * d, height * 0.8 + r() * 0.9 + (i === 0 ? 0.8 : 0), Math.sin(a) * d],
    });
  }
}

/** Round bush, optionally flowering (gumamela-style blooms). */
export function buildBush(b: ModelBuilder, size = 1, flowers = 0xff4f6d, seed = 3) {
  const r = rng(seed);
  for (let i = 0; i < 3; i++) {
    b.add(S.blob(0.55 * size, 1, 0.15, seed + i), { color: i % 2 ? PAL.grassDark : PAL.leaf, sway: 0.25, collide: false }, {
      pos: [(r() - 0.5) * 0.7 * size, 0.45 * size, (r() - 0.5) * 0.7 * size],
    });
  }
  if (flowers) {
    for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2;
      const h = 0.35 + r() * 0.55;
      b.add(S.sphere(0.09 * size, 6, 5), { color: flowers, sway: 0.3, collide: false, jitter: 0.08 }, {
        pos: [Math.cos(a) * 0.55 * size, h * size, Math.sin(a) * 0.55 * size],
      });
    }
  }
}

/** Patch of grass tufts scattered on a w×d area (no collision). */
export function buildGrassPatch(b: ModelBuilder, w: number, d: number, count: number, seed = 4) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * w;
    const z = (r() - 0.5) * d;
    const h = 0.25 + r() * 0.25;
    const yaw = r() * Math.PI;
    for (let k = 0; k < 3; k++) {
      b.add(S.cone(0.05, h, 4), { color: k === 1 ? PAL.grass : PAL.grassDark, sway: [0, 0.6], collide: false, jitter: 0.06 }, {
        pos: [x + (k - 1) * 0.06, h / 2, z],
        rot: [0, yaw, (k - 1) * 0.35],
      });
    }
  }
}

/** Rounded boulder. */
export function buildRock(b: ModelBuilder, size = 1, seed = 6) {
  b.add(S.blob(size, 1, 0.18, seed), { color: PAL.rock }, { pos: [0, size * 0.45, 0], scale: [1.2, 0.75, 1] });
}

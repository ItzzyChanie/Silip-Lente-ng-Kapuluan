/**
 * Larger structures and terrain pieces: stone footbridge, puzzle platforms,
 * Intramuros-style adobe walls with arch gates, roads and courts.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

/**
 * Grass ground (top at y = 0, 2m thick) over [x0,x1]×[z0,z1] with an optional
 * rectangular hole (ponds). Built from convex slabs so photo cuts stay fast;
 * no ink outline, so the slab seams are invisible.
 */
export function buildGround(b: ModelBuilder, x0: number, x1: number, z0: number, z1: number, hole?: { x0: number; x1: number; z0: number; z1: number }) {
  const opts = { color: PAL.grass, pattern: Pattern.grass, r: 0, outline: false } as const;
  const slab = (ax: number, bx: number, az: number, bz: number) => {
    if (bx - ax > 0.01 && bz - az > 0.01) b.box(bx - ax, 2, bz - az, opts, { pos: [(ax + bx) / 2, -1, (az + bz) / 2] });
  };
  if (!hole) return slab(x0, x1, z0, z1);
  slab(x0, x1, z0, hole.z0);
  slab(x0, x1, hole.z1, z1);
  slab(x0, hole.x0, hole.z0, hole.z1);
  slab(hole.x1, x1, hole.z0, hole.z1);
}

/** Stone footbridge spanning `len` along +X, deck top at y = deckY. */
export function buildFootbridge(b: ModelBuilder, len = 14, width = 2.4, deckY = 0.15) {
  b.box(len, 0.3, width, { color: PAL.stone, pattern: Pattern.cobble, r: 0.06 }, { pos: [len / 2, deckY - 0.15, 0] });
  for (const s of [-1, 1]) {
    // Railing: posts + top rail + little arches.
    const posts = Math.round(len / 1.4);
    for (let i = 0; i <= posts; i++) {
      b.box(0.22, 1.0, 0.22, { color: PAL.stoneDark, r: 0.05 }, { pos: [(i / posts) * len, deckY + 0.5, s * (width / 2 - 0.08)] });
    }
    b.box(len + 0.2, 0.14, 0.26, { color: PAL.offWhite, r: 0.05 }, { pos: [len / 2, deckY + 1.02, s * (width / 2 - 0.08)] });
    b.box(len, 0.12, 0.14, { color: PAL.stone, r: 0.04 }, { pos: [len / 2, deckY + 0.35, s * (width / 2 - 0.08)] });
    // Side fascia stripe.
    b.box(len, 0.14, 0.06, { color: PAL.roofTile, r: 0.02 }, { pos: [len / 2, deckY - 0.12, s * (width / 2 + 0.03)] });
  }
  // Arched supports down into the water.
  const piers = Math.max(1, Math.round(len / 5));
  for (let i = 1; i < piers; i++) {
    const x = (i / piers) * len;
    b.box(0.8, 2.4, width - 0.2, { color: PAL.stoneDark, pattern: Pattern.brick, r: 0.08 }, { pos: [x, deckY - 1.5, 0] });
  }
  for (let i = 0; i < piers; i++) {
    const x0 = (i / piers) * len;
    const span = len / piers;
    const aw = span - 0.6;
    const ah = Math.max(2.4, aw / 2 + 0.2);
    for (const s of [-1, 1]) {
      b.add(S.arch(aw, ah, 0.3, 0.3), { color: PAL.stone, pattern: Pattern.brick }, { pos: [x0 + span / 2, deckY - 0.3 - ah, s * (width / 2 - 0.2)] });
    }
  }
}

/** Raised stone platform (base on y = 0) with cobbled top and corner urns. */
export function buildPlatform(b: ModelBuilder, w: number, d: number, h: number, urns = true) {
  b.box(w, h, d, { color: PAL.adobe, pattern: Pattern.brick, r: 0.1 }, { pos: [0, h / 2, 0] });
  b.box(w + 0.3, 0.2, d + 0.3, { color: PAL.stone, pattern: Pattern.cobble, r: 0.07 }, { pos: [0, h + 0.1, 0] });
  b.box(w + 0.1, 0.25, d + 0.1, { color: PAL.stoneDark, r: 0.06 }, { pos: [0, 0.12, 0] });
  if (urns) {
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      b.at({ pos: [x * (w / 2 - 0.4), h + 0.2, z * (d / 2 - 0.4)] }, () => {
        b.add(S.roundedCylinder(0.26, 0.5, 0.1, 12), { color: PAL.roofTile }, { pos: [0, 0.25, 0] });
        b.add(S.blob(0.3, 1, 0.12, x * 3 + z), { color: PAL.leaf, sway: 0.2, collide: false }, { pos: [0, 0.65, 0] });
      });
    }
  }
}

/** Adobe wall segment along +X with crenellations (Intramuros flavour). Base y = 0. */
export function buildWall(b: ModelBuilder, len: number, h = 3.2, thick = 1.0) {
  b.box(len, h, thick, { color: PAL.adobe, pattern: Pattern.brick, r: 0.08 }, { pos: [len / 2, h / 2, 0] });
  b.box(len + 0.2, 0.25, thick + 0.25, { color: PAL.stone, r: 0.06 }, { pos: [len / 2, h + 0.12, 0] });
  const n = Math.floor(len / 1.4);
  for (let i = 0; i < n; i++) {
    b.box(0.7, 0.55, thick, { color: PAL.adobe, pattern: Pattern.brick, r: 0.07 }, { pos: [0.7 + i * 1.4, h + 0.5, 0] });
  }
  // Moss at the base.
  b.box(len, 0.35, thick + 0.12, { color: PAL.grassDark, r: 0.08, jitter: 0.06 }, { pos: [len / 2, 0.15, 0] });
}

/** Arched gateway in a wall, opening facing ±Z, centered at origin. */
export function buildGate(b: ModelBuilder, w = 6, h = 5, thick = 1.2) {
  b.add(S.archWall(w, h, thick, 2.6, 3.6), { color: PAL.adobe, pattern: Pattern.brick }, {});
  b.box(w + 0.4, 0.4, thick + 0.3, { color: PAL.stone, r: 0.08 }, { pos: [0, h + 0.2, 0] });
  for (const s of [-1, 1]) {
    b.box(0.9, h + 1.2, thick + 0.4, { color: PAL.stoneDark, pattern: Pattern.brick, r: 0.1 }, { pos: [s * (w / 2 + 0.2), (h + 1.2) / 2, 0] });
    b.add(S.sphere(0.35, 10, 8), { color: PAL.stone }, { pos: [s * (w / 2 + 0.2), h + 1.55, 0] });
  }
  // Pediment with a little seal.
  b.add(S.gableRoof(w * 0.6, thick + 0.2, 1.0, 0.5), { color: PAL.stone }, { pos: [0, h + 0.4, 0] });
  b.add(S.roundedCylinder(0.35, 0.12, 0.04, 16), { color: PAL.jeepYellow }, { pos: [0, h + 0.75, thick / 2 + 0.12], rot: [Math.PI / 2, 0, 0] });
}

/** Asphalt road strip along Z with dashed center line and sidewalks. Top at y ≈ 0.05. */
export function buildRoad(b: ModelBuilder, len: number, w = 8) {
  b.box(w, 0.1, len, { color: 0x5a5a60, r: 0.02, jitter: 0 }, { pos: [0, 0.0, 0] });
  for (let z = -len / 2 + 1.5; z < len / 2; z += 4) {
    b.box(0.2, 0.02, 2, { color: PAL.jeepYellow, r: 0.005, jitter: 0 }, { pos: [0, 0.06, z] });
  }
  for (const s of [-1, 1]) {
    b.box(1.6, 0.25, len, { color: PAL.stone, pattern: Pattern.cobble, r: 0.04 }, { pos: [s * (w / 2 + 0.8), 0.08, 0] });
  }
}

/** Neighborhood basketball court slab with painted lines. Top at y ≈ 0.08. */
export function buildCourt(b: ModelBuilder, w = 12, d = 18) {
  b.box(w, 0.14, d, { color: 0x6fa0c8, r: 0.03, jitter: 0 }, { pos: [0, 0.0, 0] });
  const line = { color: PAL.offWhite, r: 0.005, jitter: 0 };
  b.box(w - 0.6, 0.02, 0.1, line, { pos: [0, 0.08, 0] });
  for (const s of [-1, 1]) {
    b.box(0.1, 0.02, d - 0.6, line, { pos: [s * (w / 2 - 0.3), 0.08, 0] });
    b.box(w - 0.6, 0.02, 0.1, line, { pos: [0, 0.08, s * (d / 2 - 0.3)] });
    b.box(3.6, 0.021, 5, { color: PAL.jeepRed, r: 0.005, jitter: 0 }, { pos: [0, 0.075, s * (d / 2 - 2.8)] });
  }
  b.add(S.torus(1.8, 0.05, 4, 32), line, { pos: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] });
}

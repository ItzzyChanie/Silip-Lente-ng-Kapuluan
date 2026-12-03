/**
 * Beach models (Boracay): talisay tree, sea grapes, beach morning glory, starfish,
 * a sandcastle, beach loungers, a two-storey beachfront resort/restaurant (original
 * names on separate signs), a market-alley arch, nipa beach shades, a natural
 * rock outcrop (dressing for collision boxes) and tide-pool rocks. Ground at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';

const LEAF = [0x3f8a3a, 0x4f9a3e, 0x5ea444, 0x2f7a3a];

/** Talisay (tropical almond): a short trunk and flat, pagoda-like tiers of big leaves, a few red ones. */
export function buildTalisay(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  b.cyl(0.3, 4.6, { color: 0x6a5a4a, bevel: 0.08, radial: 9 }, { pos: [0, 2.3, 0] });
  for (let k = 0; k < 3; k++) {
    const y = 2.6 + k * 1.3;
    const R = 3.4 - k * 0.9;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + k;
      b.cyl(0.08, R, { color: 0x6a5a4a, bevel: 0.02, radial: 6 }, { pos: [Math.cos(a) * R * 0.5, y, Math.sin(a) * R * 0.5], rot: [0, -a, Math.PI / 2] });
    }
    b.add(S.sphere(R, 14, 6), { color: LEAF[(k + seed) % 4], collide: false, sway: 0.08 }, { pos: [0, y + 0.25, 0], scale: [1, 0.12, 1] });
    for (let i = 0; i < 3; i++) b.add(S.sphere(0.35, 6, 4), { color: 0xd8502a, collide: false }, { pos: [Math.cos(i * 2.1 + k) * R * 0.8, y + 0.35, Math.sin(i * 2.1 + k) * R * 0.8], scale: [1, 0.2, 1] });
  }
  void r;
}

/** Sea grapes: a low bush of round leathery leaves with hanging green-purple grape clusters. */
export function buildSeaGrapes(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 0.9;
    b.add(S.sphere(0.32, 8, 5), { color: LEAF[i % 4], collide: false, sway: 0.2 }, { pos: [Math.cos(a) * d, 0.5 + r() * 0.6, Math.sin(a) * d], scale: [1, 0.35, 1], rot: [r() * 0.6, a, 0] });
  }
  for (let i = 0; i < 4; i++) {
    const a = r() * Math.PI * 2;
    for (let k = 0; k < 5; k++) b.add(S.sphere(0.05, 5, 4), { color: k % 2 ? 0x5a3a6a : 0x7aa04a, collide: false }, { pos: [Math.cos(a) * 0.7, 0.55 - k * 0.07, Math.sin(a) * 0.7 + (k % 2) * 0.04] });
  }
}

/** Beach morning glory: a creeping mat of vines and leaves on the sand with pink trumpet flowers. */
export function buildMorningGlory(b: ModelBuilder, seed = 1, w = 3) {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) b.cyl(0.02, w, { color: 0x6a8a3a, radial: 4, collide: false }, { pos: [0, 0.03, (i - 1.5) * 0.35], rot: [0, r() * 0.6, Math.PI / 2] });
  for (let i = 0; i < 14; i++) {
    const x = (r() - 0.5) * w;
    const z = (r() - 0.5) * 1.4;
    b.add(S.sphere(0.13, 6, 4), { color: LEAF[i % 4], collide: false, sway: 0.15 }, { pos: [x, 0.06, z], scale: [1, 0.25, 1.2] });
    if (i % 3 === 0) b.add(S.cone(0.08, 0.14, 6), { color: 0xe86ab8, collide: false }, { pos: [x + 0.1, 0.12, z], rot: [-Math.PI / 2 + 0.6, r() * 3, 0] });
  }
}

/** A starfish lying flat (five rounded arms). */
export function buildStarfish(b: ModelBuilder, color = 0xff7a3a) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.add(S.capsule(0.05, 0.2, 2, 6), { color, collide: false }, { pos: [Math.cos(a) * 0.13, 0.04, Math.sin(a) * 0.13], rot: [0, -a, Math.PI / 2] });
  }
  b.add(S.sphere(0.07, 8, 5), { color, collide: false }, { pos: [0, 0.05, 0], scale: [1, 0.5, 1] });
}

/** A kid's sandcastle with a little flag. */
export function buildSandcastle(b: ModelBuilder) {
  const sand = { color: 0xe8d4a8 } as const;
  b.cyl(0.6, 0.4, { ...sand, bevel: 0.08, radial: 12 }, { pos: [0, 0.2, 0] });
  for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]] as const) {
    b.cyl(0.18, 0.5, { ...sand, bevel: 0.04, radial: 8 }, { pos: [x, 0.55, z] });
    b.add(S.cone(0.2, 0.25, 8), sand, { pos: [x, 0.92, z] });
  }
  b.cyl(0.25, 0.7, { ...sand, bevel: 0.05, radial: 10 }, { pos: [0, 0.75, 0] });
  b.box(0.02, 0.4, 0.02, { color: 0x6a5238, r: 0, collide: false }, { pos: [0, 1.3, 0] });
  b.box(0.2, 0.12, 0.02, { color: PAL.jeepRed, r: 0, collide: false }, { pos: [0.1, 1.42, 0] });
}

/** A beach lounger with a folded towel. Faces +Z. */
export function buildLounger(b: ModelBuilder, towel = 0x2bc4b4) {
  b.box(0.7, 0.08, 1.9, { color: 0xf4f4f0, r: 0.03 }, { pos: [0, 0.35, 0] });
  b.box(0.7, 0.08, 0.7, { color: 0xf4f4f0, r: 0.03 }, { pos: [0, 0.6, -0.95], rot: [-0.7, 0, 0] });
  for (const [x, z] of [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]] as const) b.box(0.05, 0.35, 0.05, { color: 0xd8d8d0, r: 0 }, { pos: [x, 0.17, z] });
  b.box(0.6, 0.04, 0.6, { color: towel, r: 0.02, collide: false }, { pos: [0, 0.41, 0.3] });
}

/**
 * A two-storey beachfront resort / restaurant (open dining on the ground floor, rooms with a
 * balcony above, thatch hip roof). Front faces +Z; w × 8 m.
 */
export function buildBeachResort(b: ModelBuilder, w = 10, wall = 0xf4ead2, accent = 0x2bc4b4, seed = 1) {
  const r = rng(seed);
  const d = 8;
  b.box(w + 0.4, 0.4, d + 2, { color: 0xd8ccb0, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.2, 1] });
  // Ground floor: back wall + kitchen, columns, tables.
  b.box(w, 3, 0.4, { color: wall, r: 0.05 }, { pos: [0, 1.9, -d / 2 + 0.2] });
  for (const s of [-1, 1]) b.box(0.4, 3, d, { color: wall, r: 0.05 }, { pos: [s * (w / 2 - 0.2), 1.9, 0] });
  for (let i = 0; i <= 3; i++) b.cyl(0.16, 3, { color: 0x8a6a48, radial: 8 }, { pos: [-w / 2 + 0.5 + (i * (w - 1)) / 3, 1.9, d / 2 - 0.2] });
  b.box(w * 0.5, 1, 0.7, { color: 0x8a6a48, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.9, -d / 2 + 1] });
  for (let i = 0; i < 3; i++) {
    const x = -w / 2 + 1.8 + i * ((w - 3.6) / 2);
    b.cyl(0.45, 0.06, { color: 0xffffff, radial: 12 }, { pos: [x, 1.15, 1.2] });
    b.cyl(0.05, 0.75, { color: 0x8a6a48, radial: 6 }, { pos: [x, 0.78, 1.2] });
  }
  // Upper floor: rooms with windows and a balcony.
  b.box(w, 0.3, d, { color: 0xd8ccb0, r: 0.03 }, { pos: [0, 3.55, 0] });
  b.box(w, 2.6, d - 2, { color: wall, r: 0.05 }, { pos: [0, 5, -1] });
  for (let i = 0; i < 3; i++) {
    const x = -w / 2 + 1.7 + i * ((w - 3.4) / 2);
    b.box(1.2, 1, 0.08, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [x, 5.2, 2.03] });
    b.box(1.4, 0.15, 0.12, { color: accent, r: 0.02 }, { pos: [x, 5.8, 2.06] });
  }
  b.box(w, 0.08, 0.08, { color: 0x8a6a48, r: 0, collide: false }, { pos: [0, 4.65, d / 2 - 0.1] });
  for (let i = 0; i <= 8; i++) b.box(0.06, 0.95, 0.06, { color: 0x8a6a48, r: 0, collide: false }, { pos: [-w / 2 + (i * w) / 8, 4.2, d / 2 - 0.1] });
  b.add(S.hipRoof(w + 1.6, d + 1.4, 2.6), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 6.3, 0] });
  // Potted plants by the entrance.
  for (const s of [-1, 1]) {
    b.cyl(0.3, 0.5, { color: 0xc86a3a, bevel: 0.04, radial: 10 }, { pos: [s * (w / 2 - 0.6), 0.65, d / 2 + 0.6] });
    b.add(S.blob(0.45, 1, 0.2, seed + (s > 0 ? 1 : 0)), { color: LEAF[seed % 4], collide: false, sway: 0.2 }, { pos: [s * (w / 2 - 0.6), 1.2, d / 2 + 0.6] });
  }
  void r;
}

/** A nipa beach shade (four poles, a thatched cap). */
export function buildBeachShade(b: ModelBuilder) {
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]] as const) b.cyl(0.07, 2.4, { color: PAL.bamboo, radial: 6 }, { pos: [x, 1.2, z] });
  b.add(S.hipRoof(3.2, 3.2, 1), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 2.4, 0] });
}

/** The market alley's entrance arch (posts, a beam; its name is a separate sign). Spans along X. */
export function buildAlleyArch(b: ModelBuilder, w = 7) {
  for (const s of [-1, 1]) b.box(0.5, 4.2, 0.5, { color: 0x8a6a48, r: 0.06 }, { pos: [s * w / 2, 2.1, 0] });
  b.box(w + 1, 0.7, 0.6, { color: PAL.jeepYellow, r: 0.08 }, { pos: [0, 4.3, 0] });
  b.add(S.prism(w + 1.2, 0.8, 0.8), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, 4.65, 0] });
}

/** Rough rock dressing: lumpy boulders hugging a w×h×d box (collision stays the box's). */
export function buildRockDressing(b: ModelBuilder, w: number, h: number, d: number, seed = 1, color = 0x8a847a, sides: [boolean, boolean, boolean, boolean] = [true, true, true, true]) {
  const r = rng(seed);
  const n = Math.round((w + d) / 2.5);
  for (let i = 0; i < n * 2; i++) {
    // Sides: 0 = −Z, 1 = +Z, 2 = −X, 3 = +X (skipped ones leave that face bare).
    const side = i % 4;
    if (!sides[side]) continue;
    const t = r();
    const x = side < 2 ? (t - 0.5) * w : (side === 2 ? -1 : 1) * (w / 2 - 0.3);
    const z = side >= 2 ? (t - 0.5) * d : (side === 0 ? -1 : 1) * (d / 2 - 0.3);
    const size = Math.min(2.2, 0.9 + r() * 1.4);
    b.add(S.blob(size, 1, 0.3, seed + i), { color: [color, 0x9a948a, 0x7a746a][i % 3], collide: false }, { pos: [x, r() * h * 0.8 + size * 0.4, z], scale: [1, 1.3, 1] });
  }
}

/** A tide-pool rock with barnacles and a puddle in its hollow. */
export function buildTidePoolRock(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  b.add(S.blob(1.1 + r() * 0.5, 1, 0.3, seed), { color: [0x6a645c, 0x7a746a, 0x5a5650][seed % 3] }, { pos: [0, 0.35, 0], scale: [1.4, 0.5, 1.1] });
  b.add(S.sphere(0.5, 10, 6), { color: 0x5fd3e6, collide: false, jitter: 0 }, { pos: [0.2, 0.62, 0], scale: [1, 0.08, 0.8] });
  for (let i = 0; i < 6; i++) b.add(S.sphere(0.06, 5, 4), { color: 0xe8e0d0, collide: false }, { pos: [Math.cos(i) * 0.9, 0.45, Math.sin(i) * 0.6] });
}

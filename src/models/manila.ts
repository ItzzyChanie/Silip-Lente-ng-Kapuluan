/**
 * Manila models (stylized landmarks; names and ads live on separate signs, no real logos):
 * City Hall with its clock tower (a stair tower inside up to an open lookout), the Central Post
 * Office colonnade, the National Museum of Natural History (enterable: an atrium with the Tree of
 * Life under a glass dome) and of Anthropology, the Rizal Monument, a giant flagpole, a big mall
 * with rooftop parking, a pedestrian overpass, a Binondo arch, red lantern strings, billboards, a
 * school gate, the light-rail train, ticket gates, a cargo ship. Ground at y = 0; fronts face +Z.
 */
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { buildLookoutTower } from './houses';

const CREAM = 0xf0e8d6;
const STONE = 0xe4dccb;
const SHADE = 0xcfc5ae;

/** A row of classical columns along X (centered), standing on y0. */
function colonnade(b: ModelBuilder, n: number, spacing: number, h: number, z: number, y0 = 0, r = 0.55) {
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * spacing;
    b.cyl(r, h, { color: 0xf8f4ea, bevel: 0.08, radial: 14 }, { pos: [x, y0 + h / 2, z] });
    b.box(r * 2.4, 0.35, r * 2.4, { color: STONE, r: 0.05 }, { pos: [x, y0 + h - 0.1, z] });
    b.box(r * 2.4, 0.35, r * 2.4, { color: STONE, r: 0.05 }, { pos: [x, y0 + 0.17, z] });
  }
}

/** Windows in a grid on a wall facing +Z at z (w × rows). */
function windows(b: ModelBuilder, w: number, rows: number, y0: number, dy: number, z: number, cols: number) {
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) b.box(1.1, 1.6, 0.08, { color: 0x6a8aa8, mat: 'glass', r: 0.02, collide: false }, { pos: [-w / 2 + (c + 0.5) * (w / cols), y0 + r * dy, z] });
}

/**
 * Manila City Hall: a long three-storey building (40 m along X), the clock tower at its +X end
 * (8 × 8 m, hollow: a stair tower inside climbs to an open lookout at 18 m; clocks and spire above).
 * Tower center at local (+24, 0, +4), just past the +X end; its door (z 0.4..2.8 local to the tower) faces +X.
 */
export function buildCityHall(b: ModelBuilder) {
  const W = 40;
  const D = 14;
  b.box(W, 13, D, { color: CREAM, r: 0.1 }, { pos: [0, 6.5, -1] });
  b.box(W + 0.6, 0.6, D + 0.6, { color: SHADE, r: 0.06 }, { pos: [0, 13.2, -1] });
  for (const y of [4.4, 8.8]) b.box(W + 0.3, 0.3, D + 0.3, { color: SHADE, r: 0.04 }, { pos: [0, y, -1] });
  windows(b, W - 4, 3, 2.4, 4.4, D / 2 - 0.95, 12);
  // Entrance portico on the front.
  b.box(10, 0.5, 4, { color: SHADE, r: 0.05 }, { pos: [-6, 0.25, D / 2 + 1] });
  colonnade(b, 4, 3, 8, D / 2 + 2.4, 0.5, 0.4);
  b.box(11, 1, 4.6, { color: STONE, r: 0.05 }, { pos: [-6, 8.9, D / 2 + 1.2] });
  b.box(2.6, 3.4, 0.2, { color: PAL.narraDark, r: 0.04 }, { pos: [-6, 2.2, D / 2 - 0.4] });
  // The clock tower (hollow walls around a stair tower).
  b.at({ pos: [W / 2 + 4, 0, 4] }, () => {
    const T = 8;
    const t = 0.4;
    const h = 18;
    const wx = T / 2 - t / 2;
    b.box(t, h, T, { color: CREAM, r: 0.06 }, { pos: [-wx, h / 2, 0] });
    for (const s of [-1, 1]) b.box(T, h, t, { color: CREAM, r: 0.06 }, { pos: [0, h / 2, s * wx] });
    // +X wall with the door (z 0.4..2.8), in front of the first flight.
    b.box(t, h, 4.4, { color: CREAM, r: 0.06 }, { pos: [wx, h / 2, -1.8] });
    b.box(t, h, 1.2, { color: CREAM, r: 0.06 }, { pos: [wx, h / 2, 3.4] });
    b.box(t, h - 3, 2.4, { color: CREAM, r: 0.06 }, { pos: [wx, 3 + (h - 3) / 2, 1.6] });
    b.box(0.5, 0.3, 3, { color: SHADE, r: 0.04 }, { pos: [wx + 0.1, 3.1, 1.6] });
    buildLookoutTower(b, h);
    // Open lookout arcade (18–23 m): corner piers, a low parapet, then the clock stage and spire.
    for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]] as const) b.box(0.8, 5, 0.8, { color: CREAM, r: 0.06 }, { pos: [x, h + 2.5, z] });
    b.box(T + 0.6, 0.5, T + 0.6, { color: SHADE, r: 0.05 }, { pos: [0, h + 5.25, 0] });
    b.box(T, 6, T, { color: CREAM, r: 0.08 }, { pos: [0, h + 8.5, 0] });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const fx = Math.sin(a) * (T / 2 + 0.05);
      const fz = Math.cos(a) * (T / 2 + 0.05);
      b.add(S.roundedCylinder(1.8, 0.15, 0.04, 24), { color: 0xffffff, collide: false }, { pos: [fx, h + 8.5, fz], rot: [Math.PI / 2, a, 0] });
      b.box(0.15, 1.4, 0.06, { color: 0x2a2a2a, r: 0, collide: false }, { pos: [fx + Math.sin(a) * 0.1, h + 9.1, fz + Math.cos(a) * 0.1], rot: [0, a, 0] });
      b.box(1, 0.15, 0.06, { color: 0x2a2a2a, r: 0, collide: false }, { pos: [fx + Math.sin(a) * 0.1 + Math.cos(a) * 0.45, h + 8.5, fz + Math.cos(a) * 0.1 - Math.sin(a) * 0.45], rot: [0, a, 0] });
    }
    b.add(S.hipRoof(T + 1, T + 1, 4), { color: 0x7a5a4a, pattern: Pattern.tiles }, { pos: [0, h + 11.5, 0] });
    b.add(S.cone(0.6, 5, 8), { color: SHADE }, { pos: [0, h + 18, 0] });
  });
}

/** The central post office: a long neoclassical block with a deep colonnade on a raised base. 46 m. */
export function buildPostOffice(b: ModelBuilder) {
  const W = 46;
  b.box(W + 4, 1.2, 20, { color: SHADE, r: 0.06 }, { pos: [0, 0.6, -1] });
  b.stairs(6, 0.2, 0.5, 18, { color: SHADE }, { pos: [0, 0, 9 + 1.5], rot: [0, Math.PI, 0] });
  b.box(W, 12, 12, { color: CREAM, r: 0.1 }, { pos: [0, 7.2, -4] });
  colonnade(b, 16, 2.9, 11, 3.6, 1.2, 0.5);
  b.box(W + 1, 1.4, 4.4, { color: STONE, r: 0.06 }, { pos: [0, 12.9, 3.6] });
  b.box(W + 1, 1, 13, { color: SHADE, r: 0.06 }, { pos: [0, 13.7, -2.5] });
  for (const s of [-1, 1]) b.add(S.sphere(4, 16, 8), { color: CREAM }, { pos: [s * (W / 2), 7.2, -4], scale: [0.6, 1.5, 1.4] }); // rounded ends
  windows(b, W - 6, 2, 4, 4.5, 2.06, 14);
}

/** National Museum of Natural History: a hollow hall around an atrium with the Tree of Life under a glass dome. 32 m square; entrance (front, +Z) 6 m wide. */
export function buildNaturalHistory(b: ModelBuilder) {
  const W = 32;
  const H = 14;
  const t = 1;
  b.box(W, 0.3, W, { color: 0xd8d0c0, pattern: Pattern.tiles, r: 0.02 }, { pos: [0, 0.15, 0] });
  // Walls: back and sides solid, front with the entrance.
  b.box(W, H, t, { color: CREAM, r: 0.08 }, { pos: [0, H / 2, -W / 2 + t / 2] });
  for (const s of [-1, 1]) b.box(t, H, W, { color: CREAM, r: 0.08 }, { pos: [s * (W / 2 - t / 2), H / 2, 0] });
  b.add(S.archWall(W, H, t, 6, 7), { color: CREAM }, { pos: [0, 0, W / 2 - t / 2] });
  colonnade(b, 8, 3.8, 9, W / 2 + 1.6, 0.3, 0.5);
  b.box(W, 1.2, 3.6, { color: STONE, r: 0.05 }, { pos: [0, 9.9, W / 2 + 1.4] });
  b.add(S.prism(W * 0.5, 3, 3.6), { color: STONE }, { pos: [0, 10.5, W / 2 + 1.4] });
  // Roof ring around the round skylight, and the glass dome.
  const R = 10;
  for (const [x, z, w, d] of [[0, -(W / 2 + R) / 2, W, W / 2 - R], [0, (W / 2 + R) / 2, W, W / 2 - R], [-(W / 2 + R) / 2, 0, W / 2 - R, 2 * R], [(W / 2 + R) / 2, 0, W / 2 - R, 2 * R]] as const) b.box(w, 0.8, d, { color: SHADE, r: 0.05 }, { pos: [x, H + 0.4, z] });
  b.add(S.sphere(R, 24, 12), { color: 0xbfe8f4, mat: 'glass', jitter: 0 }, { pos: [0, H + 0.6, 0], scale: [1, 0.55, 1] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.add(S.torus(R * 0.98, 0.08, 4, 24, Math.PI), { color: 0xffffff, collide: false }, { pos: [0, H + 0.6, 0], rot: [0, a, Math.PI / 2], scale: [1, 0.55, 1] });
  }
  // The Tree of Life: a trunk rising to the dome, branches spreading into a canopy of steel struts.
  b.cyl(1.2, H, { color: 0xdcd6c8, bevel: 0.1, radial: 14 }, { pos: [0, H / 2 + 0.3, 0] });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const len = 7;
    b.cyl(0.18, len, { color: 0xdcd6c8, bevel: 0.03, radial: 6, collide: false }, { pos: [Math.cos(a) * 3, H - 0.8, Math.sin(a) * 3], rot: [0, -a, -Math.PI / 2 + 0.55] });
    b.add(S.torus(1.2, 0.07, 4, 16), { color: 0xdcd6c8, collide: false }, { pos: [Math.cos(a) * 6, H + 1.4, Math.sin(a) * 6], rot: [Math.PI / 2, 0, 0] });
  }
  b.add(S.torus(6, 0.15, 6, 32), { color: 0xdcd6c8, collide: false }, { pos: [0, H + 1.2, 0], rot: [Math.PI / 2, 0, 0] });
  // Exhibits: a hanging whale skeleton, display islands with plants, benches.
  for (let i = 0; i < 9; i++) b.add(S.capsule(0.3 - i * 0.02, 0.6, 3, 6), { color: 0xf4efe4, collide: false }, { pos: [-9 + i * 1.1, 9, -9], rot: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 8; i++) b.box(0.08, 1.2 - Math.abs(i - 4) * 0.15, 0.08, { color: 0xf4efe4, r: 0, collide: false }, { pos: [-8.5 + i * 1.1, 8.4, -9] });
  for (const [x, z] of [[-9, 6], [9, 6], [9, -6]] as const) {
    b.box(4, 0.8, 4, { color: 0x8a6a48, pattern: Pattern.planks, r: 0.05 }, { pos: [x, 0.7, z] });
    b.add(S.blob(1.4, 1, 0.25, Math.abs(x + z)), { color: 0x3f8a3a, collide: false }, { pos: [x, 1.8, z] });
  }
}

/** National Museum of Anthropology: a neoclassical hall with a portico (front +Z). 36 × 26 m. */
export function buildAnthropology(b: ModelBuilder) {
  b.box(38, 1, 28, { color: SHADE, r: 0.06 }, { pos: [0, 0.5, 0] });
  b.stairs(5, 0.2, 0.5, 14, { color: SHADE }, { pos: [0, 0, 14 + 1.25], rot: [0, Math.PI, 0] });
  b.box(34, 14, 22, { color: CREAM, r: 0.1 }, { pos: [0, 8, -2] });
  colonnade(b, 6, 2.8, 10, 11.2, 1, 0.55);
  b.box(18, 1.4, 4, { color: STONE, r: 0.06 }, { pos: [0, 11.7, 10.8] });
  b.add(S.prism(18, 3.4, 4), { color: STONE }, { pos: [0, 12.4, 10.8] });
  b.box(35, 1, 23, { color: SHADE, r: 0.06 }, { pos: [0, 15.5, -2] });
  windows(b, 30, 2, 5, 4.5, 9.06, 10);
  b.box(3, 4, 0.2, { color: PAL.narraDark, r: 0.04 }, { pos: [0, 3, 9.05] });
}

/** The Rizal Monument: a stepped granite base, the obelisk, a bronze figure in front. Front +Z. */
export function buildRizalMonument(b: ModelBuilder) {
  const granite = 0xb8b0a4;
  for (let i = 0; i < 3; i++) b.box(10 - i * 2, 0.6, 10 - i * 2, { color: granite, r: 0.05 }, { pos: [0, 0.3 + i * 0.6, 0] });
  b.box(4.2, 4, 4.2, { color: granite, r: 0.08 }, { pos: [0, 3.8, 0] });
  // The obelisk.
  for (let i = 0; i < 6; i++) b.box(2.2 - i * 0.25, 2.6, 2.2 - i * 0.25, { color: 0xc8c0b4, r: 0.04 }, { pos: [0, 7.1 + i * 2.6, 0] });
  b.add(S.cone(0.95, 1.6, 4), { color: 0xc8c0b4 }, { pos: [0, 23.5, 0], rot: [0, Math.PI / 4, 0] });
  // The bronze figure (overcoat) on the pedestal's front, and two figures at its sides.
  const bronze = 0x5a4a32;
  b.at({ pos: [0, 5.8, 1.6] }, () => {
    b.add(S.capsule(0.45, 1.4, 4, 10), { color: bronze }, { pos: [0, 1.2, 0] });
    b.box(1.1, 1.3, 0.7, { color: bronze, r: 0.2 }, { pos: [0, 0.75, 0] });
    b.add(S.sphere(0.3, 10, 8), { color: bronze }, { pos: [0, 2.35, 0] });
    b.box(0.25, 0.8, 0.25, { color: bronze, r: 0.08 }, { pos: [0.5, 1.4, 0.2], rot: [0.5, 0, 0.3] });
  });
  for (const s of [-1, 1]) b.add(S.capsule(0.3, 0.9, 3, 8), { color: bronze }, { pos: [s * 1.9, 6.5, 1.4] });
  b.box(1.6, 0.9, 0.1, { color: 0x3a3a2a, r: 0.02 }, { pos: [0, 2.6, 2.15] }); // plaque
}

/** A giant flagpole with the Philippine flag (blue over red, white triangle with the sun). */
export function buildGiantFlag(b: ModelBuilder, h = 30) {
  b.box(3, 0.6, 3, { color: 0xb8b0a4, r: 0.06 }, { pos: [0, 0.3, 0] });
  b.cyl(0.22, h, { color: 0xe8e8e8, bevel: 0.03, radial: 10 }, { pos: [0, h / 2, 0] });
  b.add(S.sphere(0.35, 10, 8), { color: 0xffd23c }, { pos: [0, h + 0.2, 0] });
  const fw = 9;
  const fh = 4.6;
  const y = h - fh / 2 - 0.4;
  b.box(fw, fh / 2, 0.08, { color: 0x1f3fa8, r: 0, collide: false, sway: [0.2, 1] }, { pos: [fw / 2, y + fh / 4, 0] });
  b.box(fw, fh / 2, 0.08, { color: 0xd81f2a, r: 0, collide: false, sway: [0.2, 1] }, { pos: [fw / 2, y - fh / 4, 0] });
  b.add(S.prism(fh, fh * 0.86, 0.1), { color: 0xffffff, collide: false }, { pos: [fh * 0.43, y - fh / 2, 0], rot: [0, 0, -Math.PI / 2] });
  b.add(S.sphere(0.5, 10, 6), { color: 0xffd23c, collide: false }, { pos: [fh * 0.3, y, 0.09], scale: [1, 1, 0.2] });
}

/**
 * A big boxy mall (w × d, h tall) with glass entrances on the front (+Z), vertical fins and a
 * rooftop parking deck (top at h, parapet with an opening on the +X side for the ramp).
 */
export function buildMall(b: ModelBuilder, w = 64, d = 46, h = 14) {
  b.box(w, h, d, { color: 0xe8e8e2, r: 0.1 }, { pos: [0, h / 2, 0] });
  b.box(w + 0.4, 0.5, d + 0.4, { color: 0x2f6fdb, r: 0.04 }, { pos: [0, h - 3, 0] });
  for (let i = 0; i < 9; i++) b.box(0.6, h - 4, 0.8, { color: 0xd0d0ca, r: 0.04 }, { pos: [-w / 2 + 4 + i * ((w - 8) / 8), (h - 4) / 2, d / 2 + 0.3] });
  for (const x of [-w / 4, w / 4]) {
    b.box(10, 6, 0.2, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [x, 3, d / 2 + 0.12] });
    b.box(12, 0.5, 4, { color: 0x2f6fdb, r: 0.04 }, { pos: [x, 6.4, d / 2 + 2] });
  }
  // Roof deck parking: lines, parapet (open on +X at the ramp), light poles.
  for (let i = 0; i < 10; i++) b.box(0.12, 0.02, 4.6, { color: 0xffffff, r: 0, collide: false, outline: false }, { pos: [-w / 2 + 6 + i * 5, h + 0.02, -d / 4] });
  for (let i = 0; i < 10; i++) b.box(0.12, 0.02, 4.6, { color: 0xffffff, r: 0, collide: false, outline: false }, { pos: [-w / 2 + 6 + i * 5, h + 0.02, d / 4] });
  b.box(w, 1.1, 0.4, { color: 0xd0d0ca, r: 0.03 }, { pos: [0, h + 0.55, -d / 2 + 0.2] });
  b.box(w, 1.1, 0.4, { color: 0xd0d0ca, r: 0.03 }, { pos: [0, h + 0.55, d / 2 - 0.2] });
  b.box(0.4, 1.1, d, { color: 0xd0d0ca, r: 0.03 }, { pos: [-w / 2 + 0.2, h + 0.55, 0] });
  b.box(0.4, 1.1, d - 10, { color: 0xd0d0ca, r: 0.03 }, { pos: [w / 2 - 0.2, h + 0.55, -5] });
  for (const [x, z] of [[-w / 4, 0], [w / 4, 0]] as const) {
    b.cyl(0.12, 5, { color: 0x8a8a8a, radial: 6 }, { pos: [x, h + 2.5, z] });
    b.box(1.2, 0.3, 0.5, { color: 0xffffee, mat: 'glow', r: 0.05, collide: false }, { pos: [x, h + 5, z] });
  }
}

/** A long ramp (w wide) rising along +Z from 0 to h over len, with curbs. */
export function buildRamp(b: ModelBuilder, w: number, len: number, h: number) {
  b.add(S.wedge(w, h, len), { color: 0x9a9a96, pattern: Pattern.tiles }, { pos: [0, 0, len / 2] });
  const ang = Math.atan2(h, len);
  for (const s of [-1, 1]) b.box(0.3, 0.9, Math.hypot(len, h), { color: 0xd0d0ca, r: 0.03 }, { pos: [s * (w / 2 - 0.15), h / 2 + 0.45, len / 2], rot: [-ang, 0, 0] });
  // Supporting piers.
  for (let i = 1; i < 5; i++) {
    const z = (i / 5) * len;
    b.box(w - 1, (z / len) * h, 0.6, { color: 0xb8b4ac, r: 0.04 }, { pos: [0, ((z / len) * h) / 2, z] });
  }
}

/** A pedestrian overpass across a road (span along X, deck at h): stair flights at both ends, a roof. */
export function buildOverpass(b: ModelBuilder, span = 16, h = 5.4) {
  const w = 2.6;
  b.box(span, 0.35, w, { color: 0xb8b4ac, r: 0.04 }, { pos: [0, h - 0.17, 0] });
  for (const s of [-1, 1]) {
    b.box(span, 1, 0.12, { color: 0x2f8a5a, r: 0.02, collide: false }, { pos: [0, h + 0.5, s * (w / 2)] });
    b.box(span, 0.12, 0.12, { color: 0x2f8a5a, r: 0.02 }, { pos: [0, h + 1, s * (w / 2)] });
    for (let i = 0; i <= 4; i++) b.cyl(0.08, 3, { color: 0x2f8a5a, radial: 6 }, { pos: [-span / 2 + (i * span) / 4, h + 1.5, s * (w / 2)] });
  }
  b.box(span + 1, 0.15, w + 0.8, { color: 0x2f6fdb, r: 0.02 }, { pos: [0, h + 3, 0] });
  // Stairs at both ends, descending outward along X.
  const n = Math.round(h / 0.3);
  const run = 0.32;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const top = h - i * (h / n);
      b.box(run + 0.02, top, w, { color: 0xc8c4bc, r: 0.02 }, { pos: [s * (span / 2 + (i + 0.5) * run), top / 2, 0] });
    }
}

/** A Chinatown arch (red pillars, a gold beam, green tiled pagoda roofs) spanning w along X. */
export function buildChinatownArch(b: ModelBuilder, w = 12) {
  for (const s of [-1, 1]) {
    b.box(0.9, 7, 0.9, { color: 0xc8281e, r: 0.1 }, { pos: [s * w / 2, 3.5, 0] });
    b.box(1.6, 0.8, 1.6, { color: 0xb8b0a4, r: 0.05 }, { pos: [s * w / 2, 0.4, 0] });
  }
  b.box(w + 1.5, 1.2, 0.9, { color: 0xffc93c, r: 0.06 }, { pos: [0, 6.6, 0] });
  b.box(w + 3, 0.4, 2.4, { color: 0x2f8a5a, pattern: Pattern.tiles, r: 0.04 }, { pos: [0, 7.5, 0] });
  b.add(S.prism(w + 2, 1.4, 2.2), { color: 0x2f8a5a, pattern: Pattern.tiles }, { pos: [0, 7.7, 0] });
  b.box(w * 0.5, 0.35, 2, { color: 0x2f8a5a, pattern: Pattern.tiles, r: 0.04 }, { pos: [0, 9.2, 0] });
  b.add(S.prism(w * 0.48, 1, 1.8), { color: 0x2f8a5a, pattern: Pattern.tiles }, { pos: [0, 9.35, 0] });
  for (const s of [-1, 1]) b.add(S.sphere(0.5, 10, 8), { color: 0xe8281e, mat: 'glow', jitter: 0, collide: false }, { pos: [s * (w / 2 - 1.6), 5.6, 0.6], scale: [1, 1.2, 1] });
}

/** Red paper lanterns hanging on a wire between two points. */
export function buildLanternString(b: ModelBuilder, a: THREE.Vector3, c: THREE.Vector3, n = 6) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = a.clone().lerp(c, t);
    p.y -= Math.sin(t * Math.PI) * 0.5;
    pts.push(p);
  }
  for (let i = 0; i < n; i++) {
    const d = pts[i + 1].clone().sub(pts[i]);
    const len = d.length();
    const mid = pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5);
    b.cyl(0.015, len, { color: 0x2a2a2a, radial: 4, collide: false }, { pos: [mid.x, mid.y, mid.z], rot: [Math.acos(Math.min(1, Math.max(-1, d.y / len))), Math.atan2(d.x, d.z), 0] });
  }
  for (let i = 1; i < n; i++) {
    const p = pts[i];
    b.box(0.02, 0.25, 0.02, { color: 0x2a2a2a, r: 0, collide: false }, { pos: [p.x, p.y - 0.12, p.z] });
    b.add(S.sphere(0.28, 10, 8), { color: 0xe8281e, mat: 'glow', jitter: 0, collide: false, sway: 0.4 }, { pos: [p.x, p.y - 0.5, p.z], scale: [1, 1.25, 1] });
    b.box(0.3, 0.06, 0.3, { color: 0xffc93c, r: 0.02, collide: false }, { pos: [p.x, p.y - 0.18, p.z] });
  }
}

/** A roadside billboard frame (its ad is a separate sign): two posts, a lit board facing +Z. */
export function buildBillboard(b: ModelBuilder, w = 10, h = 4.5, lift = 6) {
  for (const s of [-1, 1]) b.box(0.4, lift + h, 0.4, { color: 0x6a6a72, r: 0.04 }, { pos: [s * (w / 2 - 1), (lift + h) / 2, -0.4] });
  b.box(w + 0.4, h + 0.4, 0.3, { color: 0x3a3a3a, r: 0.04 }, { pos: [0, lift + h / 2, -0.25] });
  b.box(w, 0.2, 1, { color: 0x6a6a72, r: 0.02 }, { pos: [0, lift - 0.1, 0.2] });
}

/** A school gate: two pillars and an arched sign beam (the name is a separate sign). Spans w along X. */
export function buildSchoolGate(b: ModelBuilder, w = 8) {
  for (const s of [-1, 1]) {
    b.box(1.2, 4.6, 1.2, { color: 0xe8e0d0, r: 0.08 }, { pos: [s * w / 2, 2.3, 0] });
    b.add(S.sphere(0.5, 10, 8), { color: 0xd8c8a0 }, { pos: [s * w / 2, 4.9, 0] });
  }
  b.box(w, 0.8, 0.5, { color: 0x2f5aa8, r: 0.05 }, { pos: [0, 4.2, 0] });
  b.add(S.arch(w + 0.6, 1.4, 0.5, 0.35), { color: 0x2f5aa8 }, { pos: [0, 4.5, 0] });
}

/** A two-car light-rail train (front +Z, 24 m; wheels on y = 0). */
export function buildLRTTrain(b: ModelBuilder) {
  for (let c = 0; c < 2; c++) {
    const z = (c - 0.5) * 12;
    b.box(3, 3.2, 11.6, { color: 0xf4f4f0, r: 0.3 }, { pos: [0, 2, z] });
    b.box(3.05, 0.5, 11.6, { color: 0x6ad84a, r: 0.05 }, { pos: [0, 1.1, z] });
    b.box(3.05, 0.2, 11.6, { color: 0xffc93c, r: 0.02 }, { pos: [0, 1.5, z] });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(0.06, 1.1, 1.8, { color: 0x3a5a7a, mat: 'glass', r: 0.02, collide: false }, { pos: [s * 1.53, 2.6, z - 4.2 + i * 2.8] });
    for (const zz of [z - 4, z + 4]) b.box(2.4, 0.5, 1.6, { color: 0x3a3a3a, r: 0.05 }, { pos: [0, 0.3, zz] });
  }
  b.box(2.6, 1.2, 0.1, { color: 0x2a3a4a, mat: 'glass', r: 0.02, collide: false }, { pos: [0, 2.7, 11.82] });
  b.box(0.5, 0.25, 0.1, { color: 0xffffee, mat: 'glow', r: 0.03, collide: false }, { pos: [-0.9, 1.4, 11.85] });
  b.box(0.5, 0.25, 0.1, { color: 0xffffee, mat: 'glow', r: 0.03, collide: false }, { pos: [0.9, 1.4, 11.85] });
}

/** A row of ticket gates (turnstiles), along X. */
export function buildTicketGates(b: ModelBuilder, n = 4) {
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * 1.2;
    b.box(0.3, 1, 1.4, { color: 0xd8d8d0, r: 0.06 }, { pos: [x, 0.5, 0] });
    b.box(0.32, 0.08, 0.3, { color: 0x3ad86a, mat: 'glow', r: 0.02, collide: false }, { pos: [x, 1.02, 0.4] });
  }
}

/** A cargo ship (bow +Z, 60 m), waterline at y = 0. */
export function buildCargoShip(b: ModelBuilder, hull = 0x2a3a5a) {
  b.box(10, 5, 60, { color: hull, r: 0.6 }, { pos: [0, 0.5, 0] });
  b.box(10.2, 0.8, 60.2, { color: 0xc8281e, r: 0.1 }, { pos: [0, -1.6, 0] });
  b.add(S.prism(10, 5, 6), { color: hull }, { pos: [0, 0.5, 32] });
  const cols = [0xe8502a, 0x2f6fdb, 0x3a9a5a, 0xffc93c];
  for (let i = 0; i < 12; i++) b.box(4, 2.4, 6, { color: cols[i % 4], r: 0.05 }, { pos: [i % 2 ? -2.2 : 2.2, 4.2 + Math.floor(i / 8) * 2.4, -16 + (i % 6) * 6.2] });
  b.box(9, 7, 7, { color: 0xf4f4f0, r: 0.1 }, { pos: [0, 6.5, -25] });
  b.box(2, 3, 2, { color: 0x3a3a3a, r: 0.1 }, { pos: [0, 11.5, -26] });
}

const MARBLE = 0xeee8da;

/**
 * An Italian-style balustrade (the "pillar fence" of Jones Bridge and the Pasig Esplanade): a
 * plinth, rows of small turned balusters, a top rail, and square pedestals every `bay` meters.
 * Runs along X, centered on the origin, `len` long; the solid plinth and rail are what you bump
 * into (the balusters between them are decoration).
 */
export function buildBalustrade(b: ModelBuilder, len: number, h = 1.05, bay = 4.2, color = MARBLE) {
  const t = 0.34;
  b.box(len, 0.22, t + 0.08, { color: SHADE, r: 0.03 }, { pos: [0, 0.11, 0] });
  b.box(len, 0.14, t + 0.12, { color, r: 0.04 }, { pos: [0, h - 0.07, 0] });
  // An invisible-ish solid core between plinth and rail keeps players and photos honest.
  b.box(len, h - 0.36, 0.06, { color: SHADE, r: 0, outline: false }, { pos: [0, h / 2 + 0.04, 0] });
  const n = Math.max(1, Math.round(len / bay));
  const step = len / n;
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + i * step;
    b.box(0.46, h + 0.12, 0.5, { color, r: 0.05 }, { pos: [x, (h + 0.12) / 2, 0] });
    b.box(0.56, 0.1, 0.6, { color: SHADE, r: 0.03 }, { pos: [x, h + 0.17, 0] });
    if (i === n) break;
    // Balusters: a vase shape (two stacked spindles) every ~0.32 m between the pedestals.
    const k = Math.max(2, Math.floor((step - 0.6) / 0.32));
    for (let j = 1; j <= k; j++) {
      const bx = x + 0.3 + ((step - 0.6) * j) / (k + 1);
      b.add(S.sphere(0.09, 6, 5), { color, collide: false, outline: false }, { pos: [bx, 0.42, 0], scale: [1, 1.9, 1] });
      b.cyl(0.05, h - 0.36, { color, radial: 6, collide: false, outline: false }, { pos: [bx, h / 2 + 0.04, 0] });
    }
  }
}

/**
 * An ornate Italian-style lamp post: a moulded plinth, a fluted column, a capital, and a
 * crossarm with three glass globes (lit at night). Ground at y = 0.
 */
export function buildItalianLamp(b: ModelBuilder, h = 4.6) {
  const iron = 0x2e3a34;
  b.box(0.7, 0.5, 0.7, { color: MARBLE, r: 0.06 }, { pos: [0, 0.25, 0] });
  b.add(S.roundedCylinder(0.3, 0.35, 0.06, 12), { color: iron }, { pos: [0, 0.65, 0] });
  b.cyl(0.11, h - 1.2, { color: iron, bevel: 0.03, radial: 10 }, { pos: [0, 0.8 + (h - 1.2) / 2, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box(0.03, h - 1.5, 0.03, { color: 0x3e4a44, r: 0, collide: false, outline: false }, { pos: [Math.cos(a) * 0.11, 0.95 + (h - 1.5) / 2, Math.sin(a) * 0.11] });
  }
  b.add(S.roundedCylinder(0.2, 0.22, 0.05, 10), { color: iron }, { pos: [0, h - 0.35, 0] });
  b.box(1.5, 0.08, 0.08, { color: iron, r: 0.02, collide: false }, { pos: [0, h - 0.15, 0] });
  for (const x of [-0.7, 0, 0.7]) {
    const y = x === 0 ? h + 0.35 : h + 0.05;
    if (x !== 0) b.add(S.torus(0.12, 0.025, 4, 10, Math.PI), { color: iron, collide: false }, { pos: [x * 0.86, h - 0.05, 0], rot: [0, 0, 0] });
    b.add(S.sphere(0.2, 12, 10), { color: PAL.glowWarm, mat: 'glow', jitter: 0, collide: false }, { pos: [x, y + 0.2, 0] });
    b.add(S.cone(0.14, 0.18, 8), { color: iron, collide: false }, { pos: [x, y + 0.48, 0] });
  }
  b.cyl(0.05, 0.4, { color: iron, radial: 6, collide: false }, { pos: [0, h + 0.15, 0] });
}

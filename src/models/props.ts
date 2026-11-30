/**
 * Small props that make places feel lived-in: monobloc stools, candy jars,
 * benches, lamp posts, banderitas, basketball hoop, karinderya pots, tabo,
 * bilao, banig and flag poles. All face +Z with base at y = 0.
 */
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import { FESTIVE, PAL } from '@/art/palette';
import * as S from '@/art/shapes';

export function buildStool(b: ModelBuilder, color: number = PAL.plasticRed) {
  b.add(S.roundedCylinder(0.2, 0.06, 0.025, 14), { color }, { pos: [0, 0.45, 0] });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    b.box(0.06, 0.46, 0.06, { color, r: 0.02 }, { pos: [Math.cos(a) * 0.15, 0.22, Math.sin(a) * 0.15], rot: [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12] });
  }
}

export function buildCandyJar(b: ModelBuilder, candy: number) {
  b.add(S.roundedCylinder(0.11, 0.26, 0.04, 12), { color: PAL.glass, mat: 'glass', jitter: 0, collide: false }, { pos: [0, 0.13, 0] });
  for (let i = 0; i < 5; i++) {
    b.add(S.sphere(0.035, 6, 5), { color: i % 2 ? candy : PAL.offWhite, collide: false }, { pos: [Math.cos(i * 2.4) * 0.05, 0.05 + (i % 3) * 0.04, Math.sin(i * 2.4) * 0.05] });
  }
  b.add(S.roundedCylinder(0.085, 0.06, 0.02, 12), { color: PAL.jeepRed, collide: false }, { pos: [0, 0.29, 0] });
}

export function buildBench(b: ModelBuilder, len = 2.2) {
  for (const s of [-1, 1]) {
    b.box(0.12, 0.45, 0.5, { color: PAL.iron, r: 0.03 }, { pos: [s * (len / 2 - 0.2), 0.22, 0] });
    b.box(0.1, 0.5, 0.08, { color: PAL.iron, r: 0.03 }, { pos: [s * (len / 2 - 0.2), 0.72, -0.24], rot: [-0.15, 0, 0] });
  }
  for (let i = 0; i < 3; i++) b.box(len, 0.06, 0.15, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [0, 0.47, -0.17 + i * 0.17] });
  for (let i = 0; i < 2; i++) b.box(len, 0.13, 0.05, { color: PAL.narra, r: 0.02 }, { pos: [0, 0.68 + i * 0.2, -0.26 - i * 0.03], rot: [-0.15, 0, 0] });
}

/** Iron street lamp with a glowing capiz lantern. */
export function buildLampPost(b: ModelBuilder, h = 3.6) {
  b.add(S.roundedCylinder(0.22, 0.3, 0.06, 10), { color: PAL.iron }, { pos: [0, 0.15, 0] });
  b.add(S.roundedCylinder(0.07, h, 0.02, 8), { color: PAL.iron }, { pos: [0, h / 2, 0] });
  b.add(S.torus(0.25, 0.035, 6, 12, Math.PI / 2), { color: PAL.iron }, { pos: [0.25, h, 0], rot: [0, 0, Math.PI / 2] });
  b.box(0.3, 0.06, 0.3, { color: PAL.iron, r: 0.02 }, { pos: [0.5, h + 0.05, 0] });
  b.box(0.22, 0.32, 0.22, { color: PAL.glowWarm, mat: 'glow', r: 0.04, jitter: 0, collide: false }, { pos: [0.5, h - 0.18, 0] });
  b.add(S.hipRoof(0.36, 0.36, 0.2), { color: PAL.iron }, { pos: [0.5, h + 0.06, 0] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    b.box(0.025, 0.34, 0.025, { color: PAL.iron, r: 0.008, collide: false }, { pos: [0.5 + x * 0.12, h - 0.18, z * 0.12] });
  }
}

/** String of triangular banderitas between two points (sagging). */
export function buildBanderitas(b: ModelBuilder, from: THREE.Vector3, to: THREE.Vector3, sag = 0.8, spacing = 0.45, seed = 0) {
  const len = from.distanceTo(to);
  const n = Math.max(2, Math.floor(len / spacing));
  const tri = new THREE.Shape();
  tri.moveTo(-0.16, 0);
  tri.lineTo(0.16, 0);
  tri.lineTo(0, -0.34);
  tri.closePath();
  const pt = (t: number) => new THREE.Vector3().lerpVectors(from, to, t).add(new THREE.Vector3(0, -Math.sin(t * Math.PI) * sag, 0));
  const dir = new THREE.Vector3().subVectors(to, from);
  const yaw = Math.atan2(dir.x, dir.z) - Math.PI / 2;
  for (let i = 0; i < n; i++) {
    const a = pt(i / n);
    const c = pt((i + 1) / n);
    const mid = a.clone().add(c).multiplyScalar(0.5);
    const segLen = a.distanceTo(c);
    const pitch = Math.atan2(c.y - a.y, Math.hypot(c.x - a.x, c.z - a.z));
    b.box(segLen, 0.02, 0.02, { color: 0x4a3b30, r: 0.005, collide: false, sway: 0.4 }, { pos: [mid.x, mid.y, mid.z], rot: [0, yaw, pitch] });
    b.add(S.extrude(tri, 0.012, 0, 2, true), { color: FESTIVE[(i + seed) % FESTIVE.length], collide: false, sway: [1.0, 0.45] }, { pos: [mid.x, mid.y - 0.01, mid.z], rot: [0, yaw, 0] });
  }
}

export function buildBasketballHoop(b: ModelBuilder) {
  b.add(S.roundedCylinder(0.1, 3.4, 0.03, 10), { color: PAL.jeepBlue }, { pos: [0, 1.7, 0] });
  b.box(0.12, 0.12, 0.9, { color: PAL.jeepBlue, r: 0.03 }, { pos: [0, 3.25, 0.4] });
  b.box(1.5, 1.0, 0.08, { color: PAL.offWhite, r: 0.04 }, { pos: [0, 3.45, 0.85] });
  b.box(0.6, 0.45, 0.02, { color: PAL.jeepRed, r: 0.01 }, { pos: [0, 3.35, 0.9] });
  b.box(0.52, 0.37, 0.03, { color: PAL.offWhite, r: 0.01 }, { pos: [0, 3.35, 0.9] });
  b.add(S.torus(0.24, 0.025, 6, 18), { color: PAL.sunset, collide: false }, { pos: [0, 3.05, 1.15], rot: [Math.PI / 2, 0, 0] });
  b.add(S.cylinder(0.24, 0.16, 0.4, 10, true), { color: PAL.offWhite, collide: false, sway: [0.5, 0.1] }, { pos: [0, 2.83, 1.15] });
}

/** Karinderya table with big aluminum pots (kaldero) and a plate stack. */
export function buildKarinderya(b: ModelBuilder) {
  b.box(2.4, 0.08, 0.9, { color: 0xe94f4f, pattern: Pattern.weave, r: 0.02 }, { pos: [0, 0.82, 0] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.box(0.07, 0.8, 0.07, { color: PAL.narraDark, r: 0.02 }, { pos: [x * 1.1, 0.4, z * 0.38] });
  for (let i = 0; i < 4; i++) {
    const x = -0.85 + i * 0.57;
    b.add(S.roundedCylinder(0.22, 0.3, 0.05, 14), { color: PAL.chromeDark }, { pos: [x, 1.01, 0.05] });
    b.add(S.roundedCylinder(0.23, 0.04, 0.015, 14), { color: PAL.chrome }, { pos: [x, 1.18, 0.05] });
    b.add(S.sphere(0.035, 6, 5), { color: PAL.iron }, { pos: [x, 1.22, 0.05] });
  }
  for (let i = 0; i < 5; i++) b.add(S.disc(0.14, 0.015, 14), { color: PAL.offWhite }, { pos: [1.0, 0.87 + i * 0.018, -0.3] });
}

export function buildTabo(b: ModelBuilder, color: number = PAL.plasticBlue) {
  b.add(S.cylinder(0.11, 0.09, 0.16, 12, false), { color }, { pos: [0, 0.08, 0] });
  b.box(0.04, 0.03, 0.2, { color, r: 0.01 }, { pos: [0, 0.14, -0.18] });
}

export function buildBilao(b: ModelBuilder) {
  b.add(S.roundedCylinder(0.38, 0.05, 0.02, 18), { color: PAL.bamboo, pattern: Pattern.weave }, { pos: [0, 0.03, 0] });
  b.add(S.torus(0.38, 0.025, 6, 20), { color: PAL.thatchDark }, { pos: [0, 0.06, 0], rot: [Math.PI / 2, 0, 0] });
}

export function buildBanig(b: ModelBuilder, w = 1.6, d = 2.0) {
  b.box(w, 0.02, d, { color: 0xd8a85a, pattern: Pattern.weave, r: 0.005 }, { pos: [0, 0.01, 0] });
  for (let i = 0; i < 3; i++) b.box(w, 0.022, 0.12, { color: [PAL.jeepRed, PAL.purple, PAL.jeepGreen][i], r: 0.005 }, { pos: [0, 0.012, -d / 3 + i * (d / 3)] });
}

/**
 * Wooden poster stand (picture center at y = 1.75, front face z ≈ 0.07).
 * The picture itself is added by the Posters component.
 */
export function buildPosterStand(b: ModelBuilder, w = 1.5, h = 1.125) {
  for (const s of [-1, 1]) b.box(0.12, 2.5, 0.12, { color: PAL.narraDark, r: 0.03 }, { pos: [s * (w / 2 + 0.12), 1.25, 0] });
  b.box(w + 0.3, h + 0.3, 0.1, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 1.75, 0] });
  b.box(w + 0.42, 0.12, 0.2, { color: PAL.roofTile, r: 0.04 }, { pos: [0, 1.75 + h / 2 + 0.2, 0] });
  b.box(0.5, 0.18, 0.04, { color: PAL.jeepYellow, r: 0.02 }, { pos: [0, 1.75 - h / 2 - 0.08, 0.06] });
}

export function buildFlagPole(b: ModelBuilder, h = 8, flag: number = PAL.jeepBlue) {
  b.box(0.8, 0.3, 0.8, { color: PAL.stone, r: 0.06 }, { pos: [0, 0.15, 0] });
  b.add(S.roundedCylinder(0.07, h, 0.02, 8), { color: PAL.chrome }, { pos: [0, h / 2, 0] });
  b.add(S.sphere(0.12, 8, 6), { color: PAL.jeepYellow }, { pos: [0, h + 0.05, 0] });
  b.box(1.4, 0.8, 0.03, { color: flag, r: 0.01, sway: [0.6, 0.6], collide: false }, { pos: [0.75, h - 0.6, 0] });
  b.box(1.4, 0.15, 0.035, { color: PAL.offWhite, r: 0.01, sway: [0.6, 0.6], collide: false }, { pos: [0.75, h - 0.6, 0] });
}

/**
 * Street, market and barangay-life props (front faces +Z, ground y = 0):
 * electric posts and wires, waiting shed, trash bin, traffic light, road sign,
 * modern + gas lamps, fences, palengke stalls, food carts (fishball, taho,
 * sorbetes), plastic chairs and tables, videoke machine, rooster cages,
 * clothesline, water drums, potted plants, banca nets, a small belen.
 */
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

export function buildElectricPost(b: ModelBuilder, h = 8) {
  b.cyl(0.14, h, { color: 0x9a9488, bevel: 0.03, radial: 8 }, { pos: [0, h / 2, 0] });
  b.box(2.2, 0.12, 0.12, { color: 0x6a5a4a, r: 0.02 }, { pos: [0, h - 0.4, 0] });
  for (const x of [-0.9, 0, 0.9]) b.cyl(0.05, 0.16, { color: 0xffffff, bevel: 0.01, radial: 6 }, { pos: [x, h - 0.26, 0] });
  b.add(S.roundedCylinder(0.25, 0.6, 0.04, 10), { color: 0x7a7a80 }, { pos: [0.3, h - 1.4, 0.2] }); // transformer
  b.box(0.3, 0.3, 0.2, { color: 0x5a5a60, r: 0.03 }, { pos: [-0.2, h - 2.2, 0.15] }); // meter box tangle
}

/** Sagging wires between two post tops (several, a bit tangled). */
export function buildWires(b: ModelBuilder, a: THREE.Vector3, c: THREE.Vector3, count = 3, sag = 0.9) {
  const seg = 10;
  for (let w = 0; w < count; w++) {
    const off = (w - (count - 1) / 2) * 0.45;
    const dir = new THREE.Vector3().subVectors(c, a);
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(off);
    let prev = a.clone().add(side);
    for (let i = 1; i <= seg; i++) {
      const t = i / seg;
      const p = a.clone().lerp(c, t).add(side);
      p.y -= Math.sin(t * Math.PI) * (sag + w * 0.15);
      const mid = prev.clone().add(p).multiplyScalar(0.5);
      const len = prev.distanceTo(p);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(prev).normalize());
      const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
      b.add(S.cylinder(0.018, 0.018, len + 0.02, 4), { color: 0x1a1a1a, collide: false, jitter: 0, outline: false }, { pos: [mid.x, mid.y, mid.z], rot: [e.x, e.y, e.z] });
      prev = p;
    }
  }
}

export function buildWaitingShed(b: ModelBuilder) {
  b.box(4, 0.15, 2.2, { color: 0xc8c0b0, r: 0.03 }, { pos: [0, 0.08, 0] });
  for (const x of [-1.8, 1.8]) b.box(0.15, 2.6, 0.15, { color: PAL.jeepBlue, r: 0.03 }, { pos: [x, 1.3, -0.9] });
  b.box(4.2, 0.12, 2.4, { color: PAL.jeepYellow, r: 0.03 }, { pos: [0, 2.65, 0], rot: [0.12, 0, 0] });
  b.box(3.6, 0.1, 0.5, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [0, 0.5, -0.6] });
  b.box(3.6, 0.6, 0.06, { color: PAL.jeepBlue, r: 0.02 }, { pos: [0, 1.0, -0.95] });
}

export function buildTrashBin(b: ModelBuilder, color: number = PAL.jeepGreen) {
  b.add(S.roundedCylinder(0.28, 0.9, 0.04, 10), { color }, { pos: [0, 0.45, 0] });
  b.add(S.roundedCylinder(0.3, 0.08, 0.03, 10), { color: 0x2a2a30 }, { pos: [0, 0.93, 0] });
}

export function buildTrafficLight(b: ModelBuilder) {
  b.cyl(0.08, 4.5, { color: 0x3a3a40, bevel: 0.02, radial: 8 }, { pos: [0, 2.25, 0] });
  b.box(0.35, 1.0, 0.3, { color: 0x2a2a30, r: 0.06 }, { pos: [0, 4.3, 0.1] });
  const lights: [number, number][] = [[0xe23b3b, 4.62], [0xffc93c, 4.3], [0x3ad86a, 3.98]];
  for (const [c, y] of lights) b.add(S.sphere(0.09, 8, 6), { color: c, mat: 'glow', collide: false, jitter: 0 }, { pos: [0, y, 0.27] });
}

export function buildRoadSign(b: ModelBuilder, color: number = PAL.jeepBlue) {
  b.cyl(0.05, 2.4, { color: 0x9a9a9a, bevel: 0.01, radial: 6 }, { pos: [0, 1.2, 0] });
  b.box(1.0, 0.6, 0.05, { color, r: 0.03 }, { pos: [0, 2.3, 0.04] });
}

export function buildModernLamp(b: ModelBuilder, h = 6) {
  b.cyl(0.08, h, { color: 0x6a6a72, bevel: 0.02, radial: 8 }, { pos: [0, h / 2, 0] });
  b.box(0.12, 0.1, 1.4, { color: 0x6a6a72, r: 0.03 }, { pos: [0, h, 0.6] });
  b.box(0.35, 0.15, 0.5, { color: 0xfff6d8, mat: 'glow', r: 0.05, jitter: 0, collide: false }, { pos: [0, h - 0.1, 1.2] });
}

export function buildGasLamp(b: ModelBuilder, h = 3.4) {
  b.cyl(0.07, h, { color: 0x2a2a30, bevel: 0.02, radial: 8 }, { pos: [0, h / 2, 0] });
  b.add(S.roundedCylinder(0.16, 0.25, 0.04, 8), { color: 0x2a2a30 }, { pos: [0, 0.12, 0] });
  b.box(0.36, 0.5, 0.36, { color: PAL.glowWarm, mat: 'glow', r: 0.06, jitter: 0, collide: false }, { pos: [0, h + 0.25, 0] });
  b.add(S.cone(0.32, 0.3, 4), { color: 0x2a2a30 }, { pos: [0, h + 0.65, 0], rot: [0, Math.PI / 4, 0] });
}

export function buildBambooFence(b: ModelBuilder, len: number, h = 1.1) {
  for (let x = 0; x <= len; x += 0.5) b.cyl(0.04, h, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x, h / 2, 0] });
  for (const y of [h * 0.35, h * 0.8]) b.box(len, 0.05, 0.05, { color: PAL.bamboo, r: 0.01 }, { pos: [len / 2, y, 0.04] });
}

const FRUIT = [0xffc93c, 0xe23b3b, 0x7cc04b, 0xff8a3d, 0x8a3ac8, 0xf4ead2];

/** Palengke stall: counter, tarp roof, piles of produce or fish on ice. */
export function buildMarketStall(b: ModelBuilder, kind: 'fruit' | 'fish' | 'veg' | 'goods' = 'fruit', seed = 0) {
  b.box(2.6, 0.9, 1.2, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 0.45, 0] });
  for (const [x, z] of [[-1.25, -0.55], [1.25, -0.55], [-1.25, 0.55], [1.25, 0.55]] as const) b.cyl(0.04, 2.4, { color: PAL.narraDark, bevel: 0.01, radial: 6 }, { pos: [x, 1.2, z] });
  b.box(3.0, 0.06, 1.8, { color: [PAL.jeepBlue, PAL.jeepRed, PAL.jeepYellow, PAL.jeepGreen][seed % 4], r: 0.02, collide: false }, { pos: [0, 2.45, 0.15], rot: [0.12, 0, 0] });
  if (kind === 'fish') {
    b.box(2.2, 0.12, 0.9, { color: 0xe8f4fa, r: 0.03 }, { pos: [0, 0.96, 0] });
    for (let i = 0; i < 8; i++) b.add(S.blob(0.08, 0, 0.05, i), { color: [0x9ab0c0, 0xc8d8e0, 0xd86a4a][i % 3] }, { pos: [-0.9 + i * 0.25, 1.06, (i % 2) * 0.3 - 0.15], scale: [0.6, 0.5, 2] });
  } else {
    for (let i = 0; i < 6; i++) {
      const c = kind === 'veg' ? [0x5ea444, 0xe23b3b, 0xff8a3d, 0x8a3ac8][i % 4] : kind === 'goods' ? [0xc8a06a, 0xf4ead2, 0x3a6ad8][i % 3] : FRUIT[(i + seed) % FRUIT.length];
      b.add(S.blob(0.2, 1, 0.1, i + seed), { color: c }, { pos: [-0.9 + (i % 3) * 0.9, 1.05, (Math.floor(i / 3) - 0.5) * 0.5], scale: [1, 0.7, 1] });
    }
  }
  // Hanging snacks / bananas.
  for (let i = 0; i < 4; i++) b.box(0.12, 0.35, 0.03, { color: [0xff4f6d, 0xffc93c, 0x3a6ad8, 0x7cc04b][i], r: 0.01, collide: false, sway: 0.4 }, { pos: [-0.9 + i * 0.6, 2.1, 0.6] });
}

export function buildFoodCart(b: ModelBuilder, kind: 'fishball' | 'taho' | 'sorbetes' | 'balut' = 'fishball') {
  if (kind === 'taho') {
    // Two metal buckets on a carrying pole.
    for (const x of [-0.6, 0.6]) b.add(S.roundedCylinder(0.25, 0.4, 0.04, 10), { color: 0xc8d0d8 }, { pos: [x, 0.55, 0] });
    b.box(1.6, 0.05, 0.05, { color: PAL.bamboo, r: 0.01 }, { pos: [0, 1.1, 0] });
    return;
  }
  if (kind === 'balut') {
    b.add(S.roundedCylinder(0.3, 0.3, 0.05, 10), { color: PAL.bamboo, pattern: Pattern.weave }, { pos: [0, 0.6, 0] });
    for (let i = 0; i < 5; i++) b.add(S.sphere(0.06, 6, 5), { color: 0xf4ead2 }, { pos: [Math.sin(i * 1.3) * 0.15, 0.78, Math.cos(i * 1.3) * 0.15], scale: [1, 1.25, 1] });
    return;
  }
  const c = kind === 'sorbetes' ? 0xff7aa8 : 0xc8d0d8;
  b.box(1.4, 0.9, 0.8, { color: c, r: 0.08 }, { pos: [0, 0.85, 0] });
  for (const x of [-0.55, 0.55]) b.add(S.roundedCylinder(0.28, 0.06, 0.02, 12), { color: PAL.tire }, { pos: [x, 0.28, 0.42], rot: [Math.PI / 2, 0, 0] });
  if (kind === 'sorbetes') {
    for (const x of [-0.35, 0.35]) b.add(S.roundedCylinder(0.22, 0.25, 0.04, 10), { color: [PAL.jeepYellow, 0x8a5a3a][x > 0 ? 1 : 0] }, { pos: [x, 1.42, 0] });
    b.box(0.08, 1.4, 0.08, { color: 0x9a9a9a, r: 0.01 }, { pos: [0.65, 1.9, -0.35] });
    b.add(S.cone(0.6, 0.4, 8), { color: PAL.jeepRed, collide: false }, { pos: [0.65, 2.7, -0.35] });
  } else {
    b.box(0.9, 0.08, 0.5, { color: 0x3a3a40, r: 0.02 }, { pos: [0, 1.32, 0] }); // frying pan
    for (let i = 0; i < 6; i++) b.add(S.sphere(0.05, 6, 4), { color: 0xd8a24a }, { pos: [-0.3 + i * 0.12, 1.4, 0] });
    for (const [x, c] of [[-0.55, 0xe23b3b], [0.55, 0xffc93c]] as const) b.add(S.roundedCylinder(0.07, 0.22, 0.02, 8), { color: c }, { pos: [x, 1.42, 0.2] }); // sauce jars
    b.box(1.6, 0.06, 1.0, { color: PAL.jeepBlue, r: 0.02, collide: false }, { pos: [0, 2.1, 0] });
    b.cyl(0.03, 0.8, { color: 0x9a9a9a, bevel: 0.01, radial: 6 }, { pos: [0, 1.7, 0] });
  }
}

export function buildPlasticTable(b: ModelBuilder, seed = 0) {
  const c = [PAL.plasticRed, PAL.plasticBlue, PAL.plasticGreen, 0xffffff][seed % 4];
  b.add(S.roundedCylinder(0.55, 0.06, 0.02, 14), { color: c }, { pos: [0, 0.72, 0] });
  b.cyl(0.05, 0.7, { color: c, bevel: 0.01, radial: 6 }, { pos: [0, 0.36, 0] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    b.at({ pos: [Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9], rot: [0, a + Math.PI, 0] }, () => {
      b.box(0.42, 0.05, 0.42, { color: c, r: 0.02 }, { pos: [0, 0.42, 0] });
      b.box(0.42, 0.45, 0.05, { color: c, r: 0.02 }, { pos: [0, 0.65, -0.2] });
      for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const) b.box(0.04, 0.42, 0.04, { color: c, r: 0.01 }, { pos: [x, 0.21, z] });
    });
  }
}

export function buildVideoke(b: ModelBuilder) {
  b.box(0.8, 1.4, 0.6, { color: 0x2a2a30, r: 0.08 }, { pos: [0, 0.7, 0] });
  b.box(0.6, 0.45, 0.05, { color: 0x3ad8ff, mat: 'glow', r: 0.02, jitter: 0, collide: false }, { pos: [0, 1.05, 0.31] });
  for (const x of [-0.25, 0.25]) b.add(S.roundedCylinder(0.13, 0.05, 0.01, 10), { color: 0x5a5a60 }, { pos: [x, 0.45, 0.31], rot: [Math.PI / 2, 0, 0] });
  b.box(0.08, 0.25, 0.08, { color: 0x1a1a1a, r: 0.02 }, { pos: [0.5, 0.95, 0.3] }); // microphone
  for (let i = 0; i < 5; i++) b.box(0.08, 0.08, 0.05, { color: [0xff4f6d, 0xffc93c, 0x3ad86a, 0x3a6ad8, 0xff8a3d][i], mat: 'glow', r: 0.01, jitter: 0, collide: false }, { pos: [-0.28 + i * 0.14, 1.36, 0.31] });
}

export function buildRoosterCage(b: ModelBuilder) {
  b.add(S.hipRoof(0.9, 0.9, 0.6), { color: PAL.bamboo, pattern: Pattern.weave }, { pos: [0, 0, 0] });
  b.add(S.blob(0.18, 1, 0.08, 4), { color: 0xb8452a }, { pos: [0, 0.18, 0] });
}

export function buildClothesline(b: ModelBuilder, len = 4) {
  for (const x of [0, len]) b.cyl(0.04, 2, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x, 1, 0] });
  b.box(len, 0.02, 0.02, { color: 0xffffff, r: 0, collide: false }, { pos: [len / 2, 1.9, 0] });
  for (let i = 0; i < Math.floor(len / 0.7); i++) b.box(0.45, 0.6, 0.02, { color: [0xff7aa8, 0x3a6ad8, 0xffffff, 0xffc93c, 0x7cc04b][i % 5], r: 0, collide: false, sway: 0.5 }, { pos: [0.4 + i * 0.7, 1.58, 0] });
}

export function buildWaterDrum(b: ModelBuilder, color: number = PAL.jeepBlue) {
  b.add(S.roundedCylinder(0.3, 0.85, 0.04, 12), { color }, { pos: [0, 0.43, 0] });
}

export function buildPottedPlant(b: ModelBuilder, seed = 0) {
  b.add(S.roundedCylinder(0.2, 0.32, 0.03, 8), { color: 0xb8653a }, { pos: [0, 0.16, 0] });
  b.add(S.blob(0.32, 1, 0.15, seed), { color: [0x4f9a3e, 0x5ea444, 0x3a8a4a][seed % 3], sway: 0.3 }, { pos: [0, 0.55, 0] });
  if (seed % 2) for (let i = 0; i < 4; i++) b.add(S.sphere(0.06, 5, 4), { color: [0xe23b6a, 0xffffff, 0xffc93c][seed % 3], sway: 0.3 }, { pos: [Math.sin(i * 1.6) * 0.22, 0.7, Math.cos(i * 1.6) * 0.22] });
}

export function buildFishingNet(b: ModelBuilder) {
  for (const x of [-1.5, 1.5]) b.cyl(0.05, 1.8, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x, 0.9, 0] });
  b.box(3, 1.4, 0.03, { color: 0x6a8a9a, pattern: Pattern.weave, r: 0, collide: false, sway: 0.3 }, { pos: [0, 1.1, 0] });
}

/** Little belen (nativity) under a nipa roof — the Paskong Pinoy centerpiece. */
export function buildBelen(b: ModelBuilder, big = false) {
  const k = big ? 1.6 : 1;
  b.box(3 * k, 0.2, 2 * k, { color: PAL.thatch, pattern: Pattern.thatch, r: 0.04 }, { pos: [0, 0.1, 0] });
  for (const [x, z] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]] as const) b.cyl(0.06, 2 * k, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [x * k, k, z * k] });
  closedGable(b, 3.4 * k, 2.4 * k, 0.9 * k, { color: PAL.thatch, pattern: Pattern.thatch }, PAL.bamboo, { pos: [0, 2 * k, 0] }, { thick: 0.12 });
  for (const [x, c] of [[-0.5, 0x3a6ad8], [0.5, 0x8a5a3a]] as const) b.add(S.capsule(0.15 * k, 0.4 * k, 3, 8), { color: c }, { pos: [x * k, 0.55 * k, 0] });
  b.box(0.5 * k, 0.25 * k, 0.3 * k, { color: PAL.bamboo, r: 0.03 }, { pos: [0, 0.32 * k, 0.1 * k] });
  b.add(S.sphere(0.25 * k, 8, 6), { color: PAL.glowParol, mat: 'glow', collide: false, jitter: 0 }, { pos: [0, 2.6 * k, 0] });
}

/** A parol star lantern (house decoration), hanging at its origin. */
export function buildParol(b: ModelBuilder, color: number = PAL.jeepRed, size = 0.5) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.add(S.cone(size * 0.3, size * 0.9, 4), { color: i % 2 ? color : PAL.jeepYellow, mat: 'glow', collide: false, jitter: 0 }, { pos: [Math.sin(a) * size * 0.45, Math.cos(a) * size * 0.45, 0], rot: [0, 0, -a] });
  }
  b.add(S.sphere(size * 0.32, 8, 6), { color: PAL.glowParol, mat: 'glow', collide: false, jitter: 0 }, {});
  for (let i = 0; i < 3; i++) b.box(0.03, size * 0.9, 0.01, { color: color, collide: false, sway: 0.6 }, { pos: [(i - 1) * size * 0.15, -size * 0.8, 0] });
}

/** A string of fiesta / Christmas lights between two points. */
export function buildLightString(b: ModelBuilder, a: THREE.Vector3, c: THREE.Vector3, n = 14, colors = [0xff4f6d, 0xffc93c, 0x3ad86a, 0x3ab8ff]) {
  // The sagging wire (the bulbs hang on it — never floating in the air).
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = a.clone().lerp(c, t);
    p.y -= Math.sin(t * Math.PI) * 0.6;
    pts.push(p);
  }
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    const d = q.clone().sub(p);
    const len = d.length();
    if (len < 1e-4) continue;
    const mid = p.clone().add(q).multiplyScalar(0.5);
    b.cyl(0.012, len, { color: 0x2a2a2a, radial: 4, collide: false }, { pos: [mid.x, mid.y, mid.z], rot: [Math.acos(Math.min(1, Math.max(-1, d.y / len))), Math.atan2(d.x, d.z), 0] });
  }
  for (let i = 1; i < n; i++) {
    const p = pts[i];
    b.add(S.sphere(0.07, 6, 4), { color: colors[i % colors.length], mat: 'glow', collide: false, jitter: 0 }, { pos: [p.x, p.y - 0.07, p.z] });
  }
}

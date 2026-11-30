/**
 * The jeepney: chrome hood with horse ornaments, side mirrors, painted stripes,
 * route sign, roof rack with cargo, open rear entrance and passenger benches.
 * Front faces +Z, wheels on the ground (y = 0). About 6.4m long.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

export interface JeepneyColors {
  body: number;
  accent: number;
  stripe: number;
}

export const JEEP_RED: JeepneyColors = { body: PAL.jeepRed, accent: PAL.jeepYellow, stripe: PAL.jeepBlue };
export const JEEP_BLUE: JeepneyColors = { body: PAL.jeepBlue, accent: PAL.jeepYellow, stripe: PAL.jeepRed };

/** Small chrome horse ornament (rearing), facing +Z. */
function horse(b: ModelBuilder, scale: number, xf: { pos: [number, number, number] }) {
  const c = { color: PAL.chrome, jitter: 0 };
  b.at({ pos: xf.pos, scale }, () => {
    b.box(0.09, 0.11, 0.26, { ...c, r: 0.035 }, { pos: [0, 0.2, 0], rot: [-0.45, 0, 0] }); // body (rearing tilt)
    b.box(0.07, 0.16, 0.07, { ...c, r: 0.025 }, { pos: [0, 0.33, 0.11], rot: [0.35, 0, 0] }); // neck
    b.box(0.07, 0.07, 0.13, { ...c, r: 0.025 }, { pos: [0, 0.41, 0.17], rot: [0.5, 0, 0] }); // head
    b.box(0.02, 0.05, 0.03, { ...c, r: 0.008 }, { pos: [0.025, 0.46, 0.12] }); // ears
    b.box(0.02, 0.05, 0.03, { ...c, r: 0.008 }, { pos: [-0.025, 0.46, 0.12] });
    for (const x of [-0.03, 0.03]) {
      b.box(0.03, 0.16, 0.03, { ...c, r: 0.01 }, { pos: [x, 0.08, -0.09], rot: [0.2, 0, 0] }); // hind legs
      b.box(0.03, 0.13, 0.03, { ...c, r: 0.01 }, { pos: [x, 0.25, 0.16], rot: [1.1, 0, 0] }); // front legs raised
    }
    b.box(0.03, 0.14, 0.03, { ...c, r: 0.01 }, { pos: [0, 0.14, -0.16], rot: [-0.6, 0, 0] }); // tail
  });
}

export function buildJeepney(b: ModelBuilder, col: JeepneyColors = JEEP_RED) {
  const W = 2.0;
  const half = W / 2;
  const iron = { color: PAL.iron };
  const chrome = { color: PAL.chrome, jitter: 0.01 };
  const body = { color: col.body };

  // ----- Chassis & wheels -----
  b.box(1.6, 0.22, 5.9, { ...iron, r: 0.05 }, { pos: [0, 0.55, -0.1] });
  for (const [x, z] of [
    [-0.92, 1.95],
    [0.92, 1.95],
    [-0.92, -1.95],
    [0.92, -1.95],
  ] as const) {
    b.add(S.roundedCylinder(0.42, 0.3, 0.09, 18), { color: PAL.tire }, { pos: [x, 0.42, z], rot: [0, 0, Math.PI / 2] });
    b.add(S.roundedCylinder(0.2, 0.33, 0.04, 14), chrome, { pos: [x, 0.42, z], rot: [0, 0, Math.PI / 2] });
    b.add(S.sphere(0.07, 8, 6), { color: PAL.chromeDark }, { pos: [x * 1.17, 0.42, z] });
    b.add(S.torus(0.53, 0.07, 6, 14, Math.PI), body, { pos: [x * 1.02, 0.44, z], rot: [0, Math.PI / 2, 0] });
    b.box(0.3, 0.32, 0.03, { color: PAL.tire, r: 0.01 }, { pos: [x, 0.38, z - 0.62] }); // mud flap
  }

  // ----- Passenger body (hollow so you can climb in the back) -----
  const bodyZ0 = -3.05;
  const bodyZ1 = 1.0;
  const bodyLen = bodyZ1 - bodyZ0;
  const bodyMid = (bodyZ0 + bodyZ1) / 2;
  b.box(W, 0.1, bodyLen, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 0.72, bodyMid] }); // floor
  for (const s of [-1, 1]) {
    const x = s * (half - 0.05);
    b.box(0.1, 0.72, bodyLen, { ...body, r: 0.04 }, { pos: [x, 1.12, bodyMid] }); // side panel
    b.box(0.04, 0.09, bodyLen - 0.1, { color: col.accent, r: 0.015 }, { pos: [s * (half + 0.01), 1.3, bodyMid] });
    b.box(0.04, 0.06, bodyLen - 0.1, { color: col.stripe, r: 0.015 }, { pos: [s * (half + 0.01), 1.18, bodyMid] });
    b.box(0.03, 0.05, bodyLen - 0.2, { ...chrome, r: 0.015 }, { pos: [s * (half + 0.02), 0.88, bodyMid] });
    // Painted diamond accents along the side.
    for (let i = 0; i < 5; i++) {
      b.box(0.03, 0.14, 0.14, { color: i % 2 ? col.accent : PAL.offWhite, r: 0.02 }, { pos: [s * (half + 0.015), 1.03, bodyZ0 + 0.5 + i * 0.78], rot: [Math.PI / 4, 0, 0] });
    }
    // Window pillars.
    for (let i = 0; i <= 5; i++) {
      const z = bodyZ0 + 0.06 + (i / 5) * (bodyLen - 0.12);
      b.box(0.08, 0.72, 0.08, { color: col.accent, r: 0.025 }, { pos: [s * (half - 0.05), 1.84, z] });
    }
    // Bench with backrest.
    b.box(0.42, 0.1, bodyLen - 0.5, { color: PAL.jeepRedDark, r: 0.04 }, { pos: [s * (half - 0.32), 1.08, bodyMid - 0.15] });
    b.box(0.08, 0.32, bodyLen - 0.5, { color: PAL.jeepRedDark, r: 0.035 }, { pos: [s * (half - 0.14), 1.3, bodyMid - 0.15] });
    b.box(0.3, 0.3, bodyLen - 0.6, { color: PAL.narraDark, r: 0.03 }, { pos: [s * (half - 0.32), 0.88, bodyMid - 0.15] });
  }
  // Rear wall with open entrance + step + grab bars.
  for (const s of [-1, 1]) {
    b.box(0.55, 0.72, 0.1, { ...body, r: 0.04 }, { pos: [s * 0.72, 1.12, bodyZ0 + 0.05] });
    b.box(0.06, 0.06, 0.06, { color: PAL.jeepRed, mat: 'glow', jitter: 0 }, { pos: [s * 0.85, 1.32, bodyZ0 - 0.02] }); // tail light
    b.cyl(0.03, 1.2, { ...chrome, bevel: 0.01, radial: 8 }, { pos: [s * 0.42, 1.55, bodyZ0 + 0.02] }); // grab bar
  }
  b.box(0.85, 0.07, 0.35, { ...chrome, pattern: Pattern.stripes, r: 0.02 }, { pos: [0, 0.55, bodyZ0 - 0.15] });
  b.box(W + 0.04, 0.08, 0.12, { color: col.accent, r: 0.03 }, { pos: [0, 2.2, bodyZ0 + 0.02] });

  // ----- Roof + rack + cargo -----
  b.box(W + 0.14, 0.12, bodyLen + 0.8, { color: PAL.offWhite, r: 0.05 }, { pos: [0, 2.26, bodyMid + 0.35] });
  b.box(W + 0.16, 0.06, bodyLen + 0.82, { ...body, r: 0.02 }, { pos: [0, 2.18, bodyMid + 0.35] });
  for (const s of [-1, 1]) {
    b.box(0.05, 0.05, bodyLen - 0.4, { ...chrome, r: 0.02 }, { pos: [s * 0.88, 2.5, bodyMid] });
    for (let i = 0; i < 5; i++) b.box(0.04, 0.2, 0.04, { ...chrome, r: 0.015 }, { pos: [s * 0.88, 2.4, bodyZ0 + 0.4 + i * 0.8] });
  }
  for (let i = 0; i < 4; i++) b.box(1.8, 0.04, 0.05, { ...chrome, r: 0.015 }, { pos: [0, 2.5, bodyZ0 + 0.6 + i * 1.0] });
  b.add(S.blob(0.38, 1, 0.1, 3), { color: PAL.sand }, { pos: [-0.35, 2.55, -1.8], scale: [1.2, 0.6, 0.9] }); // rice sack
  b.add(S.blob(0.34, 1, 0.1, 5), { color: PAL.capizShade }, { pos: [0.3, 2.52, -2.2], scale: [1.1, 0.6, 1] });
  b.box(0.6, 0.35, 0.5, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.04 }, { pos: [0.25, 2.5, -0.8] }); // bayong crate

  // ----- Driver cabin -----
  b.box(W, 0.75, 0.1, { ...body, r: 0.04 }, { pos: [0, 1.1, bodyZ1] }); // partition
  for (const s of [-1, 1]) {
    b.box(0.1, 0.65, 0.7, { ...body, r: 0.04 }, { pos: [s * (half - 0.05), 1.05, 1.35] });
    b.box(0.08, 0.95, 0.08, { color: col.accent, r: 0.025 }, { pos: [s * (half - 0.05), 1.7, 1.72] }); // A pillar
  }
  b.box(1.7, 0.3, 0.25, { color: PAL.iron, r: 0.05 }, { pos: [0, 1.35, 1.6] }); // dashboard
  b.add(S.torus(0.17, 0.025, 6, 16), { color: PAL.tire }, { pos: [-0.45, 1.5, 1.42], rot: [-0.9, 0, 0] }); // steering
  b.box(0.6, 0.12, 0.45, { color: PAL.jeepRedDark, r: 0.05 }, { pos: [-0.45, 1.05, 1.22] }); // driver seat
  // Windshield (two panes) + frame + route sign.
  for (const s of [-1, 1]) {
    b.box(0.86, 0.6, 0.04, { color: PAL.glass, mat: 'glass', r: 0.01, jitter: 0 }, { pos: [s * 0.47, 1.85, 1.75], rot: [-0.12, 0, 0] });
  }
  b.box(0.06, 0.66, 0.06, { ...chrome, r: 0.02 }, { pos: [0, 1.85, 1.76], rot: [-0.12, 0, 0] });
  b.box(1.7, 0.32, 0.07, { color: PAL.offWhite, r: 0.03 }, { pos: [0, 2.42, 1.86] });
  b.box(1.74, 0.05, 0.08, { color: col.stripe, r: 0.015 }, { pos: [0, 2.27, 1.86] });
  for (let i = 0; i < 9; i++) {
    const w = 0.08 + (i % 3) * 0.03;
    b.box(w, 0.13, 0.02, { color: i < 4 ? PAL.jeepRed : PAL.jeepBlue, r: 0.01, jitter: 0 }, { pos: [-0.68 + i * 0.165, 2.43, 1.9] });
  }

  // ----- Chrome hood, grille, lights, ornaments -----
  b.box(1.72, 0.55, 1.4, { ...chrome, r: 0.14 }, { pos: [0, 1.12, 2.45] });
  b.box(1.76, 0.08, 1.42, { color: col.body, r: 0.03 }, { pos: [0, 0.88, 2.45] });
  b.box(1.25, 0.4, 0.06, { color: PAL.chromeDark, r: 0.03 }, { pos: [0, 1.1, 3.16] });
  for (let i = 0; i < 9; i++) b.box(0.04, 0.38, 0.05, { ...chrome, r: 0.015 }, { pos: [-0.5 + i * 0.125, 1.1, 3.19] });
  for (const s of [-1, 1]) {
    b.add(S.roundedCylinder(0.15, 0.08, 0.03, 14), { color: PAL.glowWarm, mat: 'glow', jitter: 0 }, { pos: [s * 0.68, 1.12, 3.16], rot: [Math.PI / 2, 0, 0] });
    b.add(S.torus(0.16, 0.035, 6, 16), chrome, { pos: [s * 0.68, 1.12, 3.18] });
    b.box(0.12, 0.08, 0.05, { color: PAL.sunset, mat: 'glow', jitter: 0 }, { pos: [s * 0.78, 0.86, 3.2] }); // signal
    // Side mirror on a stalk.
    b.cyl(0.02, 0.5, { ...chrome, bevel: 0.005, radial: 6 }, { pos: [s * 1.1, 1.55, 2.0], rot: [0, 0, s * 0.6] });
    b.box(0.08, 0.2, 0.14, { ...chrome, r: 0.03 }, { pos: [s * 1.25, 1.78, 2.0] });
    // Antenna with a tiny pennant.
    b.cyl(0.012, 0.9, { ...chrome, bevel: 0.004, radial: 6 }, { pos: [s * 0.82, 1.82, 2.95] });
    b.box(0.01, 0.12, 0.2, { color: s < 0 ? PAL.jeepYellow : PAL.jeepRed, r: 0.005, sway: 0.6, collide: false }, { pos: [s * 0.82, 2.18, 2.85] });
  }
  b.box(2.05, 0.18, 0.22, { ...chrome, r: 0.07 }, { pos: [0, 0.72, 3.22] }); // bumper
  b.box(0.5, 0.14, 0.03, { color: PAL.jeepYellow, r: 0.02 }, { pos: [0, 0.72, 3.34] }); // plate
  horse(b, 1.0, { pos: [0, 1.38, 2.6] });
  horse(b, 0.7, { pos: [0.55, 1.38, 2.7] });
  horse(b, 0.7, { pos: [-0.55, 1.38, 2.7] });
}

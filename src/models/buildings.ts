/**
 * Buildings: sari-sari store, bahay kubo (nipa hut) and the plaza gazebo.
 * Each faces +Z with its base at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { FESTIVE, PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { buildStool, buildCandyJar } from './props';

/** Corner sari-sari store with a grilled window, hanging snack strips and candy jars. */
export function buildSariSari(b: ModelBuilder, wall = 0x8fd6c2) {
  const W = 4.2;
  const D = 3.2;
  const H = 2.7;
  const t = 0.16;
  b.block(W + 0.4, 0.22, D + 0.6, { color: PAL.stoneDark, r: 0.05 }, [0, 0, 0.1]); // slab
  const y0 = 0.22;
  b.block(W, H, t, { color: wall, r: 0.04 }, [0, y0, -D / 2 + t / 2]); // back
  for (const s of [-1, 1]) b.block(t, H, D, { color: wall, r: 0.04 }, [s * (W / 2 - t / 2), y0, 0]); // sides
  // Front: counter wall, pillars and header leave a big serving window.
  const fz = D / 2 - t / 2;
  b.block(W, 1.0, t, { color: wall, r: 0.04 }, [0, y0, fz]);
  b.block(W, 0.5, t, { color: wall, r: 0.04 }, [0, y0 + H - 0.5, fz]);
  for (const s of [-1, 1]) b.block(0.35, H, t + 0.02, { color: PAL.offWhite, r: 0.04 }, [s * (W / 2 - 0.175), y0, fz]);
  b.block(W - 0.6, 0.08, 0.5, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, [0, y0 + 1.0, fz + 0.1]); // counter
  // Iron grille.
  for (let i = 0; i < 12; i++) {
    b.box(0.04, 1.2, 0.04, { color: PAL.iron, r: 0.01, jitter: 0 }, { pos: [-1.6 + i * 0.29, y0 + 1.68, fz + 0.12] });
  }
  b.box(W - 0.7, 0.05, 0.05, { color: PAL.iron, r: 0.01 }, { pos: [0, y0 + 2.18, fz + 0.12] });
  b.box(0.7, 0.45, 0.04, { color: PAL.iron, r: 0.01 }, { pos: [0, y0 + 1.33, fz + 0.12] });
  // Hanging snack strips (sachets).
  for (let s = 0; s < 4; s++) {
    for (let k = 0; k < 5; k++) {
      b.box(0.18, 0.12, 0.02, { color: FESTIVE[(s + k) % FESTIVE.length], r: 0.01, sway: 0.25 + k * 0.08, collide: false }, {
        pos: [-1.45 + s * 0.28, y0 + 2.08 - k * 0.14, fz + 0.18],
      });
    }
  }
  // Candy jars on the counter.
  b.at({ pos: [0.6, y0 + 1.08, fz + 0.15] }, () => {
    for (let i = 0; i < 4; i++) b.at({ pos: [i * 0.3, 0, 0] }, () => buildCandyJar(b, FESTIVE[i]));
  });
  // Corrugated roof with front awning on posts.
  b.box(W + 0.9, 0.08, D + 2.0, { color: 0xb8c7d6, pattern: Pattern.stripes, r: 0.02 }, { pos: [0, y0 + H + 0.25, 0.7], rot: [0.12, 0, 0] });
  b.box(W + 0.92, 0.1, 0.12, { color: PAL.jeepRed, r: 0.03 }, { pos: [0, y0 + H + 0.05, D / 2 + 1.7] });
  for (const s of [-1, 1]) b.cyl(0.07, H + 0.05, { color: PAL.narra, bevel: 0.02, radial: 8 }, { pos: [s * (W / 2 + 0.25), y0 + (H + 0.05) / 2, D / 2 + 1.6] });
  // Sign board with painted "lettering".
  b.box(W - 0.2, 0.55, 0.08, { color: PAL.jeepYellow, r: 0.04 }, { pos: [0, y0 + H + 0.65, D / 2 + 1.75], rot: [0.12, 0, 0] });
  for (let i = 0; i < 10; i++) {
    b.box(0.16 + (i % 3) * 0.05, 0.22, 0.03, { color: i < 5 ? PAL.jeepRed : PAL.jeepBlue, r: 0.015, jitter: 0 }, { pos: [-1.55 + i * 0.34, y0 + H + 0.65, D / 2 + 1.81], rot: [0.12, 0, 0] });
  }
  // Side door.
  b.block(0.06, 2.0, 0.9, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.02 }, [W / 2 + 0.01, y0, -0.3]);
  // Stools in front + crate of bottles.
  b.at({ pos: [-1.2, y0, D / 2 + 0.9] }, () => buildStool(b, PAL.plasticRed));
  b.at({ pos: [-0.4, y0, D / 2 + 1.1] }, () => buildStool(b, PAL.plasticBlue));
  b.block(0.6, 0.35, 0.45, { color: PAL.plasticGreen, r: 0.04 }, [1.4, y0, D / 2 + 0.9]);
  for (let i = 0; i < 6; i++) {
    b.cyl(0.05, 0.3, { color: 0x6d3b1f, bevel: 0.02, radial: 8 }, { pos: [1.2 + (i % 3) * 0.2, y0 + 0.45, D / 2 + 0.8 + Math.floor(i / 3) * 0.2] });
  }
}

/** Bahay kubo on bamboo stilts with sawali walls, thatched roof and a ladder. */
export function buildNipaHut(b: ModelBuilder) {
  const W = 3.4;
  const D = 3.0;
  const floorY = 1.2;
  for (const x of [-1, 0, 1]) {
    for (const z of [-1, 1]) {
      b.cyl(0.1, floorY + 2.2, { color: PAL.bamboo, bevel: 0.03, radial: 8 }, { pos: [x * (W / 2 - 0.15), (floorY + 2.2) / 2, z * (D / 2 - 0.15)] });
    }
  }
  b.block(W + 0.3, 0.14, D + 0.3, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.04 }, [0, floorY, 0]);
  const y0 = floorY + 0.14;
  const wh = 1.9;
  b.block(W, wh, 0.1, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [0, y0, -D / 2 + 0.05]);
  for (const s of [-1, 1]) {
    // Side walls with a window opening.
    b.block(0.1, 0.8, D, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [s * (W / 2 - 0.05), y0, 0]);
    b.block(0.1, 0.4, D, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [s * (W / 2 - 0.05), y0 + wh - 0.4, 0]);
    for (const z of [-1, 1]) b.block(0.1, 0.72, 0.7, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [s * (W / 2 - 0.05), y0 + 0.8, z * (D / 2 - 0.35)]);
    // Propped awning (tukod).
    b.box(0.06, 0.8, D - 1.3, { color: PAL.thatch, pattern: Pattern.thatch, r: 0.02 }, { pos: [s * (W / 2 + 0.3), y0 + 1.55, 0], rot: [0, 0, s * -0.9] });
    b.cyl(0.025, 0.85, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [s * (W / 2 + 0.33), y0 + 1.1, 0], rot: [0, 0, s * 0.5] });
  }
  // Front wall with a doorway.
  for (const s of [-1, 1]) b.block(1.2, wh, 0.1, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [s * (W / 2 - 0.6), y0, D / 2 - 0.05]);
  b.block(1.0, 0.35, 0.1, { color: PAL.bamboo, pattern: Pattern.weave, r: 0.03 }, [0, y0 + wh - 0.35, D / 2 - 0.05]);
  // Steep thatched hip roof.
  b.add(S.hipRoof(W + 1.4, D + 1.4, 2.2), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, y0 + wh - 0.05, 0] });
  b.add(S.hipRoof(W + 1.5, D + 1.5, 0.3), { color: PAL.thatchDark, pattern: Pattern.thatch }, { pos: [0, y0 + wh - 0.12, 0] });
  b.box(0.5, 0.2, D * 0.4, { color: PAL.thatchDark, r: 0.05 }, { pos: [0, y0 + wh + 2.05, 0] });
  // Ladder.
  b.at({ pos: [0, 0, D / 2 + 0.55], rot: [-0.35, 0, 0] }, () => {
    for (const s of [-1, 1]) b.cyl(0.05, 1.6, { color: PAL.bamboo, bevel: 0.02, radial: 6 }, { pos: [s * 0.32, 0.8, 0] });
    for (let i = 0; i < 5; i++) b.cyl(0.035, 0.7, { color: PAL.bamboo, bevel: 0.01, radial: 6 }, { pos: [0, 0.15 + i * 0.3, 0], rot: [0, 0, Math.PI / 2] });
  });
}

/** Octagonal plaza gazebo with railings, steps and a tiled roof. */
export function buildGazebo(b: ModelBuilder, R = 3.2) {
  const sides = 8;
  const platH = 0.55;
  b.add(S.cylinder(R + 0.3, R + 0.4, platH, sides), { color: PAL.stone, pattern: Pattern.brick }, { pos: [0, platH / 2, 0], rot: [0, Math.PI / sides, 0] });
  b.add(S.cylinder(R + 0.2, R + 0.2, 0.08, sides), { color: PAL.narra, pattern: Pattern.planks }, { pos: [0, platH + 0.04, 0], rot: [0, Math.PI / sides, 0] });
  const seg = 2 * R * Math.tan(Math.PI / sides);
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
    const px = Math.sin(a) * R;
    const pz = Math.cos(a) * R;
    b.add(S.roundedCylinder(0.14, 2.8, 0.04, 10), { color: PAL.offWhite }, { pos: [px, platH + 1.4, pz] });
    b.box(0.4, 0.2, 0.4, { color: PAL.offWhite, r: 0.05 }, { pos: [px, platH + 0.1, pz] });
    // Railing on all faces except the entrance (face 0, toward +Z).
    const fa = a + Math.PI / sides;
    if (i !== sides - 1) {
      b.at({ pos: [Math.sin(fa) * R * 0.93, platH, Math.cos(fa) * R * 0.93], rot: [0, fa, 0] }, () => {
        b.box(seg - 0.25, 0.1, 0.12, { color: PAL.narra, r: 0.03 }, { pos: [0, 0.85, 0] });
        for (let k = 0; k < 5; k++) b.box(0.06, 0.8, 0.06, { color: PAL.narraDark, r: 0.02 }, { pos: [-seg / 2 + 0.35 + k * ((seg - 0.7) / 4), 0.4, 0] });
      });
    }
  }
  // Steps at the entrance (+Z).
  b.stairs(1.6, platH / 3, 0.35, 3, { color: PAL.stone }, { pos: [0, 0, R + 1.25], rot: [0, Math.PI, 0] });
  // Roof.
  b.add(S.cylinder(R + 0.55, R + 0.55, 0.2, sides), { color: PAL.offWhite }, { pos: [0, platH + 2.9, 0], rot: [0, Math.PI / sides, 0] });
  b.add(S.cone(R + 0.9, 2.2, sides), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, platH + 4.1, 0], rot: [0, Math.PI / sides, 0] });
  b.add(S.roundedCylinder(0.1, 0.6, 0.03, 8), { color: PAL.jeepYellow }, { pos: [0, platH + 5.4, 0] });
  b.add(S.sphere(0.16, 10, 8), { color: PAL.jeepYellow }, { pos: [0, platH + 5.75, 0] });
}

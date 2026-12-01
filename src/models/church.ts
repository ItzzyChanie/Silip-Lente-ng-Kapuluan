/**
 * Simbahan: a baroque-style stone church with arched doorway, rose window,
 * pilasters, a stepped pediment, and a separate bell tower. Front faces +Z.
 */
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

export function buildChurch(b: ModelBuilder) {
  const W = 14;
  const D = 18;
  const H = 9;
  const stone = { color: PAL.stone, pattern: Pattern.brick } as const;
  const trim = { color: PAL.offWhite } as const;

  // Plinth + front steps.
  b.box(W + 2, 0.6, D + 2, { color: PAL.stoneDark, r: 0.08 }, { pos: [0, 0.3, 0] });
  b.stairs(8, 0.2, 0.5, 3, { color: PAL.stoneDark }, { pos: [0, 0, D / 2 + 2.5], rot: [0, Math.PI, 0] });

  // Nave walls (side + back), front façade with arched doorway.
  for (const s of [-1, 1]) {
    b.box(1, H, D, { ...stone, r: 0.1 }, { pos: [s * (W / 2 - 0.5), 0.6 + H / 2, 0] });
    // Buttresses + tall arched windows along the sides.
    for (let i = 0; i < 4; i++) {
      const z = -D / 2 + 2.5 + i * 4.2;
      b.box(0.8, H - 1, 1, { color: PAL.stoneDark, pattern: Pattern.brick, r: 0.1 }, { pos: [s * (W / 2 + 0.2), 0.6 + (H - 1) / 2, z] });
      b.add(S.archWall(1.6, 3.2, 0.2, 1.1, 2.8), { color: PAL.glass, mat: 'glass', jitter: 0 }, { pos: [s * (W / 2 + 0.02), 3.2, z + 2.1], rot: [0, Math.PI / 2, 0] });
    }
  }
  b.box(W, H, 1, { ...stone, r: 0.1 }, { pos: [0, 0.6 + H / 2, -D / 2 + 0.5] });
  b.add(S.archWall(W, H, 1.2, 3.2, 5), { ...stone }, { pos: [0, 0.6, D / 2 - 0.6] });
  // Wooden double doors (slightly ajar look) + door arch trim.
  for (const s of [-1, 1]) b.box(1.5, 3.4, 0.15, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.04 }, { pos: [s * 0.78, 0.6 + 1.7, D / 2 - 1.1] });
  b.add(S.arch(4, 5.4, 0.5, 0.4), { ...trim }, { pos: [0, 0.6, D / 2 + 0.05] });
  // Pilasters on the façade.
  for (const x of [-6.2, -3.4, 3.4, 6.2]) {
    b.box(0.8, H + 0.6, 0.5, { ...trim, r: 0.08 }, { pos: [x, 0.6 + (H + 0.6) / 2, D / 2 + 0.05] });
    b.box(1.1, 0.4, 0.8, { ...trim, r: 0.08 }, { pos: [x, 0.6 + H + 0.8, D / 2 + 0.05] });
  }
  // Cornice band.
  b.box(W + 0.8, 0.5, 0.8, { ...trim, r: 0.1 }, { pos: [0, 0.6 + H, D / 2 + 0.1] });
  // Stepped pediment with rose window + cross.
  b.box(10, 2.2, 1, { ...stone, r: 0.1 }, { pos: [0, 0.6 + H + 1.3, D / 2 - 0.5] });
  b.box(6, 1.6, 1, { ...stone, r: 0.1 }, { pos: [0, 0.6 + H + 3.2, D / 2 - 0.5] });
  b.add(S.prism(3.6, 1.4, 1), { ...stone }, { pos: [0, 0.6 + H + 4, D / 2 - 0.5] });
  b.add(S.roundedCylinder(1.0, 0.3, 0.06, 20), { ...trim }, { pos: [0, 0.6 + H + 1.4, D / 2 + 0.05], rot: [Math.PI / 2, 0, 0] });
  b.add(S.roundedCylinder(0.8, 0.32, 0.04, 20), { color: PAL.glass, mat: 'glass', jitter: 0 }, { pos: [0, 0.6 + H + 1.4, D / 2 + 0.06], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(0.08, 0.75, 0.05, { ...trim, r: 0.02 }, { pos: [Math.cos(a) * 0.38, 0.6 + H + 1.4 + Math.sin(a) * 0.38, D / 2 + 0.24], rot: [0, 0, a + Math.PI / 2] });
  }
  b.box(0.22, 1.2, 0.22, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, 0.6 + H + 5.9, D / 2 - 0.5] });
  b.box(0.7, 0.22, 0.22, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, 0.6 + H + 6.1, D / 2 - 0.5] });

  // Roof.
  closedGable(b, W + 1.6, D + 0.2, 4.2, { color: PAL.roofTile, pattern: Pattern.tiles }, stone.color, { pos: [0, 0.6 + H, -0.4] }, { thick: 0.4 });

  // Bell tower (campanario) to the right.
  b.at({ pos: [W / 2 + 3.6, 0, D / 2 - 4] }, () => {
    const tiers = [
      { w: 4.6, h: 7 },
      { w: 3.8, h: 4.2 },
      { w: 3.0, h: 3.2 },
    ];
    let y = 0;
    tiers.forEach((t, i) => {
      b.box(t.w, t.h, t.w, { ...stone, r: 0.12 }, { pos: [0, y + t.h / 2, 0] });
      b.box(t.w + 0.5, 0.35, t.w + 0.5, { ...trim, r: 0.08 }, { pos: [0, y + t.h, 0] });
      if (i > 0) {
        // Arched belfry openings (dark recess) on each side with a bell.
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          b.add(S.archWall(t.w * 0.55, t.h * 0.7, 0.12, t.w * 0.4, t.h * 0.6), { color: PAL.stoneDark }, {
            pos: [Math.sin(a) * (t.w / 2 + 0.02), y + 0.3, Math.cos(a) * (t.w / 2 + 0.02)],
            rot: [0, a, 0],
          });
        }
        b.add(S.cone(0.5, 0.8, 12), { color: 0xc9a24a }, { pos: [0, y + t.h * 0.55, 0] });
      }
      y += t.h + 0.35;
    });
    b.add(S.hipRoof(3.2, 3.2, 2.6), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, y, 0] });
    b.box(0.2, 1.2, 0.2, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, y + 3.1, 0] });
    b.box(0.7, 0.2, 0.2, { color: PAL.jeepYellow, r: 0.05 }, { pos: [0, y + 3.3, 0] });
  });

  // Churchyard: two candle stands by the steps.
  for (const s of [-1, 1]) {
    b.box(0.5, 1.1, 0.5, { color: PAL.stoneDark, r: 0.06 }, { pos: [s * 5, 1.15, D / 2 + 2.8] });
    b.box(0.3, 0.25, 0.3, { color: PAL.glowWarm, mat: 'glow', r: 0.05, jitter: 0, collide: false }, { pos: [s * 5, 1.85, D / 2 + 2.8] });
  }
}

/** Approximate footprint for level layout/collision planning. */
export const CHURCH_SIZE = new THREE.Vector3(22, 22, 22);

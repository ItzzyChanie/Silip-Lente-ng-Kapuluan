/**
 * Tiered plaza fountain: octagonal tiled basin, stone pedestal, two bowls and a
 * capiz-flower finial. Water surfaces use the animated water material.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

export function buildFountain(b: ModelBuilder, R = 3) {
  const sides = 8;
  const seg = 2 * R * Math.tan(Math.PI / sides);
  const wallH = 0.65;
  // Basin floor.
  b.add(S.cylinder(R, R, 0.3, sides), { color: PAL.stoneDark }, { pos: [0, 0.15, 0], rot: [0, Math.PI / sides, 0] });
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    b.at({ pos: [Math.sin(a) * R, 0, Math.cos(a) * R], rot: [0, a, 0] }, () => {
      b.box(seg + 0.12, wallH, 0.4, { color: PAL.stone, pattern: Pattern.brick, r: 0.06 }, { pos: [0, wallH / 2, 0] });
      b.box(seg + 0.2, 0.12, 0.55, { color: PAL.offWhite, r: 0.05 }, { pos: [0, wallH + 0.06, 0] }); // rim cap
      b.box(seg * 0.7, 0.16, 0.03, { color: i % 2 ? PAL.jeepBlue : PAL.teal, r: 0.02 }, { pos: [0, wallH * 0.55, 0.21] }); // tile band
    });
  }
  // Water in the basin (foam toward the rim).
  b.add(S.ringedDisc(R - 0.15, 0.05, 8, 32), { color: PAL.water, mat: 'water', swayFn: (x, _y, z) => Math.pow(Math.min(1, Math.hypot(x, z) / (R - 0.15)), 5) }, { pos: [0, 0.5, 0] });

  // Pedestal and bowls.
  b.add(S.roundedCylinder(0.45, 0.4, 0.08, 16), { color: PAL.stone }, { pos: [0, 0.5, 0] });
  b.add(S.roundedCylinder(0.28, 1.3, 0.06, 14), { color: PAL.stone, pattern: Pattern.brick }, { pos: [0, 1.2, 0] });
  b.add(S.roundedCylinder(1.35, 0.28, 0.12, 20), { color: PAL.offWhite }, { pos: [0, 1.9, 0] });
  b.add(S.ringedDisc(1.18, 0.04, 5, 24), { color: PAL.water, mat: 'water', swayFn: (x, _y, z) => Math.pow(Math.min(1, Math.hypot(x, z) / 1.18), 4) }, { pos: [0, 2.04, 0] });
  b.add(S.roundedCylinder(0.2, 0.9, 0.05, 12), { color: PAL.stone }, { pos: [0, 2.45, 0] });
  b.add(S.roundedCylinder(0.7, 0.2, 0.08, 18), { color: PAL.offWhite }, { pos: [0, 2.95, 0] });
  b.add(S.ringedDisc(0.58, 0.03, 4, 20), { color: PAL.water, mat: 'water', swayFn: (x, _y, z) => Math.pow(Math.min(1, Math.hypot(x, z) / 0.58), 3) }, { pos: [0, 3.05, 0] });
  // Capiz flower finial.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box(0.16, 0.03, 0.34, { color: PAL.capiz, r: 0.012 }, { pos: [Math.sin(a) * 0.14, 3.32, Math.cos(a) * 0.14], rot: [-0.6, a, 0] });
  }
  b.add(S.sphere(0.09, 10, 8), { color: PAL.jeepYellow }, { pos: [0, 3.36, 0] });
}

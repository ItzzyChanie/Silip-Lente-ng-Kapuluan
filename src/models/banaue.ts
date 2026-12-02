/**
 * Banaue / Ifugao: the bale (house on four posts with rat-guard discs, a
 * steep pyramid thatch roof and a ladder), a bulul (rice-guardian figure),
 * a waterfall, and the broken stumps of a hanging bridge.
 * Front faces +Z unless noted; ground at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

const WOOD = 0x5e3a24;
const WOOD_LIGHT = 0x7a5232;

/** Ifugao bale: posts with round rat guards, a boxy wooden room, tall thatch pyramid. */
export function buildBale(b: ModelBuilder, seed = 1) {
  const h = 1.8 + (seed % 3) * 0.2;
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]] as const) {
    b.cyl(0.16, h, { color: WOOD, bevel: 0.03, radial: 8 }, { pos: [x, h / 2, z] });
    b.add(S.roundedCylinder(0.42, 0.08, 0.02, 14), { color: WOOD_LIGHT }, { pos: [x, h * 0.72, z] }); // rat guard
  }
  b.box(3.4, 1.8, 3.4, { color: WOOD, pattern: Pattern.planks, r: 0.06 }, { pos: [0, h + 0.9, 0] });
  b.box(3.7, 0.18, 3.7, { color: WOOD_LIGHT, r: 0.04 }, { pos: [0, h + 0.05, 0] });
  b.add(S.hipRoof(5.6, 5.6, 4.6), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, h + 1.6, 0] });
  b.box(0.9, 1.1, 0.08, { color: 0x2a1a12, r: 0.02 }, { pos: [0, h + 0.9, 1.72] });
  // Ladder.
  for (const x of [-0.3, 0.3]) b.box(0.08, h + 0.4, 0.08, { color: WOOD_LIGHT, r: 0.01 }, { pos: [x, h / 2, 2.2], rot: [-0.25, 0, 0] });
  for (let i = 1; i < 5; i++) b.box(0.6, 0.06, 0.08, { color: WOOD_LIGHT, r: 0, collide: false }, { pos: [0, (h * i) / 5, 2.2 + (h / 2 - (h * i) / 5) * 0.25] });
}

/** Bulul: a squatting carved rice-guardian figure on a little base. */
export function buildBulul(b: ModelBuilder) {
  const c = { color: 0x6a4428, r: 0.05 };
  b.box(0.5, 0.12, 0.5, { color: 0x4a3020, r: 0.03 }, { pos: [0, 0.06, 0] });
  b.box(0.36, 0.5, 0.3, c, { pos: [0, 0.45, 0] });
  b.box(0.3, 0.3, 0.3, c, { pos: [0, 0.85, 0] });
  for (const s of [-1, 1]) {
    b.box(0.12, 0.3, 0.3, c, { pos: [s * 0.14, 0.27, 0.12] }); // knees up
    b.box(0.08, 0.28, 0.08, c, { pos: [s * 0.2, 0.55, 0.16], rot: [0.4, 0, 0] }); // arms on knees
  }
}

/**
 * A waterfall: a sheet of falling water h tall, w wide, faces +Z. With `splash`, a round foaming
 * splash pool sits at its foot (on dry ground); without it, the fall drops into an existing pool.
 */
export function buildWaterfall(b: ModelBuilder, w = 4, h = 12, splash = true) {
  b.box(w, h, 0.25, { color: PAL.water, mat: 'water', r: 0, collide: false, swayFn: (_x, y) => (y < 1.2 ? 1 : 0.55) }, { pos: [0, h / 2, 0] });
  const r = w / 2 + 1.6;
  if (splash) b.add(S.cylinder(r, r, 0.06, 24), { color: PAL.water, mat: 'water', collide: false, swayFn: (x, _y, z) => Math.max(0, 1 - Math.hypot(x, z) / r) * 0.9 + 0.1 }, { pos: [0, 0.04, r * 0.75] });
  for (let i = 0; i < 6; i++) b.add(S.blob(0.6 + (i % 3) * 0.3, 1, 0.3, i), { color: 0x6a6a64 }, { pos: [-w / 2 - 1 + (i % 3) * (w / 2 + 1), 0.2, 3.6 + Math.floor(i / 3) * 0.8] });
}

/** What's left of a hanging bridge: the two anchor posts and dangling planks (along −Z, len). */
export function buildBrokenHangingBridge(b: ModelBuilder, len = 20, w = 1.8) {
  for (const z of [0, -len])
    for (const s of [-1, 1]) b.box(0.28, 1.8, 0.28, { color: WOOD, r: 0.05 }, { pos: [s * (w / 2 + 0.15), 0.9, z] });
  for (let i = 0; i < 4; i++) b.box(w * 0.8, 0.08, 0.4, { color: PAL.bamboo, r: 0.02, collide: false }, { pos: [0, -0.6 - i * 0.55, -0.3 - i * 0.2], rot: [1.2, 0, 0] });
  for (let i = 0; i < 3; i++) b.box(w * 0.8, 0.08, 0.4, { color: PAL.narra, r: 0.02, collide: false }, { pos: [0, -0.6 - i * 0.55, -len + 0.3 + i * 0.2], rot: [-1.2, 0, 0] });
}

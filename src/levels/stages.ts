import { buildGarita } from '@/models/colonial';
/**
 * Staged scenes for posters / postcards / Lola's old photos. Each stage is built
 * in its own coordinate space and only ever captured, never added to a level.
 */
import { Pattern } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { buildFootbridge, buildGround } from '@/models/structures';
import { buildDrawbridge, buildStoneBridge } from '@/models/heritage';
import { buildBush, buildPalm } from '@/models/nature';
import type { LevelBuilder } from './spawn';

/** "Tulay sa Lawa": a stone footbridge across a pond, shot from the near bank. */
export function stageBridgeOverPond(L: LevelBuilder) {
  const pond = { x0: 2, x1: 14, z0: -7, z1: 7 };
  L.spawn('ground', (b) => buildGround(b, -20, 60, -40, 40, pond));
  L.spawn('pond', (b) => {
    b.box(12, 1, 14, { color: PAL.sand, r: 0.02 }, { pos: [8, -2.3, 0] });
    b.add(S.slab(12, 0.1, 14, 12, 14), {
      color: PAL.water,
      mat: 'water',
      swayFn: (x, _y, z) => Math.max(1 - Math.min(6 - Math.abs(x), 7 - Math.abs(z)) / 1.6, 0),
    }, { pos: [8, -0.45, 0] });
  });
  L.spawn('footbridge', (b) => buildFootbridge(b, 16, 2.6, 0.15), { pos: [0, 0, 0] }, { tags: ['has_bridge'] });
  L.spawn('palm', (b) => buildPalm(b, 7, 3), { pos: [20, 0, -5] }, { tags: ['tree', 'palm'] });
  L.spawn('palm', (b) => buildPalm(b, 6, 5), { pos: [22, 0, 6] }, { tags: ['tree', 'palm'] });
  L.spawn('bush', (b) => buildBush(b, 1.2, PAL.pink, 4), { pos: [17, 0, 3] });
}

/** "Ang Lumang Tulay": a wooden drawbridge over a moat (Intramuros poster). */
export function stageDrawbridge(L: LevelBuilder) {
  L.spawn('ground', (b) => buildGround(b, -30, 30, -40, 30, { x0: -30, x1: 30, z0: -12, z1: -2 }));
  L.spawn('moat', (b) => {
    b.box(60, 1, 10, { color: PAL.rockDark, r: 0.02 }, { pos: [0, -4.5, -7] });
    b.add(S.slab(60, 0.1, 10, 30, 10), { color: PAL.water, mat: 'water', swayFn: (_x, _y, z) => Math.max(1 - (5 - Math.abs(z)) / 1.5, 0) }, { pos: [0, -1.2, -7] });
  });
  L.spawn('drawbridge', (b) => buildDrawbridge(b, 14, 3.2), {}, { tags: ['drawbridge', 'has_bridge'] });
}

/** Lola's old photo: the stone bridge of Vigan when it was still whole (sepia). */
export function stageOldBridge(L: LevelBuilder) {
  L.spawn('ground', (b) => buildGround(b, -30, 30, -40, 30, { x0: -30, x1: 30, z0: -13, z1: -1 }));
  L.spawn('river', (b) => {
    b.box(60, 1, 12, { color: PAL.sand, r: 0.02 }, { pos: [0, -4.5, -7] });
    b.add(S.slab(60, 0.1, 12, 30, 12), { color: PAL.water, mat: 'water', swayFn: (_x, _y, z) => Math.max(1 - (6 - Math.abs(z)) / 1.5, 0) }, { pos: [0, -1.0, -7] });
  });
  L.spawn('old-bridge', (b) => buildStoneBridge(b, 14, 4), {}, { tags: ['old_bridge', 'has_bridge'] });
  L.spawn('lamp', (b) => b.box(0.3, 3, 0.3, { color: PAL.iron, r: 0.05 }, { pos: [2.4, 1.5, -0.5] }));
}

/** An old photograph of a garita (sentry box) on the wall walk, before it crumbled. */
export function stageGarita(L: LevelBuilder) {
  L.spawn('walkway', (b) => b.box(8, 0.3, 10, { color: 0xb8a47e, pattern: Pattern.cobble, r: 0.02 }, { pos: [0, -0.15, -3] }));
  L.spawn('garita', (b) => buildGarita(b), { pos: [0, 0, -5] }, { tags: ['garita'] });
}

/** "Ang Tulay ng Fuerte": the drawbridge over Fort Santiago's moat (staged where it stood). */
export function stageFortBridge(L: LevelBuilder) {
  L.spawn('fort-bridge', (b) => buildDrawbridge(b, 9.6, 3.4), { pos: [-65, 0, -89.4] }, { tags: ['drawbridge', 'has_bridge', 'bridge'] });
}

/** The Puerta Real tower stair, staged facing the same way as the bastion gap. */
export function stageTowerStairs(L: LevelBuilder) {
  L.spawn('tower-stairs', (b) => b.stairs(3, 9 / 26, 0.4, 26, { color: 0xb8a47e, pattern: Pattern.cobble }), { pos: [0, 0, 0], rot: [0, Math.PI, 0] }, { tags: ['stairs', 'escalera'] });
}

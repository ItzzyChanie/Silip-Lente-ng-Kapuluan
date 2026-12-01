/**
 * Seated people baked into vehicle models (drivers, passengers, cocheros,
 * boatmen): blocky figures matching the avatar style, merged into the
 * vehicle's own mesh so a full jeepney costs no extra draw calls.
 * Origin = the seat surface under the hips; the figure faces +Z.
 */
import type { ModelBuilder } from '@/art/builder';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';

export type SeatPose = 'wheel' | 'handlebar' | 'reins' | 'lap' | 'paddle' | 'hang';

export interface FigureLook {
  skin: number;
  hair: number;
  shirt: number;
  pants: number;
  hat?: 'none' | 'cap' | 'salakot';
  hatColor?: number;
}

const SKINS = [0xc98e62, 0xb57a50, 0xe0a878, 0x9a6440, 0xd49a6c];
const SHIRTS = [0xffffff, 0xe23b3b, 0x2f6fdb, 0xffc93c, 0x2bb673, 0xff8a3d, 0xb87aff, 0x2b2b30, 0xf4ead2, 0x7cc0e8];
const PANTS = [0x2a3a5a, 0x3a3a40, 0x6a5a3a, 0x2a2a30, 0x4a6a8a];
const HAIRS = [0x1f1410, 0x2a1a12, 0x3a2a1a, 0x8a8a8a];

/** A deterministic random look (varied passengers). */
export function lookFor(seed: number): FigureLook {
  const r = (k: number) => Math.abs(Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  return {
    skin: SKINS[Math.floor(r(1) * SKINS.length)],
    hair: HAIRS[Math.floor(r(2) * HAIRS.length)],
    shirt: SHIRTS[Math.floor(r(3) * SHIRTS.length)],
    pants: PANTS[Math.floor(r(4) * PANTS.length)],
    hat: r(5) < 0.25 ? 'cap' : 'none',
    hatColor: SHIRTS[Math.floor(r(6) * SHIRTS.length)],
  };
}

export const DRIVER_LOOK: FigureLook = { skin: 0xb57a50, hair: 0x1f1410, shirt: 0xffffff, pants: 0x3a3a40, hat: 'cap', hatColor: PAL.jeepRed };

/** A seated figure (~1.25 m tall seated, matching the avatar's scale). */
export function buildSeatedFigure(b: ModelBuilder, look: FigureLook, pose: SeatPose = 'lap') {
  const o = { collide: false as const, jitter: 0 };
  // Hips + thighs (forward) + shins (down) + shoes.
  b.box(0.44, 0.18, 0.28, { color: look.pants, r: 0.05, ...o }, { pos: [0, 0.09, 0] });
  for (const s of [-1, 1]) {
    b.box(0.19, 0.17, 0.42, { color: look.pants, r: 0.05, ...o }, { pos: [s * 0.11, 0.09, 0.22] });
    b.box(0.17, 0.38, 0.19, { color: look.pants, r: 0.05, ...o }, { pos: [s * 0.11, -0.11, 0.42] });
    b.box(0.19, 0.09, 0.27, { color: 0x2a2a30, r: 0.03, ...o }, { pos: [s * 0.11, -0.31, 0.47] });
  }
  // Torso (slight forward lean when driving).
  const lean = pose === 'wheel' || pose === 'handlebar' ? 0.12 : 0;
  b.box(0.5, 0.5, 0.28, { color: look.shirt, r: 0.07, ...o }, { pos: [0, 0.43, lean * 0.6], rot: [lean, 0, 0] });
  // Head, hair, eyes, hat.
  const hz = lean * 1.2;
  b.box(0.14, 0.07, 0.14, { color: look.skin, r: 0.02, ...o }, { pos: [0, 0.71, hz] });
  b.box(0.44, 0.4, 0.4, { color: look.skin, r: 0.06, ...o }, { pos: [0, 0.94, hz] });
  b.box(0.47, 0.13, 0.43, { color: look.hair, r: 0.05, ...o }, { pos: [0, 1.14, hz - 0.01] });
  b.box(0.47, 0.26, 0.1, { color: look.hair, r: 0.04, ...o }, { pos: [0, 1.02, hz - 0.17] });
  for (const s of [-1, 1]) b.box(0.06, 0.08, 0.02, { color: 0x2a1a12, r: 0, ...o }, { pos: [s * 0.1, 0.96, hz + 0.205] });
  b.box(0.12, 0.03, 0.02, { color: 0x8a3a2a, r: 0, ...o }, { pos: [0, 0.86, hz + 0.205] });
  if (look.hat === 'cap') {
    b.box(0.48, 0.12, 0.45, { color: look.hatColor ?? PAL.jeepRed, r: 0.05, ...o }, { pos: [0, 1.2, hz] });
    b.box(0.36, 0.035, 0.2, { color: look.hatColor ?? PAL.jeepRed, r: 0.01, ...o }, { pos: [0, 1.15, hz + 0.27] });
  } else if (look.hat === 'salakot') {
    b.add(S.cone(0.55, 0.32, 14), { color: look.hatColor ?? 0xd8b56a, ...o }, { pos: [0, 1.34, hz] });
  }
  // Arms.
  for (const s of [-1, 1]) {
    const sx = s * 0.32;
    if (pose === 'wheel' || pose === 'handlebar' || pose === 'reins') {
      const reach = pose === 'handlebar' ? 0.55 : pose === 'reins' ? 0.42 : 0.45;
      const hy = pose === 'reins' ? 0.36 : 0.5;
      const hx = pose === 'handlebar' ? s * 0.3 : s * 0.16;
      // Upper arm from the shoulder down-forward, forearm forward to the hands.
      b.box(0.15, 0.3, 0.16, { color: look.shirt, r: 0.04, ...o }, { pos: [sx, 0.5, 0.08 + lean * 0.5], rot: [-0.5, 0, 0] });
      b.box(0.13, 0.13, reach, { color: look.skin, r: 0.04, ...o }, { pos: [(sx + hx) / 2, hy, 0.18 + reach / 2] });
    } else if (pose === 'paddle') {
      b.box(0.15, 0.45, 0.16, { color: look.shirt, r: 0.04, ...o }, { pos: [sx, 0.42, 0.12], rot: [-0.7, 0, s * 0.1] });
    } else if (pose === 'hang') {
      // Barker hanging off the back: one arm up holding the grab bar.
      if (s > 0) b.box(0.14, 0.55, 0.15, { color: look.shirt, r: 0.04, ...o }, { pos: [sx, 0.85, 0], rot: [0, 0, 0.15] });
      else b.box(0.14, 0.45, 0.15, { color: look.shirt, r: 0.04, ...o }, { pos: [sx, 0.38, 0.05], rot: [-0.2, 0, -0.1] });
    } else {
      b.box(0.15, 0.3, 0.16, { color: look.shirt, r: 0.04, ...o }, { pos: [sx, 0.47, 0.02] });
      b.box(0.13, 0.13, 0.3, { color: look.skin, r: 0.04, ...o }, { pos: [s * 0.24, 0.27, 0.2] });
    }
  }
  if (pose === 'paddle') b.box(0.06, 0.06, 1.8, { color: PAL.narra, r: 0.02, ...o }, { pos: [0.35, 0.5, 0.4], rot: [0.9, 0, 0] });
}

/** A standing barker hanging at the back step (origin = feet). Faces +Z (outward = −Z is the street behind). */
export function buildHangingBarker(b: ModelBuilder, look: FigureLook) {
  const o = { collide: false as const, jitter: 0 };
  for (const s of [-1, 1]) {
    b.box(0.19, 0.8, 0.2, { color: look.pants, r: 0.05, ...o }, { pos: [s * 0.11, 0.42, 0] });
    b.box(0.19, 0.09, 0.27, { color: 0x2a2a30, r: 0.03, ...o }, { pos: [s * 0.11, 0.05, 0.04] });
  }
  b.at({ pos: [0, 0.82, 0], rot: [-0.15, 0, 0] }, () => buildSeatedFigureUpper(b, look));
}

function buildSeatedFigureUpper(b: ModelBuilder, look: FigureLook) {
  const o = { collide: false as const, jitter: 0 };
  b.box(0.44, 0.18, 0.28, { color: look.pants, r: 0.05, ...o }, { pos: [0, 0.09, 0] });
  b.box(0.5, 0.5, 0.28, { color: look.shirt, r: 0.07, ...o }, { pos: [0, 0.43, 0] });
  b.box(0.44, 0.4, 0.4, { color: look.skin, r: 0.06, ...o }, { pos: [0, 0.94, 0] });
  b.box(0.47, 0.13, 0.43, { color: look.hair, r: 0.05, ...o }, { pos: [0, 1.14, -0.01] });
  for (const s of [-1, 1]) b.box(0.06, 0.08, 0.02, { color: 0x2a1a12, r: 0, ...o }, { pos: [s * 0.1, 0.96, 0.205] });
  b.box(0.14, 0.6, 0.15, { color: look.shirt, r: 0.04, ...o }, { pos: [0.32, 0.9, 0], rot: [0, 0, 0.12] });
  b.box(0.14, 0.42, 0.15, { color: look.shirt, r: 0.04, ...o }, { pos: [-0.32, 0.36, 0.04] });
}

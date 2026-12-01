/**
 * Plaza Silip buildings: Lola's Workshop (bahay na bato), Kuya Jun's Photo
 * Studio, the Album Gallery, the Jeepney Terminal and the Bulletin Board.
 * All face +Z with their base at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { FESTIVE, PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';
import { buildBench } from './props';

/** Capiz window: grid of translucent shell panes in a narra frame (on the XY plane). */
function capizWindow(b: ModelBuilder, w: number, h: number, xf: { pos: [number, number, number]; rot?: [number, number, number] }) {
  b.at(xf, () => {
    b.box(w + 0.16, h + 0.16, 0.1, { color: PAL.narraDark, r: 0.03 }, {});
    const cols = Math.max(2, Math.round(w / 0.28));
    const rows = Math.max(2, Math.round(h / 0.28));
    const cw = w / cols;
    const ch = h / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        b.box(cw - 0.04, ch - 0.04, 0.04, { color: PAL.capiz, r: 0.008, jitter: 0.05 }, { pos: [-w / 2 + cw * (i + 0.5), -h / 2 + ch * (j + 0.5), 0.05] });
      }
    }
  });
}

/** Lola's Workshop: stone ground floor, wooden upper floor with capiz windows. */
export function buildWorkshop(b: ModelBuilder) {
  const W = 9;
  const D = 8;
  // Ground floor: adobe with arched openings.
  b.box(W, 3.4, D, { color: PAL.adobe, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 1.7, 0] });
  for (const x of [-2.8, 2.8]) b.add(S.archWall(1.8, 2.6, 0.2, 1.3, 2.2), { color: PAL.stone }, { pos: [x, 0, D / 2 + 0.02] });
  b.box(1.8, 2.6, 0.12, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 1.3, D / 2 + 0.05] });
  b.add(S.arch(2.2, 2.9, 0.25, 0.25), { color: PAL.stone }, { pos: [0, 0, D / 2 + 0.1] });
  // Overhanging wooden upper floor.
  b.box(W + 1.2, 0.3, D + 1.2, { color: PAL.narraDark, r: 0.06 }, { pos: [0, 3.55, 0] });
  b.box(W + 1, 3, D + 1, { color: PAL.narra, pattern: Pattern.planks, r: 0.08 }, { pos: [0, 5.2, 0] });
  for (const x of [-3, 0, 3]) capizWindow(b, 2.2, 1.6, { pos: [x, 5.3, D / 2 + 0.52] });
  for (const z of [-2, 1.5]) capizWindow(b, 2.2, 1.6, { pos: [W / 2 + 0.52, 5.3, z], rot: [0, Math.PI / 2, 0] });
  // Ventanillas (small grilled windows under the capiz).
  for (const x of [-3, 0, 3]) {
    b.box(2.2, 0.5, 0.06, { color: PAL.narraDark, r: 0.02 }, { pos: [x, 4.15, D / 2 + 0.54] });
    for (let i = 0; i < 6; i++) b.box(0.04, 0.4, 0.04, { color: PAL.iron, r: 0 }, { pos: [x - 0.9 + i * 0.36, 4.15, D / 2 + 0.6] });
  }
  // Tiled hip roof + workshop sign with a gear.
  b.add(S.hipRoof(W + 2.6, D + 2.6, 3), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 6.7, 0] });
  b.box(3.6, 0.8, 0.12, { color: PAL.capiz, r: 0.05 }, { pos: [0, 3.0, D / 2 + 0.25] });
  b.add(S.torus(0.25, 0.08, 6, 8), { color: PAL.jeepYellow }, { pos: [-1.3, 3.0, D / 2 + 0.34] });
  for (let i = 0; i < 4; i++) b.box(0.55, 0.12, 0.04, { color: PAL.narraDark, r: 0.02 }, { pos: [-0.3 + i * 0.6, 3.0, D / 2 + 0.33] });
  // Potted plants by the door.
  for (const x of [-1.5, 1.5]) {
    b.add(S.roundedCylinder(0.3, 0.5, 0.08, 12), { color: PAL.roofTile }, { pos: [x, 0.25, D / 2 + 0.7] });
    b.add(S.blob(0.42, 1, 0.15, x * 7), { color: PAL.leaf, sway: 0.25, collide: false }, { pos: [x, 0.8, D / 2 + 0.7] });
  }
}

/** Kuya Jun's Photo Studio: striped awning, display windows and a giant rooftop camera. */
export function buildStudio(b: ModelBuilder) {
  const W = 8;
  const D = 6.5;
  b.box(W, 4.2, D, { color: 0xf7c6d9, r: 0.1 }, { pos: [0, 2.1, 0] });
  b.box(W + 0.3, 0.4, D + 0.3, { color: PAL.offWhite, r: 0.08 }, { pos: [0, 4.3, 0] });
  // Display windows + door.
  for (const x of [-2.6, 2.6]) {
    b.box(2.4, 2, 0.1, { color: PAL.glass, mat: 'glass', r: 0.02, jitter: 0 }, { pos: [x, 1.8, D / 2 + 0.02] });
    b.box(2.6, 0.15, 0.2, { color: PAL.offWhite, r: 0.04 }, { pos: [x, 0.75, D / 2 + 0.08] });
    // Framed sample photos inside the windows.
    for (let i = 0; i < 3; i++) b.box(0.5, 0.6, 0.04, { color: FESTIVE[i + (x > 0 ? 2 : 0)], r: 0.02 }, { pos: [x - 0.7 + i * 0.7, 1.9, D / 2 - 0.3] });
  }
  b.box(1.4, 2.6, 0.12, { color: PAL.jeepBlue, r: 0.04 }, { pos: [0, 1.3, D / 2 + 0.04] });
  b.add(S.sphere(0.07, 8, 6), { color: PAL.jeepYellow }, { pos: [0.5, 1.3, D / 2 + 0.14] });
  // Striped awning.
  for (let i = 0; i < 8; i++) {
    b.box(W / 8, 0.08, 1.6, { color: i % 2 ? PAL.offWhite : PAL.pink, r: 0.02 }, { pos: [-W / 2 + W / 16 + (i * W) / 8, 3.3, D / 2 + 0.75], rot: [0.35, 0, 0] });
  }
  // Giant rooftop camera sign.
  b.at({ pos: [0, 4.5, 0.5] }, () => {
    b.box(3.2, 1.9, 1.4, { color: 0x2b2b30, r: 0.25 }, { pos: [0, 0.95, 0] });
    b.box(3.25, 0.5, 1.45, { color: PAL.jeepRed, r: 0.1 }, { pos: [0, 0.5, 0] });
    b.add(S.roundedCylinder(0.75, 0.7, 0.12, 24), { color: 0x3a3f47 }, { pos: [0, 0.95, 0.95], rot: [Math.PI / 2, 0, 0] });
    b.add(S.roundedCylinder(0.55, 0.72, 0.05, 24), { color: PAL.skyBlue }, { pos: [0, 0.95, 1.0], rot: [Math.PI / 2, 0, 0] });
    b.box(0.7, 0.45, 0.4, { color: PAL.chrome, r: 0.08 }, { pos: [-0.9, 2.05, 0] });
    b.box(0.5, 0.3, 0.2, { color: PAL.glowWarm, mat: 'glow', r: 0.05, jitter: 0, collide: false }, { pos: [1.1, 1.65, 0.72] });
  });
}

/** Album Gallery: a little neoclassical museum with columns and framed photo banners. */
export function buildGallery(b: ModelBuilder) {
  const W = 10;
  const D = 7;
  b.stairs(W, 0.18, 0.4, 3, { color: PAL.stone }, { pos: [0, 0, D / 2 + 1.6], rot: [0, Math.PI, 0] });
  b.box(W + 0.4, 0.55, D + 2.2, { color: PAL.stone, r: 0.06 }, { pos: [0, 0.27, 0.6] });
  b.box(W - 1, 4.6, D, { color: PAL.plaster, r: 0.1 }, { pos: [0, 2.85, -0.4] });
  for (let i = 0; i < 6; i++) {
    const x = -W / 2 + 0.8 + i * ((W - 1.6) / 5);
    b.add(S.roundedCylinder(0.32, 4.4, 0.05, 14), { color: PAL.offWhite }, { pos: [x, 2.75, D / 2 + 0.9] });
    b.box(0.85, 0.3, 0.85, { color: PAL.offWhite, r: 0.05 }, { pos: [x, 0.7, D / 2 + 0.9] });
    b.box(0.85, 0.3, 0.85, { color: PAL.offWhite, r: 0.05 }, { pos: [x, 4.85, D / 2 + 0.9] });
  }
  b.box(W + 0.6, 0.6, D + 2.4, { color: PAL.offWhite, r: 0.08 }, { pos: [0, 5.3, 0.6] });
  closedGable(b, W + 0.8, D + 2.6, 1.8, { color: PAL.stone }, PAL.offWhite, { pos: [0, 5.6, 0.6] }, { thick: 0.5, fascia: PAL.offWhite });
  // Big framed photo above the door + hanging banners.
  b.box(3.2, 2.2, 0.15, { color: PAL.narraDark, r: 0.05 }, { pos: [0, 3.3, D / 2 - 0.85] });
  b.box(2.8, 1.8, 0.05, { color: PAL.skyBlue, r: 0.02 }, { pos: [0, 3.3, D / 2 - 0.76] });
  b.box(2.8, 0.7, 0.06, { color: PAL.grass, r: 0.01 }, { pos: [0, 2.75, D / 2 - 0.74] });
  b.box(0.5, 0.5, 0.07, { color: PAL.jeepYellow, r: 0.1 }, { pos: [0.8, 3.75, D / 2 - 0.73] });
  b.box(1.6, 2.2, 0.1, { color: PAL.narraDark, pattern: Pattern.planks, r: 0.03 }, { pos: [0, 1.65, D / 2 - 0.88] });
  for (const s of [-1, 1]) b.box(0.9, 2.6, 0.04, { color: s < 0 ? PAL.jeepRed : PAL.jeepBlue, r: 0.02, sway: [0.1, 0], collide: false }, { pos: [s * 3.3, 3.4, D / 2 - 0.84] });
}

/** Jeepney Terminal: roofed waiting shed with route boards, benches and a ticket booth. */
export function buildTerminal(b: ModelBuilder) {
  const W = 14;
  const D = 5;
  b.box(W + 1, 0.3, D + 1, { color: PAL.stoneDark, pattern: Pattern.cobble, r: 0.05 }, { pos: [0, 0.15, 0] });
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) {
    for (const z of [-D / 2, D / 2]) b.cyl(0.18, 3.6, { color: PAL.jeepYellow, bevel: 0.04, radial: 10 }, { pos: [x, 2.1, z] });
  }
  b.box(W + 2, 0.25, D + 2.2, { color: PAL.jeepGreen, pattern: Pattern.stripes, r: 0.06 }, { pos: [0, 4.0, 0], rot: [0.06, 0, 0] });
  b.box(W + 2.1, 0.3, 0.3, { color: PAL.jeepRed, r: 0.08 }, { pos: [0, 3.85, D / 2 + 1.1] });
  // Big sign board.
  b.box(7, 1.3, 0.2, { color: PAL.offWhite, r: 0.08 }, { pos: [0, 4.9, D / 2 + 0.6] });
  b.box(7.2, 0.18, 0.24, { color: PAL.jeepBlue, r: 0.04 }, { pos: [0, 4.2, D / 2 + 0.6] });
  for (let i = 0; i < 9; i++) b.box(0.45, 0.6, 0.04, { color: i % 3 === 0 ? PAL.jeepRed : PAL.ink, r: 0.02, jitter: 0 }, { pos: [-2.8 + i * 0.7, 4.95, D / 2 + 0.72] });
  // Route boards hanging under the roof.
  for (let i = 0; i < 3; i++) {
    const x = -4.5 + i * 4.5;
    b.box(2.4, 0.5, 0.08, { color: [PAL.jeepYellow, PAL.teal, PAL.pink][i], r: 0.04, sway: 0.15, collide: false }, { pos: [x, 3.3, 0] });
    b.box(0.03, 0.4, 0.03, { color: PAL.iron, r: 0, collide: false }, { pos: [x, 3.7, 0] });
  }
  b.at({ pos: [-3, 0.3, -1.4] }, () => buildBench(b, 3));
  b.at({ pos: [3, 0.3, -1.4] }, () => buildBench(b, 3));
  // Ticket booth.
  b.at({ pos: [W / 2 + 2.5, 0, 0] }, () => {
    b.box(2.2, 2.6, 2.2, { color: PAL.jeepBlue, r: 0.1 }, { pos: [0, 1.3, 0] });
    b.box(1.4, 0.9, 0.1, { color: PAL.glass, mat: 'glass', r: 0.02, jitter: 0 }, { pos: [0, 1.7, 1.12] });
    b.add(S.hipRoof(2.8, 2.8, 1.1), { color: PAL.jeepRed }, { pos: [0, 2.6, 0] });
  });
}

/** Bulletin board with pinned notes, a little roof and two legs. */
export function buildBulletinBoard(b: ModelBuilder) {
  for (const s of [-1, 1]) b.box(0.18, 2.8, 0.18, { color: PAL.narraDark, r: 0.04 }, { pos: [s * 1.6, 1.4, 0] });
  b.box(3.2, 1.9, 0.14, { color: PAL.narra, pattern: Pattern.planks, r: 0.05 }, { pos: [0, 1.9, 0] });
  b.box(2.9, 1.6, 0.04, { color: 0xc9a27a, r: 0.02 }, { pos: [0, 1.9, 0.08] });
  b.add(S.prism(3.8, 0.6, 0.8), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 2.85, 0] });
  const notes = [
    [-1.0, 2.3, 0.6, 0.5, PAL.jeepYellow],
    [-0.2, 2.25, 0.55, 0.6, PAL.offWhite],
    [0.75, 2.3, 0.6, 0.45, PAL.pink],
    [-0.9, 1.55, 0.6, 0.55, PAL.skyBlue],
    [0.1, 1.5, 0.7, 0.5, PAL.offWhite],
    [0.95, 1.55, 0.5, 0.6, PAL.riceGreen],
  ] as const;
  notes.forEach(([x, y, w, h, c], i) => {
    b.box(w, h, 0.02, { color: c, r: 0.005, sway: 0.08, collide: false }, { pos: [x, y, 0.11], rot: [0, 0, ((i % 3) - 1) * 0.06] });
    b.add(S.sphere(0.04, 6, 4), { color: FESTIVE[i % FESTIVE.length], collide: false }, { pos: [x, y + h / 2 - 0.06, 0.13] });
  });
}

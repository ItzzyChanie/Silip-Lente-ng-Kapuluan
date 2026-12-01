/**
 * The 1880s walled-city neighborhood: rows of attached bahay na bato (stone
 * ground floor, overhanging wooden upper floor with capiz windows,
 * ventanillas, iron balconies, tile roofs), the Palacio del Gobernador, the
 * Museo de Intramuros (an old church turned museum) and Casa Manila, a grand
 * bahay na bato kept as a museum. Front faces +Z unless noted; ground at y = 0.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { pediment, pitchedRoof } from './colonial';

const STONE = 0xc9b48e;
const STONE_DARK = 0x9a8466;
const WHITE = 0xf4ecd8;
const WOOD = PAL.narraDark;
const IRON = 0x2a2a30;
/** Painted upper floors (lime washes of the period). */
const WASH = [0xf4e6c8, 0xe8d0a8, 0xd8e0e8, 0xe0e8d0, 0xf0d0c0, 0xf4f0e8, 0xe8d8b8, 0xd8c8e0];
const BASE = [PAL.adobe, STONE, 0xd8c8a8, 0xc8a888];
const SHUTTER = [0x5e3a24, 0x2f5a4a, 0x3a4a6a, 0x6a2a24];

/** Capiz sliding window with its wooden grid, ventanilla (iron balusters) below. Centered at x, sill at y, face at z. */
function capizWindow(b: ModelBuilder, x: number, y: number, z: number, w = 1.5, h = 1.7, ventanilla = true) {
  b.box(w + 0.2, h + 0.2, 0.1, { color: WOOD, r: 0, collide: false }, { pos: [x, y + h / 2, z] });
  b.box(w, h, 0.1, { color: PAL.capiz, r: 0, collide: false }, { pos: [x, y + h / 2, z + 0.03] });
  for (let k = 1; k < 4; k++) b.box(w, 0.04, 0.06, { color: WOOD, r: 0, collide: false }, { pos: [x, y + (h * k) / 4, z + 0.09] });
  b.box(0.05, h, 0.06, { color: WOOD, r: 0, collide: false }, { pos: [x, y + h / 2, z + 0.09] });
  if (!ventanilla) return;
  b.box(w, 0.45, 0.1, { color: WOOD, r: 0, collide: false }, { pos: [x, y - 0.3, z] });
  for (let k = 0; k < 5; k++) b.box(0.04, 0.4, 0.06, { color: IRON, r: 0, collide: false }, { pos: [x - w / 2 + 0.15 + k * ((w - 0.3) / 4), y - 0.3, z + 0.08] });
}

/** A ground-floor window with an iron grille (reja). */
function grilleWindow(b: ModelBuilder, x: number, y: number, z: number, w = 1.2, h = 1.5) {
  b.box(w + 0.3, h + 0.3, 0.12, { color: WHITE, r: 0, collide: false }, { pos: [x, y + h / 2, z] });
  b.box(w, h, 0.1, { color: 0x2a2018, r: 0, collide: false }, { pos: [x, y + h / 2, z + 0.03] });
  for (let k = 0; k < 5; k++) b.box(0.04, h, 0.06, { color: IRON, r: 0, collide: false }, { pos: [x - w / 2 + 0.12 + k * ((w - 0.24) / 4), y + h / 2, z + 0.1] });
  b.box(w, 0.04, 0.06, { color: IRON, r: 0, collide: false }, { pos: [x, y + h * 0.55, z + 0.1] });
}

/** An iron balcony across a width, floor at y, front at z. */
function ironBalcony(b: ModelBuilder, x: number, w: number, y: number, z: number) {
  b.box(w, 0.12, 0.9, { color: WOOD, r: 0, collide: false }, { pos: [x, y, z + 0.45] });
  b.box(w, 0.06, 0.06, { color: IRON, r: 0, collide: false }, { pos: [x, y + 1, z + 0.88] });
  for (const s of [-1, 1]) b.box(0.06, 0.06, 0.9, { color: IRON, r: 0, collide: false }, { pos: [x + (s * w) / 2, y + 1, z + 0.45] });
  for (let t = -w / 2 + 0.2; t <= w / 2 - 0.1; t += 0.32) b.box(0.035, 0.95, 0.035, { color: IRON, r: 0, collide: false }, { pos: [x + t, y + 0.5, z + 0.88] });
  for (let i = 0; i < 2; i++) b.box(0.3, 0.3, 0.3, { color: 0xb05a3a, r: 0, collide: false }, { pos: [x - w / 3 + i * (w / 1.5), y + 0.21, z + 0.7] }); // flower pots
  for (let i = 0; i < 2; i++) b.add(S.sphere(0.24, 7, 5), { color: [0xd83aa8, 0xff7a3a][i], collide: false }, { pos: [x - w / 3 + i * (w / 1.5), y + 0.5, z + 0.7] });
}

/**
 * One attached house of a row: w wide, d deep, centered at x, front at z = 0.
 * kind: 0 residence (zaguan door + grille windows), 1 tienda (shop doors + awning),
 * 2 three-storey house, 3 accesoria (low shop-house with an azotea).
 */
function rowHouse(b: ModelBuilder, x: number, w: number, d: number, r: () => number) {
  const kind = r() < 0.18 ? 2 : r() < 0.3 ? 1 : r() < 0.12 ? 3 : 0;
  const base = BASE[Math.floor(r() * BASE.length)];
  const wash = WASH[Math.floor(r() * WASH.length)];
  const shutter = SHUTTER[Math.floor(r() * SHUTTER.length)];
  const g = 3.1 + r() * 0.4; // ground floor height
  const u = 3.0; // upper floor height
  const floors = kind === 2 ? 2 : kind === 3 ? 0 : 1;
  // Ground floor (stone) — the solid part.
  b.box(w, g, d, { color: base, pattern: Pattern.brick, r: 0.04 }, { pos: [x, g / 2, -d / 2] });
  b.box(w + 0.02, 0.3, 0.2, { color: STONE_DARK, r: 0, collide: false }, { pos: [x, 0.15, 0.05] }); // plinth
  // Ground floor front.
  if (kind === 1 || kind === 3) {
    const n = w > 7 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const dx = n === 1 ? 0 : (i - 0.5) * (w / 2);
      b.box(2.2, 2.6, 0.12, { color: shutter, r: 0, collide: false }, { pos: [x + dx, 1.3, 0.04] });
      for (let k = 0; k < 4; k++) b.box(0.04, 2.6, 0.04, { color: WOOD, r: 0, collide: false }, { pos: [x + dx - 0.8 + k * 0.53, 1.3, 0.12] });
    }
    b.box(w - 0.4, 0.1, 1.5, { color: [0xc9362e, 0x2f6a4a, 0xe8d8b0, 0x3a5a8a][Math.floor(r() * 4)], r: 0, collide: false }, { pos: [x, g - 0.25, 0.75], rot: [0.18, 0, 0] });
  } else {
    // Zaguan (carriage door) with a stone arch, and grille windows beside it.
    b.add(S.arch(2.8, 3.0, 0.3, 0.32), { color: STONE, collide: false }, { pos: [x - w / 4 + 0.3, 0, 0.12] });
    b.box(2.1, 2.6, 0.1, { color: shutter, r: 0, collide: false }, { pos: [x - w / 4 + 0.3, 1.3, 0.04] });
    b.box(0.05, 2.6, 0.06, { color: WOOD, r: 0, collide: false }, { pos: [x - w / 4 + 0.3, 1.3, 0.1] });
    grilleWindow(b, x + w / 4, 0.8, 0.04, Math.min(1.4, w / 2 - 0.8), 1.5);
  }
  if (kind === 3) {
    // Accesoria: one low storey with a parapet (azotea) and potted plants on top.
    b.box(w, 0.7, 0.25, { color: WHITE, r: 0, collide: false }, { pos: [x, g + 0.35, -0.12] });
    b.box(w, 0.1, d, { color: 0xb05a3a, pattern: Pattern.tiles, r: 0, collide: false }, { pos: [x, g + 0.05, -d / 2] });
    b.add(S.sphere(0.4, 7, 5), { color: 0x5aa04a, collide: false }, { pos: [x + w / 4, g + 0.5, -0.8] });
    return;
  }
  // Beam band and the overhanging upper floor(s).
  let top = g;
  for (let f = 0; f < floors; f++) {
    const y0 = top;
    b.box(w + 0.02, 0.24, d + 0.7, { color: WOOD, r: 0, collide: false }, { pos: [x, y0 + 0.12, -d / 2 + 0.35] });
    b.box(w, u, d + 0.6, { color: wash, r: 0.04 }, { pos: [x, y0 + 0.24 + u / 2, -d / 2 + 0.3] });
    const n = Math.max(1, Math.floor((w - 0.6) / 2.1));
    for (let i = 0; i < n; i++) {
      const wx = x - w / 2 + 0.3 + (i + 0.5) * ((w - 0.6) / n);
      capizWindow(b, wx, y0 + 1.05, 0.62, Math.min(1.7, (w - 0.6) / n - 0.35), 1.7, true);
    }
    // Shutters on the upper corners (painted) and a balcony on some houses.
    if (f === 0 && r() < 0.35) ironBalcony(b, x, Math.min(w - 1.2, 4.2), y0 + 0.24, 0.6);
    top = y0 + 0.24 + u;
  }
  b.box(w + 0.02, 0.25, d + 1.1, { color: WOOD, r: 0, collide: false }, { pos: [x, top + 0.12, -d / 2 + 0.3] }); // eave board
  const rh = 1.6 + r() * 0.8;
  b.add(S.hipRoof(w + 0.6, d + 1.8, rh), { color: [PAL.roofTile, 0xb8503a, 0xa8603e][Math.floor(r() * 3)], pattern: Pattern.tiles, collide: false }, { pos: [x, top + 0.2, -d / 2 + 0.3] });
  if (r() < 0.25) {
    // A lantern on an iron bracket.
    b.box(0.06, 0.06, 0.6, { color: IRON, r: 0, collide: false }, { pos: [x + w / 2 - 0.6, g + 0.1, 0.3] });
    b.box(0.25, 0.35, 0.25, { color: 0xffe8a8, mat: 'glass', r: 0, collide: false }, { pos: [x + w / 2 - 0.6, g - 0.15, 0.55] });
  }
}

/**
 * A row of attached houses along +X from 0 to len, fronts at z = 0 facing +Z,
 * bodies d deep toward −Z. Widths vary (6–9.5 m) but always fill len exactly.
 */
export function buildRowHouses(b: ModelBuilder, len: number, d = 10, seed = 1) {
  const r = rng(seed * 97 + 13);
  const widths: number[] = [];
  let sum = 0;
  while (len - sum > 9.5) {
    const w = 6 + r() * 3.5;
    widths.push(w);
    sum += w;
  }
  if (len - sum >= 4) widths.push(len - sum);
  else if (widths.length) widths[widths.length - 1] += len - sum;
  else widths.push(len);
  const k = len / widths.reduce((a, c) => a + c, 0);
  let x = 0;
  for (const w0 of widths) {
    const w = w0 * k;
    rowHouse(b, x + w / 2, w - 0.02, d, r);
    x += w;
  }
}

/**
 * Palacio del Gobernador (stylized): a long two-storey palace with an arcaded
 * ground floor, balconied upper windows, a balustraded roofline, and a central
 * pavilion with a pediment, a clock and a flagpole. W wide, D deep. Front +Z.
 */
export function buildPalacio(b: ModelBuilder, W = 32, D = 16) {
  const H = 11;
  b.box(W, H, D - 1, { color: WHITE, r: 0.12 }, { pos: [0, H / 2, -D / 2 - 0.5] });
  b.box(W + 0.4, 0.9, D, { color: STONE_DARK, r: 0.05 }, { pos: [0, 0.45, -D / 2] }); // stone base
  // Arcade (ground floor) and the loggia behind it.
  const n = 9;
  for (let i = 0; i < n; i++) b.add(S.archWall(W / n, 5, 0.8, W / n - 1.1, 3.9), { color: 0xe8dcc0 }, { pos: [-W / 2 + (i + 0.5) * (W / n), 0, -0.4] });
  b.box(W, 0.4, 1.2, { color: STONE_DARK, r: 0.04 }, { pos: [0, 5.1, -0.4] });
  // Upper floor: tall windows with balconies between pilasters.
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (i + 0.5) * (W / n);
    b.box(0.5, 5.5, 0.4, { color: 0xe8dcc0, r: 0.03 }, { pos: [-W / 2 + i * (W / n), 8, 0] });
    if (Math.abs(x) < 4) continue;
    b.box(1.6, 3, 0.12, { color: PAL.capiz, r: 0.02, collide: false }, { pos: [x, 8, -0.15] });
    b.box(1.9, 0.25, 0.3, { color: WHITE, r: 0.02, collide: false }, { pos: [x, 9.65, 0] });
    ironBalcony(b, x, 2.2, 6.1, -0.2);
  }
  b.box(0.5, 5.5, 0.4, { color: 0xe8dcc0, r: 0.03 }, { pos: [W / 2, 8, 0] });
  // Cornice + balustrade.
  b.box(W + 0.8, 0.6, 1.2, { color: STONE_DARK, r: 0.05 }, { pos: [0, H, -0.2] });
  b.box(W, 0.2, 0.5, { color: WHITE, r: 0.02 }, { pos: [0, H + 1.2, 0] });
  for (let t = -W / 2 + 0.4; t < W / 2; t += 0.6) b.cyl(0.12, 0.9, { color: WHITE, bevel: 0.02, radial: 6, collide: false }, { pos: [t, H + 0.65, 0] });
  for (const s of [-1, 1]) b.add(S.sphere(0.4, 8, 6), { color: WHITE }, { pos: [s * (W / 2 - 0.2), H + 1.6, 0] });
  b.add(S.hipRoof(W - 1, D - 2, 2.6), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, H + 0.3, -D / 2 - 0.5] });
  // Central pavilion: projects forward, a grand doorway, balcony, pediment, clock, flag.
  b.box(9, H + 3, 2, { color: 0xf8f0dc, r: 0.08 }, { pos: [0, (H + 3) / 2, 0.6] });
  b.add(S.archWall(5, 5.6, 0.6, 3.2, 4.6), { color: STONE }, { pos: [0, 0, 1.7] });
  b.box(2.8, 4.2, 0.15, { color: 0x5e3a24, r: 0.03 }, { pos: [0, 2.1, 1.55] });
  for (const s of [-1, 1]) b.cyl(0.4, H + 2.4, { color: WHITE, bevel: 0.06, radial: 12 }, { pos: [s * 3.6, (H + 2.4) / 2, 1.8] });
  b.box(3.2, 3.4, 0.12, { color: PAL.capiz, r: 0.02, collide: false }, { pos: [0, 8.4, 1.62] });
  ironBalcony(b, 0, 4.6, 6.1, 1.6);
  b.box(9.8, 0.6, 2.6, { color: STONE_DARK, r: 0.05 }, { pos: [0, H + 3.2, 0.7] });
  b.at({ pos: [0, H + 3.5, 1.4] }, () => pediment(b, 9.4, 3, 0xf8f0dc));
  b.add(S.roundedCylinder(0.9, 0.25, 0.05, 20), { color: 0xfff8e8 }, { pos: [0, H + 1.8, 1.75], rot: [Math.PI / 2, 0, 0] });
  b.box(0.08, 0.7, 0.05, { color: IRON, r: 0, collide: false }, { pos: [0, H + 2.0, 1.9] });
  b.box(0.5, 0.08, 0.05, { color: IRON, r: 0, collide: false }, { pos: [0.2, H + 1.8, 1.9] });
  b.cyl(0.08, 6, { color: 0xd8d8d8, bevel: 0.02, radial: 8, collide: false }, { pos: [0, H + 6.5 + 3, 0.6] });
  b.box(2.4, 1.5, 0.05, { color: 0xc9362e, r: 0, collide: false }, { pos: [1.25, H + 11, 0.6] });
  b.box(2.4, 0.6, 0.06, { color: 0xffc93c, r: 0, collide: false }, { pos: [1.25, H + 11, 0.6] });
  // Steps.
  for (let i = 0; i < 3; i++) b.box(7 - i * 0.8, 0.22, 1.6 - i * 0.4, { color: STONE, r: 0.03 }, { pos: [0, 0.11 + i * 0.22, 2.6 - i * 0.2] });
}

/**
 * Museo de Intramuros (stylized): a former church with a neoclassical facade
 * (paired pilasters, arched portal, round window, pediment), now a museum with
 * banners. W wide, D deep. Front +Z.
 */
export function buildMuseo(b: ModelBuilder, W = 18, D = 26) {
  const FACE = 0xe0d0b0;
  b.box(W, 11, D, { color: STONE, pattern: Pattern.brick, r: 0.12 }, { pos: [0, 5.5, -D / 2] });
  b.at({ pos: [0, 11, -D / 2] }, () => pitchedRoof(b, W, D, 4));
  b.box(W + 1.4, 15, 1.4, { color: FACE, pattern: Pattern.brick, r: 0.1 }, { pos: [0, 7.5, 0.7] });
  b.box(W + 2, 0.6, 2, { color: STONE_DARK, r: 0.06 }, { pos: [0, 8, 0.9] });
  b.box(W + 2, 0.6, 2, { color: STONE_DARK, r: 0.06 }, { pos: [0, 15, 0.9] });
  for (const x of [-W / 2 + 0.6, -W / 2 + 2, W / 2 - 2, W / 2 - 0.6]) b.box(0.8, 15, 0.5, { color: WHITE, r: 0.05 }, { pos: [x, 7.5, 1.6] });
  b.add(S.archWall(5, 7, 0.6, 3.4, 5.8), { color: STONE }, { pos: [0, 0, 1.45] });
  b.box(3.2, 5.6, 0.15, { color: 0x5e3a24, r: 0.03 }, { pos: [0, 2.8, 1.35] });
  b.add(S.roundedCylinder(1.5, 0.4, 0.08, 20), { color: WHITE }, { pos: [0, 11.4, 1.45], rot: [Math.PI / 2, 0, 0] });
  b.add(S.roundedCylinder(1.1, 0.3, 0.06, 18), { color: 0x6aa8d8, mat: 'glass' }, { pos: [0, 11.4, 1.6], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) {
    b.add(S.archWall(2, 3.4, 0.4, 1.3, 2.8), { color: STONE }, { pos: [s * 4.6, 9.2, 1.5] });
    b.box(1.1, 4.6, 0.06, { color: [0xc9362e, 0x2f6fdb][s > 0 ? 1 : 0], r: 0, collide: false }, { pos: [s * 4.6, 4.2, 1.5] }); // museum banners
    b.box(1.1, 0.4, 0.07, { color: 0xffc93c, r: 0, collide: false }, { pos: [s * 4.6, 2.1, 1.5] });
  }
  b.at({ pos: [0, 15.3, 1.3] }, () => pediment(b, W - 2, 3.6, FACE));
  b.add(S.cone(0.4, 1.4, 8), { color: WHITE }, { pos: [0, 19.4, 1] });
  for (let i = 0; i < 3; i++) b.box(9 - i, 0.2, 1.8 - i * 0.4, { color: STONE, r: 0.03 }, { pos: [0, 0.1 + i * 0.2, 2.3 - i * 0.2] });
}

/**
 * Casa Manila (stylized): a grand three-part bahay na bato with a carriage
 * entrance, a long run of capiz windows, an iron balcony, an azotea on one
 * side and a tiled roof. W wide, D deep. Front +Z.
 */
export function buildCasaManila(b: ModelBuilder, W = 18, D = 10) {
  const r = rng(71);
  b.box(W, 3.4, D, { color: PAL.adobe, pattern: Pattern.brick, r: 0.06 }, { pos: [0, 1.7, -D / 2] });
  b.add(S.archWall(4, 3.6, 0.5, 3, 3.2), { color: STONE }, { pos: [-W / 4, 0, 0.2] });
  b.box(2.8, 2.8, 0.12, { color: 0x5e3a24, r: 0, collide: false }, { pos: [-W / 4, 1.4, 0.05] });
  for (const x of [1, 4.5, 8]) grilleWindow(b, x, 0.8, 0.04, 1.3, 1.6);
  b.box(W + 0.02, 0.3, D + 0.9, { color: WOOD, r: 0, collide: false }, { pos: [0, 3.55, -D / 2 + 0.45] });
  // Upper floor (main house) on the left 2/3; azotea on the right third.
  const mw = W * 0.7;
  const mx = -W / 2 + mw / 2;
  b.box(mw, 3.4, D + 0.8, { color: 0xf4e6c8, r: 0.05 }, { pos: [mx, 3.7 + 1.7, -D / 2 + 0.4] });
  const n = Math.floor(mw / 1.9);
  for (let i = 0; i < n; i++) capizWindow(b, mx - mw / 2 + (i + 0.5) * (mw / n), 4.3, 0.83, mw / n - 0.3, 2, true);
  ironBalcony(b, mx, mw - 2, 3.75, 0.8);
  b.add(S.hipRoof(mw + 1, D + 2.4, 2.6), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [mx, 7.1, -D / 2 + 0.4] });
  const ax = W / 2 - (W - mw) / 2;
  b.box(W - mw, 0.15, D, { color: 0xb05a3a, pattern: Pattern.tiles, r: 0, collide: false }, { pos: [ax, 3.75, -D / 2] });
  b.box(W - mw, 0.9, 0.3, { color: WHITE, r: 0, collide: false }, { pos: [ax, 4.2, 0.1] });
  for (let i = 0; i < 3; i++) b.add(S.sphere(0.45, 7, 5), { color: [0x5aa04a, 0xd83aa8, 0x6ab04a][i], collide: false }, { pos: [ax - 1.5 + i * 1.5 + r() * 0.2, 4.4, -1] });
  b.box(1.4, 0.9, 0.12, { color: 0x5e3a24, r: 0, collide: false }, { pos: [-W / 4, 3.95, 0.3] }); // nameboard frame
}

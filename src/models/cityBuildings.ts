/**
 * City buildings for Manila: glass office towers, condominium towers, mid-rise blocks, Binondo
 * shophouses and a walk-up with a fire-escape stair to its roof. Windows are a world-space surface
 * pattern (Pattern.windows / flats / shophouse) on the wall boxes themselves, so a 40-storey tower
 * costs a handful of boxes, and the windows light up by themselves at sunset and at night.
 * Footprint centered on the origin, ground at y = 0, the front faces +Z.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';

export const TOWER_GLASS = [0x7fb2cc, 0x6c9fbe, 0x8cc4c8, 0x9aa8c8, 0x5f8fa8, 0xa8c8d8];
export const TOWER_WALL = [0xe8e4da, 0xd8d2c4, 0xf0ece0, 0xc8ccd4, 0xe0d4c0, 0xd4dce0];
export const MIDRISE_WALL = [0xf3d6a0, 0xc8d8e8, 0xf0b8a0, 0xd8e8c0, 0xe8d0f0, 0xfff0c0, 0xe8e0d0, 0xc8e0d8];
export const SHOP_WALL = [0xe8d8b8, 0xd8c0a0, 0xf0e0c8, 0xc8b8a0, 0xe0c8b0, 0xd0d8c8];
const AWNING = [PAL.jeepRed, PAL.jeepBlue, PAL.jeepGreen, PAL.jeepYellow, 0xe8502a, 0x8a4ac8];

/** Rooftop clutter: water tanks, AC units, an antenna. */
function rooftop(b: ModelBuilder, w: number, d: number, y: number, r: () => number) {
  b.box(w + 0.2, 0.9, 0.25, { color: 0xc8c4bc, r: 0.02 }, { pos: [0, y + 0.45, d / 2 - 0.12] });
  b.box(w + 0.2, 0.9, 0.25, { color: 0xc8c4bc, r: 0.02 }, { pos: [0, y + 0.45, -d / 2 + 0.12] });
  b.box(0.25, 0.9, d, { color: 0xc8c4bc, r: 0.02 }, { pos: [w / 2 - 0.12, y + 0.45, 0] });
  b.box(0.25, 0.9, d, { color: 0xc8c4bc, r: 0.02 }, { pos: [-w / 2 + 0.12, y + 0.45, 0] });
  if (w > 5 && d > 5) {
    const tx = (r() - 0.5) * (w - 4);
    const tz = (r() - 0.5) * (d - 4);
    b.cyl(0.9, 1.6, { color: [0x2f6fdb, 0xe8e8e8, 0x3a9a5a][Math.floor(r() * 3)], radial: 10 }, { pos: [tx, y + 1.9, tz] });
    for (const sx of [-0.5, 0.5]) b.box(0.12, 1.1, 0.12, { color: 0x6a6a72, r: 0 }, { pos: [tx + sx, y + 0.55, tz] });
    b.box(1.2, 0.8, 0.9, { color: 0xd8d8d0, r: 0.05 }, { pos: [-tx * 0.6, y + 0.4, -tz * 0.6 + 0.5] });
  }
}

/**
 * Glass office tower: a two-storey podium with shopfronts, the shaft with a curtain wall (glowing
 * windows at night) and vertical fins, and a crown (setback, frame or spire).
 */
export function buildOfficeTower(b: ModelBuilder, w: number, d: number, h: number, seed = 1) {
  const r = rng(seed * 31 + 7);
  const glass = TOWER_GLASS[seed % TOWER_GLASS.length];
  const trim = TOWER_WALL[(seed + 2) % TOWER_WALL.length];
  // Podium.
  b.box(w + 2, 7, d + 2, { color: trim, pattern: Pattern.windows, r: 0.1 }, { pos: [0, 3.5, 0] });
  b.box(w + 2.6, 0.5, d + 2.6, { color: 0x5a5a62, r: 0.04 }, { pos: [0, 7.2, 0] });
  b.box(w * 0.5, 0.25, 2.4, { color: 0x3a3a42, r: 0.03 }, { pos: [0, 3.6, d / 2 + 2.1] }); // entrance canopy
  // Shaft.
  const style = seed % 3;
  const hs = h - 7;
  if (style === 1) {
    // Stepped: three setbacks.
    const parts = [0.5, 0.3, 0.2];
    let y = 7;
    parts.forEach((f, i) => {
      const k = 1 - i * 0.16;
      b.box(w * k, hs * f, d * k, { color: glass, pattern: Pattern.windows, r: 0.08 }, { pos: [0, y + (hs * f) / 2, 0] });
      b.box(w * k + 0.4, 0.4, d * k + 0.4, { color: trim, r: 0.04 }, { pos: [0, y + hs * f, 0] });
      y += hs * f;
    });
    b.add(S.cone(0.35, 8, 8), { color: 0xd8d8d8 }, { pos: [0, h + 4, 0] });
  } else {
    b.box(w, hs, d, { color: glass, pattern: Pattern.windows, r: 0.08 }, { pos: [0, 7 + hs / 2, 0] });
    // Vertical fins on the corners.
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.box(0.6, hs, 0.6, { color: trim, r: 0.04 }, { pos: [sx * (w / 2), 7 + hs / 2, sz * (d / 2)] });
    if (style === 0) {
      // A crown frame with a light band.
      b.box(w + 0.6, 0.6, d + 0.6, { color: trim, r: 0.05 }, { pos: [0, h + 0.3, 0] });
      for (const s of [-1, 1]) b.box(w, 4, 0.4, { color: trim, r: 0.04 }, { pos: [0, h + 2.6, s * (d / 2 - 0.2)] });
      b.box(w * 0.98, 0.3, d + 0.2, { color: 0xbfe8ff, mat: 'glow', r: 0, collide: false }, { pos: [0, h + 0.75, 0] });
    } else {
      // A slanted glass top.
      b.box(w + 0.4, 0.5, d + 0.4, { color: trim, r: 0.04 }, { pos: [0, h + 0.25, 0] });
      b.add(S.wedge(w, 5, d), { color: glass, pattern: Pattern.windows }, { pos: [0, h + 0.5, 0] });
    }
  }
  if (r() < 0.5) b.box(1.6, 1, 1.6, { color: 0xe23b3b, mat: 'glow', r: 0.05, collide: false }, { pos: [0, h + (style === 1 ? 8.4 : 5.6), 0] }); // aviation light
}

/**
 * Condominium tower: a solid wall with apartment windows, balcony slabs every few floors, a lobby
 * at the base and a rooftop crown.
 */
export function buildCondoTower(b: ModelBuilder, w: number, d: number, h: number, seed = 1) {
  const r = rng(seed * 17 + 3);
  const wall = TOWER_WALL[seed % TOWER_WALL.length];
  const accent = [0x2f6fdb, 0xc8553d, 0x3a9a5a, 0x8a6ab8, 0xd8a03a][seed % 5];
  b.box(w + 1.5, 4.5, d + 1.5, { color: 0xd8d4cc, pattern: Pattern.windows, r: 0.08 }, { pos: [0, 2.25, 0] });
  b.box(w, h - 4.5, d, { color: wall, pattern: Pattern.flats, r: 0.1 }, { pos: [0, 4.5 + (h - 4.5) / 2, 0] });
  // Balcony bands (every third floor, on the front and back) and an accent stripe up the front.
  for (let y = 9; y < h - 2; y += 9) for (const s of [-1, 1]) b.box(w + 0.8, 0.25, 1.2, { color: 0xf4f4f0, r: 0.03 }, { pos: [0, y, s * (d / 2 + 0.5)] });
  b.box(w * 0.2, h - 4.5, 0.3, { color: accent, r: 0.03 }, { pos: [w * 0.3, 4.5 + (h - 4.5) / 2, d / 2 + 0.1] });
  b.box(w + 0.5, 1.2, d + 0.5, { color: accent, r: 0.06 }, { pos: [0, h + 0.6, 0] });
  b.box(w * 0.5, 3, d * 0.5, { color: wall, r: 0.06 }, { pos: [0, h + 2.7, 0] });
  rooftop(b, w * 0.5, d * 0.5, h + 4.2, r);
}

/**
 * Mid-rise (3–8 floors) for the city blocks: shop at the ground floor with an awning and a
 * signboard, apartment/office windows above, roof clutter.
 */
export function buildMidrise(b: ModelBuilder, w: number, d: number, h: number, seed = 1) {
  const r = rng(seed * 13 + 5);
  const wall = MIDRISE_WALL[seed % MIDRISE_WALL.length];
  b.box(w, 3.6, d, { color: 0xe8e4dc, pattern: Pattern.windows, r: 0.06 }, { pos: [0, 1.8, 0] });
  b.box(w, h - 3.6, d, { color: wall, pattern: seed % 3 === 0 ? Pattern.windows : Pattern.flats, r: 0.08 }, { pos: [0, 3.6 + (h - 3.6) / 2, 0] });
  b.box(w + 0.3, 0.35, d + 0.3, { color: 0xc8c4bc, r: 0.04 }, { pos: [0, 3.6, 0] });
  // Awning + signboard over the shopfront.
  b.box(w - 0.6, 0.15, 1.6, { color: AWNING[seed % AWNING.length], pattern: Pattern.stripes, r: 0.02 }, { pos: [0, 3.0, d / 2 + 0.75], rot: [0.12, 0, 0] });
  b.box(w * 0.8, 1.0, 0.15, { color: AWNING[(seed + 3) % AWNING.length], r: 0.03 }, { pos: [0, 4.4, d / 2 + 0.1] });
  // Window AC units and a couple of balconies.
  const floors = Math.floor((h - 3.6) / 3);
  for (let f = 0; f < floors; f++) {
    if (r() < 0.55) b.box(0.6, 0.4, 0.4, { color: 0xe8e8e0, r: 0.03, collide: false }, { pos: [(r() - 0.5) * (w - 1.5), 4.6 + f * 3, d / 2 + 0.2] });
  }
  if (seed % 2 === 0 && floors > 1) b.box(w * 0.5, 0.15, 1, { color: 0xd8d4cc, r: 0.02 }, { pos: [-w * 0.15, 6.6, d / 2 + 0.5] });
  rooftop(b, w, d, h, r);
}

/**
 * Binondo shophouse (3–4 floors): a deep arcade at the street, wooden balconies with capiz-like
 * windows above, a tiled cornice, and red lanterns under the arcade.
 */
export function buildShophouse(b: ModelBuilder, w: number, d: number, floors = 3, seed = 1) {
  const r = rng(seed * 7 + 1);
  const wall = SHOP_WALL[seed % SHOP_WALL.length];
  const h = 3.6 + (floors - 1) * 3.2;
  b.box(w, 3.6, d - 2, { color: 0xe0d8c8, pattern: Pattern.windows, r: 0.05 }, { pos: [0, 1.8, -1] });
  // Arcade posts and the floor above overhanging the sidewalk.
  for (const s of [-1, 1]) b.box(0.5, 3.6, 0.5, { color: wall, r: 0.04 }, { pos: [s * (w / 2 - 0.25), 1.8, d / 2 - 0.25] });
  b.box(w, h - 3.6, d, { color: wall, pattern: Pattern.shophouse, r: 0.06 }, { pos: [0, 3.6 + (h - 3.6) / 2, 0] });
  b.box(w + 0.2, 0.3, 0.6, { color: PAL.narraDark, r: 0.03 }, { pos: [0, 3.75, d / 2 + 0.2] });
  b.box(w - 0.6, 0.9, 0.12, { color: PAL.narra, r: 0.02, collide: false }, { pos: [0, 4.3, d / 2 + 0.45] }); // balcony rail
  b.box(w + 0.4, 0.4, d + 0.4, { color: 0x8a3a2a, pattern: Pattern.tiles, r: 0.04 }, { pos: [0, h + 0.2, 0] });
  b.box(w * 0.7, 0.9, 0.12, { color: seed % 2 ? 0xc8281e : 0xffc93c, r: 0.03 }, { pos: [0, 3.05, d / 2 + 0.05] }); // signboard
  for (const s of [-0.25, 0.25]) {
    b.box(0.02, 0.3, 0.02, { color: 0x2a2a2a, r: 0, collide: false }, { pos: [s * w, 3.45, d / 2 - 0.6] });
    b.add(S.sphere(0.26, 10, 8), { color: 0xe8281e, mat: 'glow', jitter: 0, collide: false, sway: 0.3 }, { pos: [s * w, 3.05, d / 2 - 0.6], scale: [1, 1.25, 1] });
  }
  rooftop(b, w, d, h + 0.4, r);
}

/**
 * Walk-up with a fire-escape stair: a three-storey building whose open steel stair zigzags up the
 * +X side to a roof deck (with a parapet, a water tank and a view). Footprint w × d plus 2.6 m
 * for the stair on +X. Roof at y = 9.6.
 */
export const WALKUP_ROOF = 9.6;
export function buildWalkup(b: ModelBuilder, w = 10, d = 10, seed = 1) {
  const wall = MIDRISE_WALL[(seed + 4) % MIDRISE_WALL.length];
  const H = WALKUP_ROOF;
  b.box(w, H, d, { color: wall, pattern: Pattern.flats, r: 0.08 }, { pos: [0, H / 2, 0] });
  b.box(w * 0.8, 0.15, 1.5, { color: AWNING[seed % AWNING.length], pattern: Pattern.stripes, r: 0.02 }, { pos: [0, 3, d / 2 + 0.7], rot: [0.12, 0, 0] });
  // Roof parapet (open on +X at the stair top) and tank.
  b.box(w + 0.2, 1, 0.25, { color: 0xc8c4bc, r: 0.02 }, { pos: [0, H + 0.5, d / 2 - 0.12] });
  b.box(w + 0.2, 1, 0.25, { color: 0xc8c4bc, r: 0.02 }, { pos: [0, H + 0.5, -d / 2 + 0.12] });
  b.box(0.25, 1, d, { color: 0xc8c4bc, r: 0.02 }, { pos: [-w / 2 + 0.12, H + 0.5, 0] });
  b.box(0.25, 1, d - 3, { color: 0xc8c4bc, r: 0.02 }, { pos: [w / 2 - 0.12, H + 0.5, -1.5] });
  b.cyl(0.9, 1.6, { color: 0x2f6fdb, radial: 10 }, { pos: [-w / 2 + 1.5, H + 0.8, -d / 2 + 1.5] });
  // The stair: three flights along Z on the +X side, landings at each floor.
  const x = w / 2 + 1.3;
  const rise = H / 3;
  const n = Math.round(rise / 0.3);
  const run = (d - 3) / n;
  for (let f = 0; f < 3; f++) {
    const up = f % 2 === 0 ? -1 : 1; // first flight climbs toward -Z
    const z0 = up < 0 ? d / 2 - 1.5 : -d / 2 + 1.5;
    for (let i = 0; i < n; i++) {
      const top = f * rise + (i + 1) * (rise / n);
      b.box(2.2, 0.12, run + 0.02, { color: 0x4a4a52, r: 0 }, { pos: [x, top - 0.06, z0 + up * (i + 0.5) * run] });
    }
    // Landing at the top of this flight.
    const lz = up < 0 ? -d / 2 + 0.75 : d / 2 - 0.75;
    b.box(2.4, 0.15, 1.5, { color: 0x4a4a52, r: 0 }, { pos: [x, (f + 1) * rise - 0.075, lz] });
    b.box(0.08, 1, d, { color: 0x3a3a42, r: 0, collide: false }, { pos: [x + 1.15, (f + 1) * rise + 0.5, 0] });
  }
  b.box(0.12, H, 0.12, { color: 0x3a3a42, r: 0 }, { pos: [x + 1.1, H / 2, d / 2 - 0.2] });
  b.box(0.12, H, 0.12, { color: 0x3a3a42, r: 0 }, { pos: [x + 1.1, H / 2, -d / 2 + 0.2] });
}

/** A two-storey house for the inner streets (concrete, a gate, a small roof). */
export function buildCityHouse(b: ModelBuilder, w: number, d: number, seed = 1) {
  const wall = MIDRISE_WALL[(seed + 1) % MIDRISE_WALL.length];
  b.box(w, 6, d, { color: wall, pattern: Pattern.flats, r: 0.08 }, { pos: [0, 3, 0] });
  b.add(S.hipRoof(w + 0.8, d + 0.8, 1.6), { color: [0xa84a3a, 0x3a6a8a, 0x5a7a4a][seed % 3], pattern: Pattern.tiles }, { pos: [0, 6, 0] });
  b.box(w * 0.4, 1.8, 0.1, { color: 0x3a3a42, r: 0.02 }, { pos: [w * 0.2, 0.9, d / 2 + 0.05] });
  if (seed % 2) b.box(w * 0.6, 0.12, 1.2, { color: 0xd8d4cc, r: 0.02 }, { pos: [-w * 0.1, 3.2, d / 2 + 0.6] });
}

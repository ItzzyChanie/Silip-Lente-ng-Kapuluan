/**
 * Filipino houses and civic buildings (front faces +Z, ground at y = 0):
 * bahay kubo, concrete houses with galvanized-iron roofs, bahay na bato,
 * apartment blocks, barangay hall, chapel, school, gas stop, lookout tower.
 */
import { ModelBuilder, Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { closedGable } from './roofs';

const WALLS = [0xf4e6c8, 0xd8ecf0, 0xf6d6c8, 0xe8f0c8, 0xfff0b8, 0xe8d8f0, 0xc8e8d8, 0xf8f8f0];
const ROOFS = [0x8a9aa8, 0xb8452a, 0x3a6ad8, 0x2f8a5a, 0x9a6a4a, 0x6a7a88];

/** Corrugated galvanized-iron (GI) roof: a shallow gable with ribbed stripes. */
function giRoof(b: ModelBuilder, w: number, d: number, y: number, color: number, wall = 0xf4e6c8) {
  closedGable(b, w + 0.6, d + 0.6, Math.min(1.4, w * 0.22), { color, pattern: Pattern.stripes }, wall, { pos: [0, y, 0] }, { thick: 0.1, overhang: 0.3, fascia: 0xe8e8e8 });
}

function window_(b: ModelBuilder, x: number, y: number, z: number, w = 1, h = 1, grill = true) {
  b.box(w, h, 0.06, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [x, y, z] });
  b.box(w + 0.16, 0.1, 0.12, { color: 0xffffff, r: 0.02 }, { pos: [x, y - h / 2 - 0.05, z + 0.03] });
  if (grill) for (let i = 0; i < 4; i++) b.box(0.03, h, 0.03, { color: 0x2a2a30, r: 0 }, { pos: [x - w / 2 + (i + 0.5) * (w / 4), y, z + 0.05] });
}

/** Bahay kubo on stilts: bamboo walls, steep nipa roof, little ladder. */
export function buildBahayKubo(b: ModelBuilder, seed = 1) {
  const r = rng(seed);
  for (const [x, z] of [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4], [0, 0]] as const) b.cyl(0.12, 1.2, { color: PAL.narraDark, bevel: 0.03, radial: 6 }, { pos: [x, 0.6, z] });
  b.box(3.6, 0.15, 3.2, { color: PAL.bamboo, pattern: Pattern.planks, r: 0.04 }, { pos: [0, 1.25, 0] });
  b.box(3.4, 2.0, 3.0, { color: 0xd8b56a, pattern: Pattern.weave, r: 0.05 }, { pos: [0, 2.3, 0] });
  b.add(S.hipRoof(4.6, 4.2, 2.2), { color: PAL.thatch, pattern: Pattern.thatch, sway: 0.05 }, { pos: [0, 3.3, 0] });
  b.box(0.9, 1.5, 0.08, { color: PAL.narra, r: 0.03 }, { pos: [0.6, 2.05, 1.52] });
  b.box(0.8, 0.6, 0.08, { color: 0x6a4a2a, r: 0.02 }, { pos: [-0.9, 2.5, 1.52] });
  // Ladder.
  for (let i = 0; i < 4; i++) b.box(0.8, 0.06, 0.12, { color: PAL.bamboo, r: 0.02 }, { pos: [0.6, 0.3 + i * 0.3, 2.0 - i * 0.12] });
  for (const s of [-1, 1]) b.box(0.06, 1.4, 0.06, { color: PAL.bamboo, r: 0.02 }, { pos: [0.6 + s * 0.42, 0.65, 1.8], rot: [0.35, 0, 0] });
  if (r() < 0.6) b.add(S.roundedCylinder(0.28, 0.55, 0.04, 10), { color: 0x3a6ad8 }, { pos: [-1.9, 0.28, 1.6] }); // water drum
}

/** Concrete house (1–2 floors) with GI roof, window grills, a little gate + plants. */
export function buildConcreteHouse(b: ModelBuilder, seed = 1, floors = 1, w = 6, d = 6) {
  const r = rng(seed);
  const wall = WALLS[seed % WALLS.length];
  const fh = 2.8;
  b.box(w, fh * floors, d, { color: wall, r: 0.08 }, { pos: [0, (fh * floors) / 2, 0] });
  b.box(w + 0.05, 0.3, d + 0.05, { color: 0xb8b0a0, r: 0.03 }, { pos: [0, 0.15, 0] });
  for (let f = 0; f < floors; f++) {
    window_(b, -w / 4, fh * f + 1.6, d / 2 + 0.02, 1.2, 1);
    if (f > 0) window_(b, w / 4, fh * f + 1.6, d / 2 + 0.02, 1.2, 1);
    if (f > 0) b.box(w * 0.5, 0.12, 1.0, { color: 0xc8c0b0, r: 0.03 }, { pos: [w / 4, fh * f + 0.1, d / 2 + 0.5] }); // balcony
  }
  b.box(1.0, 2.1, 0.08, { color: [PAL.narra, 0x2f6a8a, 0x8a3a2a][seed % 3], r: 0.03 }, { pos: [w / 4, 1.05, d / 2 + 0.03] });
  giRoof(b, w, d, fh * floors, ROOFS[seed % ROOFS.length], wall);
  // Front yard: low wall with a grill gate, potted plants, maybe a water drum.
  b.box(w * 0.42, 0.9, 0.18, { color: wall, r: 0.04 }, { pos: [-w * 0.29, 0.45, d / 2 + 1.6] });
  b.box(w * 0.2, 0.9, 0.18, { color: wall, r: 0.04 }, { pos: [w * 0.4, 0.45, d / 2 + 1.6] });
  for (let i = 0; i < 6; i++) b.box(0.03, 1.1, 0.03, { color: 0x2a2a30, r: 0 }, { pos: [w * 0.06 + i * 0.2, 0.55, d / 2 + 1.6] });
  for (let i = 0; i < 2 + Math.floor(r() * 3); i++) {
    const x = -w / 2 + 0.5 + r() * (w - 1);
    b.add(S.roundedCylinder(0.18, 0.3, 0.03, 8), { color: 0xb8653a }, { pos: [x, 0.15, d / 2 + 1.1] });
    b.add(S.blob(0.28, 1, 0.15, i + seed), { color: [0x4f9a3e, 0xe23b6a, 0x5ea444][i % 3], sway: 0.3 }, { pos: [x, 0.5, d / 2 + 1.1] });
  }
  if (r() < 0.5) b.add(S.roundedCylinder(0.3, 0.8, 0.04, 10), { color: [0x3a6ad8, 0xe23b3b][seed % 2] }, { pos: [w / 2 - 0.4, 0.4, d / 2 - 0.4] });
}

/** Bahay na bato: adobe stone ground floor, wooden upper floor with capiz windows + ventanillas, tile roof. */
export function buildBahayNaBato(b: ModelBuilder, seed = 1, w = 9, d = 8) {
  b.box(w, 3, d, { color: PAL.adobe, pattern: Pattern.brick, r: 0.08 }, { pos: [0, 1.5, 0] });
  b.box(w + 1.0, 3.2, d + 0.6, { color: [0xf4e6c8, 0xe8d0b0, 0xd8e0e8][seed % 3], r: 0.08 }, { pos: [0, 4.6, 0.3] });
  b.box(w + 1.1, 0.25, d + 0.7, { color: PAL.narraDark, r: 0.04 }, { pos: [0, 3.05, 0.3] });
  // Capiz sliding windows (white grid) with ventanillas below.
  const n = Math.max(2, Math.floor(w / 2.2));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.6 + (i + 0.5) * ((w - 1.2) / n);
    b.box(1.6, 1.7, 0.1, { color: PAL.capiz, r: 0.02 }, { pos: [x, 4.9, d / 2 + 0.62] });
    for (let k = 0; k < 3; k++) b.box(1.62, 0.04, 0.12, { color: PAL.narraDark, r: 0 }, { pos: [x, 4.3 + k * 0.6, d / 2 + 0.64] });
    b.box(0.05, 1.7, 0.12, { color: PAL.narraDark, r: 0 }, { pos: [x, 4.9, d / 2 + 0.64] });
    b.box(1.6, 0.4, 0.1, { color: PAL.narra, r: 0.02 }, { pos: [x, 3.6, d / 2 + 0.62] });
    for (let k = 0; k < 5; k++) b.box(0.04, 0.38, 0.12, { color: 0x2a2a30, r: 0 }, { pos: [x - 0.6 + k * 0.3, 3.6, d / 2 + 0.66] });
  }
  b.box(1.8, 2.4, 0.12, { color: PAL.narraDark, r: 0.04 }, { pos: [0, 1.2, d / 2 + 0.02] });
  b.add(S.arch(2.4, 2.8, 0.3, 0.3), { color: PAL.stone }, { pos: [0, 0, d / 2 + 0.1] });
  b.add(S.hipRoof(w + 1.8, d + 1.6, 2.2), { color: PAL.roofTile, pattern: Pattern.tiles }, { pos: [0, 6.2, 0.3] });
}

/** Apartment / commercial block, shops at street level. */
export function buildApartment(b: ModelBuilder, seed = 1, floors = 3, w = 10, d = 8) {
  const wall = WALLS[(seed + 3) % WALLS.length];
  const fh = 3;
  b.box(w, fh * floors, d, { color: wall, r: 0.1 }, { pos: [0, (fh * floors) / 2, 0] });
  b.box(w + 0.2, 0.4, d + 0.2, { color: 0xb8b0a0, r: 0.05 }, { pos: [0, fh * floors + 0.2, 0] });
  for (let f = 1; f < floors; f++) for (let i = 0; i < 3; i++) window_(b, -w / 3 + i * (w / 3), fh * f + 1.6, d / 2 + 0.02, 1.3, 1.1);
  b.box(w - 1, 2.2, 0.08, { color: [0x8a5a3a, 0x3a5a8a, 0x5a8a3a][seed % 3], r: 0.03 }, { pos: [0, 1.2, d / 2 + 0.02] }); // roll-up shop doors
  for (let i = 0; i < 8; i++) b.box(w - 1, 0.03, 0.1, { color: 0x2a2a30, r: 0 }, { pos: [0, 0.3 + i * 0.25, d / 2 + 0.06] });
  b.box(w, 0.12, 1.4, { color: [PAL.jeepRed, PAL.jeepBlue, PAL.jeepGreen][seed % 3], r: 0.03 }, { pos: [0, 2.7, d / 2 + 0.7] }); // awning
  // Rooftop water tank.
  b.add(S.roundedCylinder(0.7, 1.4, 0.06, 12), { color: 0x3a6ad8 }, { pos: [w / 2 - 1.2, fh * floors + 1.1, -d / 2 + 1.2] });
}

/** Barangay hall: civic building with a covered porch and a flag. */
export function buildBarangayHall(b: ModelBuilder) {
  b.box(12, 3.4, 8, { color: 0xf4f0e0, r: 0.1 }, { pos: [0, 1.7, 0] });
  b.box(12.4, 0.5, 8.4, { color: PAL.jeepBlue, r: 0.05 }, { pos: [0, 3.65, 0] });
  closedGable(b, 13, 9, 1.8, { color: PAL.roofTile, pattern: Pattern.tiles }, 0xf4f0e0, { pos: [0, 3.9, 0] });
  b.box(5, 0.2, 2.4, { color: 0xc8c0b0, r: 0.04 }, { pos: [0, 0.1, 5.2] });
  for (const x of [-2.2, 2.2]) b.cyl(0.15, 3.2, { color: 0xffffff, bevel: 0.03, radial: 10 }, { pos: [x, 1.7, 6.2] });
  b.box(5.2, 0.25, 2.6, { color: PAL.jeepRed, r: 0.04 }, { pos: [0, 3.35, 5.2] });
  for (const x of [-4, 4]) window_(b, x, 1.8, 4.02, 1.6, 1.2);
  b.box(1.6, 2.4, 0.1, { color: PAL.narra, r: 0.03 }, { pos: [0, 1.2, 4.03] });
  b.box(6, 0.8, 0.12, { color: PAL.jeepBlue, r: 0.03 }, { pos: [0, 4.4, 4.25] }); // name board
}

/** Small barrio chapel with a bell gable. */
export function buildChapel(b: ModelBuilder) {
  b.box(6, 4, 9, { color: 0xf4ecd8, r: 0.08 }, { pos: [0, 2, 0] });
  closedGable(b, 6.8, 9.6, 2.2, { color: PAL.roofTile, pattern: Pattern.tiles }, 0xf4ecd8, { pos: [0, 4, 0] });
  b.box(6.2, 2.4, 0.5, { color: 0xf4ecd8, r: 0.06 }, { pos: [0, 5.2, 4.5] });
  b.add(S.arch(1.6, 1.8, 0.4, 0.25), { color: 0xf4ecd8 }, { pos: [0, 5.4, 4.5] });
  b.add(S.roundedCylinder(0.35, 0.5, 0.05, 10), { color: 0xc9962e }, { pos: [0, 5.9, 4.5] }); // bell
  b.box(0.2, 1.0, 0.1, { color: 0x6a4a2a, r: 0.02 }, { pos: [0, 7.1, 4.6] });
  b.box(0.6, 0.15, 0.1, { color: 0x6a4a2a, r: 0.02 }, { pos: [0, 7.3, 4.6] });
  b.box(1.6, 2.6, 0.1, { color: PAL.narraDark, r: 0.04 }, { pos: [0, 1.3, 4.52] });
  for (const z of [-2.5, 0.5]) for (const s of [-1, 1]) b.box(0.1, 1.4, 0.8, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [s * 3.02, 2.4, z] });
}

/** Elementary school building: long one-storey classrooms + covered walkway. Front +Z. */
export function buildSchool(b: ModelBuilder, rooms = 4) {
  const w = rooms * 7;
  b.box(w, 3.2, 7, { color: 0xf4f0d8, r: 0.1 }, { pos: [0, 1.6, 0] });
  b.box(w + 0.2, 0.6, 7.2, { color: PAL.jeepGreen, r: 0.05 }, { pos: [0, 0.3, 0] });
  giRoof(b, w, 7, 3.2, PAL.jeepRed, 0xf4f0d8);
  b.box(w, 0.15, 2.4, { color: 0xc8c0b0, r: 0.03 }, { pos: [0, 0.08, 4.7] });
  for (let i = 0; i <= rooms * 2; i++) b.cyl(0.1, 3, { color: PAL.jeepGreen, bevel: 0.02, radial: 8 }, { pos: [-w / 2 + i * (w / (rooms * 2)), 1.5, 5.8] });
  b.box(w + 0.4, 0.2, 2.8, { color: PAL.jeepRed, r: 0.03 }, { pos: [0, 3.05, 4.8] });
  for (let i = 0; i < rooms; i++) {
    const x = -w / 2 + 3.5 + i * 7;
    b.box(1.0, 2.2, 0.08, { color: PAL.narra, r: 0.03 }, { pos: [x - 2, 1.1, 3.52] });
    window_(b, x + 1, 1.8, 3.52, 2.6, 1.1);
    b.box(2.6, 1.2, 0.05, { color: 0x2f5a3a, r: 0.01 }, { pos: [x + 1, 1.8, -3.53] }); // chalkboard side (back)
  }
}

/** Roadside gas stop (original, unbranded): canopy, pumps and a mini-mart. */
export function buildGasStop(b: ModelBuilder) {
  b.box(10, 0.5, 7, { color: 0xf4f4f4, r: 0.1 }, { pos: [0, 5, 0] });
  b.box(10.1, 0.35, 7.1, { color: PAL.jeepGreen, r: 0.05 }, { pos: [0, 4.65, 0] });
  for (const [x, z] of [[-3.5, -2], [3.5, -2], [-3.5, 2], [3.5, 2]] as const) b.box(0.4, 4.5, 0.4, { color: 0xf4f4f4, r: 0.08 }, { pos: [x, 2.25, z] });
  for (const x of [-1.6, 1.6]) {
    b.box(0.6, 1.5, 0.4, { color: PAL.jeepGreen, r: 0.08 }, { pos: [x, 0.75, 0] });
    b.box(0.5, 0.5, 0.05, { color: 0x2a2a30, r: 0.02 }, { pos: [x, 1.15, 0.22] });
    b.box(0.8, 0.2, 1.2, { color: 0xc8c0b0, r: 0.04 }, { pos: [x, 0.1, 0] });
  }
  b.box(7, 3.2, 5, { color: 0xf4f4f4, r: 0.08 }, { pos: [0, 1.6, -7] });
  b.box(5.5, 1.8, 0.06, { color: 0x9fd3f0, mat: 'glass', r: 0.02, collide: false }, { pos: [0, 1.6, -4.47] });
  b.box(7.2, 0.6, 0.15, { color: PAL.jeepGreen, r: 0.03 }, { pos: [0, 3.0, -4.4] });
}

/**
 * Climbable lookout tower: three straight stair flights in a square spiral
 * around a central frame, viewing deck at `h`. Base 6×6 centered on the origin.
 */
export function buildLookoutTower(b: ModelBuilder, h = 12) {
  const flights = 3;
  const rise = h / flights;
  const steps = Math.round(rise / 0.33);
  const sh = rise / steps;
  const sd = 4.2 / steps;
  // Corner posts + bracing.
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]] as const) b.box(0.3, h + 1.2, 0.3, { color: PAL.narraDark, r: 0.05 }, { pos: [x, (h + 1.2) / 2, z] });
  // Flights run along X on alternating sides (z = +2.2, -2.2, +2.2...), each spanning x∈[-2.1, 2.1].
  // Landings sit just PAST the end of a flight (x beyond ±2.1) so they never roof over the stairs.
  for (let k = 0; k < flights; k++) {
    const z = k % 2 ? -2.2 : 2.2;
    const dir = k % 2 ? 1 : -1;
    for (let i = 0; i < steps; i++) {
      const y = rise * k + sh * (i + 1);
      b.box(sd + 0.02, 0.18, 1.6, { color: PAL.narra, pattern: Pattern.planks, r: 0.02 }, { pos: [-dir * 2.1 + dir * (i + 0.5) * sd, y - 0.09, z] });
    }
    if (k < flights - 1) b.box(1.3, 0.2, 6.2, { color: PAL.narra, pattern: Pattern.planks, r: 0.03 }, { pos: [dir * 2.75, rise * (k + 1) - 0.1, 0] });
  }
  // Deck with an opening above the last flight (z∈[1.4,3], x∈[-2.1,2.4]).
  const deck = (x0: number, x1: number, z0: number, z1: number) =>
    b.box(x1 - x0, 0.3, z1 - z0, { color: PAL.narra, pattern: Pattern.planks, r: 0.04 }, { pos: [(x0 + x1) / 2, h - 0.15, (z0 + z1) / 2] });
  deck(-3.6, 3.6, -3.6, 1.4);
  deck(-3.6, -2.1, 1.4, 3.6);
  deck(2.4, 3.6, 1.4, 3.6);
  deck(-2.1, 2.4, 3.0, 3.6);
  // Open railings (top bar + slats) so the view down over the town stays clear.
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const yaw = Math.atan2(x1 - x0, z1 - z0);
    b.box(0.1, 0.1, len, { color: PAL.narraDark, r: 0.03 }, { pos: [(x0 + x1) / 2, h + 0.95, (z0 + z1) / 2], rot: [0, yaw, 0] });
    const n = Math.max(2, Math.round(len / 0.9));
    for (let i = 0; i <= n; i++) b.box(0.07, 0.95, 0.07, { color: PAL.narraDark, r: 0.02 }, { pos: [x0 + ((x1 - x0) * i) / n, h + 0.48, z0 + ((z1 - z0) * i) / n] });
  };
  rail(-3.55, 3.55, 3.55, 3.55);
  rail(-3.55, -3.55, 3.55, -3.55);
  rail(3.55, -3.55, 3.55, 3.55);
  rail(-3.55, -3.55, -3.55, 3.55);
  rail(-2.1, 1.35, 2.4, 1.35); // around the stair opening
  b.add(S.hipRoof(8.4, 8.4, 1.8), { color: PAL.thatch, pattern: Pattern.thatch }, { pos: [0, h + 3.1, 0] });
  for (const [x, z] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]] as const) b.cyl(0.08, 3.1, { color: PAL.narraDark, bevel: 0.02, radial: 6 }, { pos: [x, h + 1.55, z] });
}

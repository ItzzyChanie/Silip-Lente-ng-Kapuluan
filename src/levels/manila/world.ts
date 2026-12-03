/**
 * Manila core builds: the Pasig quays and the bay seawall, the Esplanade promenade (gap 1) and its
 * stairs, Jones Bridge (its middle span is gap 2) with lamps and statues, the light-rail viaduct
 * (two tracks; a missing segment is the side gap) and its three stations (platforms, canopies,
 * ticket gates, stairs and an escalator down to the sidewalk), Plaza Liwanag and the National
 * Museum of Fine Arts with its entrance staircase (gap 3). The rest of the city is in city.ts and
 * landmarks.ts. Gap pieces are staged by their old photos (stage* below).
 */
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPalm } from '@/models/nature';
import { buildBench, buildLampPost, buildPosterStand } from '@/models/props';
import { buildArko, buildBarricade, buildGiantParol } from '@/models/worldProps';
import { buildBalustrade, buildItalianLamp, buildTicketGates } from '@/models/manila';
import { buildCity } from './city';
import { buildLandmarks } from './landmarks';
import { BAY, BOUNDS, BRIDGE, bridgeY, ESPLANADE, ESP_STAIRS, JUNCTIONS, LRT, MUSEUM, PLATFORM_Y, RIVER, STATIONS, STATION_LEN, museumStepZ } from './terrain';

const FIXED = { flags: { anchored: true } };
const WALL = { flags: { anchored: true, photographable: false } };
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const STONE = 0xc8c0b0;
const CONCRETE = 0xb8b4ac;

/** Taft Avenue, northbound lane: where the stalled traffic blocks the jeep (in front of City Hall). */
export const BARRICADE = { x: 48.8, z: -186 };

// ---- Gap 1: the esplanade deck ----
export function esplanadeSpan(b: B, x0: number, x1: number) {
  const { y, z0, z1 } = ESPLANADE;
  const zc = (z0 + z1) / 2;
  b.box(x1 - x0, 0.3, z1 - z0, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [(x0 + x1) / 2, y - 0.15, zc] });
  b.at({ pos: [(x0 + x1) / 2, y, z0 + 0.2] }, () => buildBalustrade(b, x1 - x0, 1.05, 4)); // river-side balustrade
  for (let x = x0 + 1; x < x1; x += 4) b.box(0.5, y - RIVER.bed, 0.5, { color: CONCRETE, r: 0.04 }, { pos: [x, (y + RIVER.bed) / 2 - 0.15, z0 + 0.8] });
}

// ---- Gap 2: Jones Bridge's middle span ----
/** Deck segments that follow the bridge's hump from zA to zB: slab, road, sidewalks, fascia, balustrades. */
export function bridgeSpan(b: B, zA: number, zB: number) {
  const { x, w, road } = BRIDGE;
  const n = Math.max(1, Math.ceil((zB - zA) / 2));
  const step = (zB - zA) / n;
  for (let i = 0; i < n; i++) {
    const z0 = zA + i * step, z1 = z0 + step;
    const y0 = bridgeY(z0), y1 = bridgeY(z1);
    const ym = (y0 + y1) / 2, zm = (z0 + z1) / 2;
    const len = Math.hypot(step, y1 - y0) + 0.04;
    const rot: [number, number, number] = [-Math.atan2(y1 - y0, step), 0, 0];
    b.box(w, 1.2, len, { color: CONCRETE, r: 0, outline: false }, { pos: [x, ym - 0.6, zm], rot });
    b.box(road, 0.04, len, { color: 0x4a4a50, r: 0, outline: false, collide: false }, { pos: [x, ym + 0.02, zm], rot });
    if (i % 2 === 0) b.box(0.14, 0.02, Math.min(len, 1.6), { color: 0xf4f4ee, r: 0, outline: false, collide: false }, { pos: [x, ym + 0.05, zm], rot });
    for (const sd of [-1, 1]) {
      b.box((w - road) / 2, 0.15, len, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.01, outline: false }, { pos: [x + sd * (road / 2 + (w - road) / 4), ym + 0.075, zm], rot });
      // The stone fascia down the side, over the arches.
      b.box(0.6, ym + 1.4, len, { color: STONE, pattern: Pattern.brick, r: 0 }, { pos: [x + sd * (w / 2 - 0.3), (ym - 1.4) / 2, zm], rot });
    }
  }
  // Balustrades in ~6.5 m runs (pedestals at the joints), tilted with the deck.
  const m = Math.max(1, Math.ceil((zB - zA) / 6.5));
  const run = (zB - zA) / m;
  for (let i = 0; i < m; i++) {
    const za = zA + i * run, zb = za + run;
    const ya = bridgeY(za) + 0.15, yb = bridgeY(zb) + 0.15;
    const ang = Math.atan2(yb - ya, run);
    for (const sd of [-1, 1]) b.at({ pos: [x + sd * (w / 2 - 0.25), (ya + yb) / 2, (za + zb) / 2], rot: [-ang, Math.PI / 2, 0] }, () => buildBalustrade(b, Math.hypot(run, yb - ya), 1.05, run));
  }
}
/** The arches and piers under the deck (spans between the quays and the two piers). */
function bridgeArches(b: B, spans: [number, number][]) {
  const { x, w } = BRIDGE;
  for (const [za, zb] of spans) {
    const L = zb - za;
    for (const sd of [-1, 1]) b.add(S.archWall(L / 2, 6.4, 0.6, L / 2 - 2, 6), { color: STONE, pattern: Pattern.brick }, { pos: [x + sd * (w / 2 - 0.3), RIVER.bed, (za + zb) / 2], rot: [0, Math.PI / 2, 0], scale: [2, 1, 1] });
    // The arch's soffit (underside) seen between the facings.
    b.box(w - 1.2, 0.5, L - 4, { color: 0xb8b0a0, r: 0, outline: false }, { pos: [x, -1.0, (za + zb) / 2] });
  }
}
export function bridgePier(b: B, z: number) {
  const { x, w } = BRIDGE;
  const h = -0.6 - RIVER.bed;
  b.box(w + 2, h, 3.6, { color: STONE, pattern: Pattern.brick, r: 0.06 }, { pos: [x, RIVER.bed + h / 2, z] });
  // Cutwaters up- and downstream, capped.
  for (const sd of [-1, 1]) {
    b.box(2.55, h, 2.55, { color: STONE, pattern: Pattern.brick, r: 0.04 }, { pos: [x + sd * (w / 2 + 1), RIVER.bed + h / 2, z], rot: [0, Math.PI / 4, 0] });
    b.box(1.2, 0.5, 4.2, { color: 0xe8e0d0, r: 0.06 }, { pos: [x + sd * (w / 2 + 0.6), RIVER.y + 1.4, z] });
  }
}
function bridgeLamps(b: B, zs: number[]) {
  for (const z of zs) for (const sd of [-1, 1]) b.at({ pos: [BRIDGE.x + sd * (BRIDGE.w / 2 - 0.85), bridgeY(z) + 0.15, z] }, () => buildItalianLamp(b, 4.8));
}
/** A stylized allegorical statue on a tall pedestal (the bridge's four corners). */
function bridgeStatue(b: B, x: number, z: number, seed: number) {
  b.box(1.9, 0.5, 1.9, { color: STONE, r: 0.05 }, { pos: [x, 0.25, z] });
  b.box(1.5, 2.4, 1.5, { color: 0xeee8da, r: 0.08 }, { pos: [x, 1.7, z] });
  b.box(1.8, 0.3, 1.8, { color: STONE, r: 0.05 }, { pos: [x, 3.05, z] });
  const c = 0xd8d0c0; // pale stone figures
  b.add(S.capsule(0.32, 1.1, 4, 10), { color: c }, { pos: [x, 4.1, z] });
  b.box(0.9, 1.1, 0.7, { color: c, r: 0.2 }, { pos: [x, 3.65, z] });
  b.add(S.sphere(0.24, 10, 8), { color: c }, { pos: [x, 4.95, z] });
  b.box(0.18, 0.9, 0.18, { color: c, r: 0.06 }, { pos: [x + (seed % 2 ? 0.45 : -0.45), 4.6, z], rot: [0, 0, seed % 2 ? -0.5 : 0.5] });
  if (seed % 2) b.add(S.sphere(0.22, 8, 6), { color: c }, { pos: [x + 0.7, 5.05, z] }); // a child on her arm
}

// ---- Gap 3: the museum's entrance staircase ----
export function museumStep(b: B, i: number) {
  const top = (i + 1) * MUSEUM.stepH;
  b.box(MUSEUM.w, top, MUSEUM.stepD + 0.02, { color: 0xe8e0d0, r: 0.02 }, { pos: [0, top / 2, museumStepZ(i)] });
}

// ---- Side gap: the light-rail viaduct segment ----
export function viaduct(b: B, z0: number, z1: number) {
  const { x, y, track } = LRT;
  const zc = (z0 + z1) / 2;
  const len = z1 - z0;
  b.box(8, 1.2, len, { color: CONCRETE, r: 0.04 }, { pos: [x, y - 0.6, zc] });
  b.box(5, 0.8, len, { color: 0xa8a49c, r: 0.04 }, { pos: [x, y - 1.6, zc] }); // box girder
  for (const s of [-1, 1]) {
    for (const t of [-0.75, 0.75]) b.box(0.18, 0.16, len, { color: 0x6a6a72, r: 0.02 }, { pos: [x + s * track + t, y + 0.08, zc] });
    b.box(0.25, 1, len, { color: 0xd8d4cc, r: 0.03 }, { pos: [x + s * 3.9, y + 0.5, zc] });
  }
  for (let z = z0 + 0.6; z < z1; z += 0.9) for (const s of [-1, 1]) b.box(2.2, 0.1, 0.25, { color: 0x5a4a3a, r: 0, outline: false }, { pos: [x + s * track, y + 0.03, z] });
  // Catenary posts and wire.
  for (let z = z0 + 6; z < z1 - 1; z += 24) {
    b.box(0.2, 5, 0.2, { color: 0x6a6a72, r: 0 }, { pos: [x, y + 2.5, z] });
    b.box(4.4, 0.15, 0.15, { color: 0x6a6a72, r: 0 }, { pos: [x, y + 4.9, z] });
  }
  for (const s of [-1, 1]) b.box(0.04, 0.04, len, { color: 0x2a2a2a, r: 0, collide: false, outline: false }, { pos: [x + s * track, y + 4.7, zc] });
}

function river(L: LevelBuilder) {
  const x0 = BAY.x;
  const x1 = 180;
  L.spawn('quays', (b) => {
    for (const z of [RIVER.z1 + 0.5, RIVER.z0 - 0.5]) b.box(x1 - x0, -RIVER.bed + 0.1, 1, { color: STONE, pattern: Pattern.brick, r: 0.05 }, { pos: [(x0 + x1) / 2, RIVER.bed / 2, z] });
    // The seawall along the bay (south and north of the river mouth).
    b.box(1.2, -BAY.floor + 0.1, RIVER.z0 + 272, { color: STONE, pattern: Pattern.brick, r: 0.05 }, { pos: [BAY.x - 0.6, BAY.floor / 2, (RIVER.z0 - 272) / 2] });
    b.box(1.2, -BAY.floor + 0.1, BOUNDS[3] - RIVER.z1, { color: STONE, pattern: Pattern.brick, r: 0.05 }, { pos: [BAY.x - 0.6, BAY.floor / 2, (BOUNDS[3] + RIVER.z1) / 2] });
  }, {}, WALL);
  // Street-level parapets along both quays (openings at the bridge and the esplanade stairs), and
  // the bay railing.
  L.spawn('parapets', (b) => {
    const runs: [number, number, number][] = [
      [x0, ESP_STAIRS.x0 + ESP_STAIRS.n * ESP_STAIRS.run - 0.2, RIVER.z1 + 0.6],
      [BRIDGE.w / 2 + 0.2, x1, RIVER.z1 + 0.6],
      [x0, -BRIDGE.w / 2 - 0.2, RIVER.z0 - 0.6],
      [BRIDGE.w / 2 + 0.2, x1, RIVER.z0 - 0.6],
    ];
    for (const [a, c, z] of runs) b.box(c - a, 1, 0.5, { color: STONE, r: 0.04 }, { pos: [(a + c) / 2, 0.5, z] });
    for (const [z0, z1] of [[-270, RIVER.z0 - 0.4], [RIVER.z1 + 0.4, BOUNDS[3] - 2]] as const) {
      b.box(0.35, 1.05, z1 - z0, { color: 0xe8e4da, r: 0.03 }, { pos: [BAY.x + 0.2, 0.52, (z0 + z1) / 2] });
      b.box(0.5, 0.15, z1 - z0, { color: 0xd8d0c0, r: 0.03 }, { pos: [BAY.x + 0.2, 1.1, (z0 + z1) / 2] });
    }
  }, {}, { ...FIXED, tags: ['parapet'] });
}

/** Clumps of water hyacinth floating along the quays (the Pasig's famous river plant). */
function hyacinth(L: LevelBuilder) {
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = BAY.x + 30 + r() * 330;
    if (Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 + 3 || Math.abs(x - LRT.x) < 3) continue;
    const north = r() < 0.5;
    const z = north ? RIVER.z1 - 2 - r() * 6 : RIVER.z0 + 2 + r() * 6;
    L.spawn('water-hyacinth', (b) => {
      const n = 4 + Math.floor(r() * 5);
      for (let k = 0; k < n; k++) {
        const ox = (r() - 0.5) * 3, oz = (r() - 0.5) * 1.6;
        b.add(S.sphere(0.45 + r() * 0.2, 8, 5), { color: [0x3f8a3a, 0x4f9a42][k % 2], collide: false, sway: 0.2 }, { pos: [ox, 0.08, oz], scale: [1, 0.35, 1] });
        if (r() < 0.45) b.add(S.sphere(0.12, 6, 5), { color: 0xb88ae8, collide: false }, { pos: [ox, 0.32, oz] });
      }
    }, { pos: [x, RIVER.y, z] }, { ...FIXED, group: 'river-plants', tags: ['floats', 'water_hyacinth', 'plant'] });
  }
}

function esplanade(L: LevelBuilder) {
  const { x0, x1, gap0, gap1, y, z0, z1 } = ESPLANADE;
  L.spawn('esplanade', (b) => {
    esplanadeSpan(b, x0, gap0);
    esplanadeSpan(b, gap1, x1);
    // West end wall, and the stairs up to the street at the east end (rising toward +X).
    b.box(0.5, 1.6, z1 - z0, { color: STONE, r: 0.04 }, { pos: [x0 - 0.25, y + 0.8, (z0 + z1) / 2] });
    const { n, x0: sx, run } = ESP_STAIRS;
    const rise = -y / n;
    for (let i = 0; i < n; i++) {
      const top = y + (i + 1) * rise;
      b.box(run + 0.02, top - RIVER.bed, z1 - z0 - 1, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [sx + (i + 0.5) * run, (top + RIVER.bed) / 2, (z0 + z1) / 2 + 0.5] });
    }
    const lx0 = sx + n * run;
    b.box(4, -RIVER.bed, RIVER.z1 - z0, { color: 0xd8ccb0, pattern: Pattern.cobble, r: 0.02 }, { pos: [lx0 + 2, RIVER.bed / 2, (z0 + RIVER.z1) / 2] });
  }, {}, { ...FIXED, tags: ['esplanade'] });
  for (let x = x0 + 6; x < x1 - 4; x += 12) {
    if (x > gap0 - 2 && x < gap1 + 2) continue;
    const planter = x + 9 < x1 - 4 && !(x + 9 > gap0 - 2 && x + 9 < gap1 + 2);
    L.spawn('esp-props', (b) => {
      buildItalianLamp(b, 4.2);
      b.at({ pos: [5, 0, -0.4], rot: [0, Math.PI, 0] }, () => buildBench(b));
      // Planters with landscaping against the quay wall.
      if (planter) {
        b.box(2.4, 0.6, 1, { color: 0xb8a890, r: 0.05 }, { pos: [9, 0.3, 0] });
        b.add(S.blob(0.8, 1, 0.2, Math.abs(x)), { color: 0x3f8a3a, collide: false }, { pos: [9, 0.9, 0] });
        b.add(S.sphere(0.18, 6, 5), { color: [0xff4f6d, 0xffc93c, 0xff7aa8][Math.abs(x) % 3], collide: false }, { pos: [9.5, 1.2, 0.2] });
      }
    }, { pos: [x, y, z1 - 0.6] }, { ...FIXED, group: 'props' });
  }
  // The esplanade's old photo, on a stand near the start.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [-110, y, z1 - 0.8], rot: [0, Math.PI, 0] }, FIXED);
}

function jonesBridge(L: LevelBuilder) {
  const { gap0, gap1, pierZ } = BRIDGE;
  L.spawn('jones-bridge', (b) => {
    bridgeSpan(b, RIVER.z0, gap0);
    bridgeSpan(b, gap1, RIVER.z1);
    bridgeArches(b, [[RIVER.z0, pierZ[0]], [pierZ[1], RIVER.z1]]);
    for (const z of pierZ) bridgePier(b, z);
    // Twisted ends where the middle span fell.
    for (const z of [gap1, gap0]) for (let k = -4; k <= 4; k++) b.box(0.06, 0.06, 0.8, { color: 0x6a4a3a, r: 0, collide: false }, { pos: [BRIDGE.x + k * 1.4, bridgeY(z) - 0.6, z + (z > (gap0 + gap1) / 2 ? -0.3 : 0.3)], rot: [0.4 * k, 0, 0] });
  }, {}, { ...FIXED, tags: ['jones_bridge', 'bridge', 'landmark'] });
  L.spawn('bridge-lamps', (b) => bridgeLamps(b, [RIVER.z1 - 3, RIVER.z1 - 16, gap0 - 2, RIVER.z0 + 16, RIVER.z0 + 3]), {}, { ...FIXED, group: 'lamps', tags: ['streetlamp', 'jones_bridge'] });
  // The four statues at the bridge ends (on the quay, beside the parapet openings).
  L.spawn('bridge-statues', (b) => {
    let k = 0;
    for (const sd of [-1, 1]) for (const z of [RIVER.z1 + 2.2, RIVER.z0 - 2.2]) bridgeStatue(b, sd * (BRIDGE.w / 2 + 1.4), z, k++);
  }, {}, { ...FIXED, tags: ['statue', 'jones_bridge'] });
}

// ---- The light rail: viaduct, columns, stations ----
function lrt(L: LevelBuilder) {
  L.spawn('lrt', (b) => {
    viaduct(b, LRT.z1, LRT.gap0);
    viaduct(b, LRT.gap1, LRT.z0);
    for (let z = LRT.z0 - 6; z > LRT.z1; z -= 12) {
      if (z < LRT.gap1 + 1 && z > LRT.gap0 - 1) continue;
      if (JUNCTIONS.some((j) => j.pos[0] === LRT.x && Math.abs(z - j.pos[1]) < j.hz + 2.5)) continue;
      if (STATIONS.some((s) => Math.abs(z - s.z) < STATION_LEN / 2 + 1)) continue;
      const h = LRT.y - 2;
      const bot = z < RIVER.z1 + 1 && z > RIVER.z0 - 1 ? RIVER.bed : 0;
      b.box(1.4, h - bot, 1.4, { color: CONCRETE, r: 0.06 }, { pos: [LRT.x, (h + bot) / 2, z] });
      b.box(5.4, 0.8, 1.8, { color: CONCRETE, r: 0.06 }, { pos: [LRT.x, h - 0.4, z] });
    }
  }, {}, { ...FIXED, tags: ['lrt', 'viaduct'] });
  for (const st of STATIONS) L.spawn(`station-${st.id}`, (b) => buildStation(b, st.z, st.id === 'hidalgo' ? 1 : -1), {}, { ...FIXED, tags: ['station', 'lrt', `station_${st.id}`] });
  const sz = LRT.stationZ;
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [LRT.x - 6.6, PLATFORM_Y, sz - 6], rot: [0, Math.PI / 2, 0] }, FIXED);
}

/** Platform half-width range (|x - LRT.x|) and the station's stair geometry. */
export const PLAT = { in: 4.1, out: 7.5, stairIn: 8.1, stairOut: 10.8 };
export const stairRun = () => {
  const n = Math.ceil(PLATFORM_Y / 0.3);
  return { n, rise: PLATFORM_Y / n, run: 0.38, len: n * 0.38 };
};
/** Bottom of a station's stairs (on the sidewalk) — side −1 west, +1 east. */
export function stairFoot(z: number, dir: 1 | -1, side: 1 | -1): [number, number, number] {
  const end = z + dir * (STATION_LEN / 2) + dir * (stairRun().len + 1.2);
  return [LRT.x + side * (PLAT.stairIn + PLAT.stairOut) / 2, 0, end];
}

/**
 * A station: side platforms outside the two tracks (with railings and a canopy over the whole
 * width), ticket gates at the end that leads down, a landing out over each sidewalk, stairs on the
 * west side and an escalator-style stair on the east, both descending along `dir`.
 */
function buildStation(b: B, z: number, dir: 1 | -1) {
  const { x } = LRT;
  const Y = PLATFORM_Y;
  const half = STATION_LEN / 2;
  const { n, rise, run } = stairRun();
  for (const s of [-1, 1] as const) {
    const pc = x + s * (PLAT.in + PLAT.out) / 2;
    const pw = PLAT.out - PLAT.in;
    // Platform slab and its yellow safety line.
    b.box(pw, 1.6, STATION_LEN, { color: 0xd8d4cc, pattern: Pattern.tiles, r: 0.04 }, { pos: [pc, Y - 0.8, z] });
    b.box(0.3, 0.02, STATION_LEN, { color: 0xffd23c, r: 0, collide: false, outline: false }, { pos: [x + s * (PLAT.in + 0.4), Y + 0.01, z] });
    // Outer railing (open at the landing).
    const lz0 = z + dir * (half - 3.5);
    const railLen = STATION_LEN - 3.5;
    b.box(0.12, 1.1, railLen, { color: 0x6a8a9a, r: 0.02 }, { pos: [x + s * (PLAT.out - 0.06), Y + 0.55, z - dir * 1.75] });
    // Canopy posts above. (The platforms rest on hammerhead piers in the median, below.)
    for (let k = -1; k <= 1; k++) {
      const cz = z + k * (half - 2);
      b.box(0.3, 4.1, 0.3, { color: 0x6a6a72, r: 0.03 }, { pos: [x + s * (PLAT.out - 0.3), Y + 2.05, cz] });
      if (s < 0) {
        // A central pier (in the median, clear of the traffic lanes) and its crossbeam under both
        // platforms — moved toward the station's middle if it would stand in a junction.
        let pz = cz;
        for (let t = 0; t < 30 && JUNCTIONS.some((j) => j.pos[0] === x && Math.abs(pz - j.pos[1]) < j.hz + 2.4); t++) pz -= Math.sign(k || 1) * 0.5;
        b.box(1.5, Y - 2.6, 1.5, { color: CONCRETE, r: 0.05 }, { pos: [x, (Y - 2.6) / 2, pz] });
        b.box(2 * PLAT.out, 1.1, 1.6, { color: CONCRETE, r: 0.05 }, { pos: [x, Y - 2.15, pz] });
      }
    }
    // Ticket gates across the platform near the landing.
    b.at({ pos: [pc, Y, lz0 - dir * 2], rot: [0, 0, 0] }, () => buildTicketGates(b, 2));
    // The landing out over the sidewalk.
    const lzc = z + dir * (half - 1.75);
    b.box(PLAT.stairOut - PLAT.out + 0.2, 1, 3.5, { color: 0xd8d4cc, pattern: Pattern.tiles, r: 0.03 }, { pos: [x + s * (PLAT.out + PLAT.stairOut) / 2, Y - 0.5, lzc] });
    b.box(0.12, 1.1, 3.5, { color: 0x6a8a9a, r: 0.02 }, { pos: [x + s * (PLAT.stairOut - 0.06), Y + 0.55, lzc] });
    b.box(PLAT.stairOut - PLAT.out, 1.1, 0.12, { color: 0x6a8a9a, r: 0.02 }, { pos: [x + s * (PLAT.out + PLAT.stairOut) / 2, Y + 0.55, z + dir * (half - 3.5)] });
    // Stairs (west) / escalator (east) down from the landing's outer end, away from the station.
    const sx = x + s * (PLAT.stairIn + PLAT.stairOut) / 2;
    const sw = PLAT.stairOut - PLAT.stairIn;
    const esc = s > 0;
    for (let i = 0; i < n; i++) {
      const top = Y - i * rise;
      b.box(sw, Math.max(0.2, top), run + 0.02, { color: esc ? 0x9aa0a8 : 0xc8c4bc, pattern: esc ? Pattern.stripes : Pattern.none, r: 0.01 }, { pos: [sx, Math.max(0.2, top) / 2, z + dir * (half + (i + 0.5) * run)] });
    }
    const slen = n * run;
    const ang = Math.atan2(Y, slen);
    const szc = z + dir * (half + slen / 2);
    for (const e of [-1, 1]) {
      const rx = sx + e * (sw / 2 + 0.08);
      if (esc) b.box(0.12, 1.1, Math.hypot(slen, Y), { color: 0xbfe8f4, mat: 'glass', r: 0.01 }, { pos: [rx, Y / 2 + 0.55, szc], rot: [dir * ang, 0, 0] });
      b.box(0.1, 0.1, Math.hypot(slen, Y), { color: esc ? 0x2a2a2a : 0x6a8a9a, r: 0.01, collide: !esc }, { pos: [rx, Y / 2 + 1.1, szc], rot: [dir * ang, 0, 0] });
    }
  }
  // Canopy over both platforms and the tracks.
  b.box(2 * PLAT.out + 1.2, 0.35, STATION_LEN + 1, { color: 0x2f8a5a, r: 0.04 }, { pos: [x, Y + 4.25, z] });
  b.box(2 * PLAT.out + 1.6, 0.6, 0.4, { color: 0xffffff, r: 0.03 }, { pos: [x, Y + 3.9, z + STATION_LEN / 2 + 0.5] });
  b.box(2 * PLAT.out + 1.6, 0.6, 0.4, { color: 0xffffff, r: 0.03 }, { pos: [x, Y + 3.9, z - STATION_LEN / 2 - 0.5] });
  // Concourse lights under the canopy (glow at night).
  for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) b.box(0.3, 0.1, 3, { color: 0xffffee, mat: 'glow', r: 0, collide: false }, { pos: [x + s * 5.8, Y + 4.0, z + k * 6] });
  // Benches on the platforms.
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.at({ pos: [x + s * 6.8, Y, z + k * 5], rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, () => buildBench(b, 1.8));
}

/** The arko site, the giant parol and Plaza Liwanag's props. */
function plaza(L: LevelBuilder) {
  L.spawn('arko-site', (b) => {
    for (const x of [-4.5, 4.5]) b.box(1.8, 0.6, 2, { color: PAL.stoneDark, r: 0.1 }, { pos: [x, 0.3, -140] }); // old arch foundations
  }, {}, FIXED);
  L.spawn('giant-parol', (b) => buildGiantParol(b), { pos: [-14, 0, -130] }, { ...FIXED, tags: ['parol'] });
  L.spawn('plaza-props', (b) => {
    for (const [x, z] of [[-18, -134], [18, -134], [-18, -146], [18, -146], [-30, -126], [30, -126]] as const) b.at({ pos: [x, 0, z] }, () => buildLampPost(b));
    for (const [x, z] of [[-12, -138], [12, -138], [-26, -140], [26, -140]] as const) b.at({ pos: [x, 0, z], rot: [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0] }, () => buildBench(b));
  }, {}, { ...FIXED, group: 'props' });
  for (const [x, z] of [[-28, -148], [28, -148], [-28, -124], [28, -124]] as const) L.spawn('palm', (b) => buildPalm(b, 7, Math.abs(x + z)), { pos: [x, 0, z] }, { ...FIXED, tags: ['tree', 'palm'] });
  L.spawn('banderitas', (b) => {
    for (let i = 0; i < 12; i++) b.add(S.cone(0.25, 0.4, 3), { color: [PAL.jeepRed, PAL.jeepYellow, PAL.jeepBlue][i % 3], collide: false, sway: 0.5 }, { pos: [-11 + i * 2, 6.6 - Math.sin((i / 11) * Math.PI) * 0.6, -130], rot: [Math.PI, 0, 0] });
    for (const x of [-12, 12]) b.cyl(0.08, 6.8, { color: 0x6a6a72, radial: 6 }, { pos: [x, 3.4, -130] });
  }, {}, FIXED);
  // The museum staircase's old photo.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [12, 0, -147] }, FIXED);
}

/** The National Museum of Fine Arts (the old Legislative Building) with its entrance staircase. */
function museum(L: LevelBuilder) {
  const tz0 = MUSEUM_TERRACE_Z;
  const ty = MUSEUM.terraceY;
  L.spawn('museum', (b) => {
    // The terrace (entrance level) and the building behind it.
    b.box(34, ty, 6, { color: 0xd8d0c0, pattern: Pattern.brick, r: 0.05 }, { pos: [0, ty / 2, tz0 - 3] });
    b.box(48, 18, 24, { color: 0xeae4d6, pattern: Pattern.flats, r: 0.1 }, { pos: [0, 9, tz0 - 18] });
    b.box(49, 1, 25, { color: 0xd8d0c0, r: 0.08 }, { pos: [0, 18.5, tz0 - 18] });
    // Side wings, a little lower.
    for (const s of [-1, 1]) {
      b.box(8, 14, 22, { color: 0xeae4d6, pattern: Pattern.flats, r: 0.1 }, { pos: [s * 27.5, 7, tz0 - 17] });
      b.box(8.6, 0.8, 22.6, { color: 0xd8d0c0, r: 0.06 }, { pos: [s * 27.5, 14.4, tz0 - 17] });
      for (let i = 0; i < 3; i++) b.cyl(0.4, 9, { color: 0xf4efe4, bevel: 0.06, radial: 12 }, { pos: [s * (25 + i * 2.5), 4.5, tz0 - 5.6] });
    }
    // Portico: columns, entablature, pediment, doors.
    for (let i = 0; i < 8; i++) b.cyl(0.6, 10, { color: 0xf4efe4, bevel: 0.08, radial: 14 }, { pos: [-12.25 + i * 3.5, ty + 5, tz0 - 4.6] });
    b.box(30, 1.4, 3, { color: 0xeae4d6, r: 0.06 }, { pos: [0, ty + 10.7, tz0 - 5.2] });
    b.add(S.prism(30, 4, 3), { color: 0xf4efe4 }, { pos: [0, ty + 11.4, tz0 - 5.2] });
    b.add(S.archWall(5, 6, 0.4, 3, 4.5), { color: 0x5a4a3a }, { pos: [0, ty, tz0 - 6.05] });
    // Side cheek walls of the staircase.
    for (const s of [-1, 1]) b.box(1, ty, MUSEUM.steps * MUSEUM.stepD + 0.4, { color: 0xd8d0c0, pattern: Pattern.brick, r: 0.05 }, { pos: [s * (MUSEUM.w / 2 + 0.5), ty / 2, MUSEUM.stairsZ0 - (MUSEUM.steps * MUSEUM.stepD) / 2] });
    // The stairs (missing their middle).
    for (let i = 0; i < MUSEUM.steps; i++) if (i < MUSEUM.gap0 || i > MUSEUM.gap1) museumStep(b, i);
  }, {}, { ...FIXED, tags: ['museum', 'museo_sining', 'landmark'] });
  // Lola's photo of the Arko, kept at the entrance.
  L.spawn('poster-stand', (b) => buildPosterStand(b), { pos: [6, ty, tz0 - 2.4] }, FIXED);
}

export const MUSEUM_TERRACE_Z = museumStepZ(MUSEUM.steps - 1) - MUSEUM.stepD / 2;

/** The stalled traffic on Taft (NOT anchored: carve it away with a photo). */
function barricade(L: LevelBuilder) {
  L.spawn('barricade', (b) => buildBarricade(b), { pos: [BARRICADE.x, 0, BARRICADE.z] }, { tags: ['harang'] });
}

export function buildManila() {
  const L = new LevelBuilder();
  const r = rng(1965);
  river(L);
  hyacinth(L);
  esplanade(L);
  jonesBridge(L);
  lrt(L);
  plaza(L);
  museum(L);
  barricade(L);
  buildCity(L, r);
  buildLandmarks(L, r);
  return L.pieces;
}

// ---- Staged old photos ----
/** Lola's photo of the plaza when the Arko still stood (1960s). */
export function stageArko(L: LevelBuilder) {
  L.spawn('plaza', (b) => b.box(30, 2, 34, { color: PAL.cobble, pattern: Pattern.cobble, r: 0, outline: false }, { pos: [0, -1, -15] }));
  L.spawn('arko', (b) => buildArko(b), { pos: [0, 0, -14] }, { tags: ['arko'] });
  L.spawn('lamps', (b) => {
    for (const x of [-6, 6]) b.at({ pos: [x, 0, -8] }, () => buildLampPost(b));
  });
}
export function stageEsplanade(L: LevelBuilder) {
  L.spawn('esplanade-span', (b) => esplanadeSpan(b, ESPLANADE.gap0 - 0.3, ESPLANADE.gap1 + 0.3), {}, { tags: ['esplanade'] });
}
export function stageBridge(L: LevelBuilder) {
  L.spawn('bridge-span', (b) => {
    bridgeSpan(b, BRIDGE.gap0 - 0.3, BRIDGE.gap1 + 0.3);
    bridgeArches(b, [[BRIDGE.pierZ[0], BRIDGE.pierZ[1]]]);
  }, {}, { tags: ['jones_bridge', 'bridge'] });
  L.spawn('bridge-lamps', (b) => bridgeLamps(b, [(BRIDGE.gap0 + BRIDGE.gap1) / 2]), {}, { tags: ['jones_bridge'] });
}
export function stageViaduct(L: LevelBuilder) {
  L.spawn('lrt-segment', (b) => viaduct(b, LRT.gap0 - 0.3, LRT.gap1 + 0.3), {}, { tags: ['lrt', 'viaduct'] });
}
export function stageMuseumStairs(L: LevelBuilder) {
  L.spawn('museum-steps', (b) => {
    for (let i = MUSEUM.gap0; i <= MUSEUM.gap1; i++) museumStep(b, i);
  }, {}, { tags: ['stairs', 'museum'] });
}

/**
 * Manila terrain + city plan (finale, the biggest map). North is +Z, Manila Bay is west (−X).
 *
 * The Pasig crosses the whole city W→E between stone quays and opens into the bay. NORTH bank:
 * the Pasig Esplanade (a promenade below the street, gap 1), Mang Kanor's terminal, Binondo
 * (Chinatown arch, Ongpin-style lantern street, shophouses), a Quiapo-style church plaza, condos.
 * Jones Bridge carries Daang Jones south (its middle span is gap 2). SOUTH bank: the Post Office
 * on the river, Rizal Park (Luneta) from the museums down to Roxas Boulevard and the baywalk,
 * the three National Museums around Plaza Liwanag (the Fine Arts staircase is gap 3), Taft
 * Avenue under the elevated light rail (three stations; a missing viaduct segment is the side
 * gap), City Hall with its clock tower, the big mall, the universities, office towers east.
 *
 * Not flat: the river channel and quays, the esplanade below the street, the LRT viaduct and
 * station platforms 7 m up, a flyover over Taft, footbridges, a pedestrian underpass, park
 * mounds and a raised monument plaza at Luneta, raised school and museum terraces.
 *
 * Streets are painted on level ground (no height steps, so vehicles and walkers never bob);
 * lane lines, crosswalks and curbs are thin pieces laid on top.
 */
import { type Feature, type GroundId, type TerrainSpec } from '@/terrain/heightfield';
import { groundY } from '@/terrain/terrainCache';

/** How far the north bank sits from the original plan: the Pasig is wide (78 m quay to quay). */
export const NORTH = 30;
export const RIVER = { z0: -22, z1: 26 + NORTH, y: -5, bed: -7 };
/** Manila Bay: everything west of the seawall is sea (same level as the river). */
export const BAY = { x: -212, y: -5, floor: -8 };
export const BOUNDS: [number, number, number, number] = [-246, -272, 178, 176 + NORTH];
/** The esplanade: a promenade deck along the north quay, below the street. */
export const ESPLANADE = { y: -2.4, z0: 20 + NORTH, z1: 25.6 + NORTH, x0: -124, x1: -15.5, gap0: -62, gap1: -50 };
export const ESP_STAIRS = { n: 8, x0: -15.5, run: 0.42 };
/**
 * Jones Bridge: a gently humped deck (rise at mid-river) on three stone arches, 14 m wide (a 10 m
 * road and two sidewalks behind Italian balustrades). Piers at pierZ; the middle span (gap0..gap1)
 * is the gap. Daang Jones / Burgos meet it at street level on both quays.
 */
export const BRIDGE = { x: 0, w: 14, road: 10, rise: 1.8, pierZ: [4, 30], gap0: 8, gap1: 26 };
/** Height of Jones Bridge's deck (road surface) at z (0 off the bridge). */
export function bridgeY(z: number) {
  if (z <= RIVER.z0 || z >= RIVER.z1) return 0;
  const t = (z - RIVER.z0) / (RIVER.z1 - RIVER.z0);
  return BRIDGE.rise * Math.sin(Math.PI * t) ** 2;
}
/** The light-rail viaduct over Taft Avenue / Rizal Avenue (deck top y, two tracks at ±TRACK). */
export const LRT = { x: 44, y: 10, z0: 172 + NORTH, z1: -272, gap0: -62, gap1: -50, stationZ: -100, track: 1.9 };
export const PLATFORM_Y = LRT.y + 0.4;
/** Stations along the line (z of the platform center). */
export const STATIONS = [
  { id: 'hidalgo', name: 'Estasyon Hidalgo', z: 92 + NORTH },
  { id: 'sentral', name: 'Estasyon Sentral', z: LRT.stationZ },
  { id: 'pamantasan', name: 'Estasyon Pamantasan', z: -226 },
] as const;
export const STATION_LEN = 30;
/** Plaza Liwanag (between the museums) and the Fine Arts staircase (toward −Z). */
export const PLAZA = { x0: -34, x1: 34, z0: -122, z1: -150 };
export const MUSEUM = { stairsZ0: -150.5, w: 10, stepH: 0.3, stepD: 0.5, steps: 17, terraceY: 5.1, gap0: 6, gap1: 11 };
export const museumStepZ = (i: number) => MUSEUM.stairsZ0 - (i + 0.5) * MUSEUM.stepD;

/** Rizal Park (Luneta): from Roxas Boulevard to Daang Luneta. */
export const LUNETA = { x0: -175, x1: -102, z0: -46, z1: -262 };
export const MONUMENT = { x: -156, z: -150, y: 1.2, r: 13 };
export const LAGOON = { x0: -136, x1: -110, z0: -138, z1: -162 };
/** Pedestrian underpass under Daang Luneta at Luneta's north end. */
export const UNDERPASS = { z: -172, y: -3.6, w: 4, x0: -114, x1: -70, xa: -102, xb: -82 };
/** The flyover: Daang Kalaw rises over Taft Avenue. */
export const FLYOVER = { z: -205, xA: -16, xB: 104, top: 4.8, flat: 10, deck: 8, service: 7 };

// ---------------------------------------------------------------- roads ----
export interface Road {
  id: string;
  name: string;
  /** 'z' = runs north–south at x = c; 'x' = runs east–west at z = c. */
  axis: 'x' | 'z';
  c: number;
  from: number;
  to: number;
  w: number;
}
const Q_S = -34; // south quay road (center)
export const ROADS: Road[] = [
  // North–south.
  { id: 'jones', name: 'Daang Jones', axis: 'z', c: 0, from: RIVER.z1, to: 176 + NORTH, w: 10 },
  { id: 'burgos', name: 'Daang Burgos', axis: 'z', c: 0, from: -122, to: RIVER.z0, w: 10 },
  { id: 'taft', name: 'Taft Avenue', axis: 'z', c: LRT.x, from: -272, to: Q_S, w: 16 },
  { id: 'rizal', name: 'Rizal Avenue', axis: 'z', c: LRT.x, from: 60 + NORTH, to: 176 + NORTH, w: 14 },
  { id: 'luneta', name: 'Daang Luneta', axis: 'z', c: -92, from: -272, to: Q_S, w: 12 },
  { id: 'roxas', name: 'Roxas Boulevard', axis: 'z', c: -188, from: -272, to: Q_S, w: 18 },
  { id: 'ongpin-n', name: 'Daang Dasmariñas', axis: 'z', c: -74, from: 60 + NORTH, to: 176 + NORTH, w: 10 },
  { id: 'hidalgo', name: 'Daang Hidalgo', axis: 'z', c: 112, from: 60 + NORTH, to: 176 + NORTH, w: 10 },
  { id: 'ayala', name: 'Daang Ayala', axis: 'z', c: 134, from: -272, to: Q_S, w: 12 },
  // East–west.
  { id: 'pasig-s', name: 'Daang Pasig', axis: 'x', c: Q_S, from: -197, to: 178, w: 10 },
  { id: 'escolta', name: 'Daang Escolta', axis: 'x', c: 60 + NORTH, from: -200, to: 178, w: 10 },
  { id: 'ongpin', name: 'Ongpin (Binondo)', axis: 'x', c: 96 + NORTH, from: -200, to: 51, w: 9 },
  { id: 'recto', name: 'Daang Recto', axis: 'x', c: 140 + NORTH, from: -200, to: 178, w: 12 },
  { id: 'arroceros', name: 'Daang Arroceros', axis: 'x', c: -72, from: -197, to: 52, w: 12 },
  { id: 'kalaw', name: 'Daang Kalaw', axis: 'x', c: FLYOVER.z, from: -197, to: 178, w: 20 },
];
export const road = (id: string) => ROADS.find((r) => r.id === id)!;

/** Every crossing of a north–south and an east–west road (junction box half-size). */
export interface Junction {
  pos: [number, number];
  hx: number;
  hz: number;
  /** Has traffic lights (big crossings). */
  lights: boolean;
}
export const JUNCTIONS: Junction[] = (() => {
  const out: Junction[] = [];
  for (const a of ROADS) {
    if (a.axis !== 'z') continue;
    for (const b of ROADS) {
      if (b.axis !== 'x') continue;
      const inA = b.c >= a.from - 0.01 && b.c <= a.to + 0.01;
      const inB = a.c >= b.from - 0.01 && a.c <= b.to + 0.01;
      if (!inA || !inB) continue;
      if (out.some((j) => j.pos[0] === a.c && j.pos[1] === b.c)) continue;
      out.push({ pos: [a.c, b.c], hx: a.w / 2, hz: b.w / 2, lights: a.w + b.w >= 22 });
    }
  }
  return out;
})();
/** Is (x, z) on a road surface (with a margin)? */
export function onRoad(x: number, z: number, margin = 0) {
  return ROADS.some((r) => {
    const [u, v] = r.axis === 'z' ? [x, z] : [z, x];
    return Math.abs(u - r.c) <= r.w / 2 + margin && v >= r.from - margin && v <= r.to + margin;
  });
}
const SIDEWALK = 3.2;

// ------------------------------------------------------------- features ----
const features: Feature[] = [
  // Plaza Liwanag and the museum grounds.
  { kind: 'paint', shape: { rect: [PLAZA.x0, PLAZA.z1 - 8, PLAZA.x1, PLAZA.z0] }, mat: 'adoquin' },
  { kind: 'paint', shape: { rect: [-84, -192, -28, -156] }, mat: 'grass' },
  { kind: 'paint', shape: { rect: [-36, -118, -8, -80] }, mat: 'grass' },
  // Luneta: lawns and walks.
  { kind: 'paint', shape: { rect: [LUNETA.x0, LUNETA.z1, LUNETA.x1, LUNETA.z0] }, mat: 'grass' },
  { kind: 'paint', shape: { line: [[LUNETA.x0, -150], [LUNETA.x1, -150]], width: 6 }, mat: 'adoquin' },
  { kind: 'paint', shape: { line: [[-139, LUNETA.z0], [-139, LUNETA.z1]], width: 4 }, mat: 'concrete' },
  { kind: 'paint', shape: { line: [[-108, -84], [-150, -128]], width: 3 }, mat: 'concrete' },
  { kind: 'paint', shape: { line: [[-108, -192], [-150, -172]], width: 3 }, mat: 'concrete' },
  // The baywalk.
  { kind: 'paint', shape: { rect: [BAY.x, LUNETA.z1 - 10, -200, -28] }, mat: 'cobble' },
  // School grounds and the City Hall forecourt.
  { kind: 'paint', shape: { rect: [-80, -268, 28, -222] }, mat: 'adoquin' },
  { kind: 'paint', shape: { rect: [56, -180, 72, -128] }, mat: 'adoquin' },
  // Quiapo church plaza, Binondo plaza, the north quay walk.
  { kind: 'paint', shape: { rect: [56, 102 + NORTH, 104, 132 + NORTH] }, mat: 'adoquin' },
  { kind: 'paint', shape: { rect: [-44, 66 + NORTH, -12, 88 + NORTH] }, mat: 'adoquin' },
  { kind: 'paint', shape: { rect: [-200, RIVER.z1, 178, RIVER.z1 + 8] }, mat: 'cobble' },
  { kind: 'paint', shape: { rect: [-197, RIVER.z0 - 7, 178, RIVER.z0] }, mat: 'cobble' },
];
// Sidewalks (concrete), then the asphalt over them.
for (const r of ROADS) {
  const h = r.w / 2 + SIDEWALK;
  const rect: [number, number, number, number] = r.axis === 'z' ? [r.c - h, r.from - SIDEWALK, r.c + h, r.to + SIDEWALK] : [r.from - SIDEWALK, r.c - h, r.to + SIDEWALK, r.c + h];
  features.push({ kind: 'paint', shape: { rect }, mat: 'concrete' });
}
for (const r of ROADS) {
  const h = r.w / 2;
  const rect: [number, number, number, number] = r.axis === 'z' ? [r.c - h, r.from, r.c + h, r.to] : [r.from, r.c - h, r.to, r.c + h];
  features.push({ kind: 'paint', shape: { rect }, mat: 'asphalt' });
}
features.push(
  // Luneta: the raised monument plaza and the park mounds.
  { kind: 'flat', shape: { circle: [MONUMENT.x, MONUMENT.z, MONUMENT.r] }, h: MONUMENT.y, blend: 3, mat: 'adoquin' },
  { kind: 'raise', shape: { circle: [-124, -56, 6] }, dh: 2, blend: 4, profile: 'cone', mat: 'grassDark' },
  { kind: 'raise', shape: { circle: [-160, -96, 8] }, dh: 2.4, blend: 6, profile: 'cone', mat: 'grassDark' },
  { kind: 'raise', shape: { circle: [-128, -240, 8] }, dh: 2.8, blend: 6, profile: 'cone', mat: 'grassDark' },
  { kind: 'raise', shape: { circle: [-158, -244, 6] }, dh: 2, blend: 5, profile: 'cone', mat: 'grassDark' },
  // The pedestrian underpass: a ramp down from the park, under Daang Luneta, up to the museum side.
  { kind: 'path', line: [[UNDERPASS.x0, UNDERPASS.z], [UNDERPASS.xa, UNDERPASS.z], [UNDERPASS.xb, UNDERPASS.z], [UNDERPASS.x1, UNDERPASS.z]], width: UNDERPASS.w, blend: 0.4, mat: 'concrete', h: [0, UNDERPASS.y, UNDERPASS.y, 0] },
  // The Pasig: a deep channel between vertical quay walls (pieces), open to the bay.
  { kind: 'flat', shape: { rect: [BAY.x - 40, RIVER.z0, 200, RIVER.z1] }, h: RIVER.bed, blend: 0.2, mat: 'riverbed' },
  // Manila Bay: the sea floor west of the seawall.
  { kind: 'flat', shape: { rect: [BOUNDS[0] - 40, BOUNDS[1] - 40, BAY.x, BOUNDS[3] + 40] }, h: BAY.floor, blend: 0.2, mat: 'riverbed' },
);

function paint(_x: number, _z: number, h: number): GroundId {
  if (h < -1) return 'riverbed';
  return 'concrete';
}

export const manilaTerrain: TerrainSpec = {
  bounds: BOUNDS,
  cell: 1.5,
  tile: 32,
  base: () => 0,
  features,
  paint,
};

export const mH = (x: number, z: number) => groundY(manilaTerrain, x, z);

/** Height of Daang Kalaw's flyover deck over Taft (0 away from it): ramps up, flat over Taft, down. */
export function flyoverY(x: number) {
  const { xA, xB, top, flat } = FLYOVER;
  const mid = LRT.x;
  const d = Math.abs(x - mid);
  const half = (xB - xA) / 2;
  if (d <= flat) return top;
  if (d >= half) return 0;
  const t = (d - flat) / (half - flat);
  return top * (1 - t * t * (3 - 2 * t));
}

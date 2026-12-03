/**
 * The Jeepney Rush route (Mang Kanor's jeep, the finale ride). From the terminal it drives south
 * over Jones Bridge (stops at the fallen middle span), west along the river on Daang Pasig past
 * the Post Office, south on Daang Luneta between Rizal Park and the museums (over the underpass),
 * east on Daang Kalaw past the Pamantasan, then north on Taft Avenue under the light rail, past the
 * stalled-traffic barricade and City Hall, to Plaza Liwanag. Lanes are on the right.
 *
 * The path is built from lane waypoints with rounded corners, densified so its heights follow the
 * hump of Jones Bridge; the stop distances are measured on the same path.
 */
import { BARRICADE } from './world';
import { BRIDGE, NORTH, bridgeY } from './terrain';

type P2 = [number, number];
const LANE = { jones: -2.5, pasig: -31.5, luneta: -95, kalaw: -212, taft: 49 };
const START_Z = 46 + NORTH;
/** Where the ride ends (beside Plaza Liwanag, across Taft from City Hall). */
export const RIDE_END_Z = -136;

const WAYPOINTS: P2[] = [
  [LANE.jones, START_Z],
  [LANE.jones, LANE.pasig],
  [LANE.luneta, LANE.pasig],
  [LANE.luneta, LANE.kalaw],
  [LANE.taft, LANE.kalaw],
  [LANE.taft, RIDE_END_Z],
];

/** Polyline with each inner corner replaced by a quadratic curve of radius ~r. */
function rounded(pts: P2[], r: number): P2[] {
  const out: P2[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], [cx, cz] = pts[i + 1];
    const l1 = Math.hypot(bx - ax, bz - az), l2 = Math.hypot(cx - bx, cz - bz);
    const t = Math.min(r, l1 * 0.45, l2 * 0.45);
    const p0: P2 = [bx - ((bx - ax) / l1) * t, bz - ((bz - az) / l1) * t];
    const p1: P2 = [bx + ((cx - bx) / l2) * t, bz + ((cz - bz) / l2) * t];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      out.push([(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * bx + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * bz + u * u * p1[1]]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Road height under a lane point: the bridge's hump, street level elsewhere. */
const roadY = (x: number, z: number) => (Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 ? bridgeY(z) : 0);

function densify(pts: P2[], step: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 0; k < n; k++) {
      const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n;
      out.push([x, roadY(x, z), z]);
    }
  }
  const [lx, lz] = pts[pts.length - 1];
  out.push([lx, roadY(lx, lz), lz]);
  return out;
}

export const JEEP_PATH = densify(rounded(WAYPOINTS, 6), 2);

/** Distance along JEEP_PATH (3D) to the point on it closest to (x, z). */
export function alongPath(x: number, z: number) {
  let best = Infinity, at = 0, cum = 0;
  for (let i = 0; i < JEEP_PATH.length - 1; i++) {
    const a = JEEP_PATH[i], b = JEEP_PATH[i + 1];
    const dx = b[0] - a[0], dz = b[2] - a[2];
    const l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / l2));
    const d = Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z);
    const seg = Math.hypot(dx, b[1] - a[1], dz);
    if (d < best) {
      best = d;
      at = cum + seg * t;
    }
    cum += seg;
  }
  return at;
}

/** The jeep's front bumper is 3.6 m ahead of its origin (Vehicle FRONT). */
const FRONT = 3.6;
/** Stop before the fallen middle span (heading south: the span's north end is gap1). */
export const STOP_BRIDGE = { at: alongPath(LANE.jones, BRIDGE.gap1 + 1 + FRONT), len: BRIDGE.gap1 - BRIDGE.gap0 + 3 };
/** Stop before the stalled traffic on Taft (heading north; the truck's box reaches z + 1.4 at its south face). */
export const STOP_BARRICADE = { at: alongPath(LANE.taft, BARRICADE.z - 1.4 - 1.5 - FRONT), len: 8 };
/** Where the rider sits at the bridge stop (seat 1.2 m behind the origin; the jeep faces −Z). */
export const BRIDGE_SEAT_Z = BRIDGE.gap1 + 1 + FRONT + 1.2;
export const LANES = LANE;

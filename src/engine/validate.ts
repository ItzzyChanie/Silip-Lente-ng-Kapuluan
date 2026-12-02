/**
 * Dev validation: walks every traffic route, NPC walking path and ride path of
 * the current level and reports where a vehicle/person-sized box would overlap
 * a solid piece (a building, wall, tree...). Runs on level load in dev builds
 * (console warnings) and via window.__silip.validate().
 */
import { world } from './world';
import { activeGround } from '@/terrain/activeGround';
import type { LevelDef } from '@/levels/types';

export interface PathIssue {
  what: string;
  at: [number, number];
  hits: string[];
}

function along(pts: [number, number][], closed: boolean, step: number, fn: (x: number, z: number, yaw: number) => void) {
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[(i + 1) % pts.length];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 1e-3) continue;
    const yaw = Math.atan2(bx - ax, bz - az);
    for (let d = 0; d < len; d += step) fn(ax + ((bx - ax) * d) / len, az + ((bz - az) * d) / len, yaw);
  }
}

/** The walkable surface at (x, z): bridges and decks above the terrain count. */
function surface(x: number, z: number, fallback = 0, above = 2.2) {
  const g = activeGround(x, z, fallback);
  return world.surfaceBelow(x, g + above, z, above + 2) ?? g;
}

export function validateLevel(level: LevelDef): PathIssue[] {
  const issues: PathIssue[] = [];
  const push = (what: string, x: number, z: number, hits: string[]) => {
    if (!hits.length) return;
    const last = issues[issues.length - 1];
    // Merge runs of the same problem.
    if (last && last.what === what && last.hits.join() === hits.join() && Math.hypot(last.at[0] - x, last.at[1] - z) < 6) return;
    issues.push({ what, at: [+x.toFixed(1), +z.toFixed(1)], hits });
  };
  (level.traffic ?? []).forEach((r, ri) => {
    const lane = r.lane ?? 1.6;
    along(r.route, true, 1.5, (x, z, yaw) => {
      const dx = Math.sin(yaw);
      const dz = Math.cos(yaw);
      const lx = x + dz * lane;
      const lz = z - dx * lane;
      const y = surface(lx, lz, 0, 7); // bridges can be high above the terrain
      push(`traffic #${ri}`, lx, lz, world.overlapping({ x: lx, y: y + 1.1, z: lz }, { x: 0.85, y: 0.45, z: 1.5 }, yaw));
    });
  });
  for (const npc of level.npcs ?? []) {
    const r = npc.routine;
    const check = (x: number, z: number) => push(`npc ${npc.id}`, x, z, world.overlapping({ x, y: surface(x, z, npc.pos[1]) + 1.0, z }, { x: 0.22, y: 0.45, z: 0.22 }));
    if (r.kind === 'path') along(r.points, true, 0.75, (x, z) => check(x, z));
    else if (r.kind === 'circle') for (let k = 0; k < 16; k++) check(r.center[0] + Math.cos((k / 16) * Math.PI * 2) * r.radius, r.center[1] + Math.sin((k / 16) * Math.PI * 2) * r.radius);
    else if (r.kind !== 'sit') check(npc.pos[0], npc.pos[2]);
  }
  if (level.ride) {
    const pts = level.ride.path.map((p) => [p[0], p[2]] as [number, number]);
    along(pts, false, 1.5, (x, z, yaw) => {
      const y = level.ride!.path.reduce((a, p) => (Math.hypot(p[0] - x, p[2] - z) < Math.hypot(a[0] - x, a[2] - z) ? p : a))[1];
      push('ride', x, z, world.overlapping({ x, y: y + 1.2, z }, { x: 0.8, y: 0.5, z: 1.6 }, yaw, ['ground', ...(level.ride!.blockers ?? [])]));
    });
  }
  return issues;
}

/**
 * Pieces hovering above whatever is under them (> 0.1 m gap under the center of
 * their footprint). Zone-merged groups (huge footprints) and terrain are skipped.
 */
const FLOAT_OK = new Set(['ground', 'boat', 'bridge', 'has_bridge', 'floats', 'ruins', 'channel', 'fireflies']);

export function floatingPieces() {
  const out: { name: string; at: [number, number, number]; gap: number }[] = [];
  for (const p of world.pieces) {
    if (!p.collide || p.mat !== 'toon' || p.name.startsWith('slot:') || p.name.startsWith('ground')) continue;
    // Ground, and things meant to hang over water/gaps (boats, bridges, docks).
    if (p.tags.some((t) => FLOAT_OK.has(t))) continue;
    p.geometry.computeBoundingBox();
    const b = p.geometry.boundingBox!;
    if ((b.max.x - b.min.x) * (b.max.z - b.min.z) > 600) continue;
    const cx = (b.min.x + b.max.x) / 2;
    const cz = (b.min.z + b.max.z) / 2;
    // Sample the footprint center, four inner points and the edge midpoints (merged groups, like a row of
    // posts, stand at their ends); the object rests if any touches.
    let gap = Infinity;
    for (const [fx, fz] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.03, 0.5], [0.97, 0.5], [0.5, 0.03], [0.5, 0.97]]) {
      const x = b.min.x + (b.max.x - b.min.x) * fx;
      const z = b.min.z + (b.max.z - b.min.z) * fz;
      // Embedded in the terrain / ground counts as resting.
      const top = world.surfaceBelow(x, b.min.y + 3, z, 6, p.id);
      if (activeGround(x, z, -999) >= b.min.y - 0.05 || (top !== null && top >= b.min.y - 0.05)) {
        gap = 0;
        break;
      }
      const below = world.surfaceBelow(x, b.min.y + 0.08, z, 40, p.id);
      gap = Math.min(gap, below === null ? 99 : b.min.y - below);
    }
    if (gap > 0.1) out.push({ name: p.name, at: [+cx.toFixed(1), +b.min.y.toFixed(2), +cz.toFixed(1)], gap: +gap.toFixed(2) });
  }
  return out;
}

export function reportValidation(level: LevelDef) {
  for (const f of floatingPieces()) console.warn(`[silip:validate] ${level.id}: ${f.name} floats ${f.gap} m above the ground at (${f.at.join(', ')})`);
  const issues = validateLevel(level);
  if (!issues.length) console.info(`[silip:validate] ${level.id}: no path/route overlaps`);
  for (const i of issues.slice(0, 40)) console.warn(`[silip:validate] ${level.id}: ${i.what} at (${i.at.join(', ')}) overlaps ${i.hits.join(', ')}`);
  return issues;
}

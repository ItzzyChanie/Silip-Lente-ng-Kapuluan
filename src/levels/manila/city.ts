/**
 * Manila's city fabric: the block plan (buildings packed along every street with a small gap
 * between neighbors, taller towers in the far blocks), road markings, crosswalks, curbs, medians,
 * traffic-signal poles, street lamps, avenue trees and Roxas Boulevard's palms, tangled electric
 * wires in the old neighborhoods, waiting sheds, billboards, the Kalaw flyover over Taft, the
 * pedestrian underpass under Daang Luneta and the footbridges over Taft and Roxas.
 *
 * The plan is pure math, computed once at import (PLAN), so the level definition can put shop
 * names and billboard ads exactly on the boards the builder makes.
 */
import * as THREE from 'three';
import { Pattern } from '@/art/builder';
import { PAL, rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { LevelBuilder } from '../spawn';
import { buildPalm } from '@/models/nature';
import { buildAcacia, buildNarra } from '@/models/flora';
import { buildBench } from '@/models/props';
import { buildElectricPost, buildModernLamp, buildTrashBin, buildWaitingShed, buildWires } from '@/models/streetProps';
import { buildCar } from '@/models/streetVehicles';
import { buildBillboard, buildOverpass } from '@/models/manila';
import { buildCityHouse, buildCondoTower, buildMidrise, buildOfficeTower, buildShophouse, buildWalkup } from '@/models/cityBuildings';
import { FLYOVER, JUNCTIONS, LRT, NORTH, ROADS, UNDERPASS, flyoverY, road, type Road } from './terrain';
import { PARKING, RESERVED, WALKUP, overlaps, type Rect } from './layout';

const FIXED = { flags: { anchored: true } };
type B = Parameters<Parameters<LevelBuilder['spawn']>[1]>[0];
const SIDEWALK = 3.2;
const MARK_Y = 0.025;

// ------------------------------------------------------------------ plan ----
export type BuildingKind = 'office' | 'condo' | 'midrise' | 'shophouse' | 'house';
export interface Placement {
  kind: BuildingKind;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  yaw: number;
  seed: number;
  floors: number;
  /** Faces a main road (gets a named sign / maybe a billboard). */
  main: boolean;
}
type Style = 'binondo' | 'downtown' | 'residential' | 'cbd' | 'condo';
type Face = 'n' | 's' | 'e' | 'w';
interface Block {
  rect: Rect;
  faces: Face[];
  style: Style;
  /** Main road along these faces (named signs, billboards). */
  main?: Face[];
  interior?: boolean;
}

const BLOCKS: Block[] = [
  // North bank: Binondo along the river, downtown, residential west, condos and towers north.
  { rect: [-197, 34.5 + NORTH, -8.5, 51.5 + NORTH], faces: ['n', 's'], style: 'binondo', main: ['n'] },
  { rect: [14.5, 34.5 + NORTH, 39.5, 51.5 + NORTH], faces: ['n', 's'], style: 'downtown', main: ['n'] },
  { rect: [48.5, 34.5 + NORTH, 178, 51.5 + NORTH], faces: ['n', 's'], style: 'downtown', main: ['n'] },
  { rect: [-197, 68.5 + NORTH, -82.5, 88 + NORTH], faces: ['n', 's'], style: 'residential' },
  { rect: [-65.5, 68.5 + NORTH, -8.5, 88 + NORTH], faces: ['n', 's'], style: 'binondo', main: ['n', 's'] },
  { rect: [8.5, 68.5 + NORTH, 33.5, 88 + NORTH], faces: ['n', 's'], style: 'downtown', main: ['s'] },
  { rect: [54.5, 68.5 + NORTH, 103.5, 100 + NORTH], faces: ['n', 's'], style: 'downtown', main: ['s'] },
  { rect: [120.5, 68.5 + NORTH, 178, 130.5 + NORTH], faces: ['n', 's'], style: 'condo', interior: true },
  { rect: [-197, 104 + NORTH, -82.5, 130.5 + NORTH], faces: ['n', 's'], style: 'residential' },
  { rect: [-65.5, 104 + NORTH, -8.5, 130.5 + NORTH], faces: ['n', 's'], style: 'binondo', main: ['s'] },
  { rect: [8.5, 104 + NORTH, 33.5, 130.5 + NORTH], faces: ['n', 's'], style: 'downtown' },
  { rect: [-197, 146.5 + NORTH, -82.5, 176 + NORTH], faces: ['s'], style: 'condo' },
  { rect: [-65.5, 146.5 + NORTH, -8.5, 176 + NORTH], faces: ['s'], style: 'cbd' },
  { rect: [8.5, 146.5 + NORTH, 33.5, 176 + NORTH], faces: ['s'], style: 'cbd' },
  { rect: [54.5, 146.5 + NORTH, 103.5, 176 + NORTH], faces: ['s'], style: 'condo' },
  { rect: [120.5, 146.5 + NORTH, 178, 176 + NORTH], faces: ['s'], style: 'cbd' },
  // South bank.
  { rect: [8.5, -62.5, 32.5, -42.5], faces: ['e', 'w'], style: 'downtown', main: ['e', 'w'] },
  { rect: [8.5, -121.5, 32.5, -81.5], faces: ['e', 'w'], style: 'downtown', main: ['e', 'w'] },
  { rect: [55.5, -56.5, 123.5, -42.5], faces: ['n'], style: 'downtown', main: ['n'] },
  { rect: [92.5, -180, 124.5, -124], faces: ['e'], style: 'cbd' },
  { rect: [55.5, -191, 124.5, -181], faces: ['s'], style: 'downtown', main: ['s'] },
  { rect: [143.5, -190.5, 178, -42.5], faces: ['w'], style: 'cbd' },
  { rect: [143.5, -270, 178, -219], faces: ['w'], style: 'cbd' },
  { rect: [-82.5, -62.5, -63, -42.5], faces: ['n'], style: 'downtown', main: ['n'] },
];

/** Road surfaces + sidewalks as rects (buildings stay off them). */
const ROAD_RECTS: Rect[] = ROADS.map((r) => {
  const h = r.w / 2 + SIDEWALK;
  return r.axis === 'z' ? [r.c - h, r.from - SIDEWALK, r.c + h, r.to + SIDEWALK] : [r.from - SIDEWALK, r.c - h, r.to + SIDEWALK, r.c + h];
});

function pick(style: Style, r: () => number, maxD: number, deep: boolean): Omit<Placement, 'x' | 'z' | 'yaw' | 'seed' | 'main'> {
  const rr = (a: number, b: number) => a + r() * (b - a);
  switch (style) {
    case 'binondo':
      if (r() < 0.72) {
        const floors = r() < 0.5 ? 3 : 4;
        return { kind: 'shophouse', w: rr(5, 8), d: Math.min(maxD, 12), h: 3.6 + (floors - 1) * 3.2, floors };
      }
      return { kind: 'midrise', w: rr(8, 12), d: Math.min(maxD, 13), h: rr(12, 19), floors: 0 };
    case 'downtown':
      if (deep && r() < 0.16) return { kind: 'office', w: rr(13, 17), d: Math.min(maxD, 16), h: rr(32, 50), floors: 0 };
      return { kind: 'midrise', w: rr(8, 15), d: Math.min(maxD, rr(10, 14)), h: rr(10, 27), floors: 0 };
    case 'residential':
      if (r() < 0.5) return { kind: 'house', w: rr(6, 9), d: Math.min(maxD, rr(8, 10)), h: 6, floors: 2 };
      return { kind: 'midrise', w: rr(7, 11), d: Math.min(maxD, 11), h: rr(9, 14), floors: 0 };
    case 'cbd':
      if (r() < 0.65) return { kind: 'office', w: rr(16, 22), d: Math.min(maxD, rr(16, 22)), h: rr(45, 96), floors: 0 };
      return { kind: 'condo', w: rr(14, 18), d: Math.min(maxD, rr(14, 18)), h: rr(38, 72), floors: 0 };
    case 'condo':
      if (r() < 0.7) return { kind: 'condo', w: rr(14, 20), d: Math.min(maxD, rr(14, 18)), h: rr(30, 70), floors: 0 };
      return { kind: 'midrise', w: rr(10, 14), d: Math.min(maxD, 12), h: rr(14, 24), floors: 0 };
  }
}

const YAW: Record<Face, number> = { n: 0, s: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
export function footprint(p: { x: number; z: number; w: number; d: number; yaw: number }): Rect {
  const ns = Math.abs(Math.sin(p.yaw)) < 0.5;
  const hx = (ns ? p.w : p.d) / 2;
  const hz = (ns ? p.d : p.w) / 2;
  return [p.x - hx, p.z - hz, p.x + hx, p.z + hz];
}
const free = (f: Rect) => !RESERVED.some((q) => overlaps(f, q)) && !ROAD_RECTS.some((q) => overlaps(f, q));

function planCity() {
  const out: Placement[] = [];
  let seed = 1;
  BLOCKS.forEach((blk, bi) => {
    const r = rng(9100 + bi * 37);
    const [x0, z0, x1, z1] = blk.rect;
    const ns = blk.faces.includes('n') || blk.faces.includes('s');
    const across = ns ? z1 - z0 : x1 - x0;
    const rows = blk.faces.length;
    const maxD = Math.max(7, Math.min(blk.style === 'cbd' || blk.style === 'condo' ? 24 : 15, (blk.interior ? across * 0.3 : across / rows) - 0.8));
    for (const face of blk.faces) {
      const yaw = YAW[face];
      const along0 = ns ? x0 : z0;
      const along1 = ns ? x1 : z1;
      let cur = along0 + 0.4;
      let guard = 0;
      while (cur < along1 - 4 && guard++ < 200) {
        const p = pick(blk.style, r, maxD, across > 30);
        let w = p.w;
        if (cur + w > along1 - 0.4) w = along1 - 0.4 - cur;
        if (w < 4.5) break;
        const c = cur + w / 2;
        const off = 0.4 + p.d / 2;
        const pl: Placement = {
          ...p,
          w,
          yaw,
          seed: seed++,
          main: !!blk.main?.includes(face),
          x: ns ? c : face === 'e' ? x1 - off : x0 + off,
          z: ns ? (face === 'n' ? z1 - off : z0 + off) : c,
        };
        if (free(footprint(pl))) {
          out.push(pl);
          cur += w + 0.6 + r() * 0.6; // a small gap between neighbors
        } else cur += 2;
      }
    }
    if (blk.interior) {
      // Towers in the middle of a deep block.
      const r2 = rng(777 + bi);
      const mz0 = z0 + maxD + 3;
      const mz1 = z1 - maxD - 3;
      for (let x = x0 + 4; x < x1 - 14; x += 22) {
        const p = pick('condo', r2, Math.min(18, mz1 - mz0), true);
        const pl: Placement = { ...p, x: x + p.w / 2, z: (mz0 + mz1) / 2, yaw: 0, seed: seed++, main: false };
        if (mz1 - mz0 > 10 && free(footprint(pl))) out.push(pl);
      }
    }
  });
  return out;
}

/** World point of a local offset on a placement. */
export function localToWorld(p: { x: number; z: number; yaw: number }, lx: number, ly: number, lz: number): [number, number, number] {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return [p.x + lx * c + lz * s, ly, p.z - lx * s + lz * c];
}

export const PLAN = planCity();

/** Signboards of shops on the main roads (the level names them). */
export const SHOP_BOARDS = PLAN.filter((p) => p.main && (p.kind === 'midrise' || p.kind === 'shophouse')).map((p) =>
  p.kind === 'midrise'
    ? { pos: localToWorld(p, 0, 4.4, p.d / 2 + 0.2), yaw: p.yaw, w: p.w * 0.8 - 0.3, h: 0.8, binondo: false }
    : { pos: localToWorld(p, 0, 3.05, p.d / 2 + 0.14), yaw: p.yaw, w: p.w * 0.7 - 0.3, h: 0.75, binondo: true },
);
/** Rooftop billboards on mid-rises along the main roads. */
export const BILLBOARDS = PLAN.filter((p, i) => p.main && p.kind === 'midrise' && p.w >= 10 && i % 3 === 0).map((p) => ({
  origin: localToWorld(p, 0, p.h, p.d / 2 - 1.4),
  /** The ad's face (just in front of the board). */
  pos: localToWorld(p, 0, p.h + 6 + 2.25, p.d / 2 - 1.4 - 0.08),
  yaw: p.yaw,
}));

// ---------------------------------------------------------------- signals --
export interface SignalHead {
  pos: [number, number, number];
  /** Direction the head faces (toward the traffic it controls). */
  face: [number, number];
  group: 0 | 1;
}
const approaches = (j: (typeof JUNCTIONS)[number]) => {
  const at = (axis: 'x' | 'z', c: number) => ROADS.filter((r) => r.axis === axis && Math.abs(r.c - c) < 0.01);
  const ns = at('z', j.pos[0]);
  const ew = at('x', j.pos[1]);
  return {
    n: ns.some((r) => r.to > j.pos[1] + j.hz + 4),
    s: ns.some((r) => r.from < j.pos[1] - j.hz - 4),
    e: ew.some((r) => r.to > j.pos[0] + j.hx + 4),
    w: ew.some((r) => r.from < j.pos[0] - j.hx - 4),
  };
};
export const SIGNAL_HEADS: SignalHead[] = (() => {
  const out: SignalHead[] = [];
  for (const j of JUNCTIONS) {
    if (!j.lights) continue;
    for (const sx of [-1, 1] as const)
      for (const sz of [-1, 1] as const) {
        const px = j.pos[0] + sx * (j.hx + 1.4);
        const pz = j.pos[1] + sz * (j.hz + 1.4);
        out.push({ pos: [px, 4.3, pz - sz * 0.2], face: [0, -sz], group: 0 });
        out.push({ pos: [px - sx * 0.2, 4.3, pz], face: [-sx, 0], group: 1 });
      }
  }
  return out;
})();

// -------------------------------------------------------------- builders ----
/** A building at the origin (the spawn places it). */
function building(b: B, p: Placement) {
  if (p.kind === 'office') buildOfficeTower(b, p.w - 2, p.d - 2, p.h, p.seed);
  else if (p.kind === 'condo') buildCondoTower(b, p.w - 1.5, p.d - 1.5, p.h, p.seed);
  else if (p.kind === 'midrise') buildMidrise(b, p.w, p.d, p.h, p.seed);
  else if (p.kind === 'shophouse') buildShophouse(b, p.w, p.d, p.floors, p.seed);
  else buildCityHouse(b, p.w, p.d, p.seed);
}

function blocks(L: LevelBuilder) {
  for (const p of PLAN) {
    const tall = p.kind === 'office' || p.kind === 'condo';
    L.spawn(tall ? 'tower' : 'building', (b) => building(b, p), { pos: [p.x, 0, p.z], rot: [0, p.yaw, 0] }, { ...FIXED, group: tall ? 'towers' : 'city', tags: ['building', ...(tall ? ['tower'] : []), ...(p.kind === 'shophouse' ? ['binondo'] : [])] });
  }
  for (const bb of BILLBOARDS) L.spawn('billboard', (b) => buildBillboard(b, 10, 4.5, 6), { pos: bb.origin, rot: [0, bb.yaw, 0] }, { ...FIXED, group: 'billboards', tags: ['billboard'] });
  // The walk-up with its fire-escape stair to a reachable roof.
  L.spawn('walkup', (b) => buildWalkup(b, 10, 12, 5), { pos: [WALKUP.x, 0, WALKUP.z], rot: [0, -Math.PI / 2, 0] }, { ...FIXED, tags: ['building', 'rooftop'] });
}

/** Road markings between junctions: center lines, lane dashes, stop lines, crosswalks. */
function markings(L: LevelBuilder) {
  L.spawn('markings', (b) => {
    const white = { color: 0xf4f4ee, r: 0, collide: false, outline: false } as const;
    const yellow = { color: 0xffd23c, r: 0, collide: false, outline: false } as const;
    const seg = (rd: Road, a: number, c: number, off: number, wid: number, opts: typeof white | typeof yellow, dash: number) => {
      // A line along the road at lateral offset `off`, from a to c (dashed if dash > 0).
      const step = dash > 0 ? dash * 2 : c - a;
      for (let t = a; t < c - 0.5; t += step) {
        const len = Math.min(dash > 0 ? dash : c - a, c - t);
        const mid = t + len / 2;
        if (rd.axis === 'z') b.box(wid, 0.02, len, opts, { pos: [rd.c + off, MARK_Y, mid] });
        else b.box(len, 0.02, wid, opts, { pos: [mid, MARK_Y, rd.c + off] });
      }
    };
    for (const rd of ROADS) {
      const js = JUNCTIONS.filter((j) => (rd.axis === 'z' ? Math.abs(j.pos[0] - rd.c) < 0.01 && j.pos[1] >= rd.from - 1 && j.pos[1] <= rd.to + 1 : Math.abs(j.pos[1] - rd.c) < 0.01 && j.pos[0] >= rd.from - 1 && j.pos[0] <= rd.to + 1));
      const cuts = js.map((j) => (rd.axis === 'z' ? [j.pos[1] - j.hz - 3.6, j.pos[1] + j.hz + 3.6] : [j.pos[0] - j.hx - 3.6, j.pos[0] + j.hx + 3.6])).sort((a, c) => a[0] - c[0]);
      const spans: [number, number][] = [];
      let s0 = rd.from;
      for (const [a, c] of cuts) {
        if (a > s0) spans.push([s0, a]);
        s0 = Math.max(s0, c);
      }
      if (rd.to > s0) spans.push([s0, rd.to]);
      // Jones Bridge and the Kalaw flyover carry their own markings.
      for (const [a, c] of spans) {
        if (rd.id === 'taft' || rd.id === 'rizal') {
          for (const s of [-1, 1]) seg(rd, a, c, s * 4.8, 0.14, white, 3);
        } else if (rd.id === 'roxas') {
          for (const s of [-1, 1]) seg(rd, a, c, s * 5.9, 0.14, white, 3);
        } else if (rd.w >= 12) {
          for (const s of [-1, 1]) seg(rd, a, c, s * 0.16, 0.12, yellow, 0);
          for (const s of [-1, 1]) seg(rd, a, c, s * rd.w / 4, 0.14, white, 3);
        } else seg(rd, a, c, 0, 0.14, white, 3);
      }
    }
    // Crosswalks (zebra) on every approach of every junction, and stop lines.
    for (const j of JUNCTIONS) {
      const ap = approaches(j);
      const nsRoad = ROADS.find((r) => r.axis === 'z' && Math.abs(r.c - j.pos[0]) < 0.01)!;
      const ewRoad = ROADS.find((r) => r.axis === 'x' && Math.abs(r.c - j.pos[1]) < 0.01)!;
      for (const [dir, ok] of Object.entries(ap) as [Face, boolean][]) {
        if (!ok) continue;
        const alongZ = dir === 'n' || dir === 's';
        const sgn = dir === 'n' || dir === 'e' ? 1 : -1;
        const rw = alongZ ? nsRoad.w : ewRoad.w;
        const c = alongZ ? j.pos[1] + sgn * (j.hz + 1.7) : j.pos[0] + sgn * (j.hx + 1.7);
        for (let k = -rw / 2 + 0.6; k < rw / 2 - 0.3; k += 1.1) {
          if (alongZ) b.box(0.55, 0.02, 2.6, white, { pos: [j.pos[0] + k, MARK_Y, c] });
          else b.box(2.6, 0.02, 0.55, white, { pos: [c, MARK_Y, j.pos[1] + k] });
        }
        const sl = alongZ ? j.pos[1] + sgn * (j.hz + 3.3) : j.pos[0] + sgn * (j.hx + 3.3);
        if (alongZ) b.box(rw / 2 - 0.4, 0.02, 0.35, white, { pos: [j.pos[0] - sgn * (rw / 4), MARK_Y, sl] });
        else b.box(0.35, 0.02, rw / 2 - 0.4, white, { pos: [sl, MARK_Y, j.pos[1] + sgn * (rw / 4)] });
      }
    }
  }, {}, { flags: { anchored: true, photographable: false } });
}

/** Curbs along the road edges (low, broken at junctions), medians on Taft/Rizal and Roxas. */
function curbs(L: LevelBuilder) {
  L.spawn('curbs', (b) => {
    const curb = { color: 0xd8d4cc, r: 0, collide: false } as const;
    for (const rd of ROADS) {
      const js = JUNCTIONS.filter((j) => (rd.axis === 'z' ? Math.abs(j.pos[0] - rd.c) < 0.01 : Math.abs(j.pos[1] - rd.c) < 0.01));
      for (const side of [-1, 1]) {
        const cuts = js
          .map((j) => (rd.axis === 'z' ? [j.pos[1] - j.hz - 0.2, j.pos[1] + j.hz + 0.2] : [j.pos[0] - j.hx - 0.2, j.pos[0] + j.hx + 0.2]))
          .sort((a, c) => a[0] - c[0]);
        let s0 = rd.from;
        const spans: [number, number][] = [];
        for (const [a, c] of cuts) {
          if (a > s0) spans.push([s0, a]);
          s0 = Math.max(s0, c);
        }
        if (rd.to > s0) spans.push([s0, rd.to]);
        for (const [a, c] of spans) {
          const len = c - a;
          if (len < 0.5) continue;
          if (rd.axis === 'z') b.box(0.22, 0.14, len, curb, { pos: [rd.c + side * (rd.w / 2 + 0.11), 0.07, (a + c) / 2] });
          else b.box(len, 0.14, 0.22, curb, { pos: [(a + c) / 2, 0.07, rd.c + side * (rd.w / 2 + 0.11)] });
        }
      }
      if (rd.id === 'taft' || rd.id === 'rizal' || rd.id === 'roxas') {
        const mw = rd.id === 'roxas' ? 3 : 1.8;
        const cuts = js.map((j) => [j.pos[1] - j.hz - 3.6, j.pos[1] + j.hz + 3.6]).sort((a, c) => a[0] - c[0]);
        let s0 = rd.from;
        for (const [a, c] of [...cuts, [rd.to, rd.to]]) {
          if (a - s0 > 2) {
            b.box(mw, 0.25, a - s0, { color: 0xd8d4cc, r: 0.02 }, { pos: [rd.c, 0.125, (a + s0) / 2] });
            b.box(mw - 0.3, 0.04, a - s0 - 0.3, { color: rd.id === 'roxas' ? 0x6aa84a : 0xb8b4ac, r: 0, outline: false, collide: false }, { pos: [rd.c, 0.27, (a + s0) / 2] });
          }
          s0 = Math.max(s0, c);
        }
      }
    }
  }, {}, { flags: { anchored: true, photographable: false } });
}

/** Signal poles at the big junctions (the lamps themselves are animated by CityLife). */
function signalPoles(L: LevelBuilder) {
  for (const j of JUNCTIONS) {
    if (!j.lights) continue;
    const [jx, jz] = j.pos;
    const heads = SIGNAL_HEADS.filter((h) => Math.abs(h.pos[0] - jx) < j.hx + 3 && Math.abs(h.pos[2] - jz) < j.hz + 3);
    L.spawn('signals', (b) => {
      for (const h of heads) {
        // One pole per corner (the Z head carries it); both heads hang from it.
        if (h.group === 0) b.cyl(0.09, 4.9, { color: 0x3a3a40, bevel: 0.02, radial: 8 }, { pos: [h.pos[0] - jx, 2.45, h.pos[2] + h.face[1] * 0.2 - jz] });
        const yaw = Math.atan2(h.face[0], h.face[1]);
        b.box(0.36, 1.0, 0.26, { color: 0x2a2a30, r: 0.05 }, { pos: [h.pos[0] - h.face[0] * 0.02 - jx, h.pos[1], h.pos[2] - h.face[1] * 0.02 - jz], rot: [0, yaw, 0] });
      }
    }, { pos: [jx, 0, jz] }, { ...FIXED, group: 'props', tags: ['traffic_light'] });
  }
}

/** Street lamps every ~26 m on both sides, avenue trees between them, palms on Roxas. */
function lampsAndTrees(L: LevelBuilder) {
  const nearJunction = (x: number, z: number, m: number) => JUNCTIONS.some((j) => Math.abs(x - j.pos[0]) < j.hx + m && Math.abs(z - j.pos[1]) < j.hz + m);
  const inReserved = (x: number, z: number) => RESERVED.some((q) => x > q[0] - 0.5 && x < q[2] + 0.5 && z > q[1] - 0.5 && z < q[3] + 0.5);
  const treeRoads: Record<string, 'acacia' | 'narra' | 'palm'> = { burgos: 'acacia', kalaw: 'narra', 'pasig-s': 'acacia', ayala: 'narra', luneta: 'acacia', roxas: 'palm', escolta: 'acacia', recto: 'narra' };
  for (const rd of ROADS) {
    const len = rd.to - rd.from;
    const n = Math.floor(len / 26);
    for (let i = 0; i <= n; i++) {
      const t = rd.from + 6 + i * 26;
      if (t > rd.to - 4) break;
      for (const side of [-1, 1]) {
        const off = rd.w / 2 + 0.5;
        const [x, z] = rd.axis === 'z' ? [rd.c + side * off, t] : [t, rd.c + side * off];
        if (nearJunction(x, z, 6) || inReserved(x, z)) continue;
        if (rd.id === 'kalaw' && Math.abs(t - LRT.x) < (FLYOVER.xB - FLYOVER.xA) / 2) continue;
        // Arm reaches over the road.
        const yaw = rd.axis === 'z' ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : side > 0 ? Math.PI : 0;
        L.spawn('lamp', (b) => buildModernLamp(b, 7), { pos: [x, 0, z], rot: [0, yaw, 0] }, { ...FIXED, group: 'lamps', tags: ['streetlamp'] });
      }
      const kind = treeRoads[rd.id];
      if (!kind) continue;
      for (const side of [-1, 1]) {
        const off = rd.w / 2 + SIDEWALK - 0.9;
        const tt = t + 13;
        if (tt > rd.to - 4) continue;
        const [x, z] = rd.axis === 'z' ? [rd.c + side * off, tt] : [tt, rd.c + side * off];
        if (nearJunction(x, z, 4) || inReserved(x, z)) continue;
        const seed = Math.abs(Math.round(x * 3 + z * 7));
        L.spawn('tree', (b) => {
          if (kind === 'palm') buildPalm(b, 8 + (seed % 3), seed);
          else if (kind === 'narra') b.at({ scale: 0.7 }, () => buildNarra(b, seed));
          else buildAcacia(b, seed, 0.62);
          b.cyl(0.9, 0.3, { color: 0xb8b0a0, radial: 10 }, { pos: [0, 0.15, 0] }); // tree box
        }, { pos: [x, 0, z] }, { ...FIXED, group: 'trees', tags: ['tree', kind] });
      }
    }
  }
  // Roxas Boulevard's median palms.
  for (let z = -262; z < -40; z += 14) {
    if (nearJunction(-188, z, 5)) continue;
    L.spawn('palm', (b) => buildPalm(b, 9, Math.abs(z)), { pos: [-188, 0.25, z] }, { ...FIXED, group: 'trees', tags: ['tree', 'palm'] });
  }
}

/** Old neighborhoods: electric posts with sagging, tangled wires along the north streets. */
function wires(L: LevelBuilder) {
  const lines: { rd: Road; side: number; from: number; to: number }[] = [
    { rd: road('escolta'), side: 1, from: -195, to: -12 },
    { rd: road('ongpin'), side: -1, from: -195, to: 30 },
    { rd: road('ongpin'), side: 1, from: -195, to: 30 },
    { rd: road('ongpin-n'), side: 1, from: 64 + NORTH, to: 172 + NORTH },
    { rd: road('recto'), side: -1, from: -195, to: -12 },
    { rd: road('hidalgo'), side: -1, from: 64 + NORTH, to: 172 + NORTH },
  ];
  const r = rng(404);
  for (const ln of lines) L.spawn('wires', (b) => {
    {
      const off = ln.rd.w / 2 + 0.4;
      let prev: THREE.Vector3 | null = null;
      for (let t = ln.from; t <= ln.to; t += 17) {
        const [x, z] = ln.rd.axis === 'z' ? [ln.rd.c + ln.side * off, t] : [t, ln.rd.c + ln.side * off];
        if (JUNCTIONS.some((j) => Math.abs(x - j.pos[0]) < j.hx + 2 && Math.abs(z - j.pos[1]) < j.hz + 2)) {
          prev = null;
          continue;
        }
        const h = 8 + r() * 0.6;
        b.at({ pos: [x, 0, z], rot: [0, ln.rd.axis === 'z' ? 0 : Math.PI / 2, 0] }, () => buildElectricPost(b, h));
        const top = new THREE.Vector3(x, h - 0.3, z);
        if (prev) buildWires(b, prev, top, 3 + Math.floor(r() * 3), 0.7 + r() * 0.5);
        // Drops to the houses behind the sidewalk and a wire across the street now and then.
        const back = ln.rd.axis === 'z' ? new THREE.Vector3(x + ln.side * (SIDEWALK + 1), 5.5, z + (r() - 0.5) * 6) : new THREE.Vector3(x + (r() - 0.5) * 6, 5.5, z + ln.side * (SIDEWALK + 1));
        buildWires(b, top, back, 1 + Math.floor(r() * 2), 0.3);
        if (r() < 0.35) {
          const across = ln.rd.axis === 'z' ? new THREE.Vector3(x - ln.side * (ln.rd.w + 0.8), h - 1, z + 4) : new THREE.Vector3(x + 4, h - 1, z - ln.side * (ln.rd.w + 0.8));
          buildWires(b, top, across, 2, 0.9);
        }
        prev = top;
      }
    }
  }, {}, { ...FIXED, tags: ['wires'] });
}

/** Waiting sheds, bins and benches on the sidewalks. */
function sidewalkProps(L: LevelBuilder) {
  const sheds: [number, number, number][] = [
    [LRT.x - 8 - 1.6, -150, Math.PI / 2],
    [LRT.x + 8 + 1.6, -60, -Math.PI / 2],
    [LRT.x + 8 + 1.6, -238, -Math.PI / 2],
    [-188 + 9 + 1.6, -90, -Math.PI / 2],
    [-188 - 9 - 1.6, -180, Math.PI / 2],
    [-40, -34 - 5 - 1.6, 0],
    [100, -205 + 10 + 1.6, Math.PI],
    [-30, 60 + NORTH + 5 + 1.6, Math.PI],
    [LRT.x - 7 - 1.6, 130 + NORTH, Math.PI / 2],
  ];
  for (const [x, z, yaw] of sheds)
    L.spawn('sheds', (b) => {
      buildWaitingShed(b);
      b.at({ pos: [2.8, 0, 0], rot: [0, -yaw, 0] }, () => buildTrashBin(b));
    }, { pos: [x, 0, z], rot: [0, yaw, 0] }, { ...FIXED, group: 'props', tags: ['waiting_shed'] });
}

/** The Kalaw flyover over Taft: a ramped deck with parapets, an embankment where it is low, piers. */
function flyover(L: LevelBuilder) {
  const { z, xA, xB, deck } = FLYOVER;
  L.spawn('flyover', (b) => {
    const step = 2;
    for (let x = xA; x < xB - 0.01; x += step) {
      const y0 = flyoverY(x);
      const y1 = flyoverY(x + step);
      const ym = (y0 + y1) / 2;
      const ang = Math.atan2(y1 - y0, step);
      const len = Math.hypot(step, y1 - y0) + 0.04;
      b.box(len, 0.6, deck, { color: 0x6a6a70, r: 0, outline: false }, { pos: [x + step / 2, ym - 0.3, z], rot: [0, 0, ang] });
      for (const s of [-1, 1]) b.box(len, 0.9, 0.3, { color: 0xd8d4cc, r: 0.02 }, { pos: [x + step / 2, ym + 0.45, z + s * (deck / 2 - 0.15)], rot: [0, 0, ang] });
      b.box(len, 0.02, 0.14, { color: 0xffd23c, r: 0, collide: false, outline: false }, { pos: [x + step / 2, ym + 0.02, z], rot: [0, 0, ang] });
      // Low ends: a solid embankment between retaining walls.
      if (ym < 2.6 && ym > 0.05) b.box(step, ym, deck, { color: 0xb8b4ac, pattern: Pattern.brick, r: 0 }, { pos: [x + step / 2, ym / 2 - 0.3, z] });
    }
    for (const px of [30, LRT.x, 58, 18, 70]) {
      const y = flyoverY(px) - 0.6;
      if (y < 2.6) continue;
      b.box(1.2, y, 5, { color: 0xb8b4ac, r: 0.04 }, { pos: [px, y / 2, z] });
    }
  }, {}, { ...FIXED, tags: ['flyover', 'bridge'] });
}

/** The underpass: retaining walls along the trench, the road deck over it, railings at the top. */
function underpass(L: LevelBuilder) {
  const { z, y, w, x0, x1, xa, xb } = UNDERPASS;
  const depth = (x: number) => (x < xa ? (y * (x - x0)) / (xa - x0) : x > xb ? (y * (x1 - x)) / (x1 - xb) : y);
  L.spawn('underpass', (b) => {
    const lr = road('luneta');
    const deck0 = lr.c - lr.w / 2 - SIDEWALK;
    const deck1 = lr.c + lr.w / 2 + SIDEWALK;
    for (let x = x0; x < x1 - 0.01; x += 2) {
      const dmin = Math.min(depth(x), depth(x + 2));
      if (dmin > -0.2) continue;
      for (const s of [-1, 1]) {
        // Thick wall: its top is the ground beside the trench.
        b.box(2.02, -dmin + 0.05, 1.6, { color: 0xb8b0a0, pattern: Pattern.brick, r: 0 }, { pos: [x + 1, dmin / 2, z + s * (w / 2 + 0.8)] });
        if (x + 2 <= deck0 || x >= deck1) b.box(2.02, 1, 0.12, { color: 0x2f8a5a, r: 0.02 }, { pos: [x + 1, 0.55, z + s * (w / 2 + 0.1)] });
      }
    }
    // The road deck over the walkway.
    b.box(deck1 - deck0, 0.5, w + 3.4, { color: 0x5c5c63, r: 0, outline: false }, { pos: [(deck0 + deck1) / 2, -0.25, z] });
    // Lights in the tunnel.
    for (let x = deck0 + 2; x < deck1 - 1; x += 4) b.box(0.6, 0.08, 0.3, { color: 0xffffee, mat: 'glow', r: 0, collide: false }, { pos: [x, -0.55, z] });
    // Murals on the tunnel walls.
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.box(3.4, 1.6, 0.06, { color: [0xffc93c, 0x2bc4b4, 0xff7aa8, 0x6ad84a][k], r: 0, collide: false }, { pos: [deck0 + 2.5 + k * 4.4, y + 1.7, z + s * (w / 2 - 0.02)] });
  }, {}, { ...FIXED, tags: ['underpass'] });
}

/** Pedestrian footbridges over Taft (by City Hall) and over Roxas (Luneta to the baywalk). */
export const FOOTBRIDGES = [
  { x: LRT.x, z: -162, span: 22, yaw: 0 },
  { x: -188, z: -120, span: 28, yaw: 0 },
];
function footbridges(L: LevelBuilder) {
  for (const f of FOOTBRIDGES) L.spawn('footbridge', (b) => buildOverpass(b, f.span, 5.4), { pos: [f.x, 0, f.z], rot: [0, f.yaw, 0] }, { ...FIXED, tags: ['footbridge', 'overpass'] });
}

/** Cars parked in the mall's lot (the lost-cat mission's hiding place is among them). */
function parking(L: LevelBuilder) {
  L.spawn('parked-cars', (b) => {
    const r = rng(55);
    const [x0, z0, x1, z1] = PARKING;
    for (let z = z0 + 3; z < z1 - 3; z += 3) {
      for (const x of [x0 + 3, x1 - 3]) {
        if (r() < 0.25) continue;
        b.at({ pos: [x, 0, z], rot: [0, x < (x0 + x1) / 2 ? Math.PI / 2 : -Math.PI / 2, 0] }, () => buildCar(b, [0xd8453a, 0x3a6ad8, 0xe8e8e8, 0x2a2a30, 0xffc93c, 0x8a8a90][Math.floor(r() * 6)]));
      }
      b.box(4.6, 0.02, 0.1, { color: 0xffffff, r: 0, collide: false, outline: false }, { pos: [x0 + 2.6, MARK_Y, z + 1.5] });
      b.box(4.6, 0.02, 0.1, { color: 0xffffff, r: 0, collide: false, outline: false }, { pos: [x1 - 2.6, MARK_Y, z + 1.5] });
    }
  }, {}, { ...FIXED, tags: ['parking', 'car'] });
}

export function buildCity(L: LevelBuilder, r: () => number) {
  void r;
  markings(L);
  curbs(L);
  signalPoles(L);
  lampsAndTrees(L);
  wires(L);
  sidewalkProps(L);
  flyover(L);
  underpass(L);
  footbridges(L);
  parking(L);
  blocks(L);
  L.spawn('benches', (b) => {
    for (const [x, z, yaw] of [[-100, 30 + NORTH, Math.PI], [-110, 30 + NORTH, Math.PI], [60, 30 + NORTH, Math.PI], [120, 30 + NORTH, Math.PI]] as const) b.at({ pos: [x, 0, z], rot: [0, yaw, 0] }, () => buildBench(b));
  }, {}, { ...FIXED, group: 'props' });
  void S;
  void PAL;
}

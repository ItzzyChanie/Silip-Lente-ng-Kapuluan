/**
 * Terrain → world pieces. The land is split into square tiles; each tile is
 * one open surface (an "open" part for the photo clipper, so photos cut and
 * copy it with the fast convex path) with its own physics collider.
 * Terrain is anchored: photos can COPY ground (bridges over lava, roads over
 * rivers) but never erase it, so a placed photo can't drop you into the void.
 *
 * Colors blend smoothly between ground materials; the toon surface pattern
 * (grass blades, cobblestones, tiles) is constant per triangle so material
 * borders stay crisp.
 */
import * as THREE from 'three';
import { makePiece, type WorldPiece } from '@/engine/world';
import { PART_OPEN } from '@/photo/parts';
import { GROUND, fbm, sampleTerrain, type GroundId, type TerrainSpec } from './heightfield';

interface Grid {
  nx: number;
  nz: number;
  x0: number;
  z0: number;
  cell: number;
  h: Float32Array;
  g: (GroundId | null)[];
}


/** Sample heights + materials on the whole grid once. */
export function sampleGrid(spec: TerrainSpec): Grid {
  const [x0, z0, x1, z1] = spec.bounds;
  const cell = spec.cell;
  const nx = Math.round((x1 - x0) / cell) + 1;
  const nz = Math.round((z1 - z0) / cell) + 1;
  const h = new Float32Array(nx * nz);
  const mats: (GroundId | null)[] = new Array(nx * nz);
  const s = { h: 0, mat: null as GroundId | null, matW: 0 };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      sampleTerrain(spec, x0 + i * cell, z0 + j * cell, s);
      h[j * nx + i] = s.h;
      mats[j * nx + i] = s.mat && s.matW > 0.5 ? s.mat : null;
    }
  }
  // Natural paint needs the slope, which needs neighbours: second pass.
  const g: (GroundId | null)[] = new Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      if (mats[k]) {
        g[k] = mats[k];
        continue;
      }
      const hx = h[j * nx + Math.min(nx - 1, i + 1)] - h[j * nx + Math.max(0, i - 1)];
      const hz = h[Math.min(nz - 1, j + 1) * nx + i] - h[Math.max(0, j - 1) * nx + i];
      const slope = Math.hypot(hx, hz) / (2 * cell);
      g[k] = spec.paint(x0 + i * cell, z0 + j * cell, h[k], slope);
    }
  }
  return { nx, nz, x0, z0, cell, h, g };
}

const _c = new THREE.Color();
const _n = new THREE.Vector3();

function vertexColor(grid: Grid, i: number, j: number, out: THREE.Color) {
  const k = j * grid.nx + i;
  const id = grid.g[k] ?? 'grass';
  out.setHex(GROUND[id].color);
  // Soft natural variation (sun-bleached / damp patches).
  const x = grid.x0 + i * grid.cell;
  const z = grid.z0 + j * grid.cell;
  const v = 1 + fbm(x * 0.05, z * 0.05, 3, 11) * 0.09 + fbm(x * 0.4, z * 0.4, 2, 12) * 0.035;
  out.multiplyScalar(v);
  return out;
}

function normalAt(grid: Grid, i: number, j: number, out: THREE.Vector3) {
  const { nx, nz, h, cell } = grid;
  const l = h[j * nx + Math.max(0, i - 1)];
  const r = h[j * nx + Math.min(nx - 1, i + 1)];
  const d = h[Math.max(0, j - 1) * nx + i];
  const u = h[Math.min(nz - 1, j + 1) * nx + i];
  return out.set(l - r, 2 * cell, d - u).normalize();
}

/** Build terrain tiles as anchored world pieces. */
export function buildTerrainPieces(spec: TerrainSpec, grid = sampleGrid(spec)): WorldPiece[] {
  const per = Math.max(1, Math.round(spec.tile / grid.cell));
  const pieces: WorldPiece[] = [];
  for (let tj = 0; tj < grid.nz - 1; tj += per) {
    for (let ti = 0; ti < grid.nx - 1; ti += per) {
      const i1 = Math.min(grid.nx - 1, ti + per);
      const j1 = Math.min(grid.nz - 1, tj + per);
      const quads = (i1 - ti) * (j1 - tj);
      const n = quads * 6;
      const pos = new Float32Array(n * 3);
      const nor = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      const sway = new Float32Array(n);
      const pat = new Float32Array(n);
      let v = 0;
      const put = (i: number, j: number, p: number) => {
        pos[v * 3] = grid.x0 + i * grid.cell;
        pos[v * 3 + 1] = grid.h[j * grid.nx + i];
        pos[v * 3 + 2] = grid.z0 + j * grid.cell;
        normalAt(grid, i, j, _n);
        nor[v * 3] = _n.x;
        nor[v * 3 + 1] = _n.y;
        nor[v * 3 + 2] = _n.z;
        vertexColor(grid, i, j, _c);
        col[v * 3] = _c.r;
        col[v * 3 + 1] = _c.g;
        col[v * 3 + 2] = _c.b;
        pat[v] = p;
        v++;
      };
      const patOf = (a: number, b: number, c: number) => {
        // Majority material of the triangle decides its surface pattern.
        const ga = grid.g[a] ?? 'grass';
        const gb = grid.g[b] ?? 'grass';
        const gc = grid.g[c] ?? 'grass';
        const m = ga === gb || ga === gc ? ga : gb === gc ? gb : ga;
        return GROUND[m].pattern;
      };
      for (let j = tj; j < j1; j++) {
        for (let i = ti; i < i1; i++) {
          const k00 = j * grid.nx + i;
          const k10 = k00 + 1;
          const k01 = k00 + grid.nx;
          const k11 = k01 + 1;
          // Alternate the diagonal for a less "combed" look.
          if ((i + j) % 2 === 0) {
            let p = patOf(k00, k01, k11);
            put(i, j, p), put(i, j + 1, p), put(i + 1, j + 1, p);
            p = patOf(k00, k11, k10);
            put(i, j, p), put(i + 1, j + 1, p), put(i + 1, j, p);
          } else {
            let p = patOf(k00, k01, k10);
            put(i, j, p), put(i, j + 1, p), put(i + 1, j, p);
            p = patOf(k10, k01, k11);
            put(i + 1, j, p), put(i, j + 1, p), put(i + 1, j + 1, p);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('sway', new THREE.BufferAttribute(sway, 1));
      g.setAttribute('pattern', new THREE.BufferAttribute(pat, 1));
      const index = new Uint32Array(n);
      for (let k = 0; k < n; k++) index[k] = k;
      g.setIndex(new THREE.BufferAttribute(index, 1));
      g.computeBoundingBox();
      g.computeBoundingSphere();
      const bb = g.boundingBox!;
      g.userData.parts = [{ s: 0, c: n, b: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z], k: PART_OPEN, nc: 0 }];
      pieces.push(
        makePiece({
          name: 'terrain',
          geometry: g,
          mat: 'toon',
          collide: true,
          castShadow: false,
          tags: ['ground'],
          flags: { photographable: true, anchored: true },
        }),
      );
    }
  }
  return pieces;
}

/**
 * Ground detail scatter: grass tufts, wildflowers, pebbles, ferns, rice,
 * fallen leaves... thousands of tiny instanced meshes placed by rules
 * (ground material, slope, density, distance from the player). They are pure
 * decoration: not photographable and not solid. When a photo is placed over
 * them they vanish cleanly (and come back on undo / restart).
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelBuilder } from '@/art/builder';
import * as S from '@/art/shapes';
import { rng } from '@/art/palette';
import { worldMaterials } from '@/art/materials';
import { GRAPHICS, type GraphicsPreset } from '@/engine/graphics';
import { useGame } from '@/store/gameStore';
import { worldFrustum } from '@/photo/frustum';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { subscribe } from '@/game/progressEvents';
import { terrainGrid, gridHeight, gridGround, gridSlope } from './terrainCache';
import type { GroundId, TerrainSpec } from './heightfield';

export type DecorKind = 'tuft' | 'tallGrass' | 'flower' | 'pebble' | 'fern' | 'leaves' | 'rice' | 'reed' | 'mushroom' | 'shell' | 'moss';

export interface DecorDef {
  kind: DecorKind;
  /** Instances per 100 m² (before the graphics preset multiplier). */
  density: number;
  /** Allowed ground materials. */
  on: GroundId[];
  maxSlope?: number;
  scale?: [number, number];
  /** Tint variations (multiplied with the model's own colors). */
  colors?: number[];
  /** Extra filter, e.g. keep clear of a plaza. */
  where?: (x: number, z: number, h: number) => boolean;
  seed?: number;
}

const CHUNK = 48;
const geoCache = new Map<DecorKind, THREE.BufferGeometry>();

function decorGeometry(kind: DecorKind) {
  let g = geoCache.get(kind);
  if (g) return g;
  const b = new ModelBuilder(5);
  const W = 0xffffff;
  switch (kind) {
    case 'tuft':
      for (let i = 0; i < 5; i++) b.add(S.cone(0.05, 0.32 + (i % 3) * 0.07, 3), { color: i % 2 ? 0x8fd05a : 0x6fb84a, sway: [0, 1], jitter: 0 }, { pos: [Math.sin(i * 2.4) * 0.09, 0.15, Math.cos(i * 2.4) * 0.09], rot: [Math.sin(i) * 0.25, 0, Math.cos(i) * 0.25] });
      break;
    case 'tallGrass':
      for (let i = 0; i < 7; i++) b.add(S.cone(0.05, 0.8 + (i % 3) * 0.2, 3), { color: i % 2 ? 0xb8c45a : 0x9fbf4a, sway: [0, 1.4], jitter: 0 }, { pos: [Math.sin(i * 2.4) * 0.16, 0.4, Math.cos(i * 2.4) * 0.16], rot: [Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3] });
      break;
    case 'flower':
      b.add(S.cone(0.025, 0.3, 3), { color: 0x5ea444, sway: [0, 0.6], jitter: 0 }, { pos: [0, 0.15, 0] });
      for (let i = 0; i < 5; i++) b.add(S.sphere(0.045, 5, 4), { color: W, sway: 0.6, jitter: 0 }, { pos: [Math.sin(i * 1.26) * 0.05, 0.31, Math.cos(i * 1.26) * 0.05], scale: [1, 0.5, 1] });
      b.add(S.sphere(0.03, 5, 4), { color: 0xffe066, sway: 0.6, jitter: 0 }, { pos: [0, 0.33, 0] });
      break;
    case 'pebble':
      for (let i = 0; i < 3; i++) b.add(S.blob(0.07 + i * 0.025, 0, 0.2, i + 3), { color: i % 2 ? 0x9a948a : 0xb0aa9e, jitter: 0 }, { pos: [i * 0.13 - 0.12, 0.02, (i % 2) * 0.1], scale: [1, 0.55, 1] });
      break;
    case 'fern':
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        b.add(S.cone(0.09, 0.6, 3), { color: 0x4f9a3e, sway: [0, 1], jitter: 0 }, { pos: [Math.sin(a) * 0.2, 0.18, Math.cos(a) * 0.2], rot: [Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0], scale: [1, 1, 0.25] });
      }
      break;
    case 'leaves':
      for (let i = 0; i < 4; i++) b.box(0.14, 0.01, 0.08, { color: [0xc8853a, 0xa86a2e, 0xd8a24a, 0x8a9a3a][i], r: 0, jitter: 0, collide: false }, { pos: [Math.sin(i * 2) * 0.25, 0.01, Math.cos(i * 2.7) * 0.2], rot: [0, i * 1.3, 0] });
      break;
    case 'rice':
      for (let i = 0; i < 9; i++) b.add(S.cone(0.03, 0.55 + (i % 3) * 0.1, 3), { color: i % 3 ? 0x8fd05a : 0xa8de6a, sway: [0, 1.2], jitter: 0 }, { pos: [((i % 3) - 1) * 0.07, 0.28, (Math.floor(i / 3) - 1) * 0.07], rot: [Math.sin(i) * 0.15, 0, Math.cos(i) * 0.15] });
      break;
    case 'reed':
      for (let i = 0; i < 5; i++) b.cyl(0.02, 1.4 + i * 0.1, { color: 0x7a9a4a, bevel: 0, radial: 4, sway: [0, 1] }, { pos: [Math.sin(i * 2.4) * 0.12, 0.7, Math.cos(i * 2.4) * 0.12] });
      b.add(S.capsule(0.04, 0.2, 3, 5), { color: 0x7a5a3e, sway: 1, jitter: 0 }, { pos: [0, 1.5, 0] });
      break;
    case 'mushroom':
      b.cyl(0.03, 0.12, { color: 0xf4ead2, bevel: 0, radial: 5 }, { pos: [0, 0.06, 0] });
      b.add(S.sphere(0.08, 7, 5), { color: W, jitter: 0 }, { pos: [0, 0.13, 0], scale: [1, 0.55, 1] });
      break;
    case 'shell':
      b.add(S.cone(0.06, 0.08, 6), { color: W, jitter: 0 }, { pos: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0.3] });
      break;
    case 'moss':
      for (let i = 0; i < 4; i++) b.add(S.blob(0.18, 0, 0.3, i + 7), { color: 0x6a9a4a, jitter: 0 }, { pos: [i * 0.18 - 0.27, 0.02, (i % 2) * 0.15], scale: [1, 0.25, 1] });
      break;
  }
  g = b.build()[0].geometry;
  geoCache.set(kind, g);
  return g;
}

interface Chunk {
  center: THREE.Vector3;
  meshes: THREE.InstancedMesh[];
  /** Original matrices per mesh (to restore hidden instances). */
  orig: Float32Array[];
}

/** Instance indices hidden by each placement, for undo. */
type HiddenSet = { mesh: THREE.InstancedMesh; idx: number[] }[];

function scatter(spec: TerrainSpec, defs: DecorDef[], density: number) {
  const grid = terrainGrid(spec);
  const [x0, z0, x1, z1] = spec.bounds;
  const chunks = new Map<string, { center: THREE.Vector3; per: Map<number, { m: THREE.Matrix4; c: THREE.Color }[]> }>();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  defs.forEach((d, di) => {
    const r = rng(d.seed ?? di * 97 + 13);
    const per100 = d.density * density;
    if (per100 <= 0) return;
    const step = Math.sqrt(100 / per100);
    for (let z = z0; z < z1; z += step) {
      for (let x = x0; x < x1; x += step) {
        const px = x + r() * step;
        const pz = z + r() * step;
        if (px >= x1 || pz >= z1) continue;
        const g = gridGround(grid, px, pz);
        if (!d.on.includes(g)) continue;
        if (d.maxSlope !== undefined && gridSlope(grid, px, pz) > d.maxSlope) continue;
        const h = gridHeight(grid, px, pz);
        if (d.where && !d.where(px, pz, h)) continue;
        const [s0, s1] = d.scale ?? [0.8, 1.3];
        const s = s0 + r() * (s1 - s0);
        q.setFromAxisAngle(up, r() * Math.PI * 2);
        m.compose(new THREE.Vector3(px, h - 0.02, pz), q, new THREE.Vector3(s, s, s));
        const cols = d.colors ?? [0xffffff];
        const c = new THREE.Color(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.92 + r() * 0.16);
        const key = `${Math.floor(px / CHUNK)},${Math.floor(pz / CHUNK)}`;
        let ch = chunks.get(key);
        if (!ch) {
          ch = { center: new THREE.Vector3((Math.floor(px / CHUNK) + 0.5) * CHUNK, h, (Math.floor(pz / CHUNK) + 0.5) * CHUNK), per: new Map() };
          chunks.set(key, ch);
        }
        let list = ch.per.get(di);
        if (!list) ch.per.set(di, (list = []));
        list.push({ m: m.clone(), c });
      }
    }
  });
  const mat = worldMaterials().toon;
  const out: Chunk[] = [];
  for (const ch of chunks.values()) {
    const chunk: Chunk = { center: ch.center, meshes: [], orig: [] };
    for (const [di, list] of ch.per) {
      const mesh = new THREE.InstancedMesh(decorGeometry(defs[di].kind), mat, list.length);
      list.forEach((it, i) => {
        mesh.setMatrixAt(i, it.m);
        mesh.setColorAt(i, it.c);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.layers.set(LAYER_NO_PHOTO);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      chunk.meshes.push(mesh);
      chunk.orig.push(new Float32Array(mesh.instanceMatrix.array));
    }
    out.push(chunk);
  }
  return out;
}

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _p = new THREE.Vector3();
const _mm = new THREE.Matrix4();

export function Decor({ spec, defs, graphics }: { spec: TerrainSpec; defs: DecorDef[]; graphics: GraphicsPreset }) {
  const camera = useThree((s) => s.camera);
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const gfx = GRAPHICS[graphics];
  const chunks = useMemo(() => scatter(spec, defs, gfx.decorDensity), [spec, defs, gfx.decorDensity]);
  const group = useMemo(() => {
    const g = new THREE.Group();
    chunks.forEach((c) => c.meshes.forEach((m) => g.add(m)));
    return g;
  }, [chunks]);
  const stack = useMemo<HiddenSet[]>(() => [], [chunks]);

  useEffect(() => () => chunks.forEach((c) => c.meshes.forEach((m) => m.dispose())), [chunks]);

  // Restart / new level: everything comes back.
  useEffect(() => {
    stack.length = 0;
    for (const c of chunks) {
      c.meshes.forEach((m, i) => {
        (m.instanceMatrix.array as Float32Array).set(c.orig[i]);
        m.instanceMatrix.needsUpdate = true;
      });
    }
  }, [chunks, stack, epoch, resetKey]);

  // Placed photos clear the decor inside their frustum; undo brings it back.
  useEffect(
    () =>
      subscribe((e) => {
        if (e.type === 'photoPlaced' && e.frustum) {
          const f = worldFrustum(e.frustum.params, _mm.fromArray(e.frustum.cam));
          const hidden: HiddenSet = [];
          for (const c of chunks) {
            if (c.center.distanceTo(_p.setFromMatrixPosition(_mm)) > e.frustum.params.far + CHUNK) continue;
            c.meshes.forEach((m, mi) => {
              const idx: number[] = [];
              const arr = c.orig[mi];
              for (let i = 0; i < m.count; i++) {
                _p.set(arr[i * 16 + 12], arr[i * 16 + 13] + 0.1, arr[i * 16 + 14]);
                if (f.containsPoint(_p)) {
                  m.setMatrixAt(i, ZERO);
                  idx.push(i);
                }
              }
              if (idx.length) {
                m.instanceMatrix.needsUpdate = true;
                hidden.push({ mesh: m, idx });
              }
            });
          }
          stack.push(hidden);
        } else if (e.type === 'undo') {
          const last = stack.pop();
          last?.forEach(({ mesh, idx }) => {
            const ci = chunks.findIndex((c) => c.meshes.includes(mesh));
            const arr = chunks[ci].orig[chunks[ci].meshes.indexOf(mesh)];
            for (const i of idx) mesh.instanceMatrix.array.set(arr.subarray(i * 16, i * 16 + 16), i * 16);
            mesh.instanceMatrix.needsUpdate = true;
          });
        }
      }),
    [chunks, stack],
  );

  // Only nearby chunks are drawn.
  useFrame(() => {
    const maxD = gfx.decorDistance + CHUNK * 0.7;
    for (const c of chunks) {
      const vis = Math.hypot(c.center.x - camera.position.x, c.center.z - camera.position.z) < maxD;
      for (const m of c.meshes) m.visible = vis;
    }
  });

  return <primitive object={group} />;
}

/**
 * Per-level scenery outside the playable area, in two depth layers:
 *  - MIDGROUND: simplified 3D buildings/trees/hills just past the boundary
 *    (normal materials + fog, no colliders, not photographable).
 *  - BACKGROUND: cheap layered silhouettes far away (mountain ridges, sea to
 *    the horizon, islands, a city skyline, a volcano with smoke), pre-tinted
 *    toward the sky haze so they read as distance.
 * This replaces the generic "ring of hills" every level used to share.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import { rng } from '@/art/palette';
import * as S from '@/art/shapes';
import { makeToon, toonGradient, worldMaterials } from '@/art/materials';
import { skyUniforms } from '@/art/SkyDome';
import { meshFrom } from '@/art/meshFrom';
import { LAYER_MAP, LAYER_NO_PHOTO } from '@/photo/thumbnail';

export interface RidgeLayer {
  /** Distance from the scenery center. */
  dist: number;
  /** Arc in radians [from, to] (0 = +X, π/2 = +Z). */
  arc: [number, number];
  height: [number, number];
  color: number;
  /** 0..1 how much it fades into the haze. */
  haze: number;
  /** 'peaks' (pointy mountains), 'hills' (rounded), 'karst' (tall jagged pillars), 'terraced' (stepped green ridges). */
  style?: 'peaks' | 'hills' | 'karst' | 'terraced';
  count?: number;
  seed?: number;
}

export interface SceneryDef {
  center?: [number, number];
  ridges?: RidgeLayer[];
  /** Sea plane to the horizon (water level). */
  sea?: { y: number };
  islands?: { pos: [number, number]; r: number; h: number; color?: number }[];
  /** `lava`: direction angle (x = cos, z = sin) of a lava flow down one flank. */
  volcano?: { pos: [number, number, number]; radius: number; height: number; smoke?: boolean; glow?: boolean; lava?: number };
  skyline?: { dist: number; arc: [number, number]; count: number; height: [number, number]; colors: number[]; seed?: number };
  /** Simplified midground models (houses, trees, hills) just past the playable edge. */
  midground?: (b: ModelBuilder) => void;
  /** Distant moving boats on the sea. */
  boats?: { center: [number, number]; radius: number; count: number };
}

const HAZE = new THREE.Color(0xbcd6e6);

function hazeTint(g: THREE.BufferGeometry, k: number) {
  const col = g.attributes.color as THREE.BufferAttribute;
  const c = new THREE.Color();
  for (let i = 0; i < col.count; i++) {
    c.fromBufferAttribute(col, i).lerp(HAZE, k);
    col.setXYZ(i, c.r, c.g, c.b);
  }
}

function buildFar(def: SceneryDef) {
  const [cx, cz] = def.center ?? [0, 0];
  const geos: THREE.BufferGeometry[] = [];
  for (const [li, L] of (def.ridges ?? []).entries()) {
    const b = new ModelBuilder(L.seed ?? 11 + li);
    const r = rng(L.seed ?? 11 + li);
    const span = L.arc[1] - L.arc[0];
    const n = L.count ?? Math.max(6, Math.round((span * L.dist) / 28));
    for (let i = 0; i < n; i++) {
      const a = L.arc[0] + span * ((i + r() * 0.6) / n);
      const d = L.dist + (r() - 0.5) * L.dist * 0.12;
      const h = L.height[0] + r() * (L.height[1] - L.height[0]);
      const x = cx + Math.cos(a) * d;
      const z = cz + Math.sin(a) * d;
      const w = (span * L.dist) / n;
      if (L.style === 'karst') {
        b.add(S.cone(w * 0.32, h, 6), { color: L.color, jitter: 0.08 }, { pos: [x, h / 2 - 2, z], rot: [0, r() * 3, 0] });
        b.add(S.blob(w * 0.3, 1, 0.25, i), { color: 0x4f8a3e, jitter: 0.08 }, { pos: [x, h * 0.62, z], scale: [1, 0.6, 1] });
      } else if (L.style === 'peaks') {
        b.add(S.cone(w * 0.75, h, 7), { color: L.color, jitter: 0.06 }, { pos: [x, h / 2 - 3, z], rot: [0, r() * 3, 0] });
      } else if (L.style === 'terraced') {
        for (let k = 0; k < 4; k++) b.add(S.cone(w * (0.8 - k * 0.16), h * 0.28, 9), { color: k % 2 ? L.color : 0x7cbf4f, pattern: Pattern.grass, jitter: 0.04 }, { pos: [x, -2 + k * h * 0.22, z] });
      } else {
        b.add(S.blob(1, 2, 0.08, i), { color: L.color, pattern: Pattern.grass, jitter: 0.07 }, { pos: [x, -2, z], scale: [w * 0.7, h, w * 0.7] });
      }
    }
    const g = b.build()[0]?.geometry;
    if (g) {
      hazeTint(g, L.haze);
      geos.push(g);
    }
  }
  if (def.islands?.length || def.skyline || def.volcano) {
    const b = new ModelBuilder(77);
    const r = rng(77);
    for (const is of def.islands ?? []) {
      b.add(S.blob(1, 2, 0.1, Math.round(is.r)), { color: is.color ?? 0x5e9a4a, pattern: Pattern.grass }, { pos: [is.pos[0], -1, is.pos[1]], scale: [is.r, is.h, is.r * 0.8] });
    }
    if (def.skyline) {
      const K = def.skyline;
      for (let i = 0; i < K.count; i++) {
        const a = K.arc[0] + (K.arc[1] - K.arc[0]) * (i + r() * 0.5) / K.count;
        const d = K.dist + r() * 40;
        const h = K.height[0] + r() * (K.height[1] - K.height[0]);
        const w = 8 + r() * 10;
        b.box(w, h, w * (0.7 + r() * 0.6), { color: K.colors[i % K.colors.length], r: 0.3 }, { pos: [cx + Math.cos(a) * d, h / 2 - 1, cz + Math.sin(a) * d], rot: [0, r() * 3, 0] });
      }
    }
    if (def.volcano) {
      const V = def.volcano;
      b.add(S.cone(V.radius, V.height, 36), { color: 0x6f8f62, pattern: Pattern.grass }, { pos: [V.pos[0], V.pos[1] + V.height / 2, V.pos[2]] });
      // Bare upper slopes + gullies.
      b.add(S.cone(V.radius * 0.42, V.height * 0.42, 30), { color: 0x8a8578 }, { pos: [V.pos[0], V.pos[1] + V.height * 0.79, V.pos[2]] });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        // Thin gully ridges set into the slope (not thick slabs sticking out of the cone).
        b.box(V.radius * 0.014, V.height * 0.04, V.radius * 0.5, { color: 0x7a7468, r: 0.3 }, { pos: [V.pos[0] + Math.cos(a) * V.radius * 0.36, V.pos[1] + V.height * 0.635, V.pos[2] + Math.sin(a) * V.radius * 0.36], rot: [Math.atan2(V.height, V.radius), -a + Math.PI / 2, 0] });
      }
      // A lava flow down one flank: a bright core in a wider dark fan of fresh rock, lying on the slope.
      if (V.lava !== undefined) {
        const a = V.lava;
        const slope = Math.atan2(V.height, V.radius);
        const along = Math.hypot(V.radius, V.height);
        const strip = (t0: number, t1: number, w: number, color: number, lift: number, da = 0) => {
          const tm = (t0 + t1) / 2;
          const aa = a + da;
          b.box(w, 0.8, along * (t1 - t0), { color, r: 0.3, jitter: 0 }, {
            pos: [V.pos[0] + Math.cos(aa) * V.radius * tm, V.pos[1] + V.height * (1 - tm) + lift, V.pos[2] + Math.sin(aa) * V.radius * tm],
            rot: [slope, -aa + Math.PI / 2, 0],
          });
        };
        strip(0.04, 0.64, V.radius * 0.14, 0x3a3230, 0.8);
        strip(0.02, 0.52, V.radius * 0.05, 0xff5a1a, 1.6);
        strip(0.28, 0.58, V.radius * 0.03, 0xffa040, 1.9, 0.06);
      }
      // Just a subtle orange glow in the crater (glow materials brighten at night).
      if (V.glow !== false) b.add(S.roundedCylinder(V.radius * 0.05, V.height * 0.015, 0.2, 16), { color: 0xff8a3a, jitter: 0, collide: false }, { pos: [V.pos[0], V.pos[1] + V.height * 0.995, V.pos[2]] });
    }
    // Every part group (collidable or not) — all of it is far scenery drawn with one material.
    for (const part of b.build()) {
      hazeTint(part.geometry, 0.3);
      geos.push(part.geometry);
    }
  }
  return geos;
}

let farMat: THREE.Material | null = null;

export function Scenery({ def }: { def: SceneryDef }) {
  const far = useMemo(() => {
    farMat ??= makeToon({ fog: false });
    const g = new THREE.Group();
    for (const geo of buildFar(def)) {
      const m = new THREE.Mesh(geo, farMat);
      m.layers.set(LAYER_NO_PHOTO);
      g.add(m);
    }
    if (def.midground) {
      const mid = meshFrom(def.midground);
      mid.traverse((o) => {
        o.layers.set(LAYER_NO_PHOTO);
        o.castShadow = false;
      });
      g.add(mid);
    }
    if (def.sea) {
      const b = new ModelBuilder(3);
      b.add(S.slab(1600, 0.1, 1600, 80, 80), { color: 0x2f9fc8, mat: 'water', collide: false, swayFn: () => 0 });
      const sea = new THREE.Mesh(b.build()[0].geometry, worldMaterials().water);
      sea.position.set(def.center?.[0] ?? 0, def.sea.y - 0.05, def.center?.[1] ?? 0);
      sea.name = 'scenery-sea';
      // A seabed under it, so past the map's own sea floor the water never looks over a void.
      const bed = new ModelBuilder(4);
      bed.add(S.slab(1600, 0.1, 1600, 1, 1), { color: 0x3a8a9a, collide: false, outline: false, jitter: 0 });
      const seabed = new THREE.Mesh(bed.build()[0].geometry, worldMaterials().toon);
      seabed.position.set(def.center?.[0] ?? 0, def.sea.y - 3.2, def.center?.[1] ?? 0);
      seabed.layers.set(LAYER_NO_PHOTO);
      g.add(seabed);
      sea.layers.set(LAYER_NO_PHOTO);
      sea.layers.enable(LAYER_MAP);
      sea.renderOrder = 1;
      g.add(sea);
    }
    return g;
  }, [def]);

  // Volcano smoke plume.
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const smoke = useMemo(() => {
    const geo = S.blob(1, 1, 0.15, 3);
    const mat = new THREE.MeshToonMaterial({ color: 0xe8e6e2, emissive: 0x9a958e, emissiveIntensity: 0.4, gradientMap: toonGradient(), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    return { geo, mat, n: 12 };
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const boats = useRef<THREE.Group>(null);
  const boatModels = useMemo(() => {
    if (!def.boats) return [];
    return Array.from({ length: def.boats.count }, (_, i) =>
      meshFrom((b) => {
        b.box(1.2, 0.5, 5, { color: 0xfaf6ee, r: 0.25 }, { pos: [0, 0.2, 0] });
        b.box(1.25, 0.15, 5.05, { color: [0x2f6fdb, 0xe23b3b, 0xffc93c][i % 3], r: 0.05 }, { pos: [0, 0.45, 0] });
        for (const s of [-1, 1]) b.cyl(0.08, 5, { color: 0xd8b56a, bevel: 0.02, radial: 6 }, { pos: [s * 2, 0, 0], rot: [Math.PI / 2, 0, 0] });
        if (i % 2) b.add(S.wedge(0.05, 3, 2.2), { color: 0xffffff, collide: false }, { pos: [0, 2, 0] });
      }),
    );
  }, [def.boats]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const V = def.volcano;
    const mesh = smokeRef.current;
    if (V?.smoke && mesh) {
      smoke.mat.emissive.setRGB(0.55, 0.53, 0.5).lerp(skyUniforms.uHorizon.value, 0.15);
      for (let i = 0; i < smoke.n; i++) {
        const life = (t * 0.03 + i / smoke.n) % 1;
        dummy.position.set(V.pos[0] + life * V.radius * 0.6 + Math.sin(i * 3 + t * 0.2) * 3, V.pos[1] + V.height + life * V.height * 0.55, V.pos[2] + life * V.radius * 0.15);
        dummy.scale.setScalar(V.radius * (0.02 + life * 0.06)); // a thin, light plume (not a blanket)
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (def.boats && boats.current) {
      boats.current.children.forEach((b, i) => {
        const a = t * 0.01 * (i % 2 ? 1 : -1) + i * 2.1;
        const R = def.boats!.radius * (0.8 + (i % 3) * 0.12);
        b.position.set(def.boats!.center[0] + Math.cos(a) * R, def.sea?.y ?? 0, def.boats!.center[1] + Math.sin(a) * R * 0.35);
        b.rotation.y = -a + (i % 2 ? 0 : Math.PI);
        b.position.y += Math.sin(t * 1.3 + i) * 0.1;
      });
    }
  });

  return (
    <>
      <primitive object={far} />
      {def.volcano?.smoke && <instancedMesh ref={smokeRef} args={[smoke.geo, smoke.mat, smoke.n]} layers={LAYER_NO_PHOTO} frustumCulled={false} />}
      {def.boats && (
        <group ref={boats}>
          {boatModels.map((m, i) => (
            <primitive key={i} object={m} />
          ))}
        </group>
      )}
    </>
  );
}

/**
 * Lava and tide water (not photographable, so photos can't copy or erase
 * them), plus hazards and checkpoints: touching lava or sinking into deep
 * water sends the player back to the last checkpoint reached.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelBuilder } from '@/art/builder';
import * as S from '@/art/shapes';
import { worldMaterials } from '@/art/materials';
import { globalUniforms } from '@/art/materials';
import { playerState, respawnSafe, teleportPlayer } from '@/engine/playerState';
import { registerWater } from '@/engine/water';
import { useGame } from '@/store/gameStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { LAYER_MAP, LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { hasFlag, useLevelFlags } from './levelScript';
import type { FluidDef, LevelDef } from '@/levels/types';

let lavaMat: THREE.ShaderMaterial | null = null;
function lavaMaterial() {
  if (lavaMat) return lavaMat;
  lavaMat = new THREE.ShaderMaterial({
    uniforms: { uTime: globalUniforms.uTime },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      uniform float uTime;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 0.7 + uTime * 0.8) * cos(wp.z * 0.6 + uTime * 0.6) * 0.06;
        vWP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP;
      uniform float uTime;
      float h(vec2 p){ p = fract(p*vec2(234.34,435.345)); p += dot(p,p+34.23); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
      void main() {
        vec2 uv = vWP.xz * 0.35;
        float a = n(uv + vec2(uTime * 0.12, uTime * 0.05));
        float b = n(uv * 2.3 - vec2(uTime * 0.2, 0.0));
        float crust = smoothstep(0.55, 0.62, a * 0.7 + b * 0.3);
        vec3 hot = mix(vec3(1.0, 0.35, 0.05), vec3(1.0, 0.85, 0.25), b);
        vec3 col = mix(hot * 1.6, vec3(0.18, 0.07, 0.05), crust);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return lavaMat;
}

let laharMat: THREE.ShaderMaterial | null = null;
/** Lahar: a fast brown mudflow (volcanic debris) streaming along +X/−X. */
function laharMaterial() {
  if (laharMat) return laharMat;
  laharMat = new THREE.ShaderMaterial({
    uniforms: { uTime: globalUniforms.uTime },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      uniform float uTime;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 0.9 - uTime * 2.2) * 0.05 + cos(wp.z * 1.3 + uTime) * 0.03;
        vWP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP;
      uniform float uTime;
      float h(vec2 p){ p = fract(p*vec2(234.34,435.345)); p += dot(p,p+34.23); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
      void main() {
        vec2 uv = vWP.xz * vec2(0.25, 0.6);
        float a = n(uv + vec2(uTime * 0.9, 0.0));
        float b = n(uv * 2.7 + vec2(uTime * 1.4, uTime * 0.1));
        vec3 mud = mix(vec3(0.36, 0.26, 0.17), vec3(0.55, 0.43, 0.30), a);
        float foam = smoothstep(0.72, 0.8, b);
        float rock = smoothstep(0.86, 0.9, n(uv * 5.0 + vec2(uTime * 0.7, 3.0)));
        vec3 col = mix(mud, vec3(0.72, 0.64, 0.52), foam * 0.6);
        col = mix(col, vec3(0.22, 0.2, 0.2), rock);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return laharMat;
}

/**
 * The drawn part of a fluid: its rectangle clipped to the terrain's bounds, so no
 * flat slab ever hangs over the void past the map's ground. (The hazard keeps the full rectangle.)
 */
function drawnRect(f: FluidDef, bounds?: [number, number, number, number]) {
  if (!bounds) return { min: f.min, max: f.max };
  return {
    min: [Math.max(f.min[0], bounds[0]), Math.max(f.min[1], bounds[1])] as [number, number],
    max: [Math.min(f.max[0], bounds[2]), Math.min(f.max[1], bounds[3])] as [number, number],
  };
}

function fluidMesh(f: FluidDef, bounds?: [number, number, number, number]) {
  const r = drawnRect(f, bounds);
  const w = Math.max(0.1, r.max[0] - r.min[0]);
  const d = Math.max(0.1, r.max[1] - r.min[1]);
  let mesh: THREE.Mesh;
  if (f.kind === 'lava' || f.kind === 'lahar') {
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2)).rotateX(-Math.PI / 2), f.kind === 'lava' ? lavaMaterial() : laharMaterial());
  } else {
    const b = new ModelBuilder(1);
    b.add(S.slab(w, 0.1, d, Math.ceil(w / 3), Math.ceil(d / 3)), { color: 0x5fd3e6, mat: 'water', collide: false, swayFn: () => 0 });
    mesh = new THREE.Mesh(b.build()[0].geometry, worldMaterials().water);
  }
  mesh.position.set((r.min[0] + r.max[0]) / 2, f.y, (r.min[1] + r.max[1]) / 2);
  mesh.layers.set(LAYER_NO_PHOTO);
  mesh.layers.enable(LAYER_MAP);
  mesh.renderOrder = 1;
  return mesh;
}

function surfaceY(f: FluidDef) {
  return f.lowFlag && hasFlag(f.lowFlag) && f.yLow !== undefined ? f.yLow : f.y;
}

/** The fluid (if any) the player is sunk into. */
function hazardAt(fluids: FluidDef[], p: THREE.Vector3) {
  for (const f of fluids) {
    if (!f.hazard || p.x < f.min[0] || p.x > f.max[0] || p.z < f.min[1] || p.z > f.max[1]) continue;
    if (f.kind === 'water' && f.swim !== false) continue; // swimmable: the player swims instead
    const y = surfaceY(f);
    if (f.kind === 'water' ? p.y < y - 0.35 : p.y < y + 0.12) return f;
  }
  return null;
}

export function LevelHazards({ level }: { level: LevelDef }) {
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const fluids = useMemo(() => level.fluids ?? [], [level]);
  // A sea area at the scenery sea's level is drawn by the scenery sea itself (one continuous sea,
  // no seams); the scenery plane then follows its tide.
  const seaY = level.scenery?.sea?.y;
  const isSea = (f: FluidDef) => f.kind === 'water' && seaY !== undefined && Math.abs(f.y - seaY) < 0.3;
  const meshes = useMemo(() => fluids.map((f) => { const m = fluidMesh(f, isSea(f) ? undefined : (level.terrain?.bounds as [number, number, number, number] | undefined)); m.visible = !f.hidden && !isSea(f); return m; }), [fluids, level]); // eslint-disable-line react-hooks/exhaustive-deps
  const scene = useThree((st) => st.scene);
  const st = useRef({ cooldown: 0, checkpoint: -1 });
  useFlagsRerender();

  useEffect(() => () => meshes.forEach((m) => m.geometry.dispose()), [meshes]);
  // Water the player can swim in (deep enough for it).
  useEffect(() => {
    const offs = fluids.filter((f) => f.kind === 'water' && f.hazard).map((f) => registerWater({ min: f.min, max: f.max, surface: () => surfaceY(f), swim: f.swim !== false }));
    return () => offs.forEach((o) => o());
  }, [fluids]);
  // Start / restart: back to the level's own spawn.
  useEffect(() => {
    st.current.checkpoint = -1;
    playerState.spawn.set(...level.spawn.pos);
    playerState.spawnYaw = level.spawn.yaw;
  }, [level, epoch, resetKey]);

  useFrame((_, dt) => {
    // Tide: water eases toward its current height.
    fluids.forEach((f, i) => {
      const m = meshes[i];
      m.position.y += (surfaceY(f) - m.position.y) * (1 - Math.exp(-dt * 1.5));
      if (isSea(f)) {
        const sea = scene.getObjectByName('scenery-sea');
        if (sea) sea.position.y = m.position.y - 0.05;
      }
    });
    const s = st.current;
    s.cooldown = Math.max(0, s.cooldown - dt);
    if (playerState.ride || useGame.getState().result) return;
    level.checkpoints?.forEach((c, i) => {
      if (i <= s.checkpoint) return;
      const p = playerState.position;
      if (Math.hypot(p.x - c.pos[0], p.y - c.pos[1], p.z - c.pos[2]) < c.radius) {
        s.checkpoint = i;
        playerState.spawn.set(...c.pos);
        playerState.spawnYaw = c.yaw;
        toast('info', 'Checkpoint!', 'Dito ka babalik kapag nahulog ka.');
      }
    });
    if (s.cooldown > 0) return;
    const f = hazardAt(fluids, playerState.position);
    if (f) {
      s.cooldown = 1.2;
      sfx.error();
      playerState.shake = 1;
      if (f.kind === 'lava') toast('warning', 'Aray, mainit!', 'Huwag tumapak sa lava. Gumawa ng ligtas na daan gamit ang litrato.');
      else if (f.kind === 'lahar') toast('warning', 'Lahar!', 'Malakas ang agos ng putik at bato. Gumawa ng daan gamit ang litrato.');
      else toast('warning', 'Malakas ang agos dito!', 'Hindi ligtas lumangoy dito. Gumawa ng daan gamit ang litrato.');
      if (f.kind === 'lava') teleportPlayer(playerState.spawn, playerState.spawnYaw);
      else respawnSafe();
    }
  });

  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
}

/** Re-render when flags change (keeps hooks simple for children). */
function useFlagsRerender() {
  useLevelFlags((s) => s.flags.length);
}

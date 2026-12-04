/**
 * Ambient animals with simple behaviors:
 *  wander (chickens peck, goats/carabao graze), nap (the askal dozes, then
 *  trots after you for a while), perch (cats on rooftops, birds on wires),
 *  flock (maya/pigeons circle and land to peck), swim (ducks), jump (fish leap
 *  from the water), hang (bats). Far-away animals pause and hide.
 *  A wandering group can be herded: once its flag is set, the animals walk a
 *  path one after another (over a bridge...) and settle in a new home area.
 */
import { useEffect, useMemo } from 'react';
import { setLodFar } from '@/art/outline';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { rng } from '@/art/palette';
import { playerState } from '@/engine/playerState';
import { timeScale } from '@/engine/timeScale';
import { GRAPHICS, type GraphicsPreset } from '@/engine/graphics';
import { hasFlag } from '@/game/levelScript';
import { buildAnimal, type AnimalKind, type AnimalRig } from './animalModels';
import { registerSubject } from './subjects';

export type Behavior = 'wander' | 'nap' | 'perch' | 'flock' | 'swim' | 'jump' | 'hang';

export interface LifeDef {
  kind: AnimalKind;
  behavior: Behavior;
  count: number;
  /** Home area (center x, z, radius). */
  area: [number, number, number];
  /** Fixed spots (perch / nap) [x, y, z]; overrides random homes. */
  spots?: [number, number, number][];
  /** Height for flocks (above ground) or water level (swim / jump). */
  y?: number;
  speed?: number;
  tints?: number[];
  /** Extra photo tags (the kind is always a tag, plus 'animal'). */
  tags?: string[];
  seed?: number;
  /**
   * Wander only: when `flag` is set the animals walk `path` in single file (y = NaN follows
   * the ground; segments between two points with a y are lerped, e.g. across a bridge),
   * then wander around `area` (x, z, radius). Unset again (restart) puts them back home.
   */
  herd?: { flag: string; path: [number, number, number][]; area: [number, number, number] };
  /** Only there while this level flag is set / until this level flag is set. */
  showIf?: string;
  hideIf?: string;
}

interface Agent {
  rig: AnimalRig;
  pos: THREE.Vector3;
  home: THREE.Vector3;
  /** The original home (herded animals return to it when the level restarts). */
  home0: THREE.Vector3;
  /** Herding: -1 = not yet, 0..n-1 = walking toward path point i, n = settled in the new area. */
  herdI: number;
  herdWait: number;
  target: THREE.Vector3;
  yaw: number;
  wait: number;
  t: number;
  mode: 'move' | 'idle' | 'follow' | 'air' | 'land' | 'under';
  follow: number;
  phase: number;
}

type Ground = (x: number, z: number) => number;

function pickTarget(a: Agent, r: () => number, radius: number, out: THREE.Vector3) {
  const ang = r() * Math.PI * 2;
  const d = Math.sqrt(r()) * radius;
  return out.set(a.home.x + Math.cos(ang) * d, a.home.y, a.home.z + Math.sin(ang) * d);
}

function Group({ def, ground, graphics }: { def: LifeDef; ground: Ground; graphics: GraphicsPreset }) {
  const gfx = GRAPHICS[graphics];
  const agents = useMemo(() => {
    const r = rng(def.seed ?? def.area[0] * 7 + def.area[2] * 13 + def.count);
    const n = def.spots ? def.spots.length : Math.max(1, Math.round(def.count * gfx.lifeCount));
    const list: Agent[] = [];
    for (let i = 0; i < n; i++) {
      const tint = def.tints ? def.tints[i % def.tints.length] : undefined;
      const rig = buildAnimal(def.kind, tint);
      const s = def.spots?.[i];
      const home = s ? new THREE.Vector3(...s) : new THREE.Vector3(def.area[0] + (r() - 0.5) * def.area[2], 0, def.area[1] + (r() - 0.5) * def.area[2]);
      if (!s) home.y = def.behavior === 'swim' || def.behavior === 'jump' ? def.y ?? 0 : ground(home.x, home.z) + (def.kind === 'lizard' ? 0.12 : 0);
      const a: Agent = { rig, pos: home.clone(), home, home0: home.clone(), herdI: -1, herdWait: i * 1.6, target: home.clone(), yaw: r() * Math.PI * 2, wait: r() * 3, t: r() * 10, mode: 'idle', follow: 0, phase: r() * 6 };
      if (def.behavior === 'flock') {
        a.mode = 'air';
        a.pos.y = ground(home.x, home.z) + (def.y ?? 8);
      }
      if (def.behavior === 'jump') a.mode = 'under';
      list.push(a);
    }
    return { list, r };
  }, [def, ground, gfx.lifeCount]);

  const group = useMemo(() => {
    const g = new THREE.Group();
    agents.list.forEach((a) => g.add(a.rig.root));
    return g;
  }, [agents]);

  // Every animal is a photo subject.
  useEffect(() => {
    const offs = agents.list.map((a) => registerSubject({ pos: a.pos, tags: [def.kind, 'animal', ...(def.tags ?? [])], active: () => a.rig.root.visible && a.mode !== 'under' }));
    return () => offs.forEach((o) => o());
  }, [agents, def]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1) * timeScale.value;
    const P = playerState.position;
    const r = agents.r;
    const speed = def.speed ?? (def.kind === 'carabao' ? 0.6 : def.kind === 'chicken' || def.kind === 'rooster' ? 0.9 : 1.4);
    const H = def.herd;
    const herding = !!H && hasFlag(H.flag);
    agents.list.forEach((a, idx) => {
      if (!H) return;
      if (!herding && a.herdI >= 0) {
        // Level restarted: back to the original home.
        a.herdI = -1;
        a.herdWait = idx * 1.6;
        a.home.copy(a.home0);
        a.pos.copy(a.home0);
        a.target.copy(a.home0);
        a.mode = 'idle';
      } else if (herding && a.herdI < 0) a.herdI = 0;
    });
    const present = (!def.showIf || hasFlag(def.showIf)) && (!def.hideIf || !hasFlag(def.hideIf));
    for (const a of agents.list) {
      const d = Math.hypot(a.pos.x - P.x, a.pos.z - P.z);
      const far = d > gfx.lifeDistance || !present;
      a.rig.root.visible = !far && a.mode !== 'under';
      setLodFar(a.rig.root, d > 28);
      const walking = !!H && a.herdI >= 0 && a.herdI < H.path.length;
      if (far && !walking) continue;
      a.t += dt;
      const R = a.rig;
      if (walking) {
        herdStep(a, H, Math.max(speed, 1.1), dt, ground, agents.r);
        animateLegs(R, a.herdWait > 0 ? 0 : a.t * 10);
        R.head.rotation.x = 0;
        R.root.position.copy(a.pos);
        R.root.rotation.y = a.yaw;
        continue;
      }
      switch (def.behavior) {
        case 'wander':
        case 'swim': {
          if (a.mode === 'idle') {
            a.wait -= dt;
            // Peck / graze while idle.
            R.head.rotation.x = Math.max(0, Math.sin(a.t * (def.kind === 'carabao' ? 0.8 : 6))) * 0.7;
            if (a.wait <= 0) {
              pickTarget(a, r, def.area[2] * 0.5, a.target);
              a.mode = 'move';
            }
          } else {
            const dx = a.target.x - a.pos.x;
            const dz = a.target.z - a.pos.z;
            const d = Math.hypot(dx, dz);
            if (d < 0.2) {
              a.mode = 'idle';
              a.wait = 1 + r() * 4;
            } else {
              const step = Math.min(d, speed * dt);
              a.pos.x += (dx / d) * step;
              a.pos.z += (dz / d) * step;
              a.yaw = Math.atan2(dx, dz);
              R.head.rotation.x = 0;
            }
          }
          a.pos.y = def.behavior === 'swim' ? (def.y ?? 0) + Math.sin(a.t * 2 + a.phase) * 0.02 : ground(a.pos.x, a.pos.z) + (def.kind === 'lizard' ? 0.12 : 0);
          animateLegs(R, a.mode === 'move' ? a.t * 10 : 0);
          break;
        }
        case 'nap': {
          const dp = Math.hypot(P.x - a.pos.x, P.z - a.pos.z);
          if (a.mode !== 'follow' && dp < 7 && r() < dt * 0.3) {
            a.mode = 'follow';
            a.follow = 10 + r() * 8;
          }
          if (a.mode === 'follow') {
            a.follow -= dt;
            const goal = a.follow > 0 ? P : a.home;
            const dx = goal.x - a.pos.x;
            const dz = goal.z - a.pos.z;
            const d = Math.hypot(dx, dz);
            const stopAt = a.follow > 0 ? 2.2 : 0.2;
            if (d > stopAt) {
              const step = Math.min(d - stopAt, 3 * dt);
              a.pos.x += (dx / d) * step;
              a.pos.z += (dz / d) * step;
              a.yaw = Math.atan2(dx, dz);
              animateLegs(R, a.t * 14);
            } else {
              animateLegs(R, 0);
              if (a.follow <= 0) a.mode = 'idle';
            }
            if (R.tail) R.tail.rotation.y = Math.sin(a.t * 14) * 0.6;
            R.body.position.y = 0;
            R.body.rotation.z = 0;
          } else {
            // Napping: lying down, the head lifts now and then.
            R.body.position.y = -0.22 * R.size / 0.8;
            R.head.rotation.x = Math.sin(a.t * 0.3) > 0.8 ? -0.2 : 0.35;
            if (R.tail) R.tail.rotation.y = Math.sin(a.t * 2) * 0.15;
          }
          a.pos.y = ground(a.pos.x, a.pos.z);
          break;
        }
        case 'perch': {
          R.head.rotation.y = Math.sin(a.t * 0.4 + a.phase) * 0.8;
          if (R.tail) R.tail.rotation.y = Math.sin(a.t * 1.3 + a.phase) * 0.4;
          R.wings.forEach((w) => (w.rotation.z = 0));
          break;
        }
        case 'flock': {
          const H = def.y ?? 8;
          const gy = ground(a.home.x, a.home.z);
          if (a.mode === 'air') {
            const ang = a.t * 0.35 + a.phase;
            const rad = def.area[2] * (0.6 + 0.4 * Math.sin(a.phase * 3));
            a.pos.set(a.home.x + Math.cos(ang) * rad, gy + H + Math.sin(a.t * 0.9 + a.phase) * 1.2, a.home.z + Math.sin(ang) * rad);
            a.yaw = ang + Math.PI;
            R.wings.forEach((w, i) => (w.rotation.z = Math.sin(a.t * 16) * 0.8 * (i ? -1 : 1)));
            if (r() < dt * 0.04) {
              a.mode = 'land';
              pickTarget(a, r, def.area[2] * 0.6, a.target);
              a.wait = 4 + r() * 6;
            }
          } else {
            a.target.y = ground(a.target.x, a.target.z);
            a.pos.lerp(a.target, 1 - Math.exp(-dt * 2));
            const onGround = a.pos.distanceTo(a.target) < 0.3;
            R.wings.forEach((w, i) => (w.rotation.z = onGround ? 0 : Math.sin(a.t * 16) * 0.8 * (i ? -1 : 1)));
            if (onGround) {
              R.head.rotation.x = Math.max(0, Math.sin(a.t * 7)) * 0.6;
              a.wait -= dt;
              const scared = Math.hypot(P.x - a.pos.x, P.z - a.pos.z) < 3;
              if (a.wait <= 0 || scared) a.mode = 'air';
            }
          }
          break;
        }
        case 'jump': {
          // Fish: wait under water, then leap in an arc.
          if (a.mode === 'under') {
            a.wait -= dt;
            if (a.wait <= 0) {
              a.mode = 'air';
              a.t = 0;
              pickTarget(a, r, def.area[2] * 0.5, a.home.clone());
              a.yaw = r() * Math.PI * 2;
            }
          } else {
            const k = a.t / 0.9;
            const w = def.y ?? 0;
            a.pos.y = w + Math.sin(Math.min(1, k) * Math.PI) * 1.1 - 0.2;
            a.pos.x += Math.sin(a.yaw) * dt * 2;
            a.pos.z += Math.cos(a.yaw) * dt * 2;
            R.body.rotation.x = -Math.cos(Math.min(1, k) * Math.PI) * 0.9;
            if (k >= 1) {
              a.mode = 'under';
              a.wait = 2 + r() * 6;
              pickTarget(a, r, def.area[2] * 0.5, a.pos);
            }
          }
          break;
        }
        case 'hang': {
          // Bats: hang from the ceiling, sometimes flutter around.
          a.wait -= dt;
          if (a.mode !== 'air' && a.wait <= 0) {
            a.mode = 'air';
            a.wait = 3 + r() * 3;
          }
          if (a.mode === 'air') {
            const ang = a.t * 1.6 + a.phase;
            a.pos.set(a.home.x + Math.cos(ang) * 3, a.home.y - 1.5 + Math.sin(a.t * 3) * 0.3, a.home.z + Math.sin(ang) * 3);
            a.yaw = ang + Math.PI;
            R.wings.forEach((w, i) => (w.rotation.z = Math.sin(a.t * 22) * 0.9 * (i ? -1 : 1)));
            if (a.wait <= 0) {
              a.mode = 'idle';
              a.wait = 6 + r() * 10;
              a.pos.copy(a.home);
            }
          } else {
            R.body.rotation.x = Math.PI;
            R.wings.forEach((w) => (w.rotation.z = 0));
          }
          break;
        }
      }
      R.root.position.copy(a.pos);
      R.root.rotation.y = a.yaw;
    }
  });

  return <primitive object={group} />;
}

/** One herding step: wait for your turn, walk to the next path point, settle in the new area at the end. */
function herdStep(a: Agent, H: NonNullable<LifeDef['herd']>, speed: number, dt: number, ground: Ground, r: () => number) {
  if (a.herdWait > 0) {
    a.herdWait -= dt;
    return;
  }
  const p = H.path[a.herdI];
  const prev = a.herdI > 0 ? H.path[a.herdI - 1] : null;
  const dx = p[0] - a.pos.x;
  const dz = p[2] - a.pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.25) {
    a.herdI++;
    if (a.herdI >= H.path.length) {
      // Settled: wander around the new home.
      a.home.set(H.area[0] + (r() - 0.5) * H.area[2], 0, H.area[1] + (r() - 0.5) * H.area[2]);
      a.home.y = ground(a.home.x, a.home.z);
      a.mode = 'idle';
      a.wait = 1 + r() * 2;
    }
    return;
  }
  const step = Math.min(d, speed * dt);
  a.pos.x += (dx / d) * step;
  a.pos.z += (dz / d) * step;
  a.yaw = Math.atan2(dx, dz);
  if (prev && Number.isFinite(prev[1]) && Number.isFinite(p[1])) {
    const seg = Math.hypot(p[0] - prev[0], p[2] - prev[2]) || 1;
    const k = 1 - Math.min(1, Math.hypot(p[0] - a.pos.x, p[2] - a.pos.z) / seg);
    a.pos.y = prev[1] + (p[1] - prev[1]) * k;
  } else a.pos.y = ground(a.pos.x, a.pos.z);
}

function animateLegs(R: AnimalRig, phase: number) {
  R.legs.forEach((l, i) => (l.rotation.x = Math.sin(phase + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.5));
}

export function Animals({ defs, ground, graphics }: { defs: LifeDef[]; ground: Ground; graphics: GraphicsPreset }) {
  return (
    <>
      {defs.map((d, i) => (
        <Group key={i} def={d} ground={ground} graphics={graphics} />
      ))}
    </>
  );
}

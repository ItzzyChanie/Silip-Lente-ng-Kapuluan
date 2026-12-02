/**
 * Moving traffic: jeepneys, tricycles, cars, buses, kalesas... looping on
 * route polylines, following the terrain, braking for the player (and for the
 * vehicle ahead). Not solid and not photographable world geometry, but they
 * show up in photos and tag them ("jeepney").
 */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { setLodFar } from '@/art/outline';
import * as THREE from 'three';
import { meshFrom } from '@/art/meshFrom';
import { PAL } from '@/art/palette';
import { buildJeepney, JEEP_BLUE, JEEP_RED, type JeepneyColors } from '@/models/jeepney';
import { buildTricycle } from '@/models/vehicles';
import { buildCar, buildBus, buildPedicab } from '@/models/streetVehicles';
import { playerState } from '@/engine/playerState';
import { timeScale } from '@/engine/timeScale';
import { activeGround } from '@/terrain/activeGround';
import { registerSubject } from './subjects';
import { npcLive } from '@/game/guidance';
import type { ModelBuilder } from '@/art/builder';
import { buildHangingBarker, buildSeatedFigure, DRIVER_LOOK, lookFor, type SeatPose } from '@/models/people';

export type VehicleKind = 'jeepney' | 'tricycle' | 'car' | 'taxi' | 'bus' | 'pedicab';

export interface TrafficDef {
  /** Closed loop (last point connects back to the first). */
  route: [number, number][];
  vehicles: VehicleKind[];
  speed: number;
  /** Lateral offset from the route center line (drive on the right). */
  lane?: number;
}

const JEEP_SCHEMES: JeepneyColors[] = [
  JEEP_RED,
  JEEP_BLUE,
  { body: PAL.jeepGreen, accent: PAL.jeepYellow, stripe: PAL.jeepRed },
  { body: 0xf2f2f2, accent: PAL.jeepRed, stripe: PAL.jeepBlue },
  { body: PAL.jeepYellow, accent: PAL.jeepRed, stripe: PAL.jeepGreen },
  { body: 0x8a4ac8, accent: PAL.jeepYellow, stripe: 0xffffff },
];

/** Moving vehicles always have a driver (and often passengers), baked into the model. */
export function addOccupants(b: ModelBuilder, kind: VehicleKind, i: number) {
  const seat = (x: number, y: number, z: number, yaw: number, pose: SeatPose, seed: number, scale = 1) =>
    b.at({ pos: [x, y, z], rot: [0, yaw, 0], scale }, () => buildSeatedFigure(b, seed === 0 ? DRIVER_LOOK : lookFor(seed), pose));
  const seed = i * 7 + 3;
  if (kind === 'jeepney') {
    seat(-0.45, 1.11, 1.18, 0, 'wheel', i % 3 === 0 ? 0 : seed);
    const n = 2 + ((i * 5) % 4);
    for (let k = 0; k < n; k++) {
      const side = k % 2 ? 1 : -1;
      seat(side * 0.6, 1.13, 0.2 - Math.floor(k / 2) * 0.9 - (side > 0 ? 0.45 : 0), -side * (Math.PI / 2), 'lap', seed + k + 1, 0.95);
    }
    if (i % 3 === 1) b.at({ pos: [0.35, 0.58, -3.35] }, () => buildHangingBarker(b, lookFor(seed + 9))); // barker at the back step
  } else if (kind === 'tricycle') {
    seat(0, 0.94, -0.2, 0, 'handlebar', seed);
    if (i % 2 === 0) seat(0.95, 1.11, -0.05, 0, 'lap', seed + 1, 0.9);
  } else if (kind === 'bus') {
    seat(-0.75, 1.05, 4.0, 0, 'wheel', 0);
    for (let k = 0; k < 4; k++) seat(k % 2 ? 0.75 : -0.75, 1.05, 2.2 - k * 1.6, 0, 'lap', seed + k);
  } else if (kind === 'pedicab') {
    seat(-0.35, 0.95, 0.1, 0, 'handlebar', seed, 0.9);
    if (i % 2) seat(0.4, 0.95, 0.0, 0, 'lap', seed + 2, 0.85);
  } else {
    seat(-0.4, 0.42, -0.05, 0, 'wheel', kind === 'taxi' ? 0 : seed, 0.8);
    if (i % 3 === 1) seat(0.4, 0.42, -0.05, 0, 'lap', seed + 1, 0.8);
  }
}

function vehicleModel(kind: VehicleKind, i: number) {
  return meshFrom((b) => {
    if (kind === 'jeepney') buildJeepney(b, JEEP_SCHEMES[i % JEEP_SCHEMES.length]);
    else if (kind === 'tricycle') buildTricycle(b, [PAL.jeepBlue, PAL.jeepRed, PAL.jeepGreen, 0x2b2b30][i % 4]);
    else if (kind === 'bus') buildBus(b, i);
    else if (kind === 'pedicab') buildPedicab(b, i);
    else buildCar(b, kind === 'taxi' ? 0xffffff : [0xd8453a, 0x3a6ad8, 0xe8e8e8, 0x2a2a30, 0xffc93c][i % 5], kind === 'taxi');
    addOccupants(b, kind, i);
  });
}

const LENGTH: Record<VehicleKind, number> = { jeepney: 6.6, tricycle: 2.6, car: 4.4, taxi: 4.4, bus: 10, pedicab: 2.4 };

class Loop {
  pts: THREE.Vector2[];
  cum: number[] = [0];
  constructor(route: [number, number][]) {
    this.pts = route.map(([x, z]) => new THREE.Vector2(x, z));
    for (let i = 1; i <= this.pts.length; i++) this.cum.push(this.cum[i - 1] + this.pts[i % this.pts.length].distanceTo(this.pts[i - 1]));
  }
  get length() {
    return this.cum[this.cum.length - 1];
  }
  at(d: number, out: THREE.Vector2, dir: THREE.Vector2) {
    d = ((d % this.length) + this.length) % this.length;
    let i = 1;
    while (this.cum[i] < d) i++;
    const a = this.pts[i - 1];
    const b = this.pts[i % this.pts.length];
    const t = (d - this.cum[i - 1]) / (this.cum[i] - this.cum[i - 1] || 1);
    out.lerpVectors(a, b, t);
    dir.subVectors(b, a).normalize();
  }
}

const _p = new THREE.Vector2();
const _d = new THREE.Vector2();

function Route({ def }: { def: TrafficDef }) {
  const loop = useMemo(() => new Loop(def.route), [def]);
  const cars = useMemo(
    () =>
      def.vehicles.map((k, i) => ({
        kind: k,
        model: vehicleModel(k, i),
        d: (loop.length / def.vehicles.length) * i,
        v: def.speed,
        yaw: 0,
        pos: new THREE.Vector3(),
        horn: 0,
      })),
    [def, loop],
  );
  const group = useMemo(() => {
    const g = new THREE.Group();
    cars.forEach((c) => g.add(c.model));
    return g;
  }, [cars]);
  useEffect(() => {
    const offs = cars.map((c) => registerSubject({ pos: c.pos, tags: [c.kind, 'vehicle'], active: () => true }));
    return () => offs.forEach((o) => o());
  }, [cars]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1) * timeScale.value;
    const P = playerState.position;
    cars.forEach((c, i) => {
      // Brake for the player or the vehicle ahead.
      loop.at(c.d, _p, _d);
      const ahead = cars[(i + 1) % cars.length];
      const gap = ((ahead.d - c.d) % loop.length + loop.length) % loop.length;
      const toP = new THREE.Vector2(P.x - _p.x, P.z - _p.y);
      const along = toP.dot(_d);
      const side = Math.abs(toP.x * _d.y - toP.y * _d.x);
      // Also brake for people walking across the road.
      let person = false;
      for (const q of npcLive.values()) {
        const ax = q.x - _p.x;
        const az = q.z - _p.y;
        const a = ax * _d.x + az * _d.y;
        if (a > 0 && a < LENGTH[c.kind] + 2.5 && Math.abs(ax * _d.y - az * _d.x) < 2) {
          person = true;
          break;
        }
      }
      const blocked = person || (along > 0 && along < LENGTH[c.kind] + 3 && side < 2.2) || (cars.length > 1 && gap < LENGTH[c.kind] + 4);
      const target = blocked ? 0 : def.speed;
      c.v += (target - c.v) * (1 - Math.exp(-dt * (blocked ? 6 : 1.2)));
      c.d += c.v * dt;
      loop.at(c.d, _p, _d);
      const lane = def.lane ?? 1.6;
      const x = _p.x + _d.y * lane;
      const z = _p.y - _d.x * lane;
      c.pos.set(x, activeGround(x, z, 0) + 0.05, z);
      const yaw = Math.atan2(_d.x, _d.y);
      let dy = yaw - c.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      c.yaw += dy * (1 - Math.exp(-dt * 5));
      c.model.position.copy(c.pos);
      c.model.rotation.y = c.yaw;
      setLodFar(c.model, Math.hypot(c.pos.x - P.x, c.pos.z - P.z) > 40);
    });
  });

  return <primitive object={group} />;
}

export function Traffic({ defs }: { defs: TrafficDef[] }) {
  return (
    <>
      {defs.map((d, i) => (
        <Route key={i} def={d} />
      ))}
    </>
  );
}

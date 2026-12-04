/**
 * Rideable vehicle (Underground River bangka, Manila jeepney). Board with E;
 * the vehicle follows the level's path carrying the player (who can still
 * look around and use the camera). At each stop it waits until the way ahead
 * is clear (nothing solid in front) or has ground (a gap was filled by a
 * photo), checked with physics raycasts, then carries on.
 */
import { useEffect, useMemo, useRef } from 'react';
import { mustWait } from '@/life/signals';
import { trafficLive } from '@/life/Traffic';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { buildJeepney } from '@/models/jeepney';
import { buildBangka, buildCarriageWheel, buildHorseBody, buildHorseLeg, buildKalesaBody } from '@/models/vehicles';
import type { ModelBuilder } from '@/art/builder';
import { buildSeatedFigure, DRIVER_LOOK } from '@/models/people';
import { registerInteractable } from '@/engine/interact';
import { playerState, teleportPlayer } from '@/engine/playerState';
import { timeScale } from '@/engine/timeScale';
import { useGame } from '@/store/gameStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { meshFrom } from './Kalesa';
import { hasFlag, setFlag } from './levelScript';
import { useFlashLights } from './LightSystems';
import { useRideHud } from './rideHud';
import type { LevelDef, RideDef, RideStop } from '@/levels/types';

/** Arc-length parametrized polyline. */
class Path {
  pts: THREE.Vector3[];
  cum: number[] = [0];
  constructor(points: [number, number, number][]) {
    this.pts = points.map((p) => new THREE.Vector3(...p));
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
  }
  get length() {
    return this.cum[this.cum.length - 1];
  }
  at(d: number, out: THREE.Vector3, dir?: THREE.Vector3) {
    d = THREE.MathUtils.clamp(d, 0, this.length);
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const a = this.pts[i - 1];
    const b = this.pts[i];
    const seg = this.cum[i] - this.cum[i - 1] || 1;
    out.lerpVectors(a, b, (d - this.cum[i - 1]) / seg);
    if (dir) dir.subVectors(b, a).normalize();
    return out;
  }
}

/** Distance from the vehicle origin to its front bumper/bow. */
const FRONT = { jeepney: 3.6, bangka: 3.3, kalesa: 4.4 };

/** A kalesa for riding: carriage, wheels and the horse in one static model. */
function buildRideKalesa(b: ModelBuilder) {
  buildKalesaBody(b);
  b.at({ pos: [0, 0.73, 0.85] }, () => buildSeatedFigure(b, { ...DRIVER_LOOK, shirt: 0xf4ead2, hat: 'salakot' }, 'reins')); // the cochero
  for (const x of [-0.85, 0.85]) b.at({ pos: [x, 0.5, -0.25] }, () => buildCarriageWheel(b));
  b.at({ pos: [0, 0, 3.0] }, () => {
    buildHorseBody(b);
    for (const [x, z] of [[-0.17, 0.55], [0.17, 0.55], [-0.17, -0.5], [0.17, -0.5]] as const) b.at({ pos: [x, 1.0, z] }, () => buildHorseLeg(b));
  });
}

const TOAST = { jeepney: 'Sakay na!', bangka: 'Sakay sa bangka!', kalesa: 'Sakay sa kalesa!' };

const _p = new THREE.Vector3();
const _d = new THREE.Vector3();
const _seat = new THREE.Vector3();

export function Vehicle({ level }: { level: LevelDef }) {
  const def = level.ride!;
  return <VehicleInner def={def} levelId={level.id} />;
}

function VehicleInner({ def, levelId }: { def: RideDef; levelId: string }) {
  const { world, rapier } = useRapier();
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const path = useMemo(() => new Path(def.path), [def]);
  const boardInteractPos = useMemo(() => new THREE.Vector3(), []);
  const model = useMemo(() => {
    const g = meshFrom((b) => {
      if (def.model === 'jeepney') {
        buildJeepney(b);
        b.at({ pos: [-0.45, 1.11, 1.18] }, () => buildSeatedFigure(b, DRIVER_LOOK, 'wheel')); // the driver
      } else if (def.model === 'kalesa') buildRideKalesa(b);
      else {
        buildBangka(b);
        b.at({ pos: [0, 0.45, -1.9] }, () => buildSeatedFigure(b, { ...DRIVER_LOOK, shirt: 0x2f6fdb, hat: 'salakot' }, 'paddle')); // the boatman at the stern
      }
    });
    g.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
    return g;
  }, [def]);
  const st = useRef({ state: 'idle' as 'idle' | 'boarding' | 'riding' | 'done', d: 0, yaw: 0, wait: 0, check: 0, stopMsg: -1, t: 0 });

  // Reset on (re)start.
  useEffect(() => {
    const s = st.current;
    s.state = 'idle';
    s.d = 0;
    s.wait = 0;
    s.stopMsg = -1;
    playerState.ride = null;
    useRideHud.setState({ levelId, model: def.model, position: [0, 0, 0], yaw: 0, canDismount: false, canSkip: false, destination: '', skip: null });
    path.at(0, _p, _d);
    s.yaw = Math.atan2(_d.x, _d.z);
    model.position.copy(_p);
    model.rotation.y = s.yaw;
    return () => {
      playerState.ride = null;
      if (useRideHud.getState().levelId === levelId) useRideHud.setState({ levelId: null, model: null, canDismount: false, canSkip: false, destination: '', skip: null });
    };
  }, [epoch, resetKey, path, model, def.model, levelId]);

  // Board with E while the vehicle waits at the start.
  useEffect(() => {
    path.at(0, boardInteractPos);
    const dismount = () => {
      const s = st.current;
      if (s.state !== 'boarding' && s.state !== 'riding') return;
      if (def.model === 'jeepney' && !useRideHud.getState().canDismount) {
        const next = def.stops?.find((stop) => stop.at > s.d + 0.1 && !hasFlag(stop.flag));
        toast('info', 'Manatili muna sa jeep', `Hindi ka puwedeng bumaba habang nasa daan. ${next?.name ? `Susunod na hinto: ${next.name}. ` : ''}Gamitin ang Laktawan ang biyahe o pindutin ang Enter kung gusto mong dumiretso.`);
        return;
      }
      path.at(s.d, _p, _d);
      const side = new THREE.Vector3(_d.z, 0, -_d.x);
      const exit = _p.clone().addScaledVector(side, 2.2);
      // Yaw 0 faces -Z, so the outward side vector's yaw faces back toward the vehicle.
      const exitYaw = Math.atan2(exit.x - _p.x, exit.z - _p.z);
      s.state = 'idle';
      s.wait = 0;
      playerState.ride = null;
      teleportPlayer(exit, exitYaw);
      const stop = def.stops?.find((item) => Math.abs(item.at - s.d) < 1);
      const reminder = def.model === 'jeepney' && stop
        ? `Ayusin ang ${stop.name ?? 'daraanang sagabal'}, pagkatapos bumalik sa jeep at pindutin ang E para magpatuloy.`
        : 'Pindutin muli ang E para sumakay at magpatuloy.';
      toast('info', 'Bumaba ka sa sasakyan', reminder);
    };
    playerState.dismountRide = dismount;
    const unregister = registerInteractable({
      id: 'vehicle',
      position: boardInteractPos,
      radius: 4.5,
      prompt: def.prompt,
      enabled: () => st.current.state === 'idle',
      onInteract: () => {
        const s = st.current;
        if (s.state !== 'idle') return;
        s.state = 'boarding';
        s.wait = 1.2;
        playerState.ride = new THREE.Vector3();
        // Reboarding from the cave water must return the camera controls to the rider.
        playerState.swimming = false;
        playerState.underwater = false;
        playerState.velocity.set(0, 0, 0);
        playerState.yaw = s.yaw + Math.PI; // the player's yaw 0 looks toward -Z; the model's front is +Z
        sfx.pickup();
        setFlag('boarded');
        if (def.model === 'jeepney') {
          const next = def.stops?.find((stop) => stop.at > s.d + 0.1 && !hasFlag(stop.flag));
          toast('info', TOAST[def.model], `Manatili sa jeep hanggang ${next?.name ?? 'Plaza Liwanag'}; nakatago ang E habang bumibiyahe. Puwede mong gamitin ang Laktawan ang biyahe o pindutin ang Enter.`);
        } else {
          toast('info', TOAST[def.model], def.model === 'bangka'
            ? 'Pindutin ang kanang click para itaas ang camera; piliin ang Flash photo at mag-left click para ilagay sa madilim na pasukan. Pindutin muli ang E para bumaba.'
            : 'Puwede kang kumuha ng litrato habang umaandar. Pindutin muli ang E para bumaba.');
        }
      },
    });
    return () => {
      unregister();
      if (playerState.dismountRide === dismount) playerState.dismountRide = null;
    };
  }, [def, path, boardInteractPos]);

  /** City driving: wait at red lights and behind traffic. */
  const mustYield = (pth: typeof path, d: number) => {
    pth.at(d, _p, _d);
    const dl = Math.hypot(_d.x, _d.z) || 1;
    const dx = _d.x / dl, dz = _d.z / dl;
    if (mustWait(_p.x, _p.z, dx, dz, 6.6)) return true;
    for (const v of trafficLive) {
      const ox = v.pos.x - _p.x, oz = v.pos.z - _p.z;
      const al = ox * dx + oz * dz;
      if (al < 0.5 || al > 3.3 + v.len / 2 + 3) continue;
      if (Math.abs(ox * dz - oz * dx) > 2) continue;
      // Only cars going our way (oncoming ones are in the other lane anyway).
      if (Math.sin(v.yaw) * dx + Math.cos(v.yaw) * dz > 0.3) return true;
    }
    return false;
  };

  /** Is the stretch after a stop passable yet? */
  const wayOpen = (stop: RideStop) => {
    const from = stop.at + FRONT[def.model];
    if (stop.check === 'lit') {
      path.at(from, _p);
      return useFlashLights.getState().lights.some((l) => _p.distanceTo(new THREE.Vector3(...l.pos)) < stop.len);
    }
    if (stop.check === 'clear') {
      path.at(from, _p, _d);
      for (const h of [0.6, 1.5, 2.4]) {
        const ray = new rapier.Ray({ x: _p.x, y: _p.y + h, z: _p.z }, { x: _d.x, y: 0, z: _d.z });
        if (world.castRay(ray, stop.len, true)) return false;
      }
      return true;
    }
    for (let x = 0; x <= stop.len; x += 1) {
      path.at(from + x, _p);
      const ray = new rapier.Ray({ x: _p.x, y: _p.y + 2, z: _p.z }, { x: 0, y: -1, z: 0 });
      const hit = world.castRay(ray, 3, true);
      if (!hit || 2 - hit.timeOfImpact < -0.6) return false;
    }
    return true;
  };

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const s = st.current;
    s.t += dt;
    if (s.state === 'boarding') {
      s.wait -= dt;
      if (s.wait <= 0) s.state = 'riding';
    }
    const stoppedForTask = def.stops?.find((stop) => Math.abs(s.d - stop.at) < 0.75 && !hasFlag(stop.flag));
    // At the Taft stop, allow the player to clear the barricade on foot; the
    // route flag advances as soon as the road is open, then reboarding resumes it.
    if (def.model === 'jeepney' && s.state === 'idle' && stoppedForTask) {
      s.check -= dt;
      if (s.check <= 0) {
        s.check = 0.3;
        if (wayOpen(stoppedForTask)) setFlag(stoppedForTask.flag);
      }
    }
    if (s.state === 'riding' && !useGame.getState().result) {
      const stop = def.stops?.find((x) => s.d < x.at + 0.01 && s.d + def.speed * dt >= x.at - 0.01 && !hasFlag(x.flag));
      if (stop) {
        s.d = stop.at;
        const idx = def.stops!.indexOf(stop);
        if (s.stopMsg !== idx) {
          s.stopMsg = idx;
          sfx.error();
          toast('warning', stop.msg[0], stop.msg[1]);
        }
        s.check -= dt;
        if (s.check <= 0) {
          s.check = 0.3;
          if (wayOpen(stop)) {
            setFlag(stop.flag);
            sfx.pickup();
            toast('reward', 'Tuloy ang biyahe!', 'Nabuksan mo ang daan.');
          }
        }
      } else if (!(def.cityDriving && mustYield(path, s.d))) {
        s.d += def.speed * dt * timeScale.value;
      }
      if (s.d >= path.length) {
        s.state = def.repeat ? 'idle' : 'done';
        playerState.ride = null;
        teleportPlayer(new THREE.Vector3(...def.exit.pos), def.exit.yaw);
        setFlag('ride_done');
        sfx.pickup();
        if (def.repeat) {
          s.d = 0;
          s.stopMsg = -1;
          path.at(0, _p, _d);
          s.yaw = Math.atan2(_d.x, _d.z);
        }
      }
    }
    // Pose: follow the path, turning smoothly; the rider's view turns along.
    path.at(s.d, _p, _d);
    boardInteractPos.copy(_p);
    const target = Math.atan2(_d.x, _d.z);
    let dy = target - s.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const turn = dy * (1 - Math.exp(-dt * 4));
    s.yaw += turn;
    model.position.copy(_p);
    if (def.model === 'bangka') model.position.y += Math.sin(s.t * 1.7) * 0.04;
    if (def.model === 'kalesa' && s.state === 'riding') model.position.y += Math.abs(Math.sin(s.t * 6)) * 0.03;
    model.rotation.y = s.yaw;
    if (playerState.ride && (s.state === 'boarding' || s.state === 'riding')) {
      playerState.swimming = false;
      playerState.underwater = false;
      if (s.state === 'riding') playerState.yaw += turn;
      _seat.set(...def.seat).applyAxisAngle(THREE.Object3D.DEFAULT_UP, s.yaw).add(model.position);
      playerState.ride.copy(_seat);
    }
    const currentStop = def.stops?.find((stop) => Math.abs(s.d - stop.at) < 0.75 && !hasFlag(stop.flag));
    const nextStop = def.stops?.find((stop) => stop.at > s.d + 0.75 && !hasFlag(stop.flag));
    const skipTo = nextStop?.at ?? path.length;
    const canSkip = def.model === 'jeepney' && s.state === 'riding' && !currentStop && skipTo > s.d + 1;
    const canDismount = def.model !== 'jeepney' || (!!currentStop && s.state === 'riding');
    const rideUi = useRideHud.getState();
    if (rideUi.levelId !== levelId || rideUi.model !== def.model ||
      Math.hypot(rideUi.position[0] - model.position.x, rideUi.position[2] - model.position.z) > 0.5 ||
      rideUi.canDismount !== canDismount || rideUi.canSkip !== canSkip) {
      useRideHud.setState({
        levelId, model: def.model,
        position: [model.position.x, model.position.y, model.position.z], yaw: s.yaw,
        canDismount, canSkip,
        destination: nextStop?.name ?? 'Plaza Liwanag',
        skip: canSkip ? () => { if (st.current.state === 'riding') st.current.d = skipTo; } : null,
      });
    }
  });

  return <primitive object={model} />;
}

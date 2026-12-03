/**
 * City life (LevelDef.trains / vistas):
 *  - Trains: a light-rail train on its viaduct, shuttling between its stations (it waits at each
 *    one, then runs to the next and back). Until `showIf` is set (the track is broken) it waits at
 *    the first station. A photo subject ("tren"); not solid.
 *  - Vistas: far-away things (the sun setting over the bay) as photo subjects. The subject point
 *    rides along the line from the camera toward `pos`, so any photo with it in frame counts,
 *    while standing in `area` (and in the given part of the day).
 */
import { useEffect, useMemo, useRef } from 'react';
import { registerInteractable } from '@/engine/interact';
import { teleportPlayer } from '@/engine/playerState';
import { setFlag } from './levelScript';
import { toast } from '@/store/hudStore';
import { setJunctions, signalState, tickSignals } from '@/life/signals';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { meshFrom } from '@/art/meshFrom';
import { buildLRTTrain } from '@/models/manila';
import { registerSubject } from '@/life/subjects';
import { hasFlag } from './levelScript';
import { useTime, type Period } from './timeWeather';
import type { LevelDef } from '@/levels/types';

export interface TrainDef {
  /** Track center line (x), rail top (y), stations along z (the train shuttles first → last → first). */
  x: number;
  y: number;
  stops: number[];
  showIf?: string;
  tags?: string[];
  speed?: number;
  wait?: number;
}

/** A light-rail station the player can board at (fast travel along the line). */
export interface StationDef {
  id: string;
  name: string;
  /** Where to board (on the platform) and where you arrive. */
  board: [number, number, number];
  arrive: { pos: [number, number, number]; yaw: number };
  /** Stations reachable only once this flag is set (the broken track). */
  needs?: string;
}

/** Signal lamp heads (see life/signals): three lamps stacked, facing `face`. */
export interface SignalHeadDef {
  pos: [number, number, number];
  face: [number, number];
  group: 0 | 1;
}

export interface VistaDef {
  pos: [number, number, number];
  tags: string[];
  period?: Period;
  /** Where the camera must stand: [x0, z0, x1, z1]. */
  area?: [number, number, number, number];
}

const SUBJECT_DIST = 30;

function Train({ def }: { def: TrainDef }) {
  const st = useMemo(() => {
    const g = meshFrom((b) => buildLRTTrain(b));
    g.traverse((o) => o.layers.set(0));
    return { g, pos: new THREE.Vector3(def.x, def.y + 2, def.stops[0]), z: def.stops[0], leg: 0, dir: 1, wait: def.wait ?? 8, yaw: 0 };
  }, [def]);
  useEffect(() => {
    const off = registerSubject({ pos: st.pos, tags: ['tren', 'lrt', 'train', ...(def.tags ?? [])], active: () => true });
    return () => void off();
  }, [st, def]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.1);
    const running = !def.showIf || hasFlag(def.showIf);
    if (running) {
      if (st.wait > 0) st.wait -= dt;
      else {
        // Next station: ping-pong along the list.
        let next = st.leg + st.dir;
        if (next < 0 || next >= def.stops.length) {
          st.dir = -st.dir;
          next = st.leg + st.dir;
        }
        const target = def.stops[next];
        const d = target - st.z;
        const remaining = Math.abs(d);
        // Ease into the station over the last 12 m.
        const v = (def.speed ?? 9) * Math.min(1, 0.25 + remaining / 12);
        const step = Math.min(remaining, v * dt);
        st.z += Math.sign(d) * step;
        st.yaw = d >= 0 ? 0 : Math.PI;
        if (remaining - step < 0.01) {
          st.z = target;
          st.leg = next;
          st.wait = def.wait ?? 8;
        }
      }
    }
    st.pos.set(def.x, def.y + 2, st.z);
    st.g.position.set(def.x, def.y, st.z);
    st.g.rotation.y = st.yaw;
  });
  return <primitive object={st.g} />;
}

function Vistas({ defs }: { defs: VistaDef[] }) {
  const camera = useThree((s) => s.camera);
  const pts = useMemo(() => defs.map(() => new THREE.Vector3()), [defs]);
  useEffect(() => {
    const offs = defs.map((v, i) =>
      registerSubject({
        pos: pts[i],
        tags: v.tags,
        active: () => {
          const c = camera.position;
          const inArea = !v.area || (c.x >= v.area[0] && c.x <= v.area[2] && c.z >= v.area[1] && c.z <= v.area[3]);
          return inArea && (!v.period || useTime.getState().period === v.period);
        },
      }),
    );
    return () => offs.forEach((o) => o());
  }, [defs, pts, camera]);
  const _d = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    defs.forEach((v, i) => {
      _d.set(...v.pos).sub(camera.position).normalize().multiplyScalar(SUBJECT_DIST);
      pts[i].copy(camera.position).add(_d);
    });
  });
  return null;
}

const LAMP_ON = [new THREE.Color(0xff3b30).multiplyScalar(2.2), new THREE.Color(0xffc93c).multiplyScalar(2.2), new THREE.Color(0x3ad86a).multiplyScalar(2.2)];
const LAMP_OFF = [new THREE.Color(0x3a1a18), new THREE.Color(0x3a3018), new THREE.Color(0x183a20)];

/** Every signal head's three lamps in one instanced mesh, recolored as the shared clock runs. */
function Signals({ heads, junctions }: { heads: SignalHeadDef[]; junctions: LevelDef['junctions'] }) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), heads.length * 3);
    const o = new THREE.Object3D();
    heads.forEach((h, i) => {
      for (let k = 0; k < 3; k++) {
        o.position.set(h.pos[0] + h.face[0] * 0.15, h.pos[1] + 0.3 - k * 0.3, h.pos[2] + h.face[1] * 0.15);
        o.updateMatrix();
        m.setMatrixAt(i * 3 + k, o.matrix);
        m.setColorAt(i * 3 + k, LAMP_OFF[k]);
      }
    });
    m.frustumCulled = false;
    return m;
  }, [heads]);
  useEffect(() => {
    setJunctions((junctions ?? []).map((j) => ({ pos: j.pos, half: j.half })));
    return () => setJunctions([]);
  }, [junctions]);
  const last = useRef<string>('');
  useFrame((_, dt) => {
    tickSignals(Math.min(dt, 0.1));
    const s0 = signalState(0);
    const s1 = signalState(1);
    const key = s0 + s1;
    if (key === last.current) return;
    last.current = key;
    heads.forEach((h, i) => {
      const st = h.group === 0 ? s0 : s1;
      const on = st === 'red' ? 0 : st === 'yellow' ? 1 : 2;
      for (let k = 0; k < 3; k++) mesh.setColorAt(i * 3 + k, k === on ? LAMP_ON[k] : LAMP_OFF[k]);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return <primitive object={mesh} />;
}

/** Board the light rail: from each station, ride to the next one up or down the line. */
function Stations({ defs }: { defs: StationDef[] }) {
  const busy = useRef(false);
  useEffect(() => {
    const offs: (() => void)[] = [];
    defs.forEach((st, i) => {
      for (const dir of [-1, 1]) {
        const to = defs[i + dir];
        if (!to) continue;
        const pos = new THREE.Vector3(st.board[0], st.board[1], st.board[2] - dir * 3);
        offs.push(
          registerInteractable({
            id: `lrt-${st.id}-${to.id}`,
            position: pos,
            radius: 2.6,
            prompt: `Sumakay sa tren papuntang ${to.name}`,
            onInteract: () => {
              if (busy.current) return;
              if ((to.needs && !hasFlag(to.needs)) || (st.needs && !hasFlag(st.needs))) {
                toast('warning', 'Walang biyahe roon', 'Sira pa ang riles sa pagitan ng mga estasyon. Ibalik muna ang nawawalang bahagi.');
                return;
              }
              busy.current = true;
              toast('info', `Papuntang ${to.name}...`, 'Ingat sa pagbaba! Huwag kalimutan ang gamit.');
              window.setTimeout(() => {
                teleportPlayer(new THREE.Vector3(...to.arrive.pos), to.arrive.yaw);
                setFlag('lrt_ride');
                setFlag(`lrt:${to.id}`);
                toast('reward', to.name, 'Dumating na ang tren.');
                busy.current = false;
              }, 1400);
            },
          }),
        );
      }
    });
    return () => offs.forEach((o) => o());
  }, [defs]);
  return null;
}

export function CityLife({ level }: { level: LevelDef }) {
  return (
    <>
      {level.trains?.map((t, i) => <Train key={i} def={t} />)}
      {level.vistas && <Vistas defs={level.vistas} />}
      {level.signalHeads && <Signals heads={level.signalHeads} junctions={level.junctions} />}
      {level.stations && <Stations defs={level.stations} />}
    </>
  );
}

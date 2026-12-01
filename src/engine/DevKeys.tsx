/**
 * Dev-only keys:
 *  - F3: debug overlay (physics colliders + water volumes + gap boxes + every
 *    registry place drawn as a marker; route/path lines from the level).
 *  - F8: bug report: downloads a screenshot + player position + mission state.
 */
import { useEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from './playerState';
import { allWater } from './water';
import { useGame } from '@/store/gameStore';
import { useMissions } from '@/store/missionStore';
import { useLevelFlags } from '@/game/levelScript';
import { toast } from '@/store/hudStore';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import type { LevelDef } from '@/levels/types';

function download(name: string, url: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
}

function DebugShapes({ level }: { level: LevelDef }) {
  const group = useMemo(() => {
    const g = new THREE.Group();
    const line = (pts: THREE.Vector3[], color: number, closed = false) => {
      const geo = new THREE.BufferGeometry().setFromPoints(closed ? [...pts, pts[0]] : pts);
      g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, depthTest: false })));
    };
    const box = (min: number[], max: number[], color: number) => {
      const b = new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
      g.add(new THREE.Box3Helper(b, color));
    };
    for (const w of allWater()) box([w.min[0], w.surface() - 0.05, w.min[1]], [w.max[0], w.surface() + 0.05, w.max[1]], w.swim ? 0x3aa0ff : 0xff3a3a);
    for (const gp of level.gaps ?? []) box(gp.box.min, gp.box.max, 0xb87aff);
    for (const t of level.traffic ?? []) line(t.route.map(([x, z]) => new THREE.Vector3(x, playerState.position.y + 0.3, z)), 0xffc93c, true);
    for (const n of level.npcs ?? []) if (n.routine.kind === 'path') line(n.routine.points.map(([x, z]) => new THREE.Vector3(x, n.pos[1] + 0.3, z)), 0x3ad16a, true);
    if (level.ride) line(level.ride.path.map((p) => new THREE.Vector3(p[0], p[1] + 0.4, p[2])), 0xff7aa8);
    for (const p of level.places ?? []) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial({ color: 0xff8a3d, depthTest: false }));
      m.position.set(...p.pos);
      g.add(m);
    }
    g.traverse((o) => {
      o.layers.set(LAYER_NO_PHOTO);
      o.renderOrder = 30;
    });
    return g;
  }, [level]);
  return <primitive object={group} />;
}

export function DevKeys({ level }: { level: LevelDef }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const [overlay, setOverlay] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        e.preventDefault();
        setOverlay((o) => {
          useGame.setState({ physicsDebug: !o });
          return !o;
        });
      }
      if (e.code === 'F8') {
        e.preventDefault();
        gl.render(scene, camera);
        const shot = gl.domElement.toDataURL('image/png');
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const report = {
          level: level.id,
          time: new Date().toISOString(),
          player: { pos: playerState.position.toArray(), yaw: playerState.yaw, pitch: playerState.pitch, swimming: playerState.swimming, ride: !!playerState.ride },
          flags: useLevelFlags.getState().flags,
          missions: useMissions.getState().missions.map((m) => ({ id: m.id, done: m.done, objectives: m.objectives.map((o) => ({ id: o.id, done: o.done, progress: o.progress })) })),
        };
        console.info('[silip:bug-report]', report);
        download(`silip-bug-${level.id}-${stamp}.png`, shot);
        download(`silip-bug-${level.id}-${stamp}.json`, `data:application/json,${encodeURIComponent(JSON.stringify(report, null, 2))}`);
        toast('info', 'Bug report saved', 'Screenshot + position + mission state (downloaded).');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gl, scene, camera, level]);
  return overlay ? <DebugShapes level={level} /> : null;
}

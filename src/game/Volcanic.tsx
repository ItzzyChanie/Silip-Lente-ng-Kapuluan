/**
 * An erupting volcano nearby (Mayon): fine grey ash drifting down around the
 * camera (never in photos), and every minute or two a rumble: a deep sound,
 * the screen shakes for a moment and a warning appears.
 * The volcano is far outside the photo range, so it registers as a photo
 * subject that rides along the line from the camera to its summit: any photo
 * with the summit in frame gets its tags (plus the tag of a photo spot the
 * camera stands in, during the spot's part of the day).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { playerState } from '@/engine/playerState';
import { toast } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { GRAPHICS } from '@/engine/graphics';
import { registerSubject } from '@/life/subjects';
import { sfx } from '@/audio/sfx';
import { useTime } from './timeWeather';
import type { LevelDef } from '@/levels/types';

const RUMBLES: [string, string][] = [
  ['Lumilindol!', 'Umuugong ang Bulkang Mayon. Bilisan natin!'],
  ['Dagundong!', 'Nagbubuga ng abo ang bulkan.'],
  ['Ingat!', 'Lumalakas ang pagputok. Tuloy lang sa evacuation center.'],
];
/** How far along the camera→summit line the subject point sits (inside every lens's range). */
const SUBJECT_DIST = 30;
const RUMBLE_SECONDS = 1.8;

export function Volcanic({ level }: { level: LevelDef }) {
  const camera = useThree((s) => s.camera);
  const preset = useSettings((s) => s.graphics);
  const N = Math.round(500 * GRAPHICS[preset].particles);
  const { mesh, flakes } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.07, 0.07);
    const mat = new THREE.MeshBasicMaterial({ color: 0x9a948c, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, N));
    m.frustumCulled = false;
    m.layers.set(LAYER_NO_PHOTO);
    const f = Array.from({ length: Math.max(1, N) }, () => ({ p: new THREE.Vector3((Math.random() - 0.5) * 34, Math.random() * 16, (Math.random() - 0.5) * 34), s: 0.6 + Math.random() * 0.8, ph: Math.random() * 6 }));
    return { mesh: m, flakes: f };
  }, [N]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const st = useRef({ t: 0, next: 50 + Math.random() * 40, i: 0, shake: 0 });

  // The upper cone as a photo subject (+ photo spots): a photo that shows the top of the volcano counts.
  const V = level.scenery?.volcano;
  const summit = useMemo(() => (V ? new THREE.Vector3(V.pos[0], V.pos[1] + V.height * 0.85, V.pos[2]) : null), [V]);
  const subjectPos = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const def = level.volcanic;
    if (!def || !summit) return;
    const inSpot = (s: NonNullable<typeof def.spots>[number]) => () =>
      Math.hypot(camera.position.x - s.center[0], camera.position.z - s.center[1]) < s.radius && (!s.period || useTime.getState().period === s.period);
    const offs = [registerSubject({ pos: subjectPos, tags: def.tags, active: () => true }), ...(def.spots ?? []).map((s) => registerSubject({ pos: subjectPos, tags: [s.tag], active: inSpot(s) }))];
    return () => offs.forEach((o) => o());
  }, [level, summit, subjectPos, camera]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const c = camera.position;
    if (summit) subjectPos.copy(summit).sub(c).setLength(SUBJECT_DIST).add(c);
    st.current.t += dt;
    const T = st.current.t;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.p.y -= dt * f.s;
      if (f.p.y < -3) f.p.y += 16;
      dummy.position.set(c.x + f.p.x + Math.sin(T * 0.7 + f.ph) * 0.6, c.y - 4 + f.p.y, c.z + f.p.z + Math.cos(T * 0.5 + f.ph) * 0.6);
      dummy.rotation.set(T + f.ph, f.ph, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    // Rumbles: a deep sound and a shake that holds for a moment, then fades.
    const g = useGame.getState();
    if (!g.started || g.result) return;
    if (st.current.shake > 0) {
      st.current.shake -= dt;
      playerState.shake = Math.max(playerState.shake, 1.6 * Math.min(1, st.current.shake / 0.6));
    }
    st.current.next -= dt;
    if (st.current.next <= 0) {
      st.current.next = 70 + Math.random() * 60;
      st.current.shake = RUMBLE_SECONDS;
      sfx.rumble();
      toast('warning', ...RUMBLES[st.current.i++ % RUMBLES.length]);
    }
  });
  if (!level.volcanic) return null;
  return <primitive object={mesh} />;
}

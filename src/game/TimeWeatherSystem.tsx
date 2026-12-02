/**
 * Runs the clock and the weather (see timeWeather.ts): advances time in Auto
 * mode, applies the period's light (outside cave zones), announces changes,
 * rolls the Auto weather, drives the rain particles and Lola's Orasan.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { toast } from '@/store/hudStore';
import { registerInteractable } from '@/engine/interact';
import { meshFrom } from '@/art/meshFrom';
import { PAL } from '@/art/palette';
import * as S from '@/art/shapes';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { sfx } from '@/audio/sfx';
import type { LevelDef } from '@/levels/types';
import { NightShows } from './NightShows';
import { Volcanic } from './Volcanic';
import { PERIOD_NAME, PERIOD_PRESET, PERIOD_START, nextPeriod, periodAt, presetToPeriod, setPeriod, useTime, weatherFx, type Period, type Weather } from './timeWeather';

const ANNOUNCE: Record<Period, [string, string]> = {
  umaga: ['Umaga na!', 'Sumikat na ang araw.'],
  tanghali: ['Tanghali na!', 'Tirik ang araw. Maliwanag ang mga litrato.'],
  hapon: ['Lumulubog na ang araw...', 'Hapon na. Kulay-ginto ang langit.'],
  gabi: ['Gabi na.', 'Lumabas ang mga alitaptap! Bukas ang mga ilaw.'],
};
const WEATHER_ANNOUNCE: Record<Weather, [string, string]> = {
  clear: ['Umaliwalas!', 'Maaraw na ulit.'],
  fog: ['Kumakapal ang ulap...', 'Maulap. Malabo ang malayo.'],
  rain: ['Umuulan!', 'Basa ang paligid. Ingat sa paglakad!'],
};

/** Is the player inside one of the level's own light zones (a cave)? */
function inLightZone(level: LevelDef, p: THREE.Vector3) {
  return !!level.lightZones?.some((b) => p.x >= b.min[0] && p.x <= b.max[0] && p.y >= b.min[1] && p.y <= b.max[1] && p.z >= b.min[2] && p.z <= b.max[2]);
}

export function TimeWeatherSystem({ level }: { level: LevelDef }) {
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);
  const camera = useThree((s) => s.camera);
  const st = useRef({ pub: 0, weatherT: 240, started: false });

  useEffect(() => {
    const fixed = level.lighting === 'cave';
    const p = presetToPeriod(level.lighting);
    const sw = level.startWeather;
    useTime.setState({ minutes: PERIOD_START[p] + 60, period: p, weather: sw?.weather ?? 'clear', fixed });
    weatherFx.fog = sw?.weather === 'fog' ? 1 : 0;
    weatherFx.rain = sw?.weather === 'rain' ? 1 : 0;
    st.current = { pub: 0, weatherT: sw ? sw.seconds : 200 + Math.random() * 200, started: false };
  }, [level, epoch, resetKey]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const set = useSettings.getState();
    const t = useTime.getState();
    const g = useGame.getState();
    const s = st.current;
    if (t.fixed || !g.started || g.result) return;
    let minutes = t.minutes;
    if (set.timeMode === 'auto') minutes += dt * (1440 / (Math.max(5, set.cycleMinutes) * 60));
    else if (periodAt(minutes) !== set.timeMode) minutes = PERIOD_START[set.timeMode] + 60;
    const period = periodAt(minutes);
    if (period !== t.period) {
      useTime.setState({ minutes, period });
      if (!inLightZone(level, camera.position)) g.setLightPreset(PERIOD_PRESET[period]);
      toast('info', ...ANNOUNCE[period]);
    } else {
      s.pub += dt;
      if (s.pub > 1) {
        s.pub = 0;
        useTime.setState({ minutes });
      } else useTime.getState().minutes = minutes;
    }
    // Weather.
    let weather: Weather = t.weather;
    if (set.weather === 'auto') {
      s.weatherT -= dt;
      if (s.weatherT <= 0) {
        s.weatherT = 240 + Math.random() * 240;
        const r = Math.random();
        weather = r < 0.7 ? 'clear' : r < 0.85 ? 'fog' : 'rain';
      }
    } else weather = set.weather;
    if (weather !== t.weather) {
      useTime.setState({ weather });
      if (s.started) toast('info', ...WEATHER_ANNOUNCE[weather]);
    }
    s.started = true;
    const k = 1 - Math.exp(-dt * 0.6);
    weatherFx.fog += ((weather === 'fog' ? 1 : 0) - weatherFx.fog) * k;
    weatherFx.rain += ((weather === 'rain' ? 1 : 0) - weatherFx.rain) * k;
  });

  return (
    <>
      <Rain />
      {level.orasan && <Orasan pos={level.orasan} />}
      <NightShows level={level} />
      {level.volcanic && <Volcanic level={level} />}
    </>
  );
}

/** Rain streaks falling around the camera (never in photos). */
function Rain() {
  const camera = useThree((s) => s.camera);
  const N = 700;
  const { mesh, drops } = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.02, 0.6, 0.02);
    const mat = new THREE.MeshBasicMaterial({ color: 0xcfe4f4, transparent: true, opacity: 0, depthWrite: false });
    const m = new THREE.InstancedMesh(geo, mat, N);
    m.frustumCulled = false;
    m.layers.set(LAYER_NO_PHOTO);
    const d = Array.from({ length: N }, () => new THREE.Vector3((Math.random() - 0.5) * 40, Math.random() * 20, (Math.random() - 0.5) * 40));
    return { mesh: m, drops: d };
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    const a = weatherFx.rain;
    (mesh.material as THREE.MeshBasicMaterial).opacity = a * 0.55;
    mesh.visible = a > 0.02;
    if (!mesh.visible) return;
    const c = camera.position;
    for (let i = 0; i < N; i++) {
      const d = drops[i];
      d.y -= dt * 22;
      if (d.y < -2) d.y += 22;
      dummy.position.set(c.x + d.x, c.y - 4 + d.y, c.z + d.z);
      dummy.rotation.set(0.08, 0, 0.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.count = Math.round(N * a);
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={mesh} />;
}

/** Lola's Orasan: an old pendulum clock. [E] skips to the next part of the day. */
function Orasan({ pos }: { pos: [number, number, number] }) {
  const model = useMemo(
    () =>
      meshFrom((b) => {
        b.box(0.8, 2.2, 0.5, { color: PAL.narraDark, r: 0.06 }, { pos: [0, 1.1, 0] });
        b.add(S.roundedCylinder(0.3, 0.06, 0.02, 20), { color: 0xfff8e8 }, { pos: [0, 1.75, 0.26], rot: [Math.PI / 2, 0, 0] });
        b.box(0.04, 0.22, 0.02, { color: 0x2a2a30, r: 0 }, { pos: [0, 1.82, 0.3] });
        b.box(0.16, 0.04, 0.02, { color: 0x2a2a30, r: 0 }, { pos: [0.06, 1.75, 0.3] });
        b.box(0.5, 0.8, 0.04, { color: PAL.capiz, mat: 'glass', r: 0.02 }, { pos: [0, 0.9, 0.26] });
        b.add(S.roundedCylinder(0.09, 0.03, 0.01, 12), { color: 0xc9962e }, { pos: [0, 0.7, 0.24], rot: [Math.PI / 2, 0, 0] });
        b.add(S.prism(0.9, 0.35, 0.55), { color: PAL.narraDark }, { pos: [0, 2.2, 0] });
      }),
    [],
  );
  useEffect(() => {
    model.position.set(...pos);
    model.traverse((o) => o.layers.set(LAYER_NO_PHOTO));
  }, [model, pos]);
  useEffect(
    () =>
      registerInteractable({
        id: 'orasan',
        position: new THREE.Vector3(pos[0], pos[1] + 1, pos[2]),
        radius: 2.6,
        prompt: 'Orasan ni Lola: palipasin ang oras (umaga → tanghali → hapon → gabi)',
        onInteract: () => {
          const t = useTime.getState();
          if (t.fixed) return;
          const n = nextPeriod(t.period);
          setPeriod(n);
          useGame.getState().setLightPreset(PERIOD_PRESET[n]);
          sfx.place();
          toast('info', `Orasan ni Lola: ${PERIOD_NAME[n]} na!`, ANNOUNCE[n][1]);
        },
      }),
    [pos],
  );
  return <primitive object={model} />;
}

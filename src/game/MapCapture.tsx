/**
 * Renders the level from straight above (orthographic, north up) into an
 * image for the map screen. Runs once per level, a moment after it loads, and
 * again when the map opens if the world changed a lot. Also tracks explored
 * cells and visited viewpoints while playing.
 */
import { useLoad } from '@/store/loadStore';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '@/engine/world';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import type { LevelDef } from '@/levels/types';
import { markVisited, resetMap, useMap } from './mapState';
import { tracking } from './guidance';
import { LAYER_MAP } from '@/photo/thumbnail';

const SIZE = 1024;

function levelBounds(level: LevelDef): [number, number, number, number] {
  if (level.terrain) return level.terrain.bounds;
  const b = new THREE.Box3();
  for (const p of world.pieces) {
    p.geometry.computeBoundingBox();
    b.union(p.geometry.boundingBox!);
  }
  if (b.isEmpty()) return [-100, -100, 100, 100];
  return [b.min.x - 10, b.min.z - 10, b.max.x + 10, b.max.z + 10];
}

export function MapCapture({ level }: { level: LevelDef }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const st = useRef({ captured: -1, t: 0, check: 0 });
  const started = useGame((s) => s.started);

  useEffect(() => {
    resetMap(level.id);
    tracking.id = null; // a new level starts by following its main mission
    st.current = { captured: -1, t: 0, check: 0 };
  }, [level]);

  /** Render the scene with a camera into a JPEG data URL. */
  const shoot = (cam: THREE.Camera, pw: number, ph: number) => {
    const rt = new THREE.WebGLRenderTarget(pw, ph, { colorSpace: THREE.SRGBColorSpace });
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(prev);
    const px = new Uint8Array(pw * ph * 4);
    gl.readRenderTargetPixels(rt, 0, 0, pw, ph, px);
    rt.dispose();
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(pw, ph);
    for (let y = 0; y < ph; y++) img.data.set(px.subarray((ph - 1 - y) * pw * 4, (ph - y) * pw * 4), y * pw * 4);
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/jpeg', 0.85);
  };

  const thumbs = () => {
    const out: Record<string, string> = {};
    for (const id of level.welcome?.landmarks ?? []) {
      const pl = level.places?.find((p) => p.id === id);
      if (!pl?.view) continue;
      const cam = new THREE.PerspectiveCamera(50, 16 / 10, 0.5, 900);
      cam.position.set(...pl.view);
      cam.lookAt(pl.pos[0], pl.pos[1] * 0.55, pl.pos[2]);
      cam.layers.set(0);
      cam.layers.enable(LAYER_MAP); // water
      world.showAll(true);
      out[id] = shoot(cam, 320, 200);
      world.showAll(false);
    }
    useMap.setState({ thumbs: out });
  };

  const capture = () => {
    const [x0, z0, x1, z1] = levelBounds(level);
    const w = x1 - x0;
    const h = z1 - z0;
    const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 2000);
    cam.position.set((x0 + x1) / 2, 900, (z0 + z1) / 2);
    cam.up.set(0, 0, -1);
    cam.lookAt((x0 + x1) / 2, 0, (z0 + z1) / 2);
    cam.layers.set(0);
    cam.layers.enable(LAYER_MAP); // water
    const pw = w >= h ? SIZE : Math.round((SIZE * w) / h);
    const ph = w >= h ? Math.round((SIZE * h) / w) : SIZE;
    const fog = scene.fog;
    scene.fog = null;
    // Clouds would cover the map.
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.userData.noMap && o.visible) hidden.push(o);
    });
    hidden.forEach((o) => (o.visible = false));
    world.showAll(true);
    const image = shoot(cam, pw, ph);
    world.showAll(false);
    hidden.forEach((o) => (o.visible = true));
    scene.fog = fog;
    useMap.setState({ image, bounds: [x0, z0, x1, z1] });
    st.current.captured = world.version;
  };

  useFrame((_, dt) => {
    const s = st.current;
    // Count from when the world is fully built (it goes in over several frames).
    if (useLoad.getState().ready) s.t += dt;
    if (s.captured < 0 && s.t > 2.5 && world.pieces.length) {
      capture();
      thumbs();
    }
    if (!started) return;
    s.check += dt;
    if (s.check > 0.5) {
      s.check = 0;
      const P = playerState.position;
      markVisited(P.x, P.z);
      for (const pl of level.places ?? []) {
        if (pl.travel && Math.hypot(P.x - pl.travel[0], P.z - pl.travel[2]) < 10 && Math.abs(P.y - pl.travel[1]) < 4) useMap.getState().viewpoints.add(pl.id);
      }
    }
  });

  // Recapture when the map opens after the world changed (photos placed).
  useEffect(() => {
    const onOpen = () => {
      if (st.current.captured !== world.version) capture();
    };
    window.addEventListener('silip:map-open', onOpen);
    return () => window.removeEventListener('silip:map-open', onOpen);
  });
  return null;
}

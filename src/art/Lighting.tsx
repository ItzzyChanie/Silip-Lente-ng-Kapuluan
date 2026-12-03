/**
 * Scene lighting: a shadow-casting sun that follows the player, a hemisphere
 * fill light and distance fog, all blended smoothly toward the active preset.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { weatherFx } from '@/game/timeWeather';

const _grey = new THREE.Color(0xb8c0c8);
import { LIGHT_PRESETS, type LightPresetId } from './lightPresets';
import { globalUniforms, worldMaterials } from './materials';
import { skyUniforms } from './SkyDome';
import { playerState } from '@/engine/playerState';
import { GRAPHICS, type GraphicsPreset } from '@/engine/graphics';

interface Props {
  preset: LightPresetId;
  graphics: GraphicsPreset;
}

function colorsOf(id: LightPresetId) {
  const p = LIGHT_PRESETS[id];
  return {
    sunDir: new THREE.Vector3(...p.sunDir).normalize(),
    sunColor: new THREE.Color(p.sunColor),
    hemiSky: new THREE.Color(p.hemiSky),
    hemiGround: new THREE.Color(p.hemiGround),
    fog: new THREE.Color(p.fogColor),
    top: new THREE.Color(p.skyTop),
    horizon: new THREE.Color(p.skyHorizon),
    bottom: new THREE.Color(p.skyBottom),
    disc: new THREE.Color(p.sunDisc),
    rim: new THREE.Color(p.rim),
    nums: [p.sunIntensity, p.hemiIntensity, p.fogNear, p.fogFar, p.stars, p.rimStrength, p.exposure, p.glow],
  };
}

export function Lighting({ preset, graphics }: Props) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const { scene, gl } = useThree();
  const gfx = GRAPHICS[graphics];
  const cur = useMemo(() => colorsOf(preset), []); // eslint-disable-line react-hooks/exhaustive-deps
  const target = useMemo(() => colorsOf(preset), [preset]);
  const fog = useMemo(() => new THREE.Fog(0xffffff, 60, 220), []);

  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  // Shadow quality changes need a fresh shadow map.
  useEffect(() => {
    const l = sun.current;
    if (!l) return;
    l.castShadow = gfx.shadows;
    l.shadow.mapSize.set(gfx.shadowMapSize, gfx.shadowMapSize);
    const r = gfx.shadowRange;
    const cam = l.shadow.camera;
    cam.left = -r;
    cam.right = r;
    cam.top = r;
    cam.bottom = -r;
    cam.near = 1;
    cam.far = 200;
    cam.updateProjectionMatrix();
    l.shadow.map?.dispose();
    l.shadow.map = null;
    gl.shadowMap.enabled = gfx.shadows;
    gl.shadowMap.type = graphics === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    gl.shadowMap.needsUpdate = true;
  }, [gfx, graphics, gl]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 2.5);
    cur.sunDir.lerp(target.sunDir, k).normalize();
    for (const key of ['sunColor', 'hemiSky', 'hemiGround', 'fog', 'top', 'horizon', 'bottom', 'disc', 'rim'] as const) {
      cur[key].lerp(target[key], k);
    }
    for (let i = 0; i < cur.nums.length; i++) cur.nums[i] += (target.nums[i] - cur.nums[i]) * k;
    const [sunI0, hemiI, fogNear, fogFar, stars, rimS, exposure, glow] = cur.nums;
    const sunI = sunI0 * (1 - 0.45 * weatherFx.rain - 0.3 * weatherFx.fog);

    const l = sun.current;
    if (l) {
      // Keep the shadow frustum centered on the player; snap to texels to avoid shimmer.
      const p = playerState.focus;
      const texel = (gfx.shadowRange * 2) / gfx.shadowMapSize;
      const cx = Math.round(p.x / texel) * texel;
      const cz = Math.round(p.z / texel) * texel;
      l.target.position.set(cx, p.y, cz);
      l.position.set(cx + cur.sunDir.x * 80, p.y + cur.sunDir.y * 80, cz + cur.sunDir.z * 80);
      l.target.updateMatrixWorld();
      l.color.copy(cur.sunColor);
      l.intensity = sunI;
    }
    if (hemi.current) {
      hemi.current.color.copy(cur.hemiSky);
      hemi.current.groundColor.copy(cur.hemiGround);
      hemi.current.intensity = hemiI;
    }
    fog.color.copy(cur.fog);
    // Weather: fog pulls the distance in, rain greys it a little.
    fog.near = fogNear * (1 - 0.75 * weatherFx.fog);
    fog.far = Math.min(fogFar, gfx.drawDistance) * (1 - 0.6 * weatherFx.fog - 0.3 * weatherFx.rain);
    if (weatherFx.fog + weatherFx.rain > 0.01) fog.color.lerp(_grey, 0.5 * Math.max(weatherFx.fog, weatherFx.rain));
    gl.toneMappingExposure = exposure;

    skyUniforms.uTop.value.copy(cur.top);
    skyUniforms.uHorizon.value.copy(cur.horizon);
    skyUniforms.uBottom.value.copy(cur.bottom);
    skyUniforms.uSunDir.value.copy(cur.sunDir);
    skyUniforms.uSunColor.value.copy(cur.disc);
    skyUniforms.uStars.value = stars;
    globalUniforms.uRimColor.value.copy(cur.rim);
    globalUniforms.uRimStrength.value = rimS;
    (worldMaterials().glow as THREE.MeshBasicMaterial).color.setScalar(1.4 * glow);
    globalUniforms.uNight.value = Math.min(1, Math.max(0, (glow - 1.3) / 0.6));
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={[0xbfe3ff, 0xc9a77a, 1.2]} />
      <directionalLight
        ref={sun}
        castShadow={gfx.shadows}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
    </>
  );
}

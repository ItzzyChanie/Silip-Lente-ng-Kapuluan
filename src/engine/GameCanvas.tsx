/**
 * The 3D canvas: renderer setup, physics world, level, player, lighting, sky,
 * ambience and post-processing. Also wires input + WebGL context-loss handling.
 */
import { Suspense, useEffect, useMemo } from 'react';
import { Canvas, addAfterEffect, useFrame, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { input } from './input';
import { GRAPHICS } from './graphics';
import { PlayerController } from './PlayerController';
import { WorldRoot } from './WorldRoot';
import { PostFX } from './PostFX';
import { InteractionSystem } from './InteractionSystem';
import { PhotoSystem } from '@/photo/PhotoSystem';
import { GhostPreview } from '@/photo/GhostPreview';
import { Viewmodel } from '@/photo/Viewmodel';
import { Posters } from '@/photo/PosterDisplay';
import { LAYER_NO_PHOTO } from '@/photo/thumbnail';
import { unlockAudio } from '@/audio/sfx';
import { FlyoverCamera } from './FlyoverCamera';
import { levelClock } from './levelClock';
import { GoalSystem } from '@/game/GoalSystem';
import { LiwanagPortal } from '@/game/LiwanagPortal';
import { LevelActors } from '@/game/LevelActors';
import { DialogueController } from '@/game/DialogueController';
import { MissionSystem } from '@/game/MissionSystem';
import { AchievementSystem } from '@/game/AchievementSystem';
import { HiddenTarsi, TikbalangLoop, ZoneMarkers } from '@/game/LevelFeatures';
import { WorldLabels } from '@/game/WorldLabels';
import { ObjectiveBeacon } from '@/game/ObjectiveBeacon';
import { MapCapture } from '@/game/MapCapture';
import { TimeWeatherSystem } from '@/game/TimeWeatherSystem';
import { GapSystem } from '@/game/GapSystem';
import { DevKeys } from './DevKeys';
import { Rivers } from '@/terrain/Rivers';
import { LevelHazards } from '@/game/LevelHazards';
import { DiwataPaths, FlashLights, LightZones } from '@/game/LightSystems';
import { CaveDrips, ZoneTriggers } from '@/game/ZoneTriggers';
import { Footprints, Sailboats, Surf } from '@/game/BeachLife';
import { CityLife } from '@/game/CityLife';
import { NunoSystem } from '@/game/Nuno';
import { Vehicle } from '@/game/Vehicle';
import { HintSystem } from '@/game/HintSystem';
import { HudController } from '@/game/HudController';
import { WorldPopups } from '@/game/WorldPopups';
import { Sparkles } from '@/game/Sparkles';
import { Collectibles } from '@/game/Collectibles';
import { perf, tickPerf } from './perf';
import { playerState, respawnPlayer } from './playerState';
import { world } from './world';
import { Lighting } from '@/art/Lighting';
import { SkyDome } from '@/art/SkyDome';
import { Clouds } from '@/art/Clouds';
import { Backdrop } from '@/art/Backdrop';
import { Scenery } from '@/terrain/Scenery';
import { Decor } from '@/terrain/Decor';
import { Bounds } from '@/terrain/Bounds';
import { levelGround } from '@/terrain/levelGround';
import { Animals } from '@/life/Animals';
import { Traffic } from '@/life/Traffic';
import { Signs } from '@/art/Signs';
import { Ambience } from '@/audio/Ambience';
import { Flyers, Motes } from '@/art/Ambient';
import { globalUniforms, outlineMaterial } from '@/art/materials';
import { useGame } from '@/store/gameStore';
import { useLoad } from '@/store/loadStore';
import { useSettings } from '@/store/settingsStore';
import type { LevelDef } from '@/levels/types';

/** Per-frame housekeeping: shared shader time, perf stats. */
function Ticker() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  (perf as unknown as { scene: unknown }).scene = scene;
  useFrame((_, dt) => {
    globalUniforms.uTime.value += Math.min(dt, 0.1);
    tickPerf(dt);
    world.updateOutlineLod(playerState.position.x, playerState.position.z, GRAPHICS[useSettings.getState().graphics].outlineDistance);
    const fog = scene.fog as THREE.Fog | null;
    world.updateDrawCull(playerState.position.x, playerState.position.z, fog ? fog.far + 8 : Infinity);
    // info.autoReset is off: read last frame's totals (all passes), then reset.
    perf.drawCalls = gl.info.render.calls;
    perf.triangles = gl.info.render.triangles;
    gl.info.reset();
  });
  return null;
}

/** Keeps the outline shader's resolution uniform in sync with the canvas. */
function OutlineResolution() {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  useEffect(() => {
    outlineMaterial().uniforms.uResolution.value.set(size.width * dpr, size.height * dpr);
  }, [size, dpr]);
  return null;
}

/**
 * @param mode 'menu' = cinematic flyover behind menus; 'play' = the player is in control.
 */
export function GameCanvas({ level, mode }: { level: LevelDef; mode: 'menu' | 'play' }) {
  const graphics = useSettings((s) => s.graphics);
  const lightPreset = useGame((s) => s.lightPreset);
  const physicsDebug = useGame((s) => s.physicsDebug);
  const resetKey = useGame((s) => s.resetKey);
  const levelEpoch = useGame((s) => s.levelEpoch);
  // Physics waits for the floor: the world is built over several frames.
  // Match the visit as well as the level: returning to a previously visited
  // level must not reuse its old ready flag while the new floor is still building.
  const built = useLoad((s) => s.ready && s.levelId === level.id && s.epoch === levelEpoch);
  const gfx = GRAPHICS[graphics];
  const play = mode === 'play';

  // Place the player at the level spawn before the controller mounts.
  useMemo(() => {
    playerState.spawn.set(...level.spawn.pos);
    playerState.spawnYaw = level.spawn.yaw;
    playerState.safe = null;
    playerState.safeYaw = level.spawn.yaw;
    playerState.velocity.set(0, 0, 0);
    playerState.ride = null;
    playerState.dismountRide = null;
    playerState.swimming = false;
    respawnPlayer();
    playerState.pitch = -0.08;
    playerState.frozen = false;
    levelClock.reset();
  }, [level, mode, resetKey, levelEpoch]); // eslint-disable-line react-hooks/exhaustive-deps

  // The spawn height above was sampled before this level's terrain was active
  // (still the previous world's ground): place the player again on the real
  // floor once it is built, or they start below it and "fall out of the world".
  useEffect(() => {
    if (built) respawnPlayer();
  }, [built]);

  useEffect(() => {
    useGame.getState().setLightPreset(level.lighting);
    if (play) useGame.getState().setCameraMode(level.camera ?? 'first');
  }, [level, mode, resetKey, play]);

  useEffect(() => addAfterEffect(() => input.endFrame()), []);

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, Math.min(gfx.maxDpr, window.devicePixelRatio || 1)]}
      shadows
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 75, near: 0.08, far: 600, position: [0, 2, 16] }}
      onCreated={({ gl, camera }) => {
        camera.layers.enable(LAYER_NO_PHOTO);
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.info.autoReset = false;
        input.attach(gl.domElement);
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          useGame.getState().setContextLost(true);
        });
        gl.domElement.addEventListener('webglcontextrestored', () => useGame.getState().setContextLost(false));
      }}
      onPointerDown={() => {
        unlockAudio();
        const g = useGame.getState();
        if (play && !input.locked && !g.result && g.screen === 'game') input.requestLock();
      }}
    >
      <Suspense fallback={null}>
        <Physics timeStep="vary" gravity={[0, -24, 0]} debug={physicsDebug} paused={!play || !built}>
          <WorldRoot level={level} graphics={graphics} />
          {play && <PlayerController />}
          {play && <PhotoSystem />}
          {play && <GhostPreview />}
          {play && <DiwataPaths level={level} />}
          {level.walls && <Bounds walls={level.walls} />}
          {play && level.ride && <Vehicle level={level} />}
          <LevelActors level={level} play={play} />
        </Physics>
        {play ? (
          <>
            <Viewmodel />
            <InteractionSystem />
            <GoalSystem level={level} />
            <MissionSystem level={level} />
            <AchievementSystem />
            <HiddenTarsi level={level} />
            <ZoneMarkers />
            <WorldLabels level={level} />
            <ObjectiveBeacon level={level} />
            <MapCapture level={level} />
            <TimeWeatherSystem level={level} />
            <GapSystem level={level} />
            {import.meta.env.DEV && <DevKeys level={level} />}
            <TikbalangLoop level={level} />
            <LevelHazards level={level} />
            <LightZones level={level} />
            <FlashLights />
            <ZoneTriggers level={level} />
            {level.drips && <CaveDrips level={level} />}
            {level.sailboats && <Sailboats level={level} />}
            {level.surf && <Surf level={level} />}
            {level.footprints && <Footprints level={level} />}
            {(level.trains || level.vistas || level.signalHeads || level.stations) && <CityLife level={level} />}
            <NunoSystem level={level} />
            <DialogueController />
            <HintSystem />
            <HudController level={level} />
            <WorldPopups />
            <Sparkles />
            {level.collectibles && <Collectibles levelId={level.id} defs={level.collectibles} />}
          </>
        ) : (
          <FlyoverCamera />
        )}
        {level.posters && <Posters key={level.id} defs={level.posters} />}
        {level.goal && <LiwanagPortal position={level.goal.pos} />}
        <Lighting preset={lightPreset} graphics={graphics} />
        <SkyDome />
        <Clouds count={Math.round(18 * gfx.particles) + 4} />
        {level.rivers && <Rivers defs={level.rivers} />}
        {level.scenery ? <Scenery def={level.scenery} /> : <Backdrop hills={level.backdrop?.hills} volcano={level.backdrop?.volcano} />}
        {level.terrain && level.decor && <Decor spec={level.terrain} defs={level.decor} graphics={graphics} />}
        {level.life && <Animals defs={level.life} ground={levelGround(level)} graphics={graphics} />}
        {level.traffic && <Traffic defs={level.traffic} />}
        {level.signs && <Signs defs={level.signs} />}
        {level.ambience && <Ambience ids={lightPreset === 'cave' && level.caveAmbience ? level.caveAmbience : level.ambience} />}
        <Flyers kind="butterfly" count={Math.round(14 * gfx.particles)} area={36} />
        <Flyers kind="bird" count={Math.round(9 * gfx.particles)} seed={8} />
        <Motes count={Math.round(160 * gfx.particles)} area={50} height={7} firefly={lightPreset === 'night'} color={lightPreset === 'night' ? 0xc8ff7a : 0xfff3c4} />
        <PostFX preset={graphics} />
        <Ticker />
        <OutlineResolution />
      </Suspense>
    </Canvas>
  );
}

/**
 * Pre-made photos (posters, postcards, Lola's old photos). A poster is a small
 * "staged" scene built off-world and captured with exactly the same pipeline as
 * a real photo, so it can be placed into the world like any other photo.
 */
import * as THREE from 'three';
import { worldMaterials } from '@/art/materials';
import { LIGHT_PRESETS, type LightPresetId } from '@/art/lightPresets';
import { createSkyMaterial } from '@/art/SkyDome';
import { LevelBuilder } from '@/levels/spawn';
import { capturePieces } from './capture';
import { LENSES, PHOTO_NEAR, type LensId } from './lenses';
import { session } from './session';
import { renderThumbnail, sepiaFilter } from './thumbnail';
import type { Photo, PhotoSource } from './types';

export interface PosterDef {
  id: string;
  title: string;
  /** Where the framed picture hangs in the level (center of the picture). */
  position: [number, number, number];
  yaw: number;
  /** Builds the staged scene (its own coordinate space). */
  stage: (L: LevelBuilder) => void;
  /** Staged camera pose (eye position, yaw, pitch). */
  shot: { pos: [number, number, number]; yaw: number; pitch: number };
  lens?: LensId;
  /** Photo range (far plane). Short ranges keep a poster from carving away distant things. */
  range?: number;
  lighting?: LightPresetId;
  source?: PhotoSource;
  /** Only there while this level flag is set (a photo dropped somewhere). */
  showIf?: string;
  /** Gone once this level flag is set (the photo was taken away). */
  hideIf?: string;
}

export function cameraMatrix(pos: [number, number, number], yaw: number, pitch: number) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(...pos), q, new THREE.Vector3(1, 1, 1));
}

export function captureStaged(gl: THREE.WebGLRenderer, def: PosterDef): Photo {
  const L = new LevelBuilder();
  def.stage(L);
  const lens = LENSES[def.lens ?? 'standard'];
  const camWorld = cameraMatrix(def.shot.pos, def.shot.yaw, def.shot.pitch);
  const range = def.range ?? lens.range;
  const params = { vFov: lens.vFov, aspect: lens.aspect, near: PHOTO_NEAR, far: range };
  const piecesPromise = capturePieces(L.pieces, camWorld, params);

  // Temporary scene for the thumbnail.
  const preset = LIGHT_PRESETS[def.lighting ?? 'noon'];
  const scene = new THREE.Scene();
  const mats = worldMaterials();
  for (const p of L.pieces) scene.add(new THREE.Mesh(p.geometry, mats[p.mat]));
  scene.add(new THREE.HemisphereLight(preset.hemiSky, preset.hemiGround, preset.hemiIntensity));
  const sun = new THREE.DirectionalLight(preset.sunColor, preset.sunIntensity);
  sun.position.set(...preset.sunDir).multiplyScalar(50);
  scene.add(sun);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), createSkyMaterial());
  sky.position.set(...def.shot.pos);
  scene.add(sky);
  scene.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);

  // The picture's camera reaches the sky sphere (radius 400) whatever the photo's range: with a short
  // range the sky was culled and the picture kept whatever the canvas showed before.
  const cam = new THREE.PerspectiveCamera(lens.vFov, lens.aspect, 0.08, Math.max(range, 450));
  camWorld.decompose(cam.position, cam.quaternion, cam.scale);
  cam.updateMatrixWorld();
  const source = def.source ?? 'poster';
  const { canvas, dataUrl } = renderThumbnail(gl, scene, cam, lens.aspect, source === 'lola' ? sepiaFilter : undefined);

  sky.geometry.dispose();
  (sky.material as THREE.Material).dispose();
  for (const p of L.pieces) p.geometry.dispose();

  const photo: Photo = {
    id: session.newId(),
    pieces: [],
    ready: Promise.resolve(),
    thumb: dataUrl,
    canvas,
    lens: lens.id,
    vFov: lens.vFov,
    aspect: lens.aspect,
    far: range,
    scale: 1,
    timeOfDay: def.lighting ?? 'noon',
    tags: [],
    source,
    title: def.title,
    posterId: def.id,
  };
  photo.ready = piecesPromise.then((pieces) => {
    photo.pieces = pieces;
    photo.tags = [...new Set(pieces.flatMap((p) => p.tags))];
  });
  return photo;
}

/**
 * Photo actions (snap, place, undo, restart) called by the PhotoSystem each
 * frame or by UI buttons. Capture/placement geometry work is async (CSG
 * workers); a busy lock keeps world-changing actions strictly in order.
 */
import * as THREE from 'three';
import { world } from '@/engine/world';
import { playerState, respawnPlayer, teleportPlayer } from '@/engine/playerState';
import { usePhotoUI, MAX_SLOTS } from '@/store/photoStore';
import { useGame } from '@/store/gameStore';
import { sfx } from '@/audio/sfx';
import { capturePieces, placePhoto, type CaptureStats } from './capture';
import { PHOTO_NEAR } from './lenses';
import { findSafeSpot } from './safety';
import { session } from './session';
import { renderThumbnail } from './thumbnail';
import { metaOf, type Photo } from './types';
import { levelClock } from '@/engine/levelClock';
import { addToAlbum } from '@/store/saveStore';
import { emit } from '@/game/progressEvents';
import { toast } from '@/store/hudStore';
import { FILM_REFUND_CHANCE, hasSkill, lensDef } from '@/game/skills';
import { equippedNow } from '@/game/cosmetics';
import { applyFrame } from './frames';

export const lastStats: { capture: CaptureStats; place: CaptureStats; placeCam: number[] } = {
  capture: { ms: 0, tested: 0, cut: 0 },
  place: { ms: 0, tested: 0, cut: 0 },
  /** Camera matrix of the last placement (debugging / tests). */
  placeCam: [],
};

const photoCam = new THREE.PerspectiveCamera();
let busy = false;

function setBusy(v: boolean) {
  busy = v;
  usePhotoUI.setState({ busy: v });
}

export function isBusy() {
  return busy;
}

function heldIds() {
  return usePhotoUI.getState().slots.map((s) => s.id);
}

/** Add a photo to the inventory (drops the oldest if full). */
export function givePhoto(photo: Photo, select = false) {
  session.addPhoto(photo);
  const ui = usePhotoUI.getState();
  let slots = [...ui.slots];
  if (slots.length >= MAX_SLOTS) {
    slots = slots.slice(1);
    ui.showToast('Puno na ang album! Tinapon ang pinakalumang litrato.');
  }
  slots.push(metaOf(photo));
  ui.set({ slots, selected: select ? slots.length - 1 : ui.selected });
}

export function snapPhoto(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const ui = usePhotoUI.getState();
  if (!ui.unlimitedFilm && ui.film <= 0) {
    sfx.error();
    ui.showToast('Ubos na ang film! Maghanap ng film refill.');
    return null;
  }
  if (ui.lens === 'old') {
    sfx.error();
    toast('warning', 'Lumang Litrato lens', 'Pang-lagay lang ito ng mga lumang litrato ni Lola. Pindutin ang C para magpalit.');
    return null;
  }
  const lens = lensDef(ui.lens);
  camera.updateMatrixWorld();
  const camWorld = camera.matrixWorld.clone();
  const params = { vFov: lens.vFov, aspect: lens.aspect, near: PHOTO_NEAR, far: lens.range };

  photoCam.fov = lens.vFov;
  photoCam.aspect = lens.aspect;
  photoCam.near = camera.near;
  photoCam.far = lens.range;
  photoCam.position.setFromMatrixPosition(camWorld);
  photoCam.quaternion.setFromRotationMatrix(camWorld);
  photoCam.updateProjectionMatrix();
  photoCam.updateMatrixWorld();
  const frame = equippedNow('frame');
  const { canvas, dataUrl } = renderThumbnail(gl, scene, photoCam, lens.aspect, frame === 'none' ? undefined : (c, w, h) => applyFrame(frame, c, w, h));

  const photo: Photo = {
    id: session.newId(),
    pieces: [],
    ready: Promise.resolve(),
    thumb: dataUrl,
    canvas,
    lens: lens.id,
    vFov: lens.vFov,
    aspect: lens.aspect,
    far: lens.range,
    // Zoom lens: the placed content is scaled around the camera (size puzzles).
    scale: lens.id === 'zoom' ? ui.zoom : 1,
    timeOfDay: useGame.getState().lightPreset,
    tags: [],
    source: 'camera',
  };
  // Geometry is captured in the background while the print animation plays.
  photo.ready = capturePieces(world.pieces, camWorld, params, lastStats.capture).then((pieces) => {
    photo.pieces = pieces;
    const tags = new Set<string>();
    pieces.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    photo.tags = [...tags];
    usePhotoUI.setState((s) => ({ slots: s.slots.map((m) => (m.id === photo.id ? { ...m, tags: photo.tags } : m)) }));
    emit({ type: 'photoTaken', tags: photo.tags, lens: photo.lens, timeOfDay: photo.timeOfDay, pieces: pieces.length });
  });
  givePhoto(photo);
  const meta = metaOf(photo);
  // "Suwerte sa Film" skill: sometimes a shot doesn't use film.
  const lucky = !ui.unlimitedFilm && hasSkill('film-refill') && Math.random() < FILM_REFUND_CHANCE;
  if (lucky) toast('reward', 'Suwerte!', 'Hindi nabawasan ang film mo.');
  usePhotoUI.setState((s) => ({
    film: s.unlimitedFilm || lucky ? s.film : s.film - 1,
    flashKey: s.flashKey + 1,
    print: { key: (s.print?.key ?? 0) + 1, meta },
  }));
  playerState.shake = 1;
  sfx.shutterOf(equippedNow('shutter'));
  window.setTimeout(sfx.print, 160);
  session.collect(world.pieces, heldIds());
  levelClock.photosTaken++;
  const g = useGame.getState();
  void addToAlbum({ id: photo.id, thumb: dataUrl, levelId: g.levelId, date: Date.now(), kind: 'photo' });
  return photo;
}

/** Start placing the held photo. Returns false if nothing could be placed. */
export function placeSelected(camera: THREE.PerspectiveCamera) {
  const ui = usePhotoUI.getState();
  if (busy || ui.selected === null) return false;
  const slot = ui.selected;
  const meta = ui.slots[slot];
  const photo = meta && session.photos.get(meta.id);
  if (!photo) return false;
  // Lola's old photos only come to life through the Lumang Litrato lens.
  if (photo.source === 'lola' && ui.lens !== 'old') {
    sfx.error();
    toast('warning', 'Lumang litrato ito!', ui.unlockedLenses.includes('old') ? 'Pindutin ang C para gamitin ang Lumang Litrato lens.' : 'Kailangan mo ang Lumang Litrato lens.');
    return false;
  }

  camera.updateMatrixWorld();
  const camWorld = camera.matrixWorld.clone();
  lastStats.placeCam = camWorld.toArray();
  const player = { pos: playerState.position.clone(), yaw: playerState.yaw, pitch: playerState.pitch };
  const mirror = ui.lens === 'mirror';
  const epoch = session.epoch;

  // Instant feedback; the world swaps in when the geometry is ready.
  const slots = ui.slots.filter((_, i) => i !== slot);
  usePhotoUI.setState((s) => ({ slots, selected: null, mode: 'idle', placeFx: { key: (s.placeFx?.key ?? 0) + 1, meta } }));
  sfx.place();
  setBusy(true);
  session.pinned.add(photo.id); // not in slots or history yet: protect from GC

  void (async () => {
    try {
      await photo.ready;
      const current = world.pieces;
      const res = await placePhoto(photo, camWorld, current, mirror, lastStats.place);
      if (session.epoch !== epoch) return; // level changed meanwhile
      session.push({ pieces: current, player, photo, slot });
      session.trackPieces(res.pieces);
      world.setPieces(res.pieces);
      const safe = findSafeSpot(playerState.position, res.added);
      if (safe) teleportPlayer(safe);
      usePhotoUI.setState({ canUndo: true });
      session.collect(world.pieces, heldIds());
      levelClock.photosPlaced++;
      const boxes = res.added.map((p) => {
        const b = p.geometry.boundingBox!;
        return [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
      });
      emit({ type: 'photoPlaced', tags: photo.tags, boxes, source: photo.source, scale: photo.scale, lens: photo.lens });
    } catch (e) {
      console.warn('[silip] placement failed', e);
      if (session.epoch === epoch) givePhoto(photo);
      sfx.error();
    } finally {
      session.pinned.delete(photo.id);
      setBusy(false);
    }
  })();
  return true;
}

export function undoPlacement() {
  if (busy) return false;
  const s = session.pop();
  const ui = usePhotoUI.getState();
  if (!s) {
    sfx.error();
    ui.showToast('Wala nang ma-undo.');
    return false;
  }
  world.setPieces(s.pieces);
  teleportPlayer(s.player.pos, s.player.yaw);
  playerState.pitch = s.player.pitch;
  let slots = ui.slots;
  if (s.photo && session.photos.has(s.photo.id) && !slots.some((m) => m.id === s.photo!.id)) {
    slots = [...slots];
    slots.splice(Math.min(s.slot, slots.length), 0, metaOf(s.photo));
    if (slots.length > MAX_SLOTS) slots = slots.slice(slots.length - MAX_SLOTS);
  }
  usePhotoUI.setState((st) => ({ slots, selected: null, mode: 'idle', undoKey: st.undoKey + 1, canUndo: session.canUndo }));
  sfx.undo();
  session.collect(world.pieces, slots.map((m) => m.id));
  emit({ type: 'undo' });
  return true;
}

/** Reset the level geometry, photos and film; respawn the player. */
export function restartLevel() {
  session.epoch++; // abandon any in-flight placement
  setBusy(false);
  world.setPieces(session.initial);
  session.stack = [];
  const ui = usePhotoUI.getState();
  ui.set({ slots: [], selected: null, mode: 'idle', film: ui.filmMax, canUndo: false });
  respawnPlayer();
  session.collect(world.pieces, []);
  useGame.getState().bumpReset();
}

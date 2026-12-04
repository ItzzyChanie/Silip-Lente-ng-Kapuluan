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
import { capturePieces, photoFrustum, placePhoto, type CaptureStats } from './capture';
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
import { withoutRemoved } from '@/game/levelScript';
import { nunoBlocksSnap, nunoState } from '@/game/Nuno';
import { captureWhole, pickSlot } from './slots';
import { tagNames } from './tagNames';
import { alignment, gapAssist } from '@/game/gaps';
import { worldFrustum } from './frustum';
import { inDaylight } from '@/game/LightSystems';
import { subjectTagsIn } from '@/life/subjects';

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
  if (performance.now() < ui.fogUntil) {
    sfx.error();
    toast('warning', 'Malabo pa ang lente!', `${Math.ceil((ui.fogUntil - performance.now()) / 1000)} segundo pa bago luminaw.`);
    return null;
  }
  const lens = lensDef(ui.lens);
  camera.updateMatrixWorld();
  const camWorld = camera.matrixWorld.clone();
  const params = { vFov: lens.vFov, aspect: lens.aspect, near: PHOTO_NEAR, far: lens.range };
  // "Tabi-tabi po": photographing the Nuno's mound without permission fogs the lens.
  if (nunoState.pos && nunoBlocksSnap(worldFrustum(params, camWorld).containsPoint(nunoState.pos))) return null;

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
  // A sunbeam in a cave counts as daylight.
  if ((photo.timeOfDay === 'cave' || photo.timeOfDay === 'night') && inDaylight(new THREE.Vector3().setFromMatrixPosition(camWorld))) photo.timeOfDay = 'noon';
  // Flash lens: only daylight can be carried into dark places.
  if (lens.id === 'flash') {
    photo.flash = photo.timeOfDay !== 'night' && photo.timeOfDay !== 'cave';
    if (!photo.flash) toast('info', 'Walang liwanag ng araw dito', 'Kumuha ng Flash photo sa maliwanag na lugar para magdala ng ilaw.');
  }
  // Geometry is captured in the background while the print animation plays.
  // Animals / people in frame (not world pieces) still tag the photo.
  const subjectTags = subjectTagsIn(worldFrustum(params, camWorld), new THREE.Vector3().setFromMatrixPosition(camWorld), lens.range);
  // Missing Object Slots: remember whole objects they need (unclipped).
  photo.whole = captureWhole(camWorld, params);
  photo.ready = capturePieces(world.pieces, camWorld, params, lastStats.capture).then((pieces) => {
    photo.pieces = pieces;
    const tags = new Set<string>(subjectTags);
    pieces.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    photo.tags = [...tags];
    usePhotoUI.setState((s) => ({ slots: s.slots.map((m) => (m.id === photo.id ? { ...m, tags: photo.tags } : m)) }));
    emit({ type: 'photoTaken', tags: photo.tags, lens: photo.lens, timeOfDay: photo.timeOfDay, pieces: pieces.length });
    // Tell the player what's in the picture (so they know the subject made it in).
    const got = tagNames(photo.tags);
    toast('info', '📷 Nakuha:', got.length ? got.join(', ') : 'Wala masyadong laman ang litrato.');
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

/** Double Exposure: one photo made of two (both contents, one placement). */
function mergePhotos(a: Photo, b: Photo): Photo {
  const w = Math.round(Math.max(a.canvas.width, b.canvas.width));
  const h = Math.round(Math.max(a.canvas.height, b.canvas.height));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(a.canvas, 0, 0, w, h);
  ctx.globalAlpha = 0.55;
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(b.canvas, 0, 0, w, h);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const merged: Photo = {
    id: session.newId(),
    pieces: [],
    ready: Promise.resolve(),
    thumb: canvas.toDataURL('image/jpeg', 0.85),
    canvas,
    lens: 'double',
    vFov: Math.max(a.vFov, b.vFov),
    aspect: Math.max(a.aspect, b.aspect),
    far: Math.max(a.far * a.scale, b.far * b.scale),
    scale: 1,
    timeOfDay: b.timeOfDay,
    tags: [...new Set([...a.tags, ...b.tags])],
    source: 'double',
    title: 'Double Exposure',
    flash: a.flash || b.flash,
  };
  // Zoomed parts keep their size: bake each photo's scale into its copy.
  merged.ready = Promise.all([a.ready, b.ready]).then(() => {
    merged.pieces = [a, b].flatMap((ph) =>
      ph.pieces.map((pp) => {
        const g = pp.geometry.clone();
        if (ph.scale !== 1) g.applyMatrix4(new THREE.Matrix4().makeScale(ph.scale, ph.scale, ph.scale));
        return { ...pp, geometry: g };
      }),
    );
    merged.tags = [...new Set([...a.tags, ...b.tags])];
  });
  return merged;
}

/** Start placing the held photo. Returns false if nothing could be placed. */
export function placeSelected(camera: THREE.PerspectiveCamera) {
  const ui = usePhotoUI.getState();
  if (busy || ui.selected === null) return false;
  let slot = ui.selected;
  const meta = ui.slots[slot];
  let photo = meta && session.photos.get(meta.id);
  if (!photo) return false;
  const double = ui.lens === 'double';
  // Lola's old photos only come to life through the Lumang Litrato lens (or in a double exposure).
  if (photo.source === 'lola' && ui.lens !== 'old' && !double) {
    sfx.error();
    toast('warning', 'Lumang litrato ito!', ui.unlockedLenses.includes('old') ? 'Pindutin ang C para gamitin ang Lumang Litrato lens.' : 'Kailangan mo ang Lumang Litrato lens.');
    return false;
  }
  let slots = ui.slots.filter((_, i) => i !== slot);
  if (double) {
    const first = ui.doubleFirst && ui.slots.some((m) => m.id === ui.doubleFirst) ? session.photos.get(ui.doubleFirst) : undefined;
    if (!first) {
      // First exposure: remember it, then pick the second photo.
      usePhotoUI.setState({ doubleFirst: photo.id, selected: null, mode: 'idle' });
      sfx.select();
      toast('info', 'Unang exposure!', 'Pumili ng pangalawang litrato (1–5) at ilagay para pagsamahin.');
      return true;
    }
    if (first.id === photo.id) {
      sfx.error();
      toast('warning', 'Parehong litrato', 'Pumili ng IBANG litrato para sa pangalawang exposure.');
      return false;
    }
    const merged = mergePhotos(first, photo);
    session.addPhoto(merged);
    slots = slots.filter((m) => m.id !== first.id);
    slot = Math.min(slot, slots.length);
    photo = merged;
  }
  const placing = photo;

  camera.updateMatrixWorld();
  let camWorld = camera.matrixWorld.clone();
  // Gap alignment assist: normally snap when the player is close and facing the
  // target. Some fitted pieces (such as stairs against a wall) always use their
  // saved view so small camera-angle differences cannot leave a visible seam.
  if (gapAssist.gap && placing.posterId === gapAssist.gap.poster.id && (gapAssist.ready || gapAssist.gap.alwaysSnap)) {
    camWorld = alignment(gapAssist.gap, camWorld).view;
    toast('reward', 'Tugma!', 'Naka-align ang litrato.');
  }
  lastStats.placeCam = camWorld.toArray();
  // Facing a Missing Object Slot with its object in the photo: place only that object.
  const slotPick = double ? null : pickSlot(placing, camWorld);
  if (slotPick && 'incomplete' in slotPick) {
    sfx.error();
    toast('warning', `Hindi buo ang ${slotPick.incomplete} sa litrato.`, 'Subukan ulit: dapat kita ang buong bagay sa litrato.');
    return false;
  }
  const player = { pos: playerState.position.clone(), yaw: playerState.yaw, pitch: playerState.pitch };
  const mirror = ui.lens === 'mirror';
  const epoch = session.epoch;
  const placedMeta = metaOf(placing);

  // Instant feedback; the world swaps in when the geometry is ready.
  usePhotoUI.setState((s) => ({ slots, selected: null, mode: 'idle', doubleFirst: null, placeFx: { key: (s.placeFx?.key ?? 0) + 1, meta: placedMeta } }));
  sfx.place();
  setBusy(true);
  session.pinned.add(placing.id); // not in slots or history yet: protect from GC

  void (async () => {
    try {
      await placing.ready;
      const current = world.pieces;
      const res = slotPick ? { pieces: [...current, ...slotPick.pieces], added: slotPick.pieces } : await placePhoto(placing, camWorld, current, mirror, lastStats.place);
      if (session.epoch !== epoch) return; // level changed meanwhile
      session.push({ pieces: current, player, photo: placing, slot });
      session.trackPieces(res.pieces);
      world.setPieces(res.pieces);
      if (!playerState.ride) {
        const safe = findSafeSpot(playerState.position, res.added);
        if (safe) teleportPlayer(safe);
      }
      usePhotoUI.setState({ canUndo: true });
      session.collect(world.pieces, heldIds());
      levelClock.photosPlaced++;
      const boxes = res.added.map((p) => {
        const b = p.geometry.boundingBox!;
        return [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
      });
      // A daylight Flash photo brings its light: a glowing volume a few meters ahead.
      let light: [number, number, number] | undefined;
      if (placing.flash) {
        const fwd = new THREE.Vector3(0, 0, -1).transformDirection(camWorld);
        const at = new THREE.Vector3().setFromMatrixPosition(camWorld).addScaledVector(fwd, 7);
        light = [at.x, at.y, at.z];
      }
      emit({ type: 'photoPlaced', tags: placing.tags, boxes, source: placing.source, scale: placing.scale, lens: placing.lens, light, timeOfDay: placing.timeOfDay, frustum: { cam: camWorld.toArray(), params: photoFrustum(placing) } });
    } catch (e) {
      console.warn('[silip] placement failed', e);
      if (session.epoch === epoch) givePhoto(placing);
      sfx.error();
    } finally {
      session.pinned.delete(placing.id);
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
  world.setPieces(withoutRemoved(s.pieces));
  if (!playerState.ride) teleportPlayer(s.player.pos, s.player.yaw);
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
  session.removedTags.clear();
  const ui = usePhotoUI.getState();
  ui.set({ slots: [], selected: null, mode: 'idle', film: ui.filmMax, canUndo: false });
  respawnPlayer();
  session.collect(world.pieces, []);
  useGame.getState().bumpReset();
}

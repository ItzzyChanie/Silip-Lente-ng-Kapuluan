/**
 * Per-level photo session: photo registry, undo history (world snapshots) and
 * memory management. Because world pieces are immutable, a snapshot is just an
 * array of piece references; geometries are disposed once nothing references them.
 */
import * as THREE from 'three';
import type { WorldPiece } from '@/engine/world';
import { disposeOutline } from '@/art/outline';
import { releaseBrush } from './csg';
import type { Photo } from './types';

export interface Snapshot {
  pieces: WorldPiece[];
  player: { pos: THREE.Vector3; yaw: number; pitch: number };
  /** The photo consumed by this placement (returned to the player on undo). */
  photo: Photo | null;
  slot: number;
}

const UNDO_LIMIT = 40;

class PhotoSession {
  readonly photos = new Map<string, Photo>();
  /** Photos that must survive GC even when not held (e.g. posters waiting on a wall). */
  readonly pinned = new Set<string>();
  initial: WorldPiece[] = [];
  stack: Snapshot[] = [];
  /** Tags of pieces removed by level scripts (filtered out of undo snapshots). */
  readonly removedTags = new Set<string>();
  /** Bumped on level reset/restart so stale async results are discarded. */
  epoch = 0;
  private tracked = new Set<THREE.BufferGeometry>();
  private counter = 0;

  newId() {
    return `ph${Date.now().toString(36)}${(this.counter++).toString(36)}`;
  }

  /** Start a fresh session for a newly loaded level. */
  reset(initial: WorldPiece[]) {
    this.epoch++;
    this.disposeAll();
    this.initial = initial;
    this.stack = [];
    this.removedTags.clear();
    initial.forEach((p) => this.tracked.add(p.geometry));
  }

  trackPieces(pieces: WorldPiece[]) {
    pieces.forEach((p) => this.tracked.add(p.geometry));
  }

  addPhoto(p: Photo) {
    this.photos.set(p.id, p);
  }

  push(s: Snapshot) {
    this.stack.push(s);
    while (this.stack.length > UNDO_LIMIT) this.stack.shift();
  }

  pop() {
    return this.stack.pop();
  }

  get canUndo() {
    return this.stack.length > 0;
  }

  /**
   * Dispose geometry and photos nothing references anymore.
   * @param current      the world's current pieces
   * @param heldPhotoIds photos still in the player's inventory
   */
  collect(current: WorldPiece[], heldPhotoIds: string[]) {
    const live = new Set<THREE.BufferGeometry>();
    const add = (list: WorldPiece[]) => list.forEach((p) => live.add(p.geometry));
    add(current);
    add(this.initial);
    this.stack.forEach((s) => add(s.pieces));
    for (const g of this.tracked) {
      if (!live.has(g)) this.disposeGeometry(g);
    }
    const livePhotos = new Set([...heldPhotoIds, ...this.pinned]);
    this.stack.forEach((s) => s.photo && livePhotos.add(s.photo.id));
    for (const [id, p] of this.photos) {
      if (!livePhotos.has(id)) this.disposePhoto(p);
    }
  }

  get stats() {
    return { geometries: this.tracked.size, photos: this.photos.size, undo: this.stack.length };
  }

  disposeAll() {
    for (const g of this.tracked) this.disposeGeometry(g);
    for (const p of this.photos.values()) this.disposePhoto(p);
    this.pinned.clear();
    this.stack = [];
    this.initial = [];
  }

  private disposeGeometry(g: THREE.BufferGeometry) {
    releaseBrush(g);
    disposeOutline(g);
    (g as THREE.BufferGeometry & { boundsTree?: unknown }).boundsTree = undefined;
    g.dispose();
    this.tracked.delete(g);
  }

  private disposePhoto(p: Photo) {
    p.pieces.forEach((pp) => {
      releaseBrush(pp.geometry);
      pp.geometry.dispose();
    });
    this.photos.delete(p.id);
  }
}

export const session = new PhotoSession();

/**
 * Capture & placement: the heart of the photo mechanic.
 *
 * capturePieces(): clip every photographable piece to the photo frustum and store
 *                  the result in camera-local space.
 * placePhoto():    carve the frustum out of the world (anchored pieces excepted),
 *                  then add the photo's geometry transformed by the current camera.
 * Heavy boolean work runs in CSG workers; pieces that need no real cut are
 * resolved instantly on the main thread.
 */
import * as THREE from 'three';
import { makePiece, type WorldPiece } from '@/engine/world';
import { mergeStandard } from '@/art/builder';
import { boxInside, worldFrustum, type FrustumParams } from './frustum';
import { quickCut, type CutResult } from './csg';
import { csgPool } from './csgPool';
import { transformGeometry } from './parts';
import { PHOTO_NEAR } from './lenses';
import type { Photo, PhotoPiece } from './types';

export interface CaptureStats {
  ms: number;
  tested: number;
  cut: number;
}

function flipWindingIfMirrored(g: THREE.BufferGeometry, m: THREE.Matrix4) {
  if (m.determinant() >= 0 || !g.index) return;
  const idx = g.index;
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, b);
  }
  idx.needsUpdate = true;
}

function bboxOf(g: THREE.BufferGeometry) {
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox!;
}

/** Cut one geometry: quick path on the main thread, otherwise a worker. */
function cutPiece(g: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, frustum: THREE.Frustum, op: 'int' | 'sub'): Promise<CutResult> {
  const quick = quickCut(g, frustum, op);
  return quick ? Promise.resolve(quick) : csgPool.cut(g, params, world, frustum, op);
}

export async function capturePieces(pieces: WorldPiece[], camWorld: THREE.Matrix4, params: FrustumParams, stats?: CaptureStats): Promise<PhotoPiece[]> {
  const t0 = performance.now();
  const frustum = worldFrustum(params, camWorld);
  const inv = camWorld.clone().invert();
  const jobs: Promise<PhotoPiece | null>[] = [];
  let tested = 0;
  for (const p of pieces) {
    if (!p.flags.photographable) continue;
    const bb = bboxOf(p.geometry);
    if (!frustum.intersectsBox(bb)) continue;
    tested++;
    const meta = { name: p.name, mat: p.mat, collide: p.collide, castShadow: p.castShadow, tags: p.tags, flags: { ...p.flags } };
    const res: Promise<CutResult> = boxInside(frustum, bb)
      ? Promise.resolve({ kind: 'geometry', geometry: p.geometry.clone() })
      : cutPiece(p.geometry, params, camWorld, frustum, 'int');
    jobs.push(
      res.then((r) => {
        if (r.kind !== 'geometry') return null;
        transformGeometry(r.geometry, inv);
        return { ...meta, geometry: r.geometry };
      }),
    );
  }
  const out = (await Promise.all(jobs)).filter((p): p is PhotoPiece => !!p);
  const merged = mergePhotoPieces(out);
  if (stats) Object.assign(stats, { ms: performance.now() - t0, tested, cut: out.length });
  return merged;
}

/**
 * Merge untagged photo pieces that share material/physics/flags into one piece,
 * so repeated photos don't fragment the world into thousands of tiny pieces.
 * Parts are preserved, so later cuts stay cheap. Tagged pieces stay separate.
 */
function mergePhotoPieces(pieces: PhotoPiece[]): PhotoPiece[] {
  const keep: PhotoPiece[] = [];
  const groups = new Map<string, PhotoPiece[]>();
  for (const p of pieces) {
    if (p.tags.length) {
      keep.push(p);
      continue;
    }
    const key = `${p.mat}|${p.collide}|${p.castShadow}|${p.flags.photographable}|${p.flags.anchored}`;
    const list = groups.get(key) ?? [];
    list.push(p);
    groups.set(key, list);
  }
  for (const list of groups.values()) {
    if (list.length === 1) {
      keep.push(list[0]);
      continue;
    }
    const geometry = mergeStandard(list.map((p) => p.geometry));
    list.forEach((p) => p.geometry.dispose());
    keep.push({ ...list[0], name: 'photo', geometry });
  }
  return keep;
}

export function photoFrustum(photo: Photo): FrustumParams {
  return { vFov: photo.vFov, aspect: photo.aspect, near: PHOTO_NEAR * photo.scale, far: photo.far * photo.scale };
}

export interface PlaceResult {
  pieces: WorldPiece[];
  added: WorldPiece[];
  removed: WorldPiece[];
}

/**
 * @param mirror  Salamin lens: mirror the photo left-to-right.
 */
export async function placePhoto(photo: Photo, camWorld: THREE.Matrix4, worldPieces: WorldPiece[], mirror = false, stats?: CaptureStats): Promise<PlaceResult> {
  const t0 = performance.now();
  const params = photoFrustum(photo);
  const frustum = worldFrustum(params, camWorld);
  const slots: (WorldPiece | Promise<WorldPiece | null>)[] = [];
  const removed: WorldPiece[] = [];
  let tested = 0;
  let cut = 0;
  for (const p of worldPieces) {
    const bb = bboxOf(p.geometry);
    if (p.flags.anchored || !frustum.intersectsBox(bb)) {
      slots.push(p);
      continue;
    }
    if (boxInside(frustum, bb)) {
      removed.push(p);
      continue;
    }
    tested++;
    slots.push(
      cutPiece(p.geometry, params, camWorld, frustum, 'sub').then((r) => {
        if (r.kind === 'unchanged') return p;
        removed.push(p);
        cut++;
        return r.kind === 'geometry' ? makePiece({ ...p, geometry: r.geometry }) : null;
      }),
    );
  }
  const tQueued = performance.now();
  const pieces = (await Promise.all(slots)).filter((p): p is WorldPiece => !!p);
  if (import.meta.env.DEV) console.debug(`[silip] place: queue ${(tQueued - t0).toFixed(0)}ms, wait ${(performance.now() - tQueued).toFixed(0)}ms, jobs ${tested}`);

  // Photo content → world: optional mirror & zoom scale around the camera, then camera pose.
  const m = new THREE.Matrix4().copy(camWorld);
  m.multiply(new THREE.Matrix4().makeScale(photo.scale * (mirror ? -1 : 1), photo.scale, photo.scale));
  const added: WorldPiece[] = [];
  for (const pp of photo.pieces) {
    const g = pp.geometry.clone();
    transformGeometry(g, m);
    flipWindingIfMirrored(g, m);
    const piece = makePiece({ name: pp.name, geometry: g, mat: pp.mat, collide: pp.collide, castShadow: pp.castShadow, tags: pp.tags, flags: { ...pp.flags } });
    added.push(piece);
    pieces.push(piece);
  }
  if (stats) Object.assign(stats, { ms: performance.now() - t0, tested, cut });
  return { pieces, added, removed };
}

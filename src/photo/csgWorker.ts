/// <reference lib="webworker" />
/**
 * CSG worker: runs the frustum intersect/subtract off the main thread so taking
 * and placing photos never freezes the game.
 */
import * as THREE from 'three';
import { intersect, subtract } from './csg';
import { worldFrustum, type FrustumParams } from './frustum';
import { packGeometry, transferList, unpackGeometry, type GeoMsg } from './geoTransfer';

export interface CsgJob {
  id: number;
  op: 'int' | 'sub';
  geo: GeoMsg;
  params: FrustumParams;
  world: number[];
}

export type CsgReply = { id: number; kind: 'unchanged' | 'empty' } | { id: number; kind: 'geometry'; geo: GeoMsg } | { id: number; kind: 'error'; message: string };

self.onmessage = (e: MessageEvent<CsgJob>) => {
  const job = e.data;
  const t0 = performance.now();
  try {
    const g = unpackGeometry(job.geo);
    if (import.meta.env.DEV) {
      queueMicrotask(() => {
        const ms = performance.now() - t0;
        if (ms > 80) console.debug(`[silip] worker ${job.op} ${ms.toFixed(0)}ms parts=${job.geo.parts.length} tris=${job.geo.index.length / 3}`);
      });
    }
    const world = new THREE.Matrix4().fromArray(job.world);
    const frustum = worldFrustum(job.params, world);
    const r = job.op === 'int' ? intersect(g, job.params, world, frustum) : subtract(g, job.params, world, frustum);
    if (r.kind === 'geometry') {
      const msg = packGeometry(r.geometry, false);
      (self as unknown as Worker).postMessage({ id: job.id, kind: 'geometry', geo: msg } satisfies CsgReply, transferList(msg));
    } else {
      (self as unknown as Worker).postMessage({ id: job.id, kind: r.kind } satisfies CsgReply);
    }
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: job.id, kind: 'error', message: String(err) } satisfies CsgReply);
  }
};

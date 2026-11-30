/**
 * Small pool of CSG workers. Jobs are spread across workers; results come back
 * as fresh geometries. Falls back to running on the main thread if workers are
 * unavailable for any reason.
 */
import * as THREE from 'three';
import { intersect, subtract, type CutResult } from './csg';
import type { FrustumParams } from './frustum';
import { packGeometry, transferList, unpackGeometry } from './geoTransfer';
import type { CsgJob, CsgReply } from './csgWorker';

type Pending = { resolve: (r: CutResult) => void; reject: (e: Error) => void; worker: number };

class CsgPool {
  private workers: Worker[] = [];
  private load: number[] = [];
  private pending = new Map<number, Pending>();
  private nextId = 1;
  private broken = false;

  private ensure() {
    if (this.workers.length || this.broken) return;
    try {
      const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL('./csgWorker.ts', import.meta.url), { type: 'module' });
        w.onmessage = (e: MessageEvent<CsgReply>) => this.onReply(i, e.data);
        w.onerror = (e) => {
          console.warn('[silip] CSG worker error, using main thread', e.message);
          this.fail();
        };
        this.workers.push(w);
        this.load.push(0);
      }
    } catch (e) {
      console.warn('[silip] Workers unavailable, using main thread', e);
      this.broken = true;
    }
  }

  private fail() {
    this.broken = true;
    this.workers.forEach((w) => w.terminate());
    this.workers = [];
    for (const p of this.pending.values()) p.reject(new Error('worker failed'));
    this.pending.clear();
  }

  private onReply(worker: number, r: CsgReply) {
    const p = this.pending.get(r.id);
    if (!p) return;
    this.pending.delete(r.id);
    this.load[worker]--;
    if (r.kind === 'error') {
      console.warn('[silip] CSG job failed', r.message);
      p.resolve({ kind: 'unchanged' });
    } else if (r.kind === 'geometry') {
      p.resolve({ kind: 'geometry', geometry: unpackGeometry(r.geo) });
    } else {
      p.resolve({ kind: r.kind });
    }
  }

  /** Cut a geometry by a photo frustum (op: 'int' keeps inside, 'sub' keeps outside). */
  async cut(g: THREE.BufferGeometry, params: FrustumParams, world: THREE.Matrix4, frustum: THREE.Frustum, op: 'int' | 'sub'): Promise<CutResult> {
    this.ensure();
    if (this.broken || !this.workers.length) {
      return op === 'int' ? intersect(g, params, world, frustum) : subtract(g, params, world, frustum);
    }
    let wi = 0;
    for (let i = 1; i < this.load.length; i++) if (this.load[i] < this.load[wi]) wi = i;
    const id = this.nextId++;
    const geo = packGeometry(g, true);
    const job: CsgJob = { id, op, geo, params, world: world.toArray() };
    try {
      return await new Promise<CutResult>((resolve, reject) => {
        this.pending.set(id, { resolve, reject, worker: wi });
        this.load[wi]++;
        this.workers[wi].postMessage(job, transferList(geo));
      });
    } catch {
      return op === 'int' ? intersect(g, params, world, frustum) : subtract(g, params, world, frustum);
    }
  }
}

export const csgPool = new CsgPool();

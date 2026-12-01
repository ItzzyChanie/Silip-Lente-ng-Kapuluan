/**
 * Helpers for level layouts: run a model builder at a world transform and turn
 * the result into immutable world pieces.
 */
import { ModelBuilder, type Xf } from '@/art/builder';
import { makePiece, type PieceFlags, type WorldPiece } from '@/engine/world';

export interface SpawnOpts {
  tags?: string[];
  flags?: Partial<PieceFlags>;
  seed?: number;
  /**
   * Merge with other spawns of the same group that are in the same 64 m zone
   * into ONE piece per material (far fewer draw calls for scattered props like
   * trees, houses, yard clutter). Photos still cut them part by part.
   */
  group?: string;
}

const ZONE = 64;

interface Group {
  name: string;
  b: ModelBuilder;
  tags: Set<string>;
  flags: Partial<PieceFlags>;
}

export class LevelBuilder {
  private out: WorldPiece[] = [];
  private groups = new Map<string, Group>();

  /** All pieces (merged groups are finalized on first access). */
  get pieces(): WorldPiece[] {
    for (const g of this.groups.values()) this.emit(g.name, g.b, [...g.tags], g.flags);
    this.groups.clear();
    return this.out;
  }

  private emit(name: string, b: ModelBuilder, tags: string[], flags: Partial<PieceFlags> = {}) {
    for (const part of b.build()) {
      this.out.push(
        makePiece({
          name,
          geometry: part.geometry,
          mat: part.mat,
          collide: part.collide,
          tags,
          flags: { photographable: true, anchored: false, ...flags },
        }),
      );
    }
  }

  /** Build a model at `xf` and add its pieces. */
  spawn(name: string, build: (b: ModelBuilder) => void, xf: Xf = {}, opts: SpawnOpts = {}) {
    if (opts.group) {
      const p = xf.pos ?? [0, 0, 0];
      const key = `${opts.group}|${Math.floor(p[0] / ZONE)},${Math.floor(p[2] / ZONE)}|${JSON.stringify(opts.flags ?? {})}`;
      let g = this.groups.get(key);
      if (!g) {
        g = { name: opts.group, b: new ModelBuilder(opts.seed ?? hash(key)), tags: new Set(), flags: opts.flags ?? {} };
        this.groups.set(key, g);
      }
      (opts.tags ?? []).forEach((t) => g!.tags.add(t));
      g.b.push(xf);
      build(g.b);
      g.b.pop();
      return this;
    }
    const b = new ModelBuilder(opts.seed ?? hash(name));
    b.push(xf);
    build(b);
    this.emit(name, b, opts.tags ?? [], opts.flags);
    return this;
  }
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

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
}

export class LevelBuilder {
  readonly pieces: WorldPiece[] = [];

  /** Build a model at `xf` and add its pieces. */
  spawn(name: string, build: (b: ModelBuilder) => void, xf: Xf = {}, opts: SpawnOpts = {}) {
    const b = new ModelBuilder(opts.seed ?? hash(name));
    b.push(xf);
    build(b);
    for (const part of b.build()) {
      this.pieces.push(
        makePiece({
          name,
          geometry: part.geometry,
          mat: part.mat,
          collide: part.collide,
          tags: opts.tags ?? [],
          flags: { photographable: true, anchored: false, ...(opts.flags ?? {}) },
        }),
      );
    }
    return this;
  }
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

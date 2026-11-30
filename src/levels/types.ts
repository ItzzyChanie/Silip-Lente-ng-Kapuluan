import type { LightPresetId } from '@/art/lightPresets';
import type { WorldPiece } from '@/engine/world';
import type { PosterDef } from '@/photo/posters';

export interface LevelDef {
  id: string;
  name: string;
  lighting: LightPresetId;
  spawn: { pos: [number, number, number]; yaw: number };
  backdrop?: { hills?: boolean; volcano?: boolean; sea?: boolean };
  /** Builds the level's photographable world pieces. */
  build: () => WorldPiece[];
  /** Pre-made photos found in the level. */
  posters?: PosterDef[];
}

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
  /** Level exit (Liwanag Portal) the player must reach. */
  goal?: { pos: [number, number, number]; radius: number };
  /** Star targets: finish under `parTime` seconds / with at most `parPhotos` photos. */
  parTime?: number;
  parPhotos?: number;
  /** Next level unlocked when this one is completed. */
  unlocks?: string[];
}

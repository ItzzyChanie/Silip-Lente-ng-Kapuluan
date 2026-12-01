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
  /** Default camera mode on entry (levels: first person, hub: third person). */
  camera?: 'first' | 'third';
  /** The hub (Plaza Silip): no goal, building interactions, Tarsi rides on your shoulder. */
  hub?: boolean;
  /** Lenses this world introduces (unlocked permanently on entry). */
  lenses?: import('@/photo/lenses').LensId[];
  /** Where Tarsi hides in this level (find him with E). */
  tarsiSpot?: [number, number, number];
  /** Tikbalang Loop: walking past `triggerZ` (going -Z) inside x-range teleports you back by `period` until broken. */
  loop?: { x0: number; x1: number; startZ: number; triggerZ: number; period: number; breakTag: string };
  /** A kalesa driving around a rounded-rectangle route. */
  kalesa?: { center: [number, number]; hx: number; hz: number; y?: number };
  /** Main mission + Kuha Challenges. */
  missions?: import('@/game/missionTypes').MissionDef[];
  /** Tarsi hints, from gentle to explicit (H key). */
  hints?: string[];
  /** Coins, Liwanag orbs, film refills. */
  collectibles?: import('@/game/Collectibles').CollectibleDef[];
  /** NPCs present in the level. */
  npcs?: import('@/characters/npcTypes').NpcDef[];
}

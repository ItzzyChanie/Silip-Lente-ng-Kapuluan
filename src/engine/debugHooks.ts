/**
 * Dev-only globals for automated smoke tests (scripts/smoke-test.mjs) and
 * console debugging. Not included in production builds.
 */
import * as THREE from 'three';
import { input } from './input';
import { playerState, teleportPlayer } from './playerState';
import { perf } from './perf';
import { world } from './world';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { usePhotoUI } from '@/store/photoStore';
import { session } from '@/photo/session';
import { lastStats, restartLevel, undoPlacement } from '@/photo/actions';

export function installDebugHooks() {
  (window as unknown as { __silip: unknown }).__silip = {
    THREE,
    input,
    playerState,
    teleportPlayer,
    perf,
    world,
    game: useGame,
    settings: useSettings,
    photoUI: usePhotoUI,
    session,
    lastStats,
    restartLevel,
    undoPlacement,
  };
}

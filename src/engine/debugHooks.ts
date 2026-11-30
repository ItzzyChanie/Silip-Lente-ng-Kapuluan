/**
 * Dev-only globals for automated smoke tests (scripts/smoke-test.mjs) and
 * console debugging. Not included in production builds.
 */
import { input } from './input';
import { playerState, teleportPlayer } from './playerState';
import { perf } from './perf';
import { world } from './world';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';

export function installDebugHooks() {
  (window as unknown as { __silip: unknown }).__silip = {
    input,
    playerState,
    teleportPlayer,
    perf,
    world,
    game: useGame,
    settings: useSettings,
  };
}

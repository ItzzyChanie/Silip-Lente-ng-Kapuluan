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
import { useSave } from '@/store/saveStore';
import { goalDebug } from '@/game/GoalSystem';
import { debugCompleteMain } from '@/game/missions';
import { useMissions } from '@/store/missionStore';
import { useLobby } from '@/store/lobbyStore';
import { session } from '@/photo/session';
import { lastStats, restartLevel, undoPlacement } from '@/photo/actions';
import { ghostState } from '@/photo/GhostPreview';
import { activeGround } from '@/terrain/activeGround';
import { useLevelFlags } from '@/game/levelScript';
import { timeScale } from './timeScale';
import { useTime } from '@/game/timeWeather';
import { floatingPieces, validateLevel } from './validate';
import { getLevel } from '@/levels/registry';
import { activeSubjects } from '@/life/subjects';
import { sampleRiver } from '@/terrain/Rivers';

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
    save: useSave,
    lobby: useLobby,
    goalDebug,
    debugCompleteMain,
    missions: useMissions,
    ghostState,
    /** Ground height of the current level at (x, z). */
    groundAt: (x: number, z: number) => activeGround(x, z, 0),
    validate: () => validateLevel(getLevel(useGame.getState().levelId)),
    currentLevel: () => getLevel(useGame.getState().levelId),
    floating: () => floatingPieces(),
    levelFlags: useLevelFlags,
    timeScale,
    /** Time of day + weather store. */
    time: useTime,
    /** Photo subjects (animals, vehicles...) with a tag: positions. */
    subjects: (tag: string) => activeSubjects().filter((s) => s.tags.includes(tag)).map((s) => s.pos.toArray().map((v) => +v.toFixed(2))),
    /** A river ribbon's surface samples, exactly as drawn (water audit). */
    sampleRiver,
    /** Skip menus: new save in slot 3 and straight into a level. */
    quickStart(levelId = 'test-plaza', difficulty: 'chill' | 'normal' | 'mahirap' | 'batikan' = 'normal') {
      useSave.getState().create(2, 'Tester', difficulty);
      useGame.getState().startLevel(levelId);
    },
  };
}

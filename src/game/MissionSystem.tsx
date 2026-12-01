/** Starts the level's missions and feeds them events + frame updates. */
import { useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGame } from '@/store/gameStore';
import { restartLevel } from '@/photo/actions';
import { missionEvent, startMissions, updateMissions } from './missions';
import { subscribe } from './progressEvents';
import { resetLevelScript } from './levelScript';
import type { LevelDef } from '@/levels/types';

export function MissionSystem({ level }: { level: LevelDef }) {
  const epoch = useGame((s) => s.levelEpoch);
  const resetKey = useGame((s) => s.resetKey);

  useEffect(() => {
    resetLevelScript();
    level.onStart?.();
    startMissions(level, () => {
      restartLevel();
      useGame.getState().setStarted(false);
    });
  }, [level, epoch, resetKey]);

  useEffect(() => subscribe(missionEvent), []);
  // Level scripts react to finished objectives (open a path, change the tide...).
  useEffect(
    () =>
      subscribe((e) => {
        if (e.type === 'objective') level.onObjective?.(e.objId, e.missionId);
      }),
    [level],
  );

  useFrame((_, dt) => {
    if (useGame.getState().result) return;
    updateMissions(Math.min(dt, 0.1));
  });
  return null;
}

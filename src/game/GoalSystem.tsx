/**
 * Level flow inside a level: runs the level clock, detects reaching the
 * Liwanag Portal, scores stars, pays rewards and auto-saves.
 */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { registerPoi } from '@/engine/pois';
import { useMissions } from '@/store/missionStore';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { levelClock } from '@/engine/levelClock';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { activeSave, levelRecord, useSave } from '@/store/saveStore';
import { sfx } from '@/audio/sfx';
import type { LevelDef } from '@/levels/types';

/** Test hook: disable reaching the goal (photo tests walk across it). */
export const goalDebug = { disabled: false };

export function scoreLevel(level: LevelDef, time: number, photos: number) {
  let stars = 1;
  if (level.parTime === undefined || time <= level.parTime) stars++;
  if (level.parPhotos === undefined || photos <= level.parPhotos) stars++;
  return stars;
}

export function GoalSystem({ level }: { level: LevelDef }) {
  const autosave = useRef(0);
  useEffect(() => {
    if (!level.goal) return;
    if (!level.missions?.length) {
      useMissions.getState().setAll(level.id, [
        { id: 'main', title: 'Hanapin ang daan', kind: 'main', done: false, objectives: [{ id: 'portal', text: 'Abutin ang Liwanag Portal', done: false }] },
      ]);
    }
    return registerPoi({ id: 'goal', pos: new THREE.Vector3(...level.goal.pos), kind: 'goal', label: 'Liwanag Portal' });
  }, [level]);

  useFrame((_, dt) => {
    const g = useGame.getState();
    if (g.result) return;
    levelClock.running = g.locked && !g.paused && !playerState.frozen;
    if (levelClock.running) {
      levelClock.time += Math.min(dt, 0.1);
      autosave.current += dt;
      if (autosave.current > 30) {
        autosave.current = 0;
        useSave.getState().update((s) => ({ playTime: s.playTime + 30 }));
      }
    }
    const goal = level.goal;
    if (!goal || !g.started || goalDebug.disabled) return;
    const p = playerState.position;
    const dx = p.x - goal.pos[0];
    const dz = p.z - goal.pos[2];
    const dy = p.y - goal.pos[1];
    if (dx * dx + dz * dz < goal.radius * goal.radius && Math.abs(dy) < 2.5) completeLevel(level);
  });
  return null;
}

export function completeLevel(level: LevelDef) {
  const time = levelClock.time;
  const photos = levelClock.photosTaken;
  const stars = scoreLevel(level, time, photos);
  const save = activeSave();
  const prev = save ? levelRecord(save, level.id) : null;
  const firstClear = !prev?.completed;
  const piso = stars * 50 + (firstClear ? 100 : 0);
  const liwanag = stars === 3 && (prev?.stars ?? 0) < 3 ? 1 : 0;
  const newBest = prev?.bestTime == null || time < prev.bestTime;

  useSave.getState().update((s) => {
    const rec = levelRecord(s, level.id);
    return {
      piso: s.piso + piso,
      liwanag: s.liwanag + liwanag,
      levels: {
        ...s.levels,
        [level.id]: { ...rec, completed: true, stars: Math.max(rec.stars, stars), bestTime: newBest ? time : rec.bestTime },
      },
      unlockedLevels: [...new Set([...s.unlockedLevels, ...(level.unlocks ?? [])])],
      playTime: s.playTime + 1,
    };
  });

  playerState.frozen = true;
  levelClock.running = false;
  input.exitLock();
  sfx.pickup();
  window.setTimeout(sfx.place, 200);
  useGame.getState().setResult({ levelId: level.id, stars, time, photosUsed: photos, piso, liwanag, newBest });
}

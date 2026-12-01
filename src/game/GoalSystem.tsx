/**
 * Level flow inside a level: runs the level clock, opens the Liwanag Portal
 * once the main mission allows it, scores stars from Kuha Challenges, pays
 * rewards and auto-saves.
 */
import { useEffect, useRef } from 'react';
import { FINALE_LEVEL, pageFor } from './story';
import { hasFlag } from './levelScript';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { registerPoi } from '@/engine/pois';
import { input } from '@/engine/input';
import { levelClock } from '@/engine/levelClock';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { activeSave, levelRecord, useSave } from '@/store/saveStore';
import { useMissions } from '@/store/missionStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { challengeCount, finalizeMissions, portalOpen } from './missions';
import { emit } from './progressEvents';
import type { LevelDef } from '@/levels/types';

/** Test hook: disable reaching the goal (photo tests walk across it). */
export const goalDebug = { disabled: false };

/** 1★ finish · 2★ some Kuha Challenges · 3★ all of them (best across all runs). */
export function starsFor(challengesEverDone: number, total: number) {
  if (total === 0) return 3;
  if (challengesEverDone >= total) return 3;
  return challengesEverDone > 0 ? 2 : 1;
}

export function GoalSystem({ level }: { level: LevelDef }) {
  const autosave = useRef(0);
  const nagT = useRef(0);
  useEffect(() => {
    if (!level.goal) return;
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
    nagT.current = Math.max(0, nagT.current - dt);
    const goal = level.goal;
    if (!goal || !g.started || goalDebug.disabled) return;
    const p = playerState.position;
    const dx = p.x - goal.pos[0];
    const dz = p.z - goal.pos[2];
    const dy = p.y - goal.pos[1];
    if (dx * dx + dz * dz < goal.radius * goal.radius && Math.abs(dy) < 2.5) {
      if (portalOpen()) completeLevel(level);
      else if (nagT.current <= 0) {
        nagT.current = 4;
        sfx.error();
        toast('warning', 'Sarado pa ang portal!', 'Tapusin muna ang misyon (Tab para sa log).');
      }
    }
  });
  return null;
}

export function completeLevel(level: LevelDef) {
  const time = levelClock.time;
  const photos = levelClock.photosTaken;
  const doneNow = finalizeMissions(time, photos);
  const save = activeSave();
  const prev = save ? levelRecord(save, level.id) : null;
  const ever = new Set([...(prev?.challenges ?? []), ...doneNow]);
  const total = challengeCount();
  const stars = starsFor(ever.size, total);
  const firstClear = !prev?.completed;
  const newChallenges = doneNow.filter((c) => !prev?.challenges.includes(c)).length;
  const piso = (firstClear ? 150 : 25) + newChallenges * 50;
  const liwanag = stars === 3 && (prev?.stars ?? 0) < 3 ? 1 : 0;
  const newBest = prev?.bestTime == null || time < prev.bestTime;
  const difficulty = save?.difficulty ?? 'normal';
  // Story: a new album page on the first clear; the finale also ends the campaign.
  const page = pageFor(level.id);
  const newPage = !!page && !save?.storyPages.includes(page.levelId);
  const finale = level.id === FINALE_LEVEL;
  const ending = finale && !(save?.stats.campaign_done ?? 0);
  const respectful = !!level.nuno && !hasFlag('nuno_angry');

  useSave.getState().update((s) => {
    const rec = levelRecord(s, level.id);
    const lbKey = `best_${level.id}_${difficulty}`;
    const prevBest = s.stats[lbKey];
    return {
      piso: s.piso + piso,
      liwanag: s.liwanag + liwanag,
      levels: {
        ...s.levels,
        [level.id]: { ...rec, completed: true, stars: Math.max(rec.stars, stars), bestTime: newBest ? time : rec.bestTime, challenges: [...ever] },
      },
      unlockedLevels: [...new Set([...s.unlockedLevels, ...(level.unlocks ?? [])])],
      storyPages: newPage ? [...s.storyPages, page!.levelId] : s.storyPages,
      stats: {
        ...s.stats,
        levelsCompleted: (s.stats.levelsCompleted ?? 0) + 1,
        [lbKey]: prevBest === undefined ? time : Math.min(prevBest, time),
        ...(respectful ? { nuno_respected: 1 } : {}),
        ...(finale ? { campaign_done: 1, ...(difficulty === 'batikan' ? { campaign_batikan: 1 } : {}) } : {}),
      },
      playTime: s.playTime + 1,
    };
  });

  playerState.frozen = true;
  levelClock.running = false;
  input.exitLock();
  sfx.pickup();
  window.setTimeout(sfx.place, 200);
  const challenges = useMissions
    .getState()
    .missions.filter((m) => m.kind === 'challenge')
    .map((m) => ({ title: m.title, done: m.done, ever: ever.has(m.id) }));
  useGame.getState().setResult({ levelId: level.id, stars, time, photosUsed: photos, piso, liwanag, newBest, challenges, storyPage: newPage ? page!.levelId : undefined, ending });
  emit({ type: 'levelComplete', levelId: level.id, stars, time, photos });
}

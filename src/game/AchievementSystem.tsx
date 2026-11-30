/**
 * Counts gameplay stats from events into the save and unlocks achievements
 * (toast + Piso reward).
 */
import { useEffect } from 'react';
import { activeSave, useSave } from '@/store/saveStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { ACHIEVEMENTS } from './achievements';
import { hintsUsed } from './missions';
import { subscribe, type GameEvent } from './progressEvents';

function statDelta(e: GameEvent): Record<string, number> {
  switch (e.type) {
    case 'photoTaken': {
      const d: Record<string, number> = { photos: 1 };
      if (e.timeOfDay === 'night') d.photo_night = 1;
      if (e.timeOfDay === 'sunset') d.photo_sunset = 1;
      if (e.pieces === 0) d.photo_sky = 1;
      return d;
    }
    case 'photoPlaced':
      return { placements: 1 };
    case 'undo':
      return { undos: 1 };
    case 'collect':
      if (e.repeat) return {};
      return e.kind === 'piso' ? { coins: 1 } : e.kind === 'liwanag' ? { orbs: 1 } : {};
    case 'talk':
      return { [`talk_${e.npcId}`]: 1 };
    case 'emote':
      return { emotes: 1, [`emote_${e.emote}`]: 1 };
    case 'panel':
      return { [`panel_${e.panel}`]: 1 };
    case 'ride':
      return { rides: 1 };
    case 'poster':
      return { posters: 1 };
    case 'hint':
      return { hints: 1 };
    default:
      return {};
  }
}

export function processAchievements(e: GameEvent) {
  if (!activeSave()) return;
  const delta = statDelta(e);
  useSave.getState().update((s) => {
    const stats = { ...s.stats };
    for (const [k, v] of Object.entries(delta)) stats[k] = (stats[k] ?? 0) + v;
    if (e.type === 'levelComplete') stats.hintsThisLevel = hintsUsed();
    return { stats };
  });
  const save = activeSave()!;
  const unlocked: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (save.achievements.includes(a.id)) continue;
    let ok = false;
    try {
      ok = a.check(save, e);
    } catch {
      ok = false;
    }
    if (ok) unlocked.push(a.id);
  }
  if (!unlocked.length) return;
  const reward = unlocked.reduce((n, id) => n + (ACHIEVEMENTS.find((a) => a.id === id)?.reward ?? 0), 0);
  useSave.getState().update((s) => ({ achievements: [...s.achievements, ...unlocked], piso: s.piso + reward }));
  unlocked.forEach((id, i) => {
    const a = ACHIEVEMENTS.find((x) => x.id === id)!;
    window.setTimeout(() => {
      toast('achievement', `Achievement: ${a.name}`, `${a.desc}${a.reward ? ` +₱${a.reward}` : ''}`);
      sfx.place();
    }, i * 700);
  });
}

export function AchievementSystem() {
  useEffect(() => subscribe(processAchievements), []);
  return null;
}

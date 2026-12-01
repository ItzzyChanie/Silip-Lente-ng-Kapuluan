/**
 * Mounts the active level's World (pieces + colliders) into the scene, starts a
 * fresh photo session for it, and keeps outlines/shadows in sync with graphics.
 */
import { useEffect } from 'react';
import { useRapier } from '@react-three/rapier';
import { world } from './world';
import { GRAPHICS, type GraphicsPreset } from './graphics';
import { session } from '@/photo/session';
import { usePhotoUI } from '@/store/photoStore';
import { useGame } from '@/store/gameStore';
import { activeSave, useSave } from '@/store/saveStore';
import { toast } from '@/store/hudStore';
import { LENSES, type LensId } from '@/photo/lenses';
import { DIFFICULTIES } from '@/game/difficulty';
import type { LevelDef } from '@/levels/types';

export function WorldRoot({ level, graphics }: { level: LevelDef; graphics: GraphicsPreset }) {
  const { world: physics, rapier } = useRapier();
  const epoch = useGame((s) => s.levelEpoch);

  useEffect(() => {
    world.attachPhysics(rapier, physics);
    const pieces = level.build();
    session.reset(pieces);
    world.setPieces(pieces);
    // Film depends on the save's difficulty.
    const diff = DIFFICULTIES[activeSave()?.difficulty ?? 'normal'];
    const unlimited = !Number.isFinite(diff.film);
    const filmMax = unlimited ? 99 : diff.film;
    usePhotoUI.getState().set({ slots: [], selected: null, mode: 'idle', film: filmMax, filmMax, unlimitedFilm: unlimited, canUndo: false, zoom: 1 });

    // Lenses: everything this save owns + whatever this world introduces.
    const save = activeSave();
    const owned = (save?.owned ?? []).filter((o) => o.startsWith('lens:')).map((o) => o.slice(5) as LensId);
    const fresh = (level.lenses ?? []).filter((l) => !owned.includes(l));
    const unlocked = [...new Set<LensId>(['standard', ...owned, ...(level.lenses ?? [])])];
    const cur = usePhotoUI.getState().lens;
    usePhotoUI.setState({ unlockedLenses: unlocked, lens: fresh[0] ?? (unlocked.includes(cur) ? cur : 'standard') });
    // Only for the level actually being entered: the epoch bump of a level
    // switch briefly re-runs this effect for the outgoing level.
    const timers: number[] = [];
    if (fresh.length && save && useGame.getState().levelId === level.id) {
      useSave.getState().update((s) => ({ owned: [...new Set([...s.owned, ...fresh.map((l) => `lens:${l}`)])] }));
      fresh.forEach((l, i) => timers.push(window.setTimeout(() => toast('unlock', `New lens: ${LENSES[l].name}!`, `${LENSES[l].desc} (C para magpalit)`), 2500 + i * 1200)));
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      world.clear();
      world.detachPhysics();
      session.disposeAll();
    };
  }, [level, physics, rapier, epoch]);

  useEffect(() => {
    const g = GRAPHICS[graphics];
    world.setOutlines(g.outlines);
    world.setShadows(g.shadows);
  }, [graphics]);

  return <primitive object={world.group} />;
}

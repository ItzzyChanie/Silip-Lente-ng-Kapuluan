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
import { activeSave } from '@/store/saveStore';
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
    usePhotoUI.getState().set({ slots: [], selected: null, mode: 'idle', film: filmMax, filmMax, unlimitedFilm: unlimited, canUndo: false });
    return () => {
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

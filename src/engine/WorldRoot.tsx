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
import type { LevelDef } from '@/levels/types';

export function WorldRoot({ level, graphics }: { level: LevelDef; graphics: GraphicsPreset }) {
  const { world: physics, rapier } = useRapier();

  useEffect(() => {
    world.attachPhysics(rapier, physics);
    const pieces = level.build();
    session.reset(pieces);
    world.setPieces(pieces);
    const ui = usePhotoUI.getState();
    ui.set({ slots: [], selected: null, mode: 'idle', film: ui.filmMax, canUndo: false });
    return () => {
      world.clear();
      world.detachPhysics();
      session.disposeAll();
    };
  }, [level, physics, rapier]);

  useEffect(() => {
    const g = GRAPHICS[graphics];
    world.setOutlines(g.outlines);
    world.setShadows(g.shadows);
  }, [graphics]);

  return <primitive object={world.group} />;
}

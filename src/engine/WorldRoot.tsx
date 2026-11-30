/**
 * Mounts the active level's World (pieces + colliders) into the scene and keeps
 * outlines/shadows in sync with the graphics preset.
 */
import { useEffect } from 'react';
import { useRapier } from '@react-three/rapier';
import { world } from './world';
import { GRAPHICS, type GraphicsPreset } from './graphics';
import { disposeOutline } from '@/art/outline';
import type { LevelDef } from '@/levels/types';

export function WorldRoot({ level, graphics }: { level: LevelDef; graphics: GraphicsPreset }) {
  const { world: physics, rapier } = useRapier();

  useEffect(() => {
    world.attachPhysics(rapier, physics);
    const pieces = level.build();
    world.setPieces(pieces);
    return () => {
      world.clear();
      world.detachPhysics();
      for (const p of pieces) {
        disposeOutline(p.geometry);
        p.geometry.dispose();
      }
    };
  }, [level, physics, rapier]);

  useEffect(() => {
    const g = GRAPHICS[graphics];
    world.setOutlines(g.outlines);
    world.setShadows(g.shadows);
  }, [graphics]);

  return <primitive object={world.group} />;
}

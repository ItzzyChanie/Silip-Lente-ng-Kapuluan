/**
 * "Tabi-tabi po": a Nuno sa Punso lives in the mound. Ask permission (E)
 * before photographing it; snapping it without asking fogs the lens for 30 s.
 */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { registerInteractable } from '@/engine/interact';
import { usePhotoUI } from '@/store/photoStore';
import { toast } from '@/store/hudStore';
import { sfx } from '@/audio/sfx';
import { hasFlag, setFlag } from './levelScript';
import { emit } from './progressEvents';
import type { LevelDef } from '@/levels/types';

export const NUNO_FOG_SECONDS = 30;

/** Read by the photo tool at snap time. */
export const nunoState = { pos: null as THREE.Vector3 | null };

export function NunoSystem({ level }: { level: LevelDef }) {
  const pos = useMemo(() => (level.nuno ? new THREE.Vector3(...level.nuno.pos) : null), [level]);
  useEffect(() => {
    nunoState.pos = pos;
    return () => {
      nunoState.pos = null;
    };
  }, [pos]);
  useEffect(() => {
    if (!pos) return;
    return registerInteractable({
      id: 'nuno',
      position: pos,
      radius: 3.2,
      prompt: 'Tabi-tabi po...',
      onInteract: () => {
        if (hasFlag('nuno_ok')) {
          toast('info', 'Nuno sa Punso', '"Sige na, apo. Ingat ka sa daan."');
          return;
        }
        setFlag('nuno_ok');
        sfx.pickup();
        toast('reward', '"Tabi-tabi po!"', 'Pumayag ang Nuno. Puwede mo nang kunan ang punso.');
      },
    });
  }, [pos]);
  return null;
}

/** Called by snapPhoto when the mound is in frame. Returns true if the snap must be blocked. */
export function nunoBlocksSnap(inFrame: boolean): boolean {
  if (!inFrame || hasFlag('nuno_ok')) return false;
  setFlag('nuno_angry');
  usePhotoUI.setState({ fogUntil: performance.now() + NUNO_FOG_SECONDS * 1000 });
  sfx.error();
  toast('warning', 'Nagalit ang Nuno!', `"Hindi ka nagpaalam!" Malabo ang lente mo ng ${NUNO_FOG_SECONDS} segundo. Sabihin muna ang "Tabi-tabi po".`);
  emit({ type: 'nunoAngry' });
  return true;
}

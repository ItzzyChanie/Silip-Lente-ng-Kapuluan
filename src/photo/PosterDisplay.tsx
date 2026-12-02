/**
 * In-world posters: shows each poster's picture on its stand and lets the player
 * take it with E. Pictures are captured on the first frame (staged scenes).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { registerInteractable } from '@/engine/interact';
import { useGame } from '@/store/gameStore';
import { toast } from '@/store/hudStore';
import { emit } from '@/game/progressEvents';
import { useLevelFlags } from '@/game/levelScript';
import { sfx } from '@/audio/sfx';
import { captureStaged, type PosterDef } from './posters';
import { session } from './session';
import { givePhoto } from './actions';
import { LAYER_NO_PHOTO } from './thumbnail';
import type { Photo } from './types';

const PICTURE_W = 1.5;

function PosterPicture({ def, photo, taken, onTake }: { def: PosterDef; photo: Photo; taken: boolean; onTake: () => void }) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(photo.canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [photo]);
  useEffect(() => () => tex.dispose(), [tex]);
  const ref = useRef<THREE.Mesh>(null);

  useEffect(() => {
    ref.current?.layers.set(LAYER_NO_PHOTO);
    return registerInteractable({
      id: `poster:${def.id}`,
      position: new THREE.Vector3(...def.position),
      radius: 3.2,
      prompt: `Kunin ang poster: ${def.title}`,
      enabled: () => !taken,
      onInteract: onTake,
    });
  }, [def, taken, onTake]);

  if (taken) return null;
  const h = PICTURE_W / photo.aspect;
  return (
    <mesh ref={ref} position={def.position} rotation={[0, def.yaw, 0]}>
      <planeGeometry args={[PICTURE_W, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

export function Posters({ defs }: { defs: PosterDef[] }) {
  const gl = useThree((s) => s.gl);
  const resetKey = useGame((s) => s.resetKey);
  const epoch = useGame((s) => s.levelEpoch);
  const [photos, setPhotos] = useState<Record<string, Photo>>({});
  const [taken, setTaken] = useState<Record<string, boolean>>({});
  const pending = useRef(true);
  const flags = useLevelFlags((s) => s.flags);
  const shown = (d: PosterDef) => (!d.showIf || flags.includes(d.showIf)) && (!d.hideIf || !flags.includes(d.hideIf));

  // On level (re)start: posters come back (fresh pictures for this level's posters).
  useEffect(() => {
    pending.current = true;
    setTaken({});
  }, [resetKey, epoch, defs]);

  useFrame(() => {
    if (!pending.current) return;
    pending.current = false;
    const next: Record<string, Photo> = {};
    for (const d of defs) {
      const existing = photos[d.id];
      if (existing && session.photos.has(existing.id)) {
        next[d.id] = existing;
        continue;
      }
      const p = captureStaged(gl, d);
      session.addPhoto(p);
      session.pinned.add(p.id);
      next[d.id] = p;
    }
    setPhotos(next);
  });

  return (
    <>
      {defs.map((d) =>
        photos[d.id] && shown(d) ? (
          <PosterPicture
            key={d.id}
            def={d}
            photo={photos[d.id]}
            taken={!!taken[d.id]}
            onTake={() => {
              const p = photos[d.id];
              session.pinned.delete(p.id);
              givePhoto(p, true);
              setTaken((t) => ({ ...t, [d.id]: true }));
              sfx.pickup();
              toast('reward', 'Poster!', `Nakuha mo ang poster: ${d.title}`);
              emit({ type: 'poster', id: d.id });
            }}
          />
        ) : null,
      )}
    </>
  );
}

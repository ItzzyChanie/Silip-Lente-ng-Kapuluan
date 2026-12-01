/**
 * "Multo ng Litrato" skill: while a photo is held, a see-through ghost of its
 * geometry shows exactly where it will appear if placed now (same transform
 * as placePhoto: camera pose × zoom scale × mirror).
 */
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePhotoUI } from '@/store/photoStore';
import { useGame } from '@/store/gameStore';
import { hasSkill } from '@/game/skills';
import { session } from './session';
import { LAYER_NO_PHOTO } from './thumbnail';

const _scale = new THREE.Matrix4();

/** Read by tests / debugging. */
export const ghostState = { visible: false, pieces: 0 };

export function GhostPreview() {
  const camera = useThree((s) => s.camera);
  const st = useMemo(() => {
    const group = new THREE.Group();
    group.matrixAutoUpdate = false;
    group.visible = false;
    const mat = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
    const edge = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, wireframe: true, depthWrite: false });
    return { group, mat, edge, photoId: '' };
  }, []);

  useEffect(
    () => () => {
      st.mat.dispose();
      st.edge.dispose();
    },
    [st],
  );

  useFrame(() => {
    const ui = usePhotoUI.getState();
    const meta = ui.mode === 'hold' && ui.selected !== null ? ui.slots[ui.selected] : null;
    const photo = meta ? session.photos.get(meta.id) : undefined;
    const show = !!photo && photo.pieces.length > 0 && !ui.busy && !ui.placeFx && useGame.getState().cameraMode === 'first' && hasSkill('body-ghost');
    if (!show) {
      st.group.visible = false;
      ghostState.visible = false;
      return;
    }
    if (photo.id !== st.photoId) {
      st.group.clear(); // geometries belong to the photo: never disposed here
      for (const p of photo.pieces) {
        if (p.mat === 'water' || p.mat === 'glass') continue;
        const m = new THREE.Mesh(p.geometry, st.mat);
        const w = new THREE.Mesh(p.geometry, st.edge);
        for (const o of [m, w]) {
          o.layers.set(LAYER_NO_PHOTO);
          o.renderOrder = 3;
          o.frustumCulled = false;
          st.group.add(o);
        }
      }
      st.photoId = photo.id;
    }
    camera.updateMatrixWorld();
    const s = photo.scale;
    _scale.makeScale(s * (ui.lens === 'mirror' ? -1 : 1), s, s);
    st.group.matrix.multiplyMatrices(camera.matrixWorld, _scale);
    st.group.matrixWorldNeedsUpdate = true;
    // Gentle pulse so it reads as a preview.
    st.mat.opacity = 0.14 + Math.sin(performance.now() / 300) * 0.04;
    st.group.visible = true;
    ghostState.visible = true;
    ghostState.pieces = st.group.children.length / 2;
  });

  return <primitive object={st.group} />;
}

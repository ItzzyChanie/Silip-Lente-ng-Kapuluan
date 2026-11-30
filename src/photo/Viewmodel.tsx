/**
 * First-person viewmodel: the player's blocky arms holding Lola's camera, or a
 * printed photo (white card frame; the image itself is the aligned DOM overlay).
 * Lives on layer 1 so it never appears in photos.
 */
import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { roundedBox, roundedCylinder } from '@/art/shapes';
import { characterToon } from '@/art/materials';
import { makeOutline } from '@/art/outline';
import { PAL } from '@/art/palette';
import { playerState } from '@/engine/playerState';
import { useGame } from '@/store/gameStore';
import { usePhotoUI } from '@/store/photoStore';
import { DEFAULT_OUTFIT } from '@/characters/outfits';
import { LAYER_NO_PHOTO } from './thumbnail';
import { session } from './session';
import { LENSES } from './lenses';

const CARD_DIST = 0.45;

function part(geo: THREE.BufferGeometry, color: number, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, characterToon(color));
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.add(makeOutline(geo));
  return m;
}

function buildCamera() {
  const g = new THREE.Group();
  g.add(part(roundedBox(0.2, 0.12, 0.08, 0.025, 2), 0x2b2b30, [0, 0, 0]));
  g.add(part(roundedBox(0.205, 0.04, 0.085, 0.015, 1), PAL.jeepRed, [0, -0.03, 0]));
  g.add(part(roundedCylinder(0.045, 0.07, 0.012, 16), 0x3a3f47, [0.02, 0, -0.06], [Math.PI / 2, 0, 0]));
  g.add(part(roundedCylinder(0.032, 0.02, 0.008, 16), 0x8fd3ff, [0.02, 0, -0.096], [Math.PI / 2, 0, 0]));
  g.add(part(roundedBox(0.05, 0.03, 0.03, 0.01, 1), PAL.chrome, [-0.06, 0.07, 0]));
  g.add(part(roundedCylinder(0.018, 0.02, 0.006, 10), PAL.jeepYellow, [0.07, 0.07, 0.01]));
  return g;
}

/** Polaroid-style border with a hole where the (DOM) photo image shows. */
function cardFrameGeometry(hw: number, hh: number, b: number) {
  const s = new THREE.Shape();
  s.moveTo(-hw - b, -hh - b * 2.4);
  s.lineTo(hw + b, -hh - b * 2.4);
  s.lineTo(hw + b, hh + b);
  s.lineTo(-hw - b, hh + b);
  s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-hw, -hh);
  hole.lineTo(-hw, hh);
  hole.lineTo(hw, hh);
  hole.lineTo(hw, -hh);
  hole.closePath();
  s.holes.push(hole);
  return new THREE.ShapeGeometry(s);
}

function buildArm(skin: number, sleeve: number) {
  const g = new THREE.Group();
  g.add(part(roundedBox(0.09, 0.09, 0.32, 0.025, 1), sleeve, [0, 0, 0.16]));
  g.add(part(roundedBox(0.085, 0.085, 0.09, 0.025, 1), skin, [0, 0, -0.03]));
  return g;
}

export function Viewmodel() {
  const camera = useThree((s) => s.camera);
  const rig = useMemo(() => {
    const root = new THREE.Group();
    const cam = buildCamera();
    const armL = buildArm(DEFAULT_OUTFIT.skin, DEFAULT_OUTFIT.shirt);
    const armR = buildArm(DEFAULT_OUTFIT.skin, DEFAULT_OUTFIT.shirt);
    const cardMat = new THREE.MeshToonMaterial({ color: 0xfaf6ee });
    const card = new THREE.Mesh(new THREE.BufferGeometry(), cardMat);
    root.add(cam, armL, armR, card);
    root.traverse((o) => {
      o.layers.set(LAYER_NO_PHOTO);
      if ((o as THREE.Mesh).isMesh) {
        o.renderOrder = 5;
        o.castShadow = false;
      }
    });
    return { root, cam, armL, armR, card, cardKey: '', t: 0, raise: 0, hold: 0 };
  }, []);

  useFrame((_, dt) => {
    const ui = usePhotoUI.getState();
    const fp = useGame.getState().cameraMode === 'first';
    rig.root.visible = fp;
    if (!fp) return;
    rig.root.position.copy(camera.position);
    rig.root.quaternion.copy(camera.quaternion);
    rig.t += dt * (playerState.speed01 > 0.1 && playerState.grounded ? (playerState.locomotion === 'run' ? 12 : 8) : 1.5);
    const k = 1 - Math.exp(-dt * 12);
    rig.raise += ((ui.mode === 'aim' ? 1 : 0) - rig.raise) * k;
    rig.hold += ((ui.mode === 'hold' ? 1 : 0) - rig.hold) * k;
    const bobX = Math.sin(rig.t) * 0.012 * (1 - rig.raise);
    const bobY = Math.abs(Math.cos(rig.t)) * 0.01 * (1 - rig.raise);

    // Camera: low-right when idle, up to the eye when aiming, tucked away when holding a photo.
    const idle = new THREE.Vector3(0.24, -0.25, -0.5);
    const aim = new THREE.Vector3(0.0, -0.02, -0.16);
    const away = new THREE.Vector3(0.35, -0.6, -0.4);
    const cp = idle.clone().lerp(aim, rig.raise).lerp(away, rig.hold);
    rig.cam.position.set(cp.x + bobX, cp.y + bobY, cp.z);
    rig.cam.rotation.set(0.08 * (1 - rig.raise), -0.25 * (1 - rig.raise), 0.05 * (1 - rig.raise));
    rig.cam.visible = rig.raise < 0.9;

    // Photo card sized exactly to the held photo's frustum at CARD_DIST.
    let hh = 0.19;
    let hw = 0.25;
    if (ui.selected !== null) {
      const p = session.photos.get(ui.slots[ui.selected]?.id ?? '');
      const vFov = p?.vFov ?? LENSES[ui.lens].vFov;
      const aspect = p?.aspect ?? 4 / 3;
      hh = CARD_DIST * Math.tan((vFov * Math.PI) / 360);
      hw = hh * aspect;
    }
    const border = hh * 0.07;
    rig.card.visible = rig.hold > 0.02;
    const key = `${hw.toFixed(4)}|${hh.toFixed(4)}`;
    if (key !== rig.cardKey) {
      rig.card.geometry.dispose();
      rig.card.geometry = cardFrameGeometry(hw, hh, border);
      rig.cardKey = key;
    }
    const drop = (1 - rig.hold) * 0.35;
    rig.card.position.set(0, -drop, -CARD_DIST - 0.002);

    // Arms reach the camera's sides, or the card's bottom corners.
    const camL = new THREE.Vector3(cp.x - 0.1, cp.y - 0.02, cp.z + 0.02);
    const camR = new THREE.Vector3(cp.x + 0.1, cp.y - 0.02, cp.z + 0.02);
    const cardL = new THREE.Vector3(-hw - border * 0.2, -hh - border * 2.6 - drop, -CARD_DIST + 0.01);
    const cardR = new THREE.Vector3(hw + border * 0.2, -hh - border * 2.6 - drop, -CARD_DIST + 0.01);
    const handL = camL.lerp(cardL, rig.hold);
    const handR = camR.lerp(cardR, rig.hold);
    for (const [arm, hand, side] of [
      [rig.armL, handL, -1],
      [rig.armR, handR, 1],
    ] as const) {
      const shoulder = new THREE.Vector3(side * 0.28, -0.5, 0.05);
      arm.position.copy(hand);
      arm.lookAt(shoulder.applyQuaternion(rig.root.quaternion).add(rig.root.position));
      arm.visible = rig.raise < 0.85;
    }
  });

  return <primitive object={rig.root} />;
}

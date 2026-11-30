/**
 * Blocky avatar rig: rounded-box head, torso, two-segment arms and legs, all
 * procedurally animated (idle breathing, walk, run, jump, fall, land squash).
 * Used by the player, NPCs and the Photo Studio preview.
 */
import * as THREE from 'three';
import { roundedBox } from '@/art/shapes';
import { characterToon } from '@/art/materials';
import { makeOutline } from '@/art/outline';
import { faceTexture } from './face';
import { DEFAULT_OUTFIT, type Outfit } from './outfits';

export interface RigAnimInput {
  locomotion: 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land';
  speed01: number;
  sinceLand: number;
  dt: number;
}

type Joint = 'torso' | 'head' | 'armL' | 'armR' | 'elbowL' | 'elbowR' | 'legL' | 'legR' | 'kneeL' | 'kneeR';
const JOINTS: Joint[] = ['torso', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR'];

/** Rig scale so the avatar is ~1.72m tall (matches the physics capsule). */
export const RIG_SCALE = 0.88;

export class BlockyRig {
  readonly root = new THREE.Group();
  private body = new THREE.Group(); // bob + squash
  private joints = {} as Record<Joint, THREE.Group>;
  private target = {} as Record<Joint, THREE.Euler>;
  private materials: THREE.Material[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private phase = 0;
  private time = Math.random() * 10;
  outfit: Outfit;

  constructor(outfit: Outfit = DEFAULT_OUTFIT, castShadow = true) {
    this.outfit = outfit;
    this.root.add(this.body);
    this.body.scale.setScalar(RIG_SCALE);
    for (const j of JOINTS) {
      this.joints[j] = new THREE.Group();
      this.target[j] = new THREE.Euler();
    }
    this.build(castShadow);
  }

  private part(parent: THREE.Object3D, w: number, h: number, d: number, color: number, pos: [number, number, number], r = 0.06, castShadow = true) {
    const geo = roundedBox(w, h, d, r, 2);
    const mat = characterToon(color);
    this.geometries.push(geo);
    this.materials.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.castShadow = castShadow;
    m.add(makeOutline(geo));
    parent.add(m);
    return m;
  }

  private build(cs: boolean) {
    const o = this.outfit;
    const J = this.joints;
    const sleeve = o.sleeves === 'long' ? o.shirt : o.skin;

    // Hips + legs.
    this.part(this.body, 0.5, 0.2, 0.3, o.pants, [0, 0.86, 0], 0.06, cs);
    for (const [s, leg, knee] of [
      [-1, J.legL, J.kneeL],
      [1, J.legR, J.kneeR],
    ] as const) {
      leg.position.set(s * 0.13, 0.82, 0);
      this.body.add(leg);
      this.part(leg, 0.22, 0.42, 0.24, o.pants, [0, -0.2, 0], 0.06, cs);
      knee.position.set(0, -0.4, 0);
      leg.add(knee);
      this.part(knee, 0.2, 0.34, 0.22, o.pants, [0, -0.17, 0], 0.06, cs);
      this.part(knee, 0.22, 0.1, 0.3, o.shoes, [0, -0.36, 0.04], 0.04, cs);
    }

    // Torso (pivot at the waist so it can lean).
    J.torso.position.set(0, 0.9, 0);
    this.body.add(J.torso);
    this.part(J.torso, 0.58, 0.56, 0.32, o.shirt, [0, 0.3, 0], 0.08, cs);
    if (o.shirtTrim !== undefined) {
      this.part(J.torso, 0.6, 0.08, 0.34, o.shirtTrim, [0, 0.12, 0], 0.03, false);
      this.part(J.torso, 0.18, 0.05, 0.02, o.shirtTrim, [0, 0.5, 0.165], 0.015, false);
    }

    // Arms.
    for (const [s, arm, elbow] of [
      [-1, J.armL, J.elbowL],
      [1, J.armR, J.elbowR],
    ] as const) {
      arm.position.set(s * 0.38, 0.5, 0);
      J.torso.add(arm);
      this.part(arm, 0.18, 0.3, 0.19, o.shirt, [0, -0.12, 0], 0.05, cs);
      elbow.position.set(0, -0.27, 0);
      arm.add(elbow);
      this.part(elbow, 0.16, 0.26, 0.17, sleeve, [0, -0.12, 0], 0.05, cs);
      this.part(elbow, 0.15, 0.13, 0.16, o.skin, [0, -0.3, 0], 0.05, cs);
    }

    // Head + face + hair.
    J.head.position.set(0, 0.58, 0);
    J.torso.add(J.head);
    this.part(J.head, 0.16, 0.08, 0.16, o.skin, [0, 0.03, 0], 0.03, false); // neck
    const head = this.part(J.head, 0.5, 0.46, 0.46, o.skin, [0, 0.29, 0], 0.07, cs);
    const faceMat = new THREE.MeshToonMaterial({ map: faceTexture({ skin: '#' + new THREE.Color(o.skin).getHexString(), eye: o.eye, blush: o.blush, mood: o.mood }), transparent: false });
    this.materials.push(faceMat);
    const faceGeo = new THREE.PlaneGeometry(0.37, 0.33);
    this.geometries.push(faceGeo);
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.set(0, -0.01, 0.232);
    head.add(face);
    if (o.hairStyle !== 'bald') {
      this.part(J.head, 0.54, 0.15, 0.5, o.hair, [0, 0.51, -0.01], 0.06, cs);
      this.part(J.head, 0.54, 0.3, 0.12, o.hair, [0, 0.38, -0.2], 0.05, false);
      this.part(J.head, 0.3, 0.07, 0.06, o.hair, [-0.08, 0.45, 0.23], 0.025, false); // fringe
      if (o.hairStyle === 'long') this.part(J.head, 0.52, 0.45, 0.1, o.hair, [0, 0.12, -0.22], 0.05, cs);
      if (o.hairStyle === 'bun') this.part(J.head, 0.18, 0.18, 0.18, o.hair, [0, 0.62, -0.12], 0.08, cs);
    }
    if (o.hat === 'cap') {
      this.part(J.head, 0.56, 0.14, 0.52, o.hatColor ?? 0xe23b3b, [0, 0.56, 0], 0.06, cs);
      this.part(J.head, 0.42, 0.04, 0.24, o.hatColor ?? 0xe23b3b, [0, 0.5, 0.3], 0.02, false);
    }
    this.root.traverse((c) => {
      c.userData.noPhoto = true;
    });
  }

  /** Pose targets for the current locomotion state; joints ease toward them. */
  update({ locomotion, speed01, sinceLand, dt }: RigAnimInput) {
    this.time += dt;
    const T = this.target;
    for (const j of JOINTS) T[j].set(0, 0, 0);
    const moving = locomotion === 'walk' || locomotion === 'run';
    const run = locomotion === 'run';
    let bob = 0;

    if (moving) {
      this.phase += dt * (run ? 11.5 : 8.5) * Math.max(0.4, speed01);
      const amp = (run ? 0.95 : 0.6) * Math.min(1, speed01 * 1.3);
      const s = Math.sin(this.phase);
      T.legL.x = s * amp;
      T.legR.x = -s * amp;
      T.kneeL.x = Math.max(0, -Math.cos(this.phase)) * amp * 1.2;
      T.kneeR.x = Math.max(0, Math.cos(this.phase)) * amp * 1.2;
      T.armL.x = -s * amp * 0.85;
      T.armR.x = s * amp * 0.85;
      T.elbowL.x = -(run ? 1.1 : 0.35);
      T.elbowR.x = -(run ? 1.1 : 0.35);
      T.armL.z = -0.08;
      T.armR.z = 0.08;
      T.torso.x = run ? 0.18 : 0.06;
      T.torso.y = s * 0.08;
      T.head.y = -s * 0.06;
      bob = Math.abs(Math.cos(this.phase)) * (run ? 0.07 : 0.04);
    } else if (locomotion === 'jump') {
      T.legL.x = -0.9;
      T.kneeL.x = 1.3;
      T.legR.x = 0.25;
      T.kneeR.x = 0.5;
      T.armL.z = -2.4;
      T.armR.z = 0.5;
      T.armR.x = -0.6;
      T.torso.x = -0.05;
    } else if (locomotion === 'fall') {
      const f = Math.sin(this.time * 14) * 0.25;
      T.armL.z = -1.7 + f;
      T.armR.z = 1.7 - f;
      T.legL.x = -0.35 + f * 0.6;
      T.legR.x = 0.2 - f * 0.6;
      T.kneeL.x = 0.6;
      T.kneeR.x = 0.4;
      T.head.x = -0.15;
    } else {
      // Idle breathing + gentle arm sway.
      const br = Math.sin(this.time * 2.2);
      T.armL.z = -0.06 - br * 0.03;
      T.armR.z = 0.06 + br * 0.03;
      T.elbowL.x = -0.12;
      T.elbowR.x = -0.12;
      T.head.x = br * 0.02;
      T.head.y = Math.sin(this.time * 0.37) * 0.25 * Math.max(0, Math.sin(this.time * 0.11));
    }

    const k = 1 - Math.exp(-dt * (moving ? 18 : 10));
    for (const j of JOINTS) {
      const r = this.joints[j].rotation;
      r.x += (T[j].x - r.x) * k;
      r.y += (T[j].y - r.y) * k;
      r.z += (T[j].z - r.z) * k;
    }
    // Landing squash & breathing scale.
    const squash = sinceLand < 0.22 ? Math.sin((sinceLand / 0.22) * Math.PI) * 0.12 : 0;
    const breathe = !moving ? Math.sin(this.time * 2.2) * 0.008 : 0;
    this.body.scale.set(RIG_SCALE * (1 + squash * 0.6), RIG_SCALE * (1 - squash + breathe), RIG_SCALE * (1 + squash * 0.6));
    this.body.position.y += (bob - this.body.position.y) * Math.min(1, dt * 20);
  }

  setVisible(v: boolean) {
    this.root.visible = v;
  }

  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}

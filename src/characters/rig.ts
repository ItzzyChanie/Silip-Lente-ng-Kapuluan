/**
 * Blocky avatar rig: rounded-box head, torso, two-segment arms and legs, all
 * procedurally animated (idle breathing, walk, run, jump, fall, land squash),
 * plus emotes, blinking & swappable face moods, hats.
 * Used by the player, NPCs and the Photo Studio preview.
 */
import * as THREE from 'three';
import { cone, roundedBox, roundedCylinder, sphere } from '@/art/shapes';
import { worldMaterials } from '@/art/materials';
import { ModelBuilder } from '@/art/builder';
import { makeOutline } from '@/art/outline';
import { faceTexture, type FaceMood } from './face';
import { DEFAULT_OUTFIT, type Outfit } from './outfits';
import { EMOTES, type EmoteId, type JointTargets } from './poses';

export interface RigAnimInput {
  locomotion: 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'swim' | 'tread';
  speed01: number;
  sinceLand: number;
  dt: number;
}

type Joint = keyof JointTargets;
const JOINTS: Joint[] = ['torso', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR'];

/** Rig scale so the avatar is ~1.72m tall (matches the physics capsule). */
export const RIG_SCALE = 0.88;

export class BlockyRig {
  readonly root = new THREE.Group();
  private body = new THREE.Group(); // bob + squash
  private joints = {} as Record<Joint, THREE.Group>;
  private target = {} as JointTargets;
  private materials: THREE.Material[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private faceMat: THREE.MeshToonMaterial | null = null;
  /** Far LOD: outline hulls hidden and shadows off (see setFar). */
  private lodOutlines: THREE.Object3D[] = [];
  private lodMeshes: THREE.Mesh[] = [];
  private castsShadow = true;
  private far = false;
  private mood: FaceMood = 'happy';
  private blinkT = 2 + Math.random() * 3;
  private phase = 0;
  private time = Math.random() * 10;
  private bodyY = 0;
  emote: EmoteId | null = null;
  private emoteT = 0;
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

  /**
   * Parts are collected per joint and merged into ONE vertex-colored mesh per
   * joint (shared toon material) to keep draw calls low with many NPCs.
   */
  private builders = new Map<THREE.Object3D, ModelBuilder>();

  private builderFor(parent: THREE.Object3D) {
    let b = this.builders.get(parent);
    if (!b) {
      b = new ModelBuilder(1);
      this.builders.set(parent, b);
    }
    return b;
  }

  private mesh(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: number, pos: [number, number, number], _castShadow: boolean, rot?: [number, number, number]) {
    this.builderFor(parent).add(geo, { color, jitter: 0, collide: false }, { pos, rot });
  }

  private part(parent: THREE.Object3D, w: number, h: number, d: number, color: number, pos: [number, number, number], r = 0.06, castShadow = true) {
    this.mesh(parent, roundedBox(w, h, d, r, 2), color, pos, castShadow);
  }

  private flush(castShadow: boolean) {
    const mat = worldMaterials().toon;
    for (const [parent, b] of this.builders) {
      for (const part of b.build()) {
        this.geometries.push(part.geometry);
        const m = new THREE.Mesh(part.geometry, mat);
        m.castShadow = castShadow;
        const ol = makeOutline(part.geometry);
        m.add(ol);
        parent.add(m);
        this.lodMeshes.push(m);
        this.lodOutlines.push(ol);
      }
    }
    this.builders.clear();
  }

  /** Distance LOD: far rigs drop their ink outlines and stop casting shadows (half the draw calls). */
  setFar(far: boolean) {
    if (far === this.far) return;
    this.far = far;
    for (const o of this.lodOutlines) o.visible = !far;
    for (const m of this.lodMeshes) m.castShadow = this.castsShadow && !far;
  }

  private build(cs: boolean) {
    this.castsShadow = cs;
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

    // A rifle slung diagonally across the back, with its strap over the chest.
    if (o.back === 'rifle') {
      const tilt: [number, number, number] = [0, 0, 0.5];
      this.mesh(J.torso, roundedBox(0.09, 0.5, 0.07, 0.02, 1), 0x6a4024, [0.1, 0.12, -0.21], false, tilt); // stock
      this.mesh(J.torso, roundedBox(0.05, 0.85, 0.05, 0.015, 1), 0x2a2a2e, [-0.22, 0.71, -0.21], false, tilt); // barrel
      this.mesh(J.torso, roundedBox(0.02, 0.18, 0.02, 0.005, 1), 0xb8b8c0, [-0.47, 1.17, -0.21], false, tilt); // bayonet
      this.mesh(J.torso, roundedBox(0.06, 0.78, 0.02, 0.01, 1), 0x4a3020, [0, 0.3, 0.17], false, [0, 0, -0.62]); // strap (front)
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

    // Head + face + hair + hat.
    J.head.position.set(0, 0.58, 0);
    J.torso.add(J.head);
    this.part(J.head, 0.16, 0.08, 0.16, o.skin, [0, 0.03, 0], 0.03, false); // neck
    this.part(J.head, 0.5, 0.46, 0.46, o.skin, [0, 0.29, 0], 0.07, cs);
    this.mood = o.mood;
    this.faceMat = new THREE.MeshToonMaterial({ map: this.faceMap(o.mood) });
    this.materials.push(this.faceMat);
    const faceGeo = new THREE.PlaneGeometry(0.37, 0.33);
    this.geometries.push(faceGeo);
    const face = new THREE.Mesh(faceGeo, this.faceMat);
    face.position.set(0, 0.28, 0.232);
    J.head.add(face);
    if (o.hairStyle !== 'bald') {
      this.part(J.head, 0.54, 0.15, 0.5, o.hair, [0, 0.51, -0.01], 0.06, cs);
      this.part(J.head, 0.54, 0.3, 0.12, o.hair, [0, 0.38, -0.2], 0.05, false);
      this.part(J.head, 0.3, 0.07, 0.06, o.hair, [-0.08, 0.45, 0.23], 0.025, false);
      if (o.hairStyle === 'long') this.part(J.head, 0.52, 0.45, 0.1, o.hair, [0, 0.12, -0.22], 0.05, cs);
      if (o.hairStyle === 'bun') this.part(J.head, 0.18, 0.18, 0.18, o.hair, [0, 0.62, -0.12], 0.08, cs);
    }
    const hc = o.hatColor ?? 0xe23b3b;
    if (o.hat === 'cap') {
      this.part(J.head, 0.56, 0.14, 0.52, hc, [0, 0.56, 0], 0.06, cs);
      this.part(J.head, 0.42, 0.04, 0.24, hc, [0, 0.5, 0.3], 0.02, false);
    } else if (o.hat === 'salakot') {
      this.mesh(J.head, cone(0.62, 0.36, 16), o.hatColor ?? 0xd8b56a, [0, 0.72, 0], cs);
      this.mesh(J.head, sphere(0.05, 8, 6), 0x8a5a3b, [0, 0.92, 0], false);
    } else if (o.hat === 'shako') {
      this.mesh(J.head, roundedCylinder(0.25, 0.34, 0.03, 14), hc, [0, 0.7, 0], cs);
      this.part(J.head, 0.4, 0.04, 0.2, 0x1a1a1a, [0, 0.53, 0.26], 0.02, false);
      this.mesh(J.head, sphere(0.05, 8, 6), 0xc9362e, [0, 0.9, 0.12], false);
    } else if (o.hat === 'santa') {
      this.mesh(J.head, cone(0.27, 0.55, 14), 0xe23b3b, [0, 0.82, -0.05], cs, [-0.35, 0, 0]);
      this.mesh(J.head, roundedCylinder(0.29, 0.1, 0.04, 16), 0xffffff, [0, 0.56, 0], false);
      this.mesh(J.head, sphere(0.07, 8, 6), 0xffffff, [0, 1.02, -0.22], false);
    }
    this.flush(cs);
    this.root.traverse((c) => {
      c.userData.noPhoto = true;
    });
  }

  private faceMap(mood: FaceMood) {
    const o = this.outfit;
    return faceTexture({ skin: '#' + new THREE.Color(o.skin).getHexString(), eye: o.eye, blush: o.blush, mood });
  }

  setMood(m: FaceMood) {
    if (m === this.mood || !this.faceMat) return;
    this.mood = m;
    this.faceMat.map = this.faceMap(m);
    this.faceMat.needsUpdate = true;
  }

  /** Start an emote (null cancels). Looping emotes run until cancelled or the rig moves. */
  playEmote(id: EmoteId | null) {
    this.emote = id;
    this.emoteT = 0;
  }

  /** Pose targets for the current locomotion state; joints ease toward them. */
  update({ locomotion, speed01, sinceLand, dt }: RigAnimInput) {
    this.time += dt;
    const T = this.target;
    for (const j of JOINTS) T[j].set(0, 0, 0);
    const moving = locomotion === 'walk' || locomotion === 'run';
    const run = locomotion === 'run';
    let bob = 0;

    if (this.emote && (moving || locomotion === 'jump' || locomotion === 'fall') && this.emote !== 'sit') this.emote = null;
    const em = this.emote ? EMOTES[this.emote] : null;
    if (em) {
      this.emoteT += dt;
      if (em.duration > 0 && this.emoteT > em.duration) this.emote = null;
    }

    if (em && this.emote) {
      em.pose(T, this.emoteT);
      bob = em.bodyY ? em.bodyY(this.emoteT) : 0;
    } else if (moving) {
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
    } else if (locomotion === 'swim') {
      // Freestyle: body flat, alternating overhead arm strokes, flutter kick.
      this.phase += dt * 4.2;
      const p = this.phase;
      T.torso.x = 1.25;
      T.head.x = -0.9;
      T.armL.x = -Math.PI + ((p % (Math.PI * 2)) / (Math.PI * 2)) * Math.PI * 2;
      T.armR.x = -Math.PI + (((p + Math.PI) % (Math.PI * 2)) / (Math.PI * 2)) * Math.PI * 2;
      T.elbowL.x = -0.2;
      T.elbowR.x = -0.2;
      T.legL.x = 1.25 + Math.sin(p * 3) * 0.3;
      T.legR.x = 1.25 - Math.sin(p * 3) * 0.3;
      bob = -0.55;
    } else if (locomotion === 'tread') {
      // Treading water: upright, arms sculling, legs cycling.
      const p = this.time * 3.2;
      T.armL.z = -1.0 + Math.sin(p) * 0.35;
      T.armR.z = 1.0 - Math.sin(p) * 0.35;
      T.armL.x = -0.5;
      T.armR.x = -0.5;
      T.elbowL.x = -0.6;
      T.elbowR.x = -0.6;
      T.legL.x = -0.4 + Math.sin(p) * 0.5;
      T.legR.x = -0.4 - Math.sin(p) * 0.5;
      T.kneeL.x = 0.6 + Math.cos(p) * 0.3;
      T.kneeR.x = 0.6 - Math.cos(p) * 0.3;
      bob = Math.sin(p * 0.7) * 0.05;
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
      // Idle breathing + gentle arm sway + the occasional look around.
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

    // Face: emote mood, else blink every few seconds.
    this.blinkT -= dt;
    let mood: FaceMood = em && this.emote ? em.mood : this.outfit.mood;
    if (this.blinkT < 0) {
      if (mood === 'happy' || mood === 'neutral') mood = 'blink';
      if (this.blinkT < -0.13) this.blinkT = 2.5 + Math.random() * 3.5;
    }
    this.setMood(mood);

    // Landing squash & breathing scale.
    const squash = sinceLand < 0.22 ? Math.sin((sinceLand / 0.22) * Math.PI) * 0.12 : 0;
    const breathe = !moving ? Math.sin(this.time * 2.2) * 0.008 : 0;
    this.body.scale.set(RIG_SCALE * (1 + squash * 0.6), RIG_SCALE * (1 - squash + breathe), RIG_SCALE * (1 + squash * 0.6));
    this.bodyY += (bob - this.bodyY) * Math.min(1, dt * 20);
    this.body.position.y = this.bodyY;
  }

  setVisible(v: boolean) {
    this.root.visible = v;
  }

  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}

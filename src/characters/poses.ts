/**
 * Procedural emote & activity poses for the blocky rig. Each writes joint
 * target rotations (radians) given the time since the emote started.
 */
import type * as THREE from 'three';
import type { FaceMood } from './face';

export type EmoteId = 'wave' | 'peace' | 'pogi' | 'mano' | 'dance' | 'snap' | 'cheer' | 'sit' | 'think';

export type JointTargets = Record<'torso' | 'head' | 'armL' | 'armR' | 'elbowL' | 'elbowR' | 'legL' | 'legR' | 'kneeL' | 'kneeR', THREE.Euler>;

export interface EmoteDef {
  id: EmoteId;
  label: string;
  /** Seconds; 0 = loops until cancelled. */
  duration: number;
  mood: FaceMood;
  /** Vertical body offset (e.g. sitting). */
  bodyY?: (t: number) => number;
  pose: (T: JointTargets, t: number) => void;
}

const sin = Math.sin;

export const EMOTES: Record<EmoteId, EmoteDef> = {
  wave: {
    id: 'wave',
    label: 'Kaway',
    duration: 2.2,
    mood: 'happy',
    pose: (T, t) => {
      T.armR.z = 2.7;
      T.armR.x = -0.2;
      T.elbowR.z = 0.5 + sin(t * 12) * 0.45;
      T.head.z = -0.12;
    },
  },
  peace: {
    id: 'peace',
    label: 'Peace!',
    duration: 2,
    mood: 'wink',
    pose: (T) => {
      T.armR.x = -1.6;
      T.armR.z = 0.35;
      T.elbowR.x = -1.5;
      T.head.z = 0.18;
      T.torso.z = -0.05;
      T.armL.z = -0.15;
    },
  },
  pogi: {
    id: 'pogi',
    label: 'Pogi Pose',
    duration: 2.4,
    mood: 'wink',
    pose: (T) => {
      T.armR.x = -1.3;
      T.armR.z = 0.5;
      T.elbowR.x = -2.0;
      T.head.x = -0.22;
      T.head.y = 0.25;
      T.torso.y = -0.2;
      T.armL.z = -0.35;
      T.elbowL.x = -0.6;
      T.legL.x = 0.15;
      T.kneeL.x = 0.25;
    },
  },
  mano: {
    id: 'mano',
    label: 'Mano Po',
    duration: 2.2,
    mood: 'happy',
    pose: (T, t) => {
      const k = Math.min(1, t * 3);
      T.torso.x = 0.55 * k;
      T.head.x = 0.25 * k;
      T.armR.x = -1.25 * k;
      T.elbowR.x = -0.3 * k;
      T.armL.z = -0.1;
    },
  },
  dance: {
    id: 'dance',
    label: 'Sayaw',
    duration: 0,
    mood: 'happy',
    bodyY: (t) => Math.abs(sin(t * 8)) * 0.06,
    pose: (T, t) => {
      const a = sin(t * 8);
      T.armL.z = -1.4 - a * 0.9;
      T.armR.z = 1.4 - a * 0.9;
      T.elbowL.x = -0.6;
      T.elbowR.x = -0.6;
      T.torso.y = sin(t * 4) * 0.35;
      T.torso.z = a * 0.08;
      T.head.z = -a * 0.15;
      T.legL.x = Math.max(0, a) * -0.5;
      T.kneeL.x = Math.max(0, a) * 0.8;
      T.legR.x = Math.max(0, -a) * -0.5;
      T.kneeR.x = Math.max(0, -a) * 0.8;
    },
  },
  snap: {
    id: 'snap',
    label: 'Kodak!',
    duration: 1.6,
    mood: 'neutral',
    pose: (T) => {
      T.armL.x = -1.45;
      T.armR.x = -1.45;
      T.armL.z = 0.35;
      T.armR.z = -0.35;
      T.elbowL.x = -1.3;
      T.elbowR.x = -1.3;
      T.head.x = 0.05;
    },
  },
  cheer: {
    id: 'cheer',
    label: 'Yehey!',
    duration: 1.8,
    mood: 'wow',
    bodyY: (t) => Math.max(0, sin(t * 7)) * 0.25,
    pose: (T, t) => {
      T.armL.z = -2.7 + sin(t * 14) * 0.1;
      T.armR.z = 2.7 - sin(t * 14) * 0.1;
      T.head.x = -0.2;
    },
  },
  sit: {
    id: 'sit',
    label: 'Upo',
    duration: 0,
    mood: 'happy',
    bodyY: () => -0.38,
    pose: (T) => {
      T.legL.x = -1.5;
      T.legR.x = -1.5;
      T.kneeL.x = 1.5;
      T.kneeR.x = 1.5;
      T.elbowL.x = -0.4;
      T.elbowR.x = -0.4;
    },
  },
  think: {
    id: 'think',
    label: 'Hmm...',
    duration: 0,
    mood: 'neutral',
    pose: (T, t) => {
      T.armR.x = -1.1;
      T.elbowR.x = -2.1;
      T.armL.x = -0.4;
      T.elbowL.x = -1.2;
      T.armL.z = 0.6;
      T.head.z = 0.12 + sin(t * 0.8) * 0.05;
      T.head.x = -0.1;
    },
  },
};

/** Emotes offered on the player's emote wheel (G). */
export const WHEEL_EMOTES: EmoteId[] = ['wave', 'peace', 'pogi', 'mano', 'dance', 'snap', 'cheer', 'think'];

/**
 * Blocky-cartoon animals for ambient life. Each model is a group with named
 * moving parts (head, legs, tail, wings) that the behaviors animate.
 * Front faces +Z, feet at y = 0.
 */
import * as THREE from 'three';
import { ModelBuilder, Pattern } from '@/art/builder';
import * as S from '@/art/shapes';
import { meshFrom } from '@/art/meshFrom';

export type AnimalKind = 'chicken' | 'rooster' | 'dog' | 'cat' | 'goat' | 'carabao' | 'horse' | 'duck' | 'egret' | 'bird' | 'pigeon' | 'fish' | 'monkey' | 'frog' | 'crab' | 'bat' | 'lizard';

export interface AnimalRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  legs: THREE.Group[];
  tail: THREE.Group | null;
  wings: THREE.Group[];
  /** Body length (m), used for speeds and spacing. */
  size: number;
}

function part(build: (b: ModelBuilder) => void, at: [number, number, number] = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.add(meshFrom(build));
  return g;
}

function legPair(rig: AnimalRig, xs: number[], zs: number[], hipY: number, len: number, r: number, color: number) {
  for (const z of zs)
    for (const x of xs) {
      const leg = part((b) => b.cyl(r, len, { color, bevel: r * 0.3, radial: 6 }, { pos: [0, -len / 2, 0] }), [x, hipY, z]);
      rig.body.add(leg);
      rig.legs.push(leg);
    }
}

function base(size: number): AnimalRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const head = new THREE.Group();
  body.add(head);
  return { root, body, head, legs: [], tail: null, wings: [], size };
}

export function buildAnimal(kind: AnimalKind, tint?: number): AnimalRig {
  switch (kind) {
    case 'chicken':
    case 'rooster': {
      const rig = base(0.45);
      const c = tint ?? (kind === 'rooster' ? 0xb8452a : 0xf4ead2);
      rig.body.add(part((b) => {
        b.add(S.blob(0.17, 1, 0.08, 3), { color: c }, { pos: [0, 0.3, 0], scale: [0.9, 0.85, 1.2] });
        if (kind === 'rooster') for (let i = 0; i < 3; i++) b.add(S.cone(0.05, 0.28, 4), { color: [0x1f5a3a, 0x2a2a30, 0xd8452a][i], sway: 0.5 }, { pos: [(i - 1) * 0.04, 0.45, -0.18], rot: [-0.9 - i * 0.2, 0, 0] });
      }));
      rig.head.position.set(0, 0.42, 0.14);
      rig.head.add(part((b) => {
        b.add(S.sphere(0.09, 8, 6), { color: c }, { pos: [0, 0.04, 0.02] });
        b.add(S.cone(0.03, 0.08, 4), { color: 0xffb020 }, { pos: [0, 0.03, 0.13], rot: [Math.PI / 2, 0, 0] });
        b.box(0.03, kind === 'rooster' ? 0.09 : 0.05, 0.09, { color: 0xe23b3b, r: 0.01 }, { pos: [0, 0.13, 0.03] });
        for (const s of [-1, 1]) b.add(S.sphere(0.015, 5, 4), { color: 0x1a1a1a }, { pos: [s * 0.06, 0.06, 0.07] });
      }));
      legPair(rig, [-0.05, 0.05], [0], 0.18, 0.18, 0.018, 0xffb020);
      return rig;
    }
    case 'duck': {
      const rig = base(0.4);
      rig.body.add(part((b) => b.add(S.blob(0.16, 1, 0.06, 4), { color: tint ?? 0xf4f1ec }, { pos: [0, 0.14, 0], scale: [0.85, 0.7, 1.3] })));
      rig.head.position.set(0, 0.28, 0.17);
      rig.head.add(part((b) => {
        b.add(S.sphere(0.08, 8, 6), { color: tint === undefined ? 0x2f7a4a : tint }, { pos: [0, 0.03, 0] });
        b.box(0.06, 0.03, 0.1, { color: 0xffb020, r: 0.01 }, { pos: [0, 0.01, 0.1] });
      }));
      return rig;
    }
    case 'dog': {
      const rig = base(0.8);
      const c = tint ?? 0xc89a5a;
      rig.body.add(part((b) => {
        b.box(0.28, 0.26, 0.62, { color: c, r: 0.1 }, { pos: [0, 0.42, 0] });
        b.box(0.2, 0.12, 0.3, { color: 0xf4ead2, r: 0.05 }, { pos: [0, 0.32, 0.12] });
      }));
      rig.head.position.set(0, 0.6, 0.34);
      rig.head.add(part((b) => {
        b.box(0.24, 0.22, 0.24, { color: c, r: 0.08 }, { pos: [0, 0, 0] });
        b.box(0.14, 0.11, 0.14, { color: 0xf4ead2, r: 0.04 }, { pos: [0, -0.05, 0.15] });
        b.add(S.sphere(0.03, 6, 4), { color: 0x1a1a1a }, { pos: [0, -0.01, 0.23] });
        for (const s of [-1, 1]) {
          b.box(0.07, 0.12, 0.04, { color: 0x8a5a3a, r: 0.02 }, { pos: [s * 0.11, 0.1, -0.02], rot: [0, 0, s * 0.5] });
          b.add(S.sphere(0.022, 5, 4), { color: 0x1a1a1a }, { pos: [s * 0.06, 0.04, 0.12] });
        }
      }));
      legPair(rig, [-0.09, 0.09], [-0.22, 0.22], 0.3, 0.3, 0.045, c);
      rig.tail = part((b) => b.cyl(0.03, 0.26, { color: c, bevel: 0.01, radial: 5 }, { pos: [0, 0.12, 0], rot: [0.5, 0, 0] }), [0, 0.5, -0.31]);
      rig.body.add(rig.tail);
      return rig;
    }
    case 'cat': {
      const rig = base(0.5);
      const c = tint ?? 0xff9a4a;
      rig.body.add(part((b) => b.box(0.18, 0.17, 0.4, { color: c, r: 0.07, pattern: Pattern.stripes }, { pos: [0, 0.24, 0] })));
      rig.head.position.set(0, 0.36, 0.22);
      rig.head.add(part((b) => {
        b.box(0.17, 0.15, 0.15, { color: c, r: 0.06 }, { pos: [0, 0, 0] });
        for (const s of [-1, 1]) {
          b.add(S.cone(0.04, 0.08, 4), { color: c }, { pos: [s * 0.055, 0.1, -0.01] });
          b.add(S.sphere(0.02, 5, 4), { color: 0x2f8a3a }, { pos: [s * 0.045, 0.02, 0.075] });
        }
      }));
      legPair(rig, [-0.06, 0.06], [-0.13, 0.13], 0.16, 0.16, 0.03, c);
      rig.tail = part((b) => b.cyl(0.022, 0.32, { color: c, bevel: 0.01, radial: 5 }, { pos: [0, 0.15, 0], rot: [0.3, 0, 0] }), [0, 0.28, -0.2]);
      rig.body.add(rig.tail);
      return rig;
    }
    case 'goat': {
      const rig = base(0.9);
      const c = tint ?? 0xf0ead8;
      rig.body.add(part((b) => b.box(0.32, 0.32, 0.7, { color: c, r: 0.12 }, { pos: [0, 0.6, 0] })));
      rig.head.position.set(0, 0.82, 0.38);
      rig.head.add(part((b) => {
        b.box(0.18, 0.2, 0.28, { color: c, r: 0.07 }, { pos: [0, 0, 0.06] });
        for (const s of [-1, 1]) b.add(S.cone(0.03, 0.18, 4), { color: 0x6a5a4a }, { pos: [s * 0.06, 0.14, -0.04], rot: [-0.6, 0, 0] });
        b.add(S.cone(0.03, 0.1, 4), { color: 0xd8d0c0 }, { pos: [0, -0.15, 0.12], rot: [Math.PI, 0, 0] });
      }));
      legPair(rig, [-0.1, 0.1], [-0.25, 0.25], 0.45, 0.45, 0.04, 0x8a7a6a);
      return rig;
    }
    case 'carabao': {
      const rig = base(2.2);
      const c = tint ?? 0x4a4a52;
      rig.body.add(part((b) => b.box(0.9, 0.85, 1.8, { color: c, r: 0.25 }, { pos: [0, 1.15, 0] })));
      rig.head.position.set(0, 1.25, 1.05);
      rig.head.add(part((b) => {
        b.box(0.5, 0.45, 0.55, { color: c, r: 0.15 }, { pos: [0, 0, 0.1] });
        b.box(0.3, 0.2, 0.2, { color: 0x6a6a72, r: 0.06 }, { pos: [0, -0.12, 0.4] });
        for (const s of [-1, 1]) b.add(S.torus(0.28, 0.05, 6, 12, Math.PI * 0.8), { color: 0xd8d0c0 }, { pos: [s * 0.2, 0.25, -0.05], rot: [0, s > 0 ? 0 : Math.PI, s * 0.3] });
      }));
      legPair(rig, [-0.3, 0.3], [-0.6, 0.6], 0.8, 0.8, 0.12, c);
      rig.tail = part((b) => b.cyl(0.04, 0.6, { color: c, bevel: 0.01, radial: 5 }, { pos: [0, -0.3, 0] }), [0, 1.4, -0.92]);
      rig.body.add(rig.tail);
      return rig;
    }
    case 'horse': {
      const rig = base(1.9);
      const c = tint ?? 0x8a5a3a;
      rig.body.add(part((b) => b.box(0.55, 0.65, 1.5, { color: c, r: 0.2 }, { pos: [0, 1.3, 0] })));
      rig.head.position.set(0, 1.6, 0.8);
      rig.head.add(part((b) => {
        b.box(0.28, 0.6, 0.3, { color: c, r: 0.1 }, { pos: [0, 0.1, 0], rot: [0.5, 0, 0] });
        b.box(0.24, 0.24, 0.5, { color: c, r: 0.1 }, { pos: [0, 0.35, 0.25] });
        b.box(0.08, 0.5, 0.35, { color: 0x2a1a12, r: 0.03 }, { pos: [0, 0.35, -0.1], rot: [0.5, 0, 0] });
      }));
      legPair(rig, [-0.18, 0.18], [-0.55, 0.55], 1.0, 1.0, 0.07, c);
      return rig;
    }
    case 'egret': {
      const rig = base(0.7);
      rig.body.add(part((b) => b.add(S.blob(0.18, 1, 0.05, 5), { color: 0xffffff }, { pos: [0, 0.62, 0], scale: [0.8, 0.85, 1.4] })));
      rig.head.position.set(0, 0.85, 0.18);
      rig.head.add(part((b) => {
        b.cyl(0.035, 0.3, { color: 0xffffff, bevel: 0.01, radial: 6 }, { pos: [0, 0.1, 0] });
        b.add(S.sphere(0.06, 8, 6), { color: 0xffffff }, { pos: [0, 0.27, 0.02] });
        b.add(S.cone(0.025, 0.18, 4), { color: 0xffc93c }, { pos: [0, 0.27, 0.15], rot: [Math.PI / 2, 0, 0] });
      }));
      legPair(rig, [-0.05, 0.05], [0], 0.5, 0.5, 0.018, 0x2a2a2a);
      for (const s of [-1, 1]) {
        const w = part((b) => b.box(0.35, 0.03, 0.22, { color: 0xffffff, r: 0.01 }, { pos: [s * 0.18, 0, 0] }), [s * 0.1, 0.68, 0]);
        w.visible = false;
        rig.body.add(w);
        rig.wings.push(w);
      }
      return rig;
    }
    case 'bird':
    case 'pigeon': {
      const rig = base(0.25);
      const c = tint ?? (kind === 'pigeon' ? 0x9aa0aa : 0x8a6a4a);
      rig.body.add(part((b) => b.add(S.blob(0.08, 1, 0.05, 6), { color: c }, { pos: [0, 0.09, 0], scale: [0.8, 0.8, 1.3] })));
      rig.head.position.set(0, 0.15, 0.07);
      rig.head.add(part((b) => {
        b.add(S.sphere(0.045, 7, 5), { color: c }, { pos: [0, 0, 0] });
        b.add(S.cone(0.015, 0.04, 4), { color: 0x3a2a1a }, { pos: [0, -0.005, 0.05], rot: [Math.PI / 2, 0, 0] });
      }));
      for (const s of [-1, 1]) {
        const w = part((b) => b.box(0.14, 0.015, 0.08, { color: c, r: 0.005 }, { pos: [s * 0.07, 0, 0] }), [s * 0.04, 0.11, 0]);
        rig.body.add(w);
        rig.wings.push(w);
      }
      return rig;
    }
    case 'fish': {
      const rig = base(0.4);
      rig.body.add(part((b) => {
        b.add(S.blob(0.12, 1, 0.04, 7), { color: tint ?? 0x7ac8e0 }, { pos: [0, 0, 0], scale: [0.45, 0.8, 1.5] });
        b.add(S.cone(0.1, 0.14, 4), { color: tint ?? 0x5ab0d0 }, { pos: [0, 0, -0.22], rot: [-Math.PI / 2, 0, 0], scale: [0.3, 1, 1] });
      }));
      return rig;
    }
    case 'monkey': {
      const rig = base(0.6);
      const c = tint ?? 0x9a7a5a;
      rig.body.add(part((b) => b.add(S.blob(0.17, 1, 0.06, 8), { color: c }, { pos: [0, 0.4, 0], scale: [0.9, 1.1, 0.8] })));
      rig.head.position.set(0, 0.68, 0.05);
      rig.head.add(part((b) => {
        b.add(S.sphere(0.13, 9, 7), { color: c }, { pos: [0, 0, 0] });
        b.add(S.sphere(0.09, 8, 6), { color: 0xd8b49a }, { pos: [0, -0.02, 0.07], scale: [1, 0.8, 0.6] });
        for (const s of [-1, 1]) b.add(S.sphere(0.022, 5, 4), { color: 0x1a1a1a }, { pos: [s * 0.04, 0.02, 0.12] });
      }));
      legPair(rig, [-0.09, 0.09], [0], 0.28, 0.28, 0.035, c);
      rig.tail = part((b) => b.cyl(0.02, 0.6, { color: c, bevel: 0.01, radial: 5 }, { pos: [0, 0.3, 0], rot: [-0.4, 0, 0] }), [0, 0.32, -0.12]);
      rig.body.add(rig.tail);
      return rig;
    }
    case 'frog': {
      const rig = base(0.2);
      rig.body.add(part((b) => {
        b.add(S.blob(0.09, 1, 0.05, 9), { color: tint ?? 0x5aa83a }, { pos: [0, 0.06, 0], scale: [1, 0.6, 1.1] });
        for (const s of [-1, 1]) b.add(S.sphere(0.03, 6, 4), { color: 0xffffff }, { pos: [s * 0.04, 0.12, 0.05] });
      }));
      return rig;
    }
    case 'crab': {
      const rig = base(0.25);
      rig.body.add(part((b) => {
        b.add(S.blob(0.1, 1, 0.05, 10), { color: tint ?? 0xe2552a }, { pos: [0, 0.06, 0], scale: [1.3, 0.5, 1] });
        for (const s of [-1, 1]) b.add(S.sphere(0.04, 6, 4), { color: tint ?? 0xe2552a }, { pos: [s * 0.13, 0.06, 0.08] });
      }));
      return rig;
    }
    case 'bat': {
      const rig = base(0.3);
      rig.body.add(part((b) => b.add(S.blob(0.06, 1, 0.05, 11), { color: 0x3a2a30 }, { pos: [0, 0, 0], scale: [0.8, 1.2, 0.8] })));
      for (const s of [-1, 1]) {
        const w = part((b) => b.box(0.22, 0.01, 0.14, { color: 0x2a1a20, r: 0.004 }, { pos: [s * 0.11, 0, 0] }), [s * 0.03, 0.02, 0]);
        rig.body.add(w);
        rig.wings.push(w);
      }
      return rig;
    }
    case 'lizard': {
      const rig = base(0.25);
      rig.body.add(part((b) => {
        const c = tint ?? 0x7b9b45;
        b.box(0.2, 0.1, 0.42, { color: c, r: 0.045 }, { pos: [0, 0.12, 0] });
        b.box(0.15, 0.08, 0.18, { color: c, r: 0.04 }, { pos: [0, 0.15, 0.27] });
        b.add(S.sphere(0.025, 8, 6), { color: 0xffd84a }, { pos: [-0.045, 0.18, 0.34] });
        b.add(S.sphere(0.025, 8, 6), { color: 0xffd84a }, { pos: [0.045, 0.18, 0.34] });
        b.cyl(0.025, 0.42, { color: c, bevel: 0.02, radial: 6 }, { pos: [0, 0.11, -0.38], rot: [Math.PI / 2, 0, 0] });
        for (const x of [-0.11, 0.11]) for (const z of [-0.13, 0.18]) {
          b.box(0.07, 0.1, 0.07, { color: c, r: 0.025 }, { pos: [x, 0.06, z] });
        }
      }));
      return rig;
    }
  }
}

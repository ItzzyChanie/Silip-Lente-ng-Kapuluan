/**
 * Photo subjects: living things that aren't world pieces (animals, people)
 * register here so a photo of them gets their tags ("chicken", "carabao"...)
 * for photograph-objectives and challenges.
 */
import * as THREE from 'three';

export interface Subject {
  pos: THREE.Vector3;
  tags: string[];
  /** Hidden / paused subjects don't count. */
  active: () => boolean;
}

const subjects = new Set<Subject>();

export function registerSubject(s: Subject) {
  subjects.add(s);
  return () => subjects.delete(s);
}

/** Tags of active subjects inside a frustum (and within `far` of the camera). */
export function subjectTagsIn(frustum: THREE.Frustum, camPos: THREE.Vector3, far: number) {
  const tags = new Set<string>();
  for (const s of subjects) {
    if (!s.active() || s.pos.distanceTo(camPos) > far) continue;
    if (frustum.containsPoint(s.pos)) s.tags.forEach((t) => tags.add(t));
  }
  return [...tags];
}

/** Active subjects (for guidance: "where is a horse?"). */
export function activeSubjects() {
  return [...subjects].filter((s) => s.active());
}

/**
 * Interaction registry: things the player can use with E (posters, NPCs, doors…).
 * The InteractionSystem picks the nearest one in front of the camera.
 */
import * as THREE from 'three';
import { create } from 'zustand';

export interface Interactable {
  id: string;
  position: THREE.Vector3;
  radius: number;
  prompt: string;
  enabled?: () => boolean;
  onInteract: () => void;
}

const registry = new Map<string, Interactable>();

export function registerInteractable(i: Interactable) {
  registry.set(i.id, i);
  return () => {
    if (registry.get(i.id) === i) registry.delete(i.id);
  };
}

export function interactables() {
  return registry.values();
}

export const useInteract = create<{ prompt: string | null; targetId: string | null }>()(() => ({ prompt: null, targetId: null }));

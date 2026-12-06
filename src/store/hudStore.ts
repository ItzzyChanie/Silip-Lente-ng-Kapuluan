/**
 * HUD state: toast queue, floating world pop-ups, tutorial prompt, Tarsi hint
 * bubble and the emote wheel. Mutated from gameplay code via the helpers below.
 */
import { create } from 'zustand';
import type * as THREE from 'three';
import { input } from '@/engine/input';

export type ToastKind = 'info' | 'achievement' | 'unlock' | 'reward' | 'warning';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  text?: string;
}

export interface Popup {
  id: number;
  pos: [number, number, number];
  text: string;
  color: string;
}

interface HudState {
  toasts: Toast[];
  popups: Popup[];
  tutorial: { id: string; title: string; text: string; keys: string[] } | null;
  hint: { text: string; key: number } | null;
  emoteWheel: boolean;
  /** Highlighted wheel sector (-1 = none). */
  wheelSel: number;
  missionLog: boolean;
  /** Mission tracker expanded (all objectives) or folded to the current one. Phones start folded. */
  trackerOpen: boolean;
  /** Full-screen overlays that free the mouse without pausing: map, Gabay, and Tarsi's hint shop. */
  overlay: null | 'map' | 'guide' | 'hint';
  /** Big title banner when entering a place. */
  banner: { title: string; sub: string; key: number } | null;
}

export const useHud = create<HudState>()(() => ({
  toasts: [],
  popups: [],
  tutorial: null,
  hint: null,
  emoteWheel: false,
  wheelSel: -1,
  missionLog: false,
  trackerOpen: !input.touch,
  overlay: null,
  banner: null,
}));

let nextId = 1;

export function toast(kind: ToastKind, title: string, text?: string) {
  const t: Toast = { id: nextId++, kind, title, text };
  useHud.setState((s) => ({ toasts: [...s.toasts.slice(-3), t] }));
  window.setTimeout(() => useHud.setState((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3800);
}

export function popup(pos: THREE.Vector3 | [number, number, number], text: string, color = '#ffc93c') {
  const p: Popup = { id: nextId++, pos: Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z], text, color };
  useHud.setState((s) => ({ popups: [...s.popups.slice(-8), p] }));
  window.setTimeout(() => useHud.setState((s) => ({ popups: s.popups.filter((x) => x.id !== p.id) })), 1600);
}

export function showHint(text: string) {
  useHud.setState({ hint: { text, key: nextId++ } });
}

export function hideHint() {
  useHud.setState({ hint: null });
}

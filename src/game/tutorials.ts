/**
 * First-time tutorial prompts. Each shows once per save the first time its
 * mechanic appears, then is remembered in `save.tutorialsSeen`.
 */
import { useHud } from '@/store/hudStore';
import { activeSave, useSave } from '@/store/saveStore';
import { useSettings } from '@/store/settingsStore';
import { sfx } from '@/audio/sfx';

export const TUTORIALS = {
  move: { title: 'Lakad-lakad muna!', text: 'Gumalaw gamit ang WASD. Shift para tumakbo, Space para tumalon.', keys: ['W', 'A', 'S', 'D', 'Space'] },
  talk: { title: 'Kausapin sila!', text: 'Lumapit sa tao at pindutin ang E para makipag-usap.', keys: ['E'] },
  view: { title: 'Ibang anggulo', text: 'Pindutin ang V para lumipat sa first / third person.', keys: ['V'] },
  camera: { title: 'Ang kamera ni Lola', text: 'Hold Right Click para itaas ang kamera.', keys: ['Right Click'] },
  snap: { title: 'Kuha!', text: 'Left Click para kumuha ng litrato. Lahat ng nasa frame ay magiging bahagi ng litrato!', keys: ['Left Click'] },
  hold: { title: 'Hawakan ang litrato', text: 'Pindutin ang 1 (o i-scroll) para hawakan ang litrato mo.', keys: ['1', 'Wheel'] },
  place: { title: 'I-align at ilagay', text: 'Itapat ang litrato sa mundo, tapos Left Click para maging totoo ito!', keys: ['Left Click'] },
  undo: { title: 'Nagkamali? Okay lang!', text: 'Pindutin ang R para ibalik ang huling inilagay mong litrato.', keys: ['R'] },
  hint: { title: 'Gabay ni Tarsi', text: 'Na-stuck? Pindutin ang T para buksan ang hint shop. Bumili ng basic hint sa 1 Liwanag o advanced na gabay sa 5 Liwanag. H para sa Gabay, M para sa mapa.', keys: ['T', 'H', 'M'] },
  emote: { title: 'Pakitang-gilas', text: 'Hold G para sa emote wheel. Igalaw ang mouse at bitawan para pumili.', keys: ['G'] },
} as const;

export type TutorialId = keyof typeof TUTORIALS;

const seenThisSession = new Set<string>();
let hideTimer = 0;

/** Show every tutorial again (Settings → Reset tutorials). */
export function resetTutorials() {
  seenThisSession.clear();
  useSave.getState().update(() => ({ tutorialsSeen: [] }));
}

/** Show a tutorial if this save hasn't seen it yet. */
export function tutorial(id: TutorialId) {
  if (!useSettings.getState().tutorials) return;
  const save = activeSave();
  if (seenThisSession.has(id) || save?.tutorialsSeen.includes(id)) return;
  seenThisSession.add(id);
  useSave.getState().update((s) => ({ tutorialsSeen: [...s.tutorialsSeen, id] }));
  const t = TUTORIALS[id];
  useHud.setState({ tutorial: { id, title: t.title, text: t.text, keys: [...t.keys] } });
  sfx.select();
  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => dismissTutorial(id), 7000);
}

/** Hide the tutorial (e.g. the player just did the thing). */
export function dismissTutorial(id: TutorialId) {
  if (useHud.getState().tutorial?.id === id) useHud.setState({ tutorial: null });
}

export function resetTutorialSession() {
  seenThisSession.clear();
}

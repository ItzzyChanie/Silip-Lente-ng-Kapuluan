/**
 * Lola's Workshop: the camera skill tree, bought with Liwanag fragments.
 * Three branches (Lens / Film / Body); each skill may require the one above it.
 * Gameplay code reads the effects through the helpers at the bottom.
 */
import { LENSES, ZOOM_MAX, ZOOM_MIN, type LensDef, type LensId } from '@/photo/lenses';
import { activeSave, useSave, type SaveData } from '@/store/saveStore';
import { emit } from './progressEvents';

export type SkillBranch = 'lens' | 'film' | 'body';
export type SkillId = 'lens-zoom1' | 'lens-wide' | 'lens-zoom2' | 'film-1' | 'film-2' | 'film-refill' | 'body-steady' | 'body-ghost' | 'body-slowmo';

export interface SkillDef {
  id: SkillId;
  branch: SkillBranch;
  name: string;
  desc: string;
  cost: number;
  requires?: SkillId;
  icon: string;
}

export const BRANCHES: { id: SkillBranch; name: string; color: string }[] = [
  { id: 'lens', name: 'Lente', color: '#2f6fdb' },
  { id: 'film', name: 'Film', color: '#ff8a3d' },
  { id: 'body', name: 'Katawan ng Kamera', color: '#7cc04b' },
];

export const SKILLS: SkillDef[] = [
  { id: 'lens-zoom1', branch: 'lens', name: 'Mas Malayong Zoom', desc: 'Zoom lens range 0.4× – 3.5×.', cost: 1, icon: '🔭' },
  { id: 'lens-wide', branch: 'lens', name: 'Mas Malapad', desc: 'Wide lens +12° view, longer Panorama strip.', cost: 1, requires: 'lens-zoom1', icon: '🌄' },
  { id: 'lens-zoom2', branch: 'lens', name: 'Super Zoom', desc: 'Zoom lens range 0.33× – 4×.', cost: 2, requires: 'lens-wide', icon: '🔍' },
  { id: 'film-1', branch: 'film', name: 'Dagdag na Rolyo', desc: '+1 film in every level.', cost: 1, icon: '🎞️' },
  { id: 'film-2', branch: 'film', name: 'Mahabang Rolyo', desc: 'Another +1 film in every level.', cost: 2, requires: 'film-1', icon: '📼' },
  { id: 'film-refill', branch: 'film', name: 'Suwerte sa Film', desc: '25% chance a shot uses no film.', cost: 2, requires: 'film-2', icon: '🍀' },
  { id: 'body-steady', branch: 'body', name: 'Matatag na Kamay', desc: 'Steadier aim: finer mouse movement while the camera is raised.', cost: 1, icon: '🤲' },
  { id: 'body-ghost', branch: 'body', name: 'Multo ng Litrato', desc: 'Ghost preview: see where a held photo will appear before placing it.', cost: 1, requires: 'body-steady', icon: '👻' },
  { id: 'body-slowmo', branch: 'body', name: 'Slow-mo Snap', desc: 'The world slows down while the camera is raised.', cost: 2, requires: 'body-ghost', icon: '⏳' },
];

export const SKILL_BY_ID = new Map(SKILLS.map((s) => [s.id, s]));

export function hasSkillIn(save: SaveData | null, id: SkillId) {
  return !!save?.skills.includes(id);
}

export function hasSkill(id: SkillId) {
  return hasSkillIn(activeSave(), id);
}

export function skillBlocker(save: SaveData | null, s: SkillDef): string | null {
  if (!save) return 'No save loaded.';
  if (save.skills.includes(s.id)) return 'Learned';
  if (s.requires && !save.skills.includes(s.requires)) return `Requires: ${SKILL_BY_ID.get(s.requires)!.name}`;
  if (save.liwanag < s.cost) return `Need ${s.cost - save.liwanag} more Liwanag`;
  return null;
}

export function learnSkill(id: SkillId): boolean {
  const s = SKILL_BY_ID.get(id);
  const save = activeSave();
  if (!s || skillBlocker(save, s)) return false;
  useSave.getState().update((sv) => ({ liwanag: sv.liwanag - s.cost, skills: [...sv.skills, s.id] }));
  emit({ type: 'shop', action: 'skill', id: s.id });
  return true;
}

// ---- Effects -------------------------------------------------------------

/** Lens parameters with skill upgrades applied. */
export function lensDef(id: LensId): LensDef {
  const L = LENSES[id];
  if (!hasSkill('lens-wide')) return L;
  if (id === 'wide') return { ...L, vFov: L.vFov + 12 };
  if (id === 'panorama') return { ...L, aspect: 3.8 };
  return L;
}

export function zoomRange(): [number, number] {
  if (hasSkill('lens-zoom2')) return [1 / 3, 4];
  if (hasSkill('lens-zoom1')) return [0.4, 3.5];
  return [ZOOM_MIN, ZOOM_MAX];
}

export function filmBonus(): number {
  return (hasSkill('film-1') ? 1 : 0) + (hasSkill('film-2') ? 1 : 0);
}

export const FILM_REFUND_CHANCE = 0.25;
export const STEADY_FACTOR = 0.55;
export const SLOWMO_SCALE = 0.4;

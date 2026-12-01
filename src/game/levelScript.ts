/**
 * Small scripting layer for levels: named flags (tide is low, Nuno gave
 * permission...), removing scripted pieces from the world (the Kapre's roots
 * pull back) and hooks a level runs when an objective is completed.
 * Flags and removals reset when the level starts or restarts.
 */
import { create } from 'zustand';
import { world } from '@/engine/world';
import { session } from '@/photo/session';
import { emit } from './progressEvents';

interface FlagState {
  flags: string[];
}

export const useLevelFlags = create<FlagState>()(() => ({ flags: [] }));

export function hasFlag(f: string) {
  return useLevelFlags.getState().flags.includes(f);
}

export function setFlag(f: string, on = true) {
  const flags = useLevelFlags.getState().flags;
  if (on === flags.includes(f)) return;
  useLevelFlags.setState({ flags: on ? [...flags, f] : flags.filter((x) => x !== f) });
  emit({ type: 'flag', flag: f, on });
}

export function resetLevelScript() {
  useLevelFlags.setState({ flags: [] });
  session.removedTags.clear();
}

/** Remove every world piece with this tag (kept removed through undo). */
export function removeTag(tag: string) {
  session.removedTags.add(tag);
  const keep = world.pieces.filter((p) => !p.tags.includes(tag));
  if (keep.length !== world.pieces.length) world.setPieces(keep);
}

/** Pieces of an undo snapshot, minus anything a script has removed since. */
export function withoutRemoved<T extends { tags: string[] }>(pieces: T[]) {
  if (!session.removedTags.size) return pieces;
  return pieces.filter((p) => !p.tags.some((t) => session.removedTags.has(t)));
}

/**
 * Bottom HUD: photo inventory slots (1–5), film counter, lens indicator and
 * an undo hint. Also the context-sensitive crosshair.
 */
import { motion } from 'framer-motion';
import { Aperture, Film, Hand, RotateCcw } from 'lucide-react';
import { useInteract } from '@/engine/interact';
import { usePhotoUI, MAX_SLOTS } from '@/store/photoStore';
import { LENSES } from '@/photo/lenses';
import { useGame } from '@/store/gameStore';
import { input } from '@/engine/input';
import type { Action } from '@/engine/bindings';

/** Touch: tapping a HUD chip performs its action. */
const tapProps = (a: Action) =>
  input.touch
    ? {
        style: { pointerEvents: 'auto' as const, touchAction: 'none' as const },
        onPointerDown: (e: React.PointerEvent) => {
          e.stopPropagation();
          input.tapAction(a);
        },
      }
    : {};

export function PhotoBar() {
  const doubleFirst = usePhotoUI((s) => s.doubleFirst);
  const slots = usePhotoUI((s) => s.slots);
  const selected = usePhotoUI((s) => s.selected);
  const film = usePhotoUI((s) => s.film);
  const unlimited = usePhotoUI((s) => s.unlimitedFilm);
  const lens = usePhotoUI((s) => s.lens);
  const canUndo = usePhotoUI((s) => s.canUndo);
  const L = LENSES[lens];
  const unlocked = usePhotoUI((s) => s.unlockedLenses.length);

  return (
    <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-end gap-3">
      <div className="flex flex-col items-center gap-1 rounded-2xl border-4 border-ink/80 bg-capiz/95 px-3 py-1.5 shadow-chunky" {...(unlocked > 1 ? tapProps('lens') : {})}>
        <span className="flex items-center gap-1 font-display text-lg font-extrabold leading-none">
          <Film className="h-5 w-5 text-jeep-red" />
          {unlimited ? '∞' : film}
        </span>
        <span className="flex items-center gap-1 text-[11px] font-bold leading-none" style={{ color: '#5e3a24' }}>
          <Aperture className="h-3.5 w-3.5" style={{ color: L.color }} />
          {L.name}
          {unlocked > 1 && !input.touch && <span className="ml-0.5 rounded bg-ink/10 px-1">C</span>}
        </span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: MAX_SLOTS }, (_, i) => {
          const meta = slots[i];
          const active = selected === i;
          return (
            <motion.div
              key={meta?.id ?? `empty-${i}`}
              className={`relative h-14 w-[4.6rem] overflow-hidden rounded-xl border-4 shadow-chunky ${
                active ? 'border-jeep-yellow' : 'border-ink/80'
              } ${meta ? 'bg-capiz' : 'bg-ink/30'}`}
              initial={meta ? { y: 30, scale: 0.6 } : false}
              animate={{ y: active ? -10 : 0, scale: active ? 1.1 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              {...tapProps(`slot${i + 1}` as Action)}
            >
              {meta && <img src={meta.thumb} className="h-full w-full object-cover" draggable={false} />}
              {meta?.source === 'lola' && (
                <span className="absolute right-0.5 top-0.5 rounded bg-narra px-1 text-[9px] font-bold text-white">LOLA</span>
              )}
              {meta && meta.lens !== 'standard' && meta.source === 'camera' && (
                <span className="absolute left-0.5 top-0.5 rounded px-1 text-[9px] font-bold text-ink" style={{ background: LENSES[meta.lens].color }}>
                  {LENSES[meta.lens].name.slice(0, 4).toUpperCase()}
                </span>
              )}
              {meta?.source === 'double' && (
                <span className="absolute right-0.5 top-0.5 rounded bg-[#ff7aa8] px-1 text-[9px] font-bold text-white">2×</span>
              )}
              {meta && meta.id === doubleFirst && (
                <span className="absolute inset-x-0 bottom-0 bg-[#ff7aa8]/90 text-center text-[9px] font-extrabold text-white">1ST EXPOSURE</span>
              )}
              {meta?.source === 'poster' && (
                <span className="absolute right-0.5 top-0.5 rounded bg-jeep-blue px-1 text-[9px] font-bold text-white">POSTER</span>
              )}
              <span className="absolute bottom-0 left-0 rounded-tr-lg bg-ink/80 px-1.5 font-display text-xs font-bold text-white">{i + 1}</span>
            </motion.div>
          );
        })}
      </div>
      {!input.touch && (
        <div
          className={`flex items-center gap-1 rounded-2xl border-4 border-ink/80 px-2.5 py-2 font-display text-sm font-bold shadow-chunky ${
            canUndo ? 'bg-white' : 'bg-white/50 text-ink/40'
          }`}
        >
          <RotateCcw className="h-4 w-4" /> R
        </div>
      )}
    </div>
  );
}

/** Context crosshair: dot normally, a hand ring when something can be used. */
export function Crosshair() {
  const mode = usePhotoUI((s) => s.mode);
  const cam = useGame((s) => s.cameraMode);
  const locked = useGame((s) => s.locked);
  const target = useInteract((s) => s.targetId);
  if (!locked || mode !== 'idle') return null;
  if (target) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-jeep-yellow/80 shadow-[0_0_0_2px_rgba(42,31,26,0.7)]">
        <Hand className="h-5 w-5 text-ink" />
      </div>
    );
  }
  if (cam !== 'first') return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_2px_rgba(42,31,26,0.7)]" />
  );
}

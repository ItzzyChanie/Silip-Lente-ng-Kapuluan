/**
 * Photo FX overlays:
 *  - HeldPhoto: the selected photo, semi-transparent and perfectly aligned with
 *    the world so the player can line it up before placing.
 *  - PlaceFx:   on placement the photo snaps opaque then dissolves with a ripple
 *               while the real geometry appears behind it.
 *  - FlashFx:   white shutter flash.
 *  - PrintFx:   the freshly printed photo developing and flying to the inventory.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { gapAssist } from '@/game/gaps';
import { usePhotoUI } from '@/store/photoStore';
import { useSettings } from '@/store/settingsStore';
import { frameStyle } from './Viewfinder';

/** Gap assist: the frame turns green when the held photo lines up with its missing piece. */
function AlignRing() {
  const ring = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const on = !!gapAssist.gap;
      if (ring.current) {
        ring.current.style.display = on ? 'block' : 'none';
        ring.current.style.boxShadow = gapAssist.ready ? 'inset 0 0 0 6px #3ad16a, 0 0 24px #3ad16a' : 'inset 0 0 0 3px rgba(255,201,60,0.9)';
      }
      if (tag.current) {
        tag.current.style.display = on ? 'block' : 'none';
        tag.current.textContent = gapAssist.ready ? 'Tugma! I-click para ilagay' : `Lapitan ang tamang puwesto · ${gapAssist.dist.toFixed(1)} m · ${Math.round(gapAssist.angle)}°`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <>
      <div ref={ring} className="absolute inset-0 rounded-sm" style={{ display: 'none' }} />
      <div ref={tag} className="absolute inset-x-0 top-2 text-center font-display text-sm font-extrabold text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.8)]" style={{ display: 'none' }} />
    </>
  );
}

export function HeldPhoto() {
  const mode = usePhotoUI((s) => s.mode);
  const selected = usePhotoUI((s) => s.selected);
  const slots = usePhotoUI((s) => s.slots);
  const frame = usePhotoUI((s) => s.frame);
  const meta = selected !== null ? slots[selected] : null;
  return (
    <AnimatePresence>
      {mode === 'hold' && meta && (
        <motion.div
          key={meta.id}
          className="pointer-events-none absolute z-10 overflow-hidden rounded-sm"
          style={frameStyle(frame.hw, frame.hh)}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          <img src={meta.thumb} className="h-full w-full object-fill opacity-[0.58]" draggable={false} />
          <div className="absolute inset-0 rounded-sm ring-2 ring-white/70" />
          <AlignRing />
          <div className="absolute inset-x-0 bottom-2 text-center font-display text-sm font-bold text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.7)]">
            Left Click: ilagay · Q: itago · R: undo
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PlaceFx() {
  const fx = usePhotoUI((s) => s.placeFx);
  const frame = usePhotoUI((s) => s.frame);
  const reduce = useSettings((s) => s.reduceMotion);
  return (
    <AnimatePresence>
      {fx && (
        <motion.div
          key={fx.key}
          className="pointer-events-none absolute z-10"
          style={frameStyle(frame.hw, frame.hh)}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeIn' }}
          onAnimationComplete={() => {
            if (usePhotoUI.getState().placeFx?.key === fx.key) usePhotoUI.setState({ placeFx: null });
          }}
        >
          <motion.img
            src={fx.meta.thumb}
            className="h-full w-full object-fill"
            draggable={false}
            initial={{ scale: 1, filter: 'brightness(1.6) saturate(1.3)' }}
            animate={reduce ? {} : { scale: 1.08, filter: 'brightness(1) saturate(1)' }}
            transition={{ duration: 0.9 }}
            style={{
              maskImage: 'radial-gradient(circle at 50% 50%, transparent 0%, black 60%)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 0%, black 60%)',
            }}
          />
          {/* shimmering ripple rings */}
          {!reduce &&
            [0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2 rounded-full border-4 border-white/80"
                style={{ boxShadow: '0 0 24px 6px rgba(255,236,170,0.7)' }}
                initial={{ width: 0, height: 0, x: '-50%', y: '-50%', opacity: 0.9 }}
                animate={{ width: '160%', height: '160%', opacity: 0 }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: 'easeOut' }}
              />
            ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function FlashFx() {
  const key = usePhotoUI((s) => s.flashKey);
  return (
    <AnimatePresence>
      {key > 0 && (
        <motion.div
          key={key}
          className="pointer-events-none absolute inset-0 z-30 bg-white"
          initial={{ opacity: 0.95 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  );
}

export function PrintFx() {
  const print = usePhotoUI((s) => s.print);
  return (
    <AnimatePresence>
      {print && (
        <motion.div
          key={print.key}
          className="pointer-events-none absolute left-0 right-0 top-[8%] z-20 mx-auto w-[min(30vw,280px)] rounded-md bg-capiz p-2 pb-7 shadow-chunky"
          initial={{ y: -260, rotate: -6, opacity: 0 }}
          animate={{ y: [-260, 0, 0, 520], rotate: [-6, 3, 3, -12], opacity: [0, 1, 1, 0], scale: [1, 1, 1, 0.35] }}
          transition={{ duration: 2.0, times: [0, 0.25, 0.7, 1], ease: 'easeInOut' }}
          onAnimationComplete={() => {
            if (usePhotoUI.getState().print?.key === print.key) usePhotoUI.setState({ print: null });
          }}
        >
          <motion.img
            src={print.meta.thumb}
            className="w-full rounded-sm"
            draggable={false}
            initial={{ filter: 'brightness(3) contrast(0.3) sepia(0.6)' }}
            animate={{ filter: 'brightness(1) contrast(1) sepia(0)' }}
            transition={{ duration: 1.1, delay: 0.3 }}
          />
          <p className="absolute bottom-1 left-0 right-0 text-center font-display text-sm font-bold text-narra">Kuha!</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PhotoToast() {
  const toast = usePhotoUI((s) => s.toast);
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.key}
          className="pointer-events-none absolute right-4 top-16 z-30 max-w-xs rounded-2xl border-4 border-ink/80 bg-jeep-yellow px-4 py-2 font-display font-bold shadow-chunky"
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 60, opacity: 0 }}
          onAnimationComplete={() => {
            window.setTimeout(() => {
              if (usePhotoUI.getState().toast?.key === toast.key) usePhotoUI.setState({ toast: null });
            }, 2200);
          }}
        >
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

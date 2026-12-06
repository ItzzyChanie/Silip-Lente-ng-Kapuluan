/**
 * Viewfinder overlay while the camera is raised: framed area (outside darkened),
 * rule-of-thirds grid, corner brackets, focus box and lens/film info.
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Aperture, BatteryFull, Film } from 'lucide-react';
import { usePhotoUI } from '@/store/photoStore';
import { LENSES } from '@/photo/lenses';
import { input } from '@/engine/input';
import { useSave } from '@/store/saveStore';

export function frameStyle(hw: number, hh: number) {
  return {
    left: `${(0.5 - hw / 2) * 100}%`,
    top: `${(0.5 - hh / 2) * 100}%`,
    width: `${hw * 100}%`,
    height: `${hh * 100}%`,
  };
}

export function Viewfinder() {
  const mode = usePhotoUI((s) => s.mode);
  const frame = usePhotoUI((s) => s.frame);
  const lens = usePhotoUI((s) => s.lens);
  const film = usePhotoUI((s) => s.film);
  const unlimited = usePhotoUI((s) => s.unlimitedFilm);
  const zoom = usePhotoUI((s) => s.zoom);
  const slowmo = useSave((s) => !!(s.active !== null && s.slots[s.active]?.skills.includes('body-slowmo')));
  const fogUntil = usePhotoUI((s) => s.fogUntil);
  const [, tick] = useState(0);
  const fogLeft = Math.max(0, Math.ceil((fogUntil - performance.now()) / 1000));
  useEffect(() => {
    if (fogLeft <= 0) return;
    const t = window.setTimeout(() => tick((n) => n + 1), 500);
    return () => window.clearTimeout(t);
  });
  if (mode !== 'aim') return null;
  const L = LENSES[lens];
  const corner = 'absolute h-8 w-8 border-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]';

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-10"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.15 }}
    >
      <div className="absolute rounded-md" style={{ ...frameStyle(frame.hw, frame.hh), boxShadow: '0 0 0 9999px rgba(20,14,10,0.45)' }}>
        {fogLeft > 0 && (
          <div className="absolute inset-0 flex items-center justify-center rounded-md bg-[radial-gradient(circle,rgba(235,240,245,0.75),rgba(200,210,220,0.95))] backdrop-blur-md">
            <span className="rounded-xl bg-white/70 px-3 py-1 text-center font-display text-lg font-extrabold text-ink">
              🍄 Malabo ang lente… {fogLeft}s
            </span>
          </div>
        )}
        {/* thirds grid */}
        <div className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
        <div className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
        <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
        <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
        {/* corners */}
        <div className={`${corner} left-2 top-2 border-l-4 border-t-4 rounded-tl-lg`} />
        <div className={`${corner} right-2 top-2 border-r-4 border-t-4 rounded-tr-lg`} />
        <div className={`${corner} bottom-2 left-2 border-b-4 border-l-4 rounded-bl-lg`} />
        <div className={`${corner} bottom-2 right-2 border-b-4 border-r-4 rounded-br-lg`} />
        {/* focus box */}
        <div className="absolute left-1/2 top-1/2 h-10 w-14 -translate-x-1/2 -translate-y-1/2 rounded border-2 border-jeep-yellow/90" />
        {/* info strip */}
        <div className="absolute -bottom-9 left-0 right-0 flex items-center justify-between font-display text-sm font-bold text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
          <span className="flex items-center gap-1.5">
            <Aperture className="h-4 w-4" style={{ color: L.color }} /> {L.name} · f/2.8 · 1/125
            {lens === 'zoom' && <span className="ml-1 rounded-full bg-jeep-blue px-2">{zoom.toFixed(2)}× · {input.touch ? '+ / −' : 'scroll'}</span>}
          </span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Film className="h-4 w-4" /> {unlimited ? '∞' : film}
            </span>
            <BatteryFull className="h-5 w-5 text-rice" />
          </span>
        </div>
        <div className="absolute -top-8 left-0 flex items-center gap-2 font-display text-sm font-bold text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-jeep-red" /> SILIP
          {slowmo && <span className="rounded-full bg-[#9fe8ff] px-2 text-xs text-ink drop-shadow-none">⏳ SLOW-MO</span>}
        </div>
      </div>
    </motion.div>
  );
}

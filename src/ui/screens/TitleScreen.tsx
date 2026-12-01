/** Animated title over the 3D plaza flyover: logo, banderitas, "Press any key". */
import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import { useEffect } from 'react';
import { useGame } from '@/store/gameStore';
import { unlockAudio, sfx } from '@/audio/sfx';
import { Banderitas } from '../kit';
import { STR } from '@/i18n/strings';

export function TitleScreen() {
  useEffect(() => {
    const go = (e?: Event) => {
      if (e && (e.target as HTMLElement | null)?.closest?.('[data-howto]')) return;
      unlockAudio();
      sfx.shutter();
      useGame.getState().go('menu');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Backquote' || e.repeat) return;
      go();
    };
    const t = window.setTimeout(() => {
      window.addEventListener('keydown', onKey);
      window.addEventListener('pointerdown', go);
    }, 400);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', go);
    };
  }, []);

  return (
    <motion.div className="absolute inset-0 z-30 flex flex-col items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Banderitas count={22} className="absolute inset-x-4 top-0" />
      <motion.div initial={{ y: -40, scale: 0.8 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.2 }} className="flex flex-col items-center">
        <motion.div
          className="mb-2 flex h-24 w-24 items-center justify-center rounded-[2rem] border-[6px] border-ink bg-jeep-red shadow-chunky"
          animate={{ rotate: [-4, 4, -4] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Camera className="h-14 w-14 text-jeep-yellow" strokeWidth={2.5} />
        </motion.div>
        <h1 className="font-display text-[clamp(4rem,14vw,10rem)] font-extrabold leading-none tracking-wider text-jeep-yellow [-webkit-text-stroke:6px_#2a1f1a] [paint-order:stroke_fill] drop-shadow-[0_8px_0_#2a1f1a]">
          {STR.gameTitle}
        </h1>
        <p className="mt-1 rounded-full border-4 border-ink bg-jeep-blue px-6 py-1 font-display text-2xl font-bold text-white shadow-chunky">{STR.gameSubtitle}</p>
      </motion.div>
      <motion.p
        className="absolute bottom-[12%] font-display text-2xl font-bold text-white drop-shadow-[0_3px_0_#2a1f1a]"
        animate={{ opacity: [0.35, 1, 0.35], scale: [1, 1.05, 1] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        {STR.pressAnyKey}
      </motion.p>
      <button
        data-howto
        className="btn btn-primary absolute bottom-[4.5%] z-10 flex items-center gap-2 text-lg"
        onClick={() => {
          unlockAudio();
          sfx.select();
          useGame.getState().go('howto', 'title');
        }}
      >
        📖 Paano Maglaro? (How to Play)
      </button>
      <p className="absolute bottom-3 text-xs text-white/80 drop-shadow">{STR.titleFooter}</p>
    </motion.div>
  );
}

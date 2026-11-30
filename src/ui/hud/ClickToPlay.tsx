/**
 * Shown whenever the pointer is not locked: the "Click to play" prompt with the
 * control list and a rotating Taglish tip.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { MousePointerClick } from 'lucide-react';
import { useMemo } from 'react';
import { input } from '@/engine/input';
import { unlockAudio } from '@/audio/sfx';
import { useGame } from '@/store/gameStore';
import { STR } from '@/i18n/strings';

export function ClickToPlay() {
  const locked = useGame((s) => s.locked);
  const devPanel = useGame((s) => s.devPanel);
  const lockError = useGame((s) => s.lockError);
  const tip = useMemo(() => STR.tips[Math.floor(Math.random() * STR.tips.length)], [locked]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = !locked && !devPanel;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="ctp"
          className="absolute inset-0 z-20 flex items-center justify-center bg-ink/30 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            unlockAudio();
            input.requestLock();
          }}
        >
          <motion.div
            className="card relative w-[min(92vw,460px)] overflow-hidden p-7 pt-9 text-center"
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          >
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3" />
            <h1 className="font-display text-5xl font-extrabold leading-none tracking-wide text-jeep-red drop-shadow-[0_3px_0_#2a1f1a]">
              {STR.gameTitle}
            </h1>
            <p className="font-display text-lg font-semibold text-narra">{STR.gameSubtitle}</p>
            <button className="btn btn-primary mt-5 inline-flex items-center gap-2 text-2xl" autoFocus>
              <MousePointerClick className="h-6 w-6" /> {STR.clickToPlay}
            </button>
            {lockError && <p className="mt-2 text-sm font-bold text-jeep-red">{lockError}</p>}
            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-left text-sm">
              {STR.controlList.map(([k, label]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="keycap">{k}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-2xl bg-jeep-yellow/30 px-3 py-2 text-sm italic">{tip}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

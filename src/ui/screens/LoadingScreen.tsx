/** Loading screen: Tarsi hopping, a jeepney-striped progress bar and Taglish tips. */
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useGame } from '@/store/gameStore';
import { getLevel } from '@/levels/registry';
import { TarsiIcon } from '../Tarsi';
import { Banderitas } from '../kit';
import { STR } from '@/i18n/strings';

const MIN_MS = 1800;

export function LoadingScreen() {
  const levelId = useGame((s) => s.levelId);
  const [p, setP] = useState(0);
  const tip = useMemo(() => STR.tips[Math.floor(Math.random() * STR.tips.length)], []);

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    let done = 0;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / MIN_MS);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(tick);
      else
        done = window.setTimeout(() => {
          // Only enter the game if nothing else navigated away meanwhile.
          if (useGame.getState().screen === 'loading') useGame.getState().go('game');
        }, 150);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, []);

  return (
    <motion.div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#ffd59a] via-[#ffb27a] to-[#ff8a5c]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.5 } }}>
      <Banderitas count={24} className="absolute inset-x-4 top-0" />
      <TarsiIcon size={150} />
      <p className="mt-3 font-display text-3xl font-extrabold text-ink">{getLevel(levelId).name}</p>
      <div className="mt-4 h-6 w-[min(80vw,420px)] overflow-hidden rounded-full border-4 border-ink bg-white/70">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(4, p * 100)}%`, background: 'linear-gradient(to bottom, #e23b3b 0 33%, #ffc93c 33% 66%, #2f6fdb 66% 100%)' }}
        />
      </div>
      <p className="mt-2 font-display font-bold text-ink/70">{STR.loading.messages[Math.min(STR.loading.messages.length - 1, Math.floor(p * STR.loading.messages.length))]}</p>
      <p className="mt-8 max-w-md rounded-2xl border-4 border-ink/70 bg-capiz/90 px-4 py-2 text-center italic shadow-chunky">{tip}</p>
    </motion.div>
  );
}

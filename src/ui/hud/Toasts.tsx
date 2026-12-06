/** Top-right toast stack: achievements, unlocks, rewards, warnings. */
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Gift, Info, Trophy, Unlock } from 'lucide-react';
import { useHud, type ToastKind } from '@/store/hudStore';
import { input } from '@/engine/input';

const STYLE: Record<ToastKind, { bg: string; icon: React.ReactNode }> = {
  info: { bg: 'bg-white', icon: <Info className="h-6 w-6 text-jeep-blue" /> },
  achievement: { bg: 'bg-jeep-yellow', icon: <Trophy className="h-6 w-6 text-jeep-red" /> },
  unlock: { bg: 'bg-[#b8f0d0]', icon: <Unlock className="h-6 w-6 text-jeep-green" /> },
  reward: { bg: 'bg-[#ffe1b8]', icon: <Gift className="h-6 w-6 text-sunset" /> },
  warning: { bg: 'bg-[#ffd6d6]', icon: <AlertTriangle className="h-6 w-6 text-jeep-red" /> },
};

export function Toasts() {
  const toasts = useHud((s) => s.toasts);
  return (
    <div className="pointer-events-none absolute right-4 top-14 z-30 flex w-80 flex-col items-end gap-2" style={input.touch ? { right: 120 } : undefined}>
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            className={`flex w-full items-center gap-3 rounded-2xl border-4 border-ink/80 px-3 py-2 shadow-chunky ${STYLE[t.kind].bg}`}
            initial={{ x: 80, opacity: 0, scale: 0.9 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          >
            <motion.span initial={{ rotate: -30, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}>
              {STYLE[t.kind].icon}
            </motion.span>
            <span className="flex-1">
              <span className="block font-display font-extrabold leading-tight">{t.title}</span>
              {t.text && <span className="block text-xs leading-snug">{t.text}</span>}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

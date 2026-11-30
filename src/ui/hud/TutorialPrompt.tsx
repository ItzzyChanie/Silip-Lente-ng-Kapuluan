/** First-time tutorial card (top-center, below the compass). */
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { useHud } from '@/store/hudStore';

export function TutorialPrompt() {
  const t = useHud((s) => s.tutorial);
  return (
    <AnimatePresence>
      {t && (
        <motion.div
          key={t.id}
          className="pointer-events-none absolute left-0 right-0 top-16 z-20 mx-auto w-[min(92vw,440px)]"
          initial={{ y: -30, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        >
          <div className="relative overflow-hidden rounded-2xl border-4 border-ink/80 bg-capiz/95 px-4 py-2.5 shadow-chunky">
            <div className="jeep-stripe absolute inset-y-0 left-0 w-2" />
            <p className="flex items-center gap-1.5 pl-2 font-display text-lg font-extrabold text-jeep-red">
              <Lightbulb className="h-5 w-5 text-jeep-yellow" fill="currentColor" /> {t.title}
            </p>
            <p className="pl-2 text-sm leading-snug">{t.text}</p>
            <div className="mt-1.5 flex flex-wrap gap-1 pl-2">
              {t.keys.map((k) => (
                <span key={k} className="keycap">
                  {k}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Tarsi hint bubble (bottom-left, with portrait). */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { hideHint, useHud } from '@/store/hudStore';
import { TarsiIcon } from '../Tarsi';

export function TarsiHint() {
  const hint = useHud((s) => s.hint);
  useEffect(() => {
    if (!hint) return;
    const t = window.setTimeout(hideHint, 8000);
    return () => window.clearTimeout(t);
  }, [hint]);
  return (
    <AnimatePresence>
      {hint && (
        <motion.div
          key={hint.key}
          className="pointer-events-none absolute bottom-24 left-3 z-20 flex max-w-sm items-end gap-1"
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          <TarsiIcon size={72} />
          <div className="relative mb-6 rounded-2xl border-4 border-ink/80 bg-white px-3 py-2 font-display text-sm font-bold leading-snug shadow-chunky">
            <span className="block text-xs text-narra">Tarsi</span>
            {hint.text}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** "[E] Kunin ang poster…" style interaction prompt under the crosshair. */
import { AnimatePresence, motion } from 'framer-motion';
import { useInteract } from '@/engine/interact';
import { useGame } from '@/store/gameStore';
import { useSettings } from '@/store/settingsStore';
import { codeLabel } from '@/engine/bindings';
import { input } from '@/engine/input';
import { Hand } from 'lucide-react';

export function InteractPrompt() {
  const prompt = useInteract((s) => s.prompt);
  const locked = useGame((s) => s.locked);
  const key = useSettings((s) => s.bindings.interact[0]);
  return (
    <AnimatePresence>
      {prompt && locked && (
        <motion.div
          key={prompt}
          className="pointer-events-none absolute left-0 right-0 top-[58%] z-20 mx-auto flex w-fit items-center gap-2 rounded-2xl border-4 border-ink/80 bg-capiz/95 px-3 py-1.5 font-display font-bold shadow-chunky"
          initial={{ y: 10, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 10, opacity: 0 }}
        >
          {input.touch ? <Hand className="h-5 w-5 text-jeep-blue" /> : <span className="keycap">{codeLabel(key ?? 'KeyE')}</span>}
          {prompt}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

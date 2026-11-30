/** Wallet chip (top-right): Piso and Liwanag, with a bump when they change. */
import { motion } from 'framer-motion';
import { Coins, Sparkles } from 'lucide-react';
import { useSave } from '@/store/saveStore';

export function Wallet() {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  if (!save) return null;
  return (
    <div className="pointer-events-none absolute right-3 top-3 z-20 flex gap-1.5">
      <motion.span key={`p${save.piso}`} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="flex items-center gap-1 rounded-full border-4 border-ink/80 bg-jeep-yellow px-2.5 font-display font-extrabold shadow-chunky">
        <Coins className="h-4 w-4 text-sunset" /> ₱{save.piso}
      </motion.span>
      <motion.span key={`l${save.liwanag}`} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="flex items-center gap-1 rounded-full border-4 border-ink/80 bg-[#bfefff] px-2.5 font-display font-extrabold shadow-chunky">
        <Sparkles className="h-4 w-4 text-jeep-blue" /> {save.liwanag}
      </motion.span>
    </div>
  );
}

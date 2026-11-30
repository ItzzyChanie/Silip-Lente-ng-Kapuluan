/** Credits: original project credits + the open-source tech that powers it. */
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useGame } from '@/store/gameStore';
import { Backdrop, MenuCard } from '../kit';
import { TarsiIcon } from '../Tarsi';
import { STR } from '@/i18n/strings';

export function Credits() {
  const go = useGame((s) => s.go);
  return (
    <Backdrop>
      <MenuCard title={STR.menu.credits} onBack={() => go('menu')}>
        <div className="flex flex-col items-center text-center">
          <TarsiIcon size={90} />
          <p className="mt-2 font-display text-2xl font-extrabold">SILIP: Lente ng Kapuluan</p>
          <p className="text-sm opacity-80">{STR.credits.tagline}</p>
          <div className="mt-4 w-full space-y-3 text-left">
            {STR.credits.sections.map((s) => (
              <motion.div key={s.title} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="rounded-2xl bg-ink/5 p-3">
                <p className="font-display font-bold text-jeep-red">{s.title}</p>
                <p className="text-sm">{s.body}</p>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1 font-display font-bold text-narra">
            {STR.credits.thanks} <Heart className="h-4 w-4 text-jeep-red" fill="currentColor" />
          </p>
        </div>
      </MenuCard>
    </Backdrop>
  );
}

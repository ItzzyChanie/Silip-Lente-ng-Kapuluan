/** Load Game: the three save slots with stats; load or delete. */
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useGame } from '@/store/gameStore';
import { useSave } from '@/store/saveStore';
import { Backdrop, MenuButton, MenuCard } from '../kit';
import { SlotCard, useSlots } from './SaveSlots';
import { startSave } from './MainMenu';
import { STR } from '@/i18n/strings';

export function LoadGame() {
  const go = useGame((s) => s.go);
  const slots = useSlots();
  const [del, setDel] = useState<number | null>(null);
  return (
    <Backdrop>
      <MenuCard title={STR.load.title} subtitle={STR.load.subtitle} onBack={() => go('menu')}>
        <div className="flex flex-col gap-2.5">
          {slots.map((s, i) => (
            <SlotCard key={i} index={i} save={s} actionLabel={s ? STR.load.load : '—'} onPick={() => s && startSave(i)} onDelete={() => setDel(i)} />
          ))}
        </div>
        {del !== null && (
          <motion.div className="mt-4 rounded-2xl border-4 border-jeep-red bg-jeep-red/10 p-3" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <p className="mb-2 font-display font-bold">{STR.load.deleteConfirm(del + 1)}</p>
            <div className="flex gap-2">
              <MenuButton
                variant="danger"
                label={STR.load.delete}
                onClick={() => {
                  useSave.getState().remove(del);
                  setDel(null);
                }}
              />
              <MenuButton label={STR.cancel} onClick={() => setDel(null)} />
            </div>
          </motion.div>
        )}
      </MenuCard>
    </Backdrop>
  );
}

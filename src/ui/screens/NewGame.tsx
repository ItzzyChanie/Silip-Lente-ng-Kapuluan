/** New Game: pick a save slot, then name + difficulty. */
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useGame } from '@/store/gameStore';
import { useSave } from '@/store/saveStore';
import { DIFFICULTIES, DIFFICULTY_ORDER, type DifficultyId } from '@/game/difficulty';
import { sfx } from '@/audio/sfx';
import { Backdrop, MenuButton, MenuCard } from '../kit';
import { SlotCard, useSlots } from './SaveSlots';
import { STR } from '@/i18n/strings';

export function NewGame() {
  const go = useGame((s) => s.go);
  const slots = useSlots();
  const [slot, setSlot] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [name, setName] = useState('Litratista');
  const [diff, setDiff] = useState<DifficultyId>('normal');

  const start = () => {
    if (slot === null) return;
    useSave.getState().create(slot, name.trim() || 'Litratista', diff);
    useGame.getState().startLevel('lobby');
  };

  return (
    <Backdrop>
      <AnimatePresence mode="wait">
        {slot === null ? (
          <MenuCard key="slots" title={STR.newGame.title} subtitle={STR.newGame.pickSlot} onBack={() => go('menu')}>
            <div className="flex flex-col gap-2.5">
              {slots.map((s, i) => (
                <SlotCard key={i} index={i} save={s} actionLabel={s ? STR.save.overwrite : STR.save.use} onPick={() => (s ? setConfirm(i) : setSlot(i))} />
              ))}
            </div>
            {confirm !== null && (
              <motion.div className="mt-4 rounded-2xl border-4 border-jeep-red bg-jeep-red/10 p-3" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <p className="mb-2 font-display font-bold">{STR.newGame.overwriteConfirm(confirm + 1)}</p>
                <div className="flex gap-2">
                  <MenuButton variant="danger" label={STR.save.overwrite} onClick={() => (setSlot(confirm), setConfirm(null))} />
                  <MenuButton label={STR.cancel} onClick={() => setConfirm(null)} />
                </div>
              </motion.div>
            )}
          </MenuCard>
        ) : (
          <MenuCard key="setup" title={STR.newGame.title} subtitle={STR.newGame.slotN(slot + 1)} onBack={() => setSlot(null)} width="w-[min(94vw,640px)]" dismissOnOutside={false}>
            <label className="mb-3 flex items-center gap-3">
              <span className="font-display font-bold">{STR.newGame.name}</span>
              <input
                data-nav
                value={name}
                maxLength={16}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 rounded-xl border-4 border-ink/70 bg-white px-3 py-1.5 font-display text-lg font-bold focus:outline-none focus:ring-4 focus:ring-jeep-blue"
              />
            </label>
            <p className="mb-1.5 font-display font-bold">{STR.newGame.difficulty}</p>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTY_ORDER.map((id) => {
                const d = DIFFICULTIES[id];
                const on = diff === id;
                return (
                  <button
                    key={id}
                    data-nav
                    onMouseEnter={(e) => e.currentTarget.focus()}
                    onClick={() => {
                      sfx.click();
                      setDiff(id);
                    }}
                    className={`relative rounded-2xl border-4 p-3 text-left transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue ${on ? 'scale-[1.02] border-ink bg-white shadow-chunky' : 'border-ink/30 bg-white/60'}`}
                  >
                    <span className="flex items-center gap-2 font-display text-xl font-extrabold" style={{ color: d.color }}>
                      {d.name}
                      <span className="rounded-full bg-ink/10 px-2 text-xs text-ink">{d.tagline}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-snug">{d.desc}</span>
                    {on && <Check className="absolute right-2 top-2 h-6 w-6 text-rice" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-center text-xs opacity-70">{STR.newGame.diffNote}</p>
            <div className="mt-4">
              <MenuButton variant="primary" label={STR.newGame.start} onClick={start} className="justify-center text-center text-2xl" />
            </div>
          </MenuCard>
        )}
      </AnimatePresence>
    </Backdrop>
  );
}

/**
 * The ending (after the Manila finale): Lola's album pages fill in one by one,
 * a short closing scene with Lola, Tarsi and Mang Kanor, then "Wakas" and a
 * ride back to Plaza Silip, where the game carries on.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Bus } from 'lucide-react';
import { useGame } from '@/store/gameStore';
import { useSave } from '@/store/saveStore';
import { ENDING_LINES, STORY_PAGES } from '@/game/story';
import { sfx } from '@/audio/sfx';
import { Backdrop, Banderitas, MenuButton, MenuCard } from '../kit';
import { TarsiIcon } from '../Tarsi';

type Phase = 'album' | 'talk' | 'end';

export function EndingScreen() {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const [phase, setPhase] = useState<Phase>('album');
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(0);

  // Album pages appear one after another.
  useEffect(() => {
    if (phase !== 'album' || shown >= STORY_PAGES.length) return;
    const t = window.setTimeout(() => {
      setShown((n) => n + 1);
      sfx.select();
    }, 550);
    return () => window.clearTimeout(t);
  }, [phase, shown]);

  const next = () => {
    sfx.click();
    if (phase === 'album') setPhase('talk');
    else if (phase === 'talk') {
      if (line < ENDING_LINES.length - 1) setLine((l) => l + 1);
      else {
        setPhase('end');
        sfx.place();
      }
    }
  };

  const home = () => {
    useSave.getState().update((s) => ({ stats: { ...s.stats, ending_seen: 1 } }));
    const g = useGame.getState();
    g.setResult(null);
    g.startLevel('lobby');
  };

  return (
    <Backdrop dim={0.5}>
      <MenuCard title={phase === 'end' ? 'Wakas' : 'Ang Album ni Lola'} subtitle={phase === 'end' ? 'Salamat sa paglalaro!' : save?.name} width="w-[min(96vw,820px)]">
        <AnimatePresence mode="wait">
          {phase === 'album' && (
            <motion.div key="album" exit={{ opacity: 0 }} className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-ending="album">
              {STORY_PAGES.map((p, i) => (
                <motion.div
                  key={p.levelId}
                  className="rounded-xl border-4 border-narra/40 bg-[#fff6e0] p-2"
                  initial={{ rotate: i % 2 ? 4 : -4, scale: 0.6, opacity: 0 }}
                  animate={i < shown ? { rotate: i % 2 ? 1.5 : -1.5, scale: 1, opacity: 1 } : { opacity: 0.15, scale: 0.9 }}
                >
                  <p className="flex items-center gap-1 font-display text-xs font-extrabold text-narra">
                    <BookOpen className="h-3 w-3" /> {p.title}
                  </p>
                  <p className="text-[11px] font-bold text-jeep-blue">{p.spirit}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
          {phase === 'talk' && (
            <motion.div key={`talk-${line}`} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-3 py-4" data-ending="talk">
              <TarsiIcon size={64} />
              <div className="flex-1 rounded-2xl border-4 border-ink/70 bg-white p-3">
                <p className="font-display font-extrabold text-jeep-red">{ENDING_LINES[line].speaker}</p>
                <p className="text-lg leading-snug">{ENDING_LINES[line].text}</p>
              </div>
            </motion.div>
          )}
          {phase === 'end' && (
            <motion.div key="end" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center py-2 text-center" data-ending="end">
              <Banderitas count={16} />
              <TarsiIcon size={110} />
              <p className="mt-2 font-display text-2xl font-extrabold">SILIP: Lente ng Kapuluan</p>
              <p className="text-sm opacity-80">Buo na ulit ang album. Pero marami pang litratong naghihintay sa kapuluan.</p>
              <p className="mt-2 text-xs opacity-70">Tuloy ang laro sa Plaza Silip: tapusin ang mga Kuha Challenge, hanapin si Tarsi, at pagandahin ang porma mo.</p>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-3">
          {phase === 'end' ? (
            <MenuButton variant="primary" icon={<Bus className="h-6 w-6" />} label="Bumalik sa Plaza Silip" onClick={home} />
          ) : (
            <MenuButton variant="primary" label={phase === 'album' ? 'Ituloy' : 'Sunod'} onClick={next} />
          )}
        </div>
      </MenuCard>
    </Backdrop>
  );
}

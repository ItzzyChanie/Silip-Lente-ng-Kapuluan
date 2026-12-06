/** Album: every photo taken (and later photo-mode shots + story pages). */
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useGame } from '@/store/gameStore';
import { useSave, type AlbumEntry } from '@/store/saveStore';
import { sfx } from '@/audio/sfx';
import { Backdrop, MenuCard, ScrollArea } from '../kit';
import { STR } from '@/i18n/strings';
import { formatDate } from './saveFormat';

export function AlbumScreen() {
  const { go, returnTo } = useGame();
  const slot = useSave((s) => s.active ?? s.lastPlayed);
  const save = useSave((s) => (slot !== null ? s.slots[slot] : null));
  const [view, setView] = useState<AlbumEntry | null>(null);
  const [filter, setFilter] = useState<'all' | AlbumEntry['kind']>('all');
  const entries = (save?.album ?? []).filter((a) => filter === 'all' || a.kind === filter);

  const remove = (id: string) => {
    if (slot === null) return;
    useSave.setState((st) => {
      const slots = [...st.slots];
      const s = slots[slot];
      if (s) slots[slot] = { ...s, album: s.album.filter((a) => a.id !== id) };
      return { slots };
    });
    setView(null);
  };

  return (
    <Backdrop dim={0.5}>
      <MenuCard title={STR.album.title} subtitle={STR.album.subtitle(entries.length)} onBack={() => (view ? setView(null) : go(returnTo))} width="w-[min(96vw,820px)]">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5 short:mb-2">
          {(['all', 'photo', 'photomode', 'story'] as const).map((f) => (
            <button
              key={f}
              data-nav
              onClick={() => {
                sfx.click();
                setFilter(f);
              }}
              className={`rounded-xl border-4 px-3 py-0.5 font-display font-bold ${filter === f ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`}
            >
              {STR.album.filters[f]}
            </button>
          ))}
        </div>
        {entries.length === 0 ? (
          <p className="py-16 text-center font-display text-lg opacity-60">{STR.album.empty}</p>
        ) : (
          <ScrollArea className="grid max-h-[58vh] grid-cols-3 gap-3 p-1 sm:grid-cols-4 short:max-h-none short:grid-cols-5 short:gap-2">
            {entries.map((a, i) => (
              <motion.button
                key={a.id}
                data-nav
                onClick={() => setView(a)}
                className="rounded-md bg-white p-1.5 pb-5 shadow-chunky focus:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue"
                style={{ rotate: `${((i * 37) % 7) - 3}deg` }}
                whileHover={{ scale: 1.06, rotate: 0 }}
              >
                <img src={a.thumb} className="w-full rounded-sm" draggable={false} />
              </motion.button>
            ))}
          </ScrollArea>
        )}
        <AnimatePresence>
          {view && (
            <motion.div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-capiz/95 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="rounded-md bg-white p-3 pb-10 shadow-chunky" initial={{ scale: 0.8, rotate: -4 }} animate={{ scale: 1, rotate: 0 }}>
                <img src={view.thumb} className="max-h-[50vh] rounded-sm" style={{ imageRendering: 'auto' }} draggable={false} />
                <p className="mt-2 text-center font-display font-bold text-narra">{view.title ?? formatDate(view.date)}</p>
              </motion.div>
              <div className="mt-4 flex gap-2">
                <button data-nav className="btn btn-secondary flex items-center gap-1" onClick={() => setView(null)}>
                  <X className="h-5 w-5" /> {STR.close}
                </button>
                <button data-nav className="btn flex items-center gap-1 bg-jeep-red text-white" onClick={() => remove(view.id)}>
                  <Trash2 className="h-5 w-5" /> {STR.album.delete}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MenuCard>
    </Backdrop>
  );
}

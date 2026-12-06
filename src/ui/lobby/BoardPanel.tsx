/** Bulletin Board: achievements (+ Litrato ng Araw & weekly missions in Phase 9). */
import { useState } from 'react';
import { Lock, Trophy } from 'lucide-react';
import { useSave } from '@/store/saveStore';
import { ACHIEVEMENTS } from '@/game/achievements';
import { sfx } from '@/audio/sfx';
import { MenuCard, ScrollArea } from '../kit';
import { STR } from '@/i18n/strings';

export function BoardPanel({ onClose }: { onClose: () => void }) {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const [tab, setTab] = useState<'ach' | 'daily'>('ach');
  const got = new Set(save?.achievements ?? []);
  return (
    <MenuCard title={STR.lobby.boardTitle} subtitle={`${got.size}/${ACHIEVEMENTS.length} achievements`} onBack={onClose} width="w-[min(96vw,760px)]">
      <div className="mb-2 flex justify-center gap-1.5">
        {(['ach', 'daily'] as const).map((t) => (
          <button
            key={t}
            data-nav
            onClick={() => {
              sfx.click();
              setTab(t);
            }}
            className={`rounded-xl border-4 px-3 py-0.5 font-display font-bold ${tab === t ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`}
          >
            {t === 'ach' ? 'Achievements' : 'Litrato ng Araw'}
          </button>
        ))}
      </div>
      {tab === 'ach' ? (
        <ScrollArea className="grid max-h-[56vh] grid-cols-1 gap-1.5 p-1 sm:grid-cols-2 short:max-h-none short:grid-cols-3 short:gap-1">
          {ACHIEVEMENTS.map((a) => {
            const on = got.has(a.id);
            const hidden = a.secret && !on;
            return (
              <div key={a.id} className={`flex items-center gap-2 rounded-xl border-2 p-2 short:gap-1.5 short:p-1.5 ${on ? 'border-jeep-yellow bg-jeep-yellow/20' : 'border-ink/15 bg-white/70'}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-2xl short:h-8 short:w-8 short:text-xl ${on ? 'bg-white' : 'bg-ink/10 grayscale'}`}>{hidden ? '❔' : a.icon}</span>
                <span className="flex-1">
                  <span className="flex items-center gap-1 font-display font-extrabold leading-tight short:text-sm">
                    {hidden ? '???' : a.name} {on ? <Trophy className="h-3.5 w-3.5 text-jeep-red" /> : <Lock className="h-3 w-3 opacity-40" />}
                  </span>
                  <span className="block text-xs leading-snug short:text-[10px] short:leading-tight">{hidden ? 'Lihim na achievement.' : a.desc}</span>
                </span>
                {a.reward > 0 && <span className="font-display text-sm font-bold text-sunset">₱{a.reward}</span>}
              </div>
            );
          })}
        </ScrollArea>
      ) : (
        <p className="py-10 text-center font-display text-lg font-bold opacity-70">{STR.lobby.boardSoon}</p>
      )}
    </MenuCard>
  );
}

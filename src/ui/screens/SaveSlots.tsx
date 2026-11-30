/** Save slot cards used by New Game and Load. */
import { Coins, Sparkles, Star, Trash2 } from 'lucide-react';
import { useSave, type SaveData } from '@/store/saveStore';
import { DIFFICULTIES } from '@/game/difficulty';
import { sfx } from '@/audio/sfx';
import { STR } from '@/i18n/strings';
import { formatDate, formatPlayTime, totalStars } from './saveFormat';

export function SlotCard({ index, save, onPick, onDelete, actionLabel }: { index: number; save: SaveData | null; onPick: () => void; onDelete?: () => void; actionLabel: string }) {
  return (
    <div className="flex items-stretch gap-2">
      <button
        data-nav
        className="btn btn-secondary flex flex-1 items-center gap-3 text-left"
        onMouseEnter={(e) => e.currentTarget.focus()}
        onClick={() => {
          sfx.click();
          onPick();
        }}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-4 border-ink/70 bg-jeep-yellow font-display text-2xl font-extrabold">{index + 1}</span>
        {save ? (
          <span className="flex-1">
            <span className="block font-display text-lg font-bold leading-tight">
              {save.name}{' '}
              <span className="rounded-full px-2 text-sm text-white" style={{ background: DIFFICULTIES[save.difficulty].color }}>
                {DIFFICULTIES[save.difficulty].name}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-x-3 text-xs">
              <span className="flex items-center gap-0.5">
                <Star className="h-3.5 w-3.5 text-jeep-yellow" fill="currentColor" /> {totalStars(save)}
              </span>
              <span className="flex items-center gap-0.5">
                <Coins className="h-3.5 w-3.5 text-sunset" /> ₱{save.piso}
              </span>
              <span className="flex items-center gap-0.5">
                <Sparkles className="h-3.5 w-3.5 text-jeep-blue" /> {save.liwanag}
              </span>
              <span>{formatPlayTime(save.playTime)}</span>
              <span className="opacity-60">{formatDate(save.updatedAt)}</span>
            </span>
          </span>
        ) : (
          <span className="flex-1 font-display text-lg font-bold opacity-60">{STR.save.empty}</span>
        )}
        <span className="font-display text-sm font-bold text-jeep-blue">{actionLabel}</span>
      </button>
      {save && onDelete && (
        <button
          data-nav
          className="btn bg-white px-3 text-jeep-red"
          aria-label="Delete save"
          onClick={() => {
            sfx.click();
            onDelete();
          }}
        >
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export function useSlots() {
  return useSave((s) => s.slots);
}

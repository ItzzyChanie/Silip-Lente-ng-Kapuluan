/**
 * Shared pieces of the Sari-sari Store and Photo Studio: tabs, item grid,
 * wallet chip, frame preview and the "try-on" look for the 3D preview.
 */
import { useEffect, useRef } from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import { COSMETICS, isOwned, playerOutfit, equippedId, type CosmeticDef, type CosmeticSlot } from '@/game/cosmetics';
import type { SaveData } from '@/store/saveStore';
import { applyFrame, sampleCanvas } from '@/photo/frames';
import { sfx } from '@/audio/sfx';
import type { PreviewFocus, PreviewProps } from './Preview3D';

export const SLOT_TABS: { id: CosmeticSlot; label: string; focus: PreviewFocus }[] = [
  { id: 'outfit', label: 'Outfits', focus: 'avatar' },
  { id: 'camera', label: 'Camera', focus: 'camera' },
  { id: 'frame', label: 'Frames', focus: 'camera' },
  { id: 'shutter', label: 'Shutter', focus: 'camera' },
  { id: 'tarsi', label: 'Tarsi', focus: 'tarsi' },
];

export function TabBar<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="mb-2 flex flex-wrap justify-center gap-1.5 short:mb-1.5 short:gap-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          data-nav
          onClick={() => {
            sfx.click();
            onChange(t.id);
          }}
          className={`rounded-xl border-4 px-3 py-0.5 font-display font-bold short:border-[3px] short:px-2.5 short:py-0 short:text-sm ${value === t.id ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Wallet({ save }: { save: SaveData | null }) {
  return (
    <span className="flex items-center gap-2 font-display text-sm font-bold">
      <span className="rounded-full border-2 border-ink/60 bg-jeep-yellow px-2">₱{save?.piso ?? 0}</span>
      <span className="rounded-full border-2 border-ink/60 bg-[#9fe8ff] px-2">💎 {save?.liwanag ?? 0}</span>
    </span>
  );
}

/** Preview props with some slots "tried on" (even if not owned yet). */
export function tryOnLook(save: SaveData | null, over: Partial<Record<string, string>>): Omit<PreviewProps, 'focus'> {
  const fake = save ? { ...save, owned: COSMETICS.map((c) => c.key), equipped: { ...save.equipped, ...over } as Record<string, string> } : null;
  return { outfit: playerOutfit(fake), camera: equippedId(fake, 'camera'), tarsi: equippedId(fake, 'tarsi') };
}

export function ItemGrid({
  slot,
  save,
  selected,
  onSelect,
  badge,
}: {
  slot: CosmeticSlot;
  save: SaveData | null;
  selected: string;
  onSelect: (c: CosmeticDef) => void;
  /** Extra corner text per item (price, "Equipped"...). */
  badge: (c: CosmeticDef, owned: boolean) => React.ReactNode;
}) {
  const items = COSMETICS.filter((c) => c.slot === slot);
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 short:grid-cols-3 short:gap-1">
      {items.map((c) => {
        const owned = isOwned(save, c);
        const on = selected === c.key;
        return (
          <button
            key={c.key}
            data-nav
            data-item={c.key}
            onClick={() => {
              sfx.select();
              onSelect(c);
            }}
            className={`relative flex flex-col items-start gap-1 rounded-xl border-4 p-2 text-left transition-transform hover:-translate-y-0.5 short:flex-row short:items-center short:gap-1 short:border-[3px] short:px-1.5 short:py-1 ${on ? 'border-jeep-blue bg-jeep-blue/10' : 'border-ink/25 bg-white'}`}
          >
            <span className="flex w-full items-center gap-1.5 short:min-w-0 short:flex-1 short:gap-1">
              <span className="h-6 w-6 shrink-0 rounded-lg border-2 border-ink/60 short:h-4 short:w-4 short:rounded" style={{ background: c.color }} />
              <span className="flex-1 font-display text-sm font-extrabold leading-tight short:truncate short:text-xs">{c.name}</span>
            </span>
            <span className="flex w-full items-center justify-between text-[11px] font-bold short:w-auto short:shrink-0 short:flex-col short:items-end short:text-[9px] short:leading-tight">
              {owned ? (
                <span className="flex items-center gap-0.5 text-rice">
                  <Check className="h-3 w-3" /> Owned
                </span>
              ) : c.unlock?.kind === 'event' ? (
                <span className="flex items-center gap-0.5 text-jeep-red">
                  <Sparkles className="h-3 w-3" /> Event
                </span>
              ) : c.unlock ? (
                <span className="flex items-center gap-0.5 opacity-60">
                  <Lock className="h-3 w-3" /> Earn it
                </span>
              ) : (
                <span />
              )}
              {badge(c, owned)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Painted sample photo with a frame applied. */
export function FramePreview({ frame, className = '' }: { frame: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const src = sampleCanvas(c.width, c.height);
    const ctx = src.getContext('2d')!;
    if (frame !== 'none') applyFrame(frame, ctx, src.width, src.height);
    c.getContext('2d')!.drawImage(src, 0, 0);
  }, [frame]);
  return (
    <div className={`flex items-center justify-center rounded-2xl border-4 border-ink/70 bg-gradient-to-b from-[#bfe6ff] to-[#fff1d6] ${className}`}>
      <canvas ref={ref} width={320} height={240} className="w-[85%] -rotate-2 rounded-md shadow-chunky" />
    </div>
  );
}

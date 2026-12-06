/**
 * Kuya Jun's Photo Studio: customize the avatar (skin tone, hair), outfit,
 * camera skin, photo frame, shutter sound and Tarsi's outfit on a rotating
 * 3D platform. Owned items equip instantly; others show how to get them.
 */
import { useState } from 'react';
import { useSave } from '@/store/saveStore';
import { buyBlocker, COSMETIC_BY_KEY, equip, equippedId, HAIR_COLORS, HAIR_STYLES, SKIN_TONES, type CosmeticSlot } from '@/game/cosmetics';
import { sfx } from '@/audio/sfx';
import { MenuCard, ScrollArea } from '../kit';
import { STR } from '@/i18n/strings';
import { Preview3D } from './Preview3D';
import { FramePreview, ItemGrid, SLOT_TABS, TabBar, tryOnLook, Wallet } from './CosmeticParts';

type Tab = CosmeticSlot | 'look';

const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
const HAIR_NAMES: Record<string, string> = { short: 'Short', long: 'Long', bun: 'Bun', bald: 'Kalbo' };

function Swatches({ label, colors, value, onPick }: { label: string; colors: number[]; value: string | undefined; onPick: (i: number) => void }) {
  return (
    <div>
      <p className="mb-1 font-display text-sm font-bold short:mb-0.5 short:text-xs">{label}</p>
      <div className="flex gap-2 short:gap-1.5">
        {colors.map((c, i) => (
          <button
            key={c}
            data-nav
            aria-label={`${label} ${i + 1}`}
            onClick={() => onPick(i)}
            className={`h-10 w-10 rounded-full border-4 short:h-8 short:w-8 short:border-[3px] ${String(i) === value ? 'border-jeep-blue ring-4 ring-jeep-blue/30' : 'border-ink/40'}`}
            style={{ background: hex(c) }}
          />
        ))}
      </div>
    </div>
  );
}

export function StudioPanel({ onClose }: { onClose: () => void }) {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const [tab, setTab] = useState<Tab>('look');
  const [peek, setPeek] = useState<string>(''); // a locked item being looked at
  const [cheer, setCheer] = useState(0);
  const peekItem = COSMETIC_BY_KEY.get(peek);
  const look = tryOnLook(save, peekItem ? { [peekItem.slot]: peekItem.id } : {});
  const focus = tab === 'look' ? 'avatar' : SLOT_TABS.find((t) => t.id === tab)!.focus;

  const setBase = (key: 'skin' | 'hair' | 'hairStyle', v: string) => {
    sfx.select();
    useSave.getState().update((s) => ({ equipped: { ...s.equipped, [key]: v } }));
  };

  return (
    <MenuCard title={STR.lobby.studioTitle} subtitle={<span className="flex items-center justify-center gap-3">Kuya Jun <Wallet save={save} /></span>} onBack={onClose} width="w-[min(97vw,900px)]">
      <TabBar
        tabs={[{ id: 'look' as Tab, label: 'Look' }, ...SLOT_TABS.map((t) => ({ id: t.id as Tab, label: t.label }))]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          setPeek('');
        }}
      />
      <div className="flex flex-col gap-3 md:flex-row short:flex-row short:gap-2.5">
        <div className="flex shrink-0 flex-col gap-2 md:w-[40%] short:w-[36%] short:gap-1.5">
          {tab === 'frame' ? (
            <FramePreview frame={peekItem?.id ?? equippedId(save, 'frame')} className="h-64 short:h-[36vh]" />
          ) : (
            <Preview3D {...look} focus={focus} cheer={cheer} className="h-64 short:h-[36vh]" />
          )}
          <p className="rounded-2xl bg-ink/5 p-3 text-sm italic short:p-2 short:text-[11px] short:leading-snug">
            {peekItem
              ? `"Ay, wala ka pa niyan, pare. ${peekItem.unlock && peekItem.unlock.kind !== 'event' ? buyBlocker(save, peekItem) : 'Mabibili mo kay Aling Nena!'}"`
              : '"Smile! Lighting is everything. Piliin mo ang porma mo — libre ang pagsukat dito!"'}
          </p>
        </div>

        <ScrollArea wrapClassName="min-w-0 flex-1" className="max-h-[50vh] p-1 short:max-h-none short:p-0.5">
          {tab === 'look' ? (
            <div className="flex flex-col gap-3 short:gap-1.5">
              <Swatches label="Skin tone" colors={SKIN_TONES} value={save?.equipped.skin} onPick={(i) => setBase('skin', String(i))} />
              <Swatches label="Hair color" colors={HAIR_COLORS} value={save?.equipped.hair} onPick={(i) => setBase('hair', String(i))} />
              <div>
                <p className="mb-1 font-display text-sm font-bold short:mb-0.5 short:text-xs">Hairstyle</p>
                <div className="flex flex-wrap gap-1.5 short:gap-1">
                  {HAIR_STYLES.map((h) => (
                    <button
                      key={h}
                      data-nav
                      onClick={() => setBase('hairStyle', h)}
                      className={`rounded-xl border-4 px-3 py-1 font-display font-bold short:border-[3px] short:px-2.5 short:py-0 short:text-sm ${(save?.equipped.hairStyle ?? 'short') === h ? 'border-jeep-blue bg-jeep-blue/10' : 'border-ink/25 bg-white'}`}
                    >
                      {HAIR_NAMES[h]}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs opacity-70 short:text-[10px]">Some outfits come with their own hat or hairstyle.</p>
            </div>
          ) : (
            <ItemGrid
              slot={tab}
              save={save}
              selected={peek || `${tab}:${equippedId(save, tab)}`}
              onSelect={(c) => {
                if (c.slot === 'shutter') sfx.shutterOf(c.id);
                if (equip(c.key)) {
                  setPeek('');
                  setCheer((n) => n + 1);
                } else setPeek(c.key);
              }}
              badge={(c, own) => (own && equippedId(save, c.slot) === c.id ? <span className="text-jeep-blue">Wearing</span> : null)}
            />
          )}
        </ScrollArea>
      </div>
    </MenuCard>
  );
}

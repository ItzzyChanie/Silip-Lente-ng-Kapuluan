/**
 * Aling Nena's Sari-sari Store: buy film rolls and cosmetics (outfits, camera
 * skins, frames, shutter sounds, Tarsi outfits). Items are tried on in the
 * live 3D preview before buying; bought items can be worn right away.
 */
import { useState } from 'react';
import { Film, ShoppingBag, Volume2 } from 'lucide-react';
import { useSave } from '@/store/saveStore';
import { buy, buyBlocker, buyFilmRoll, COSMETIC_BY_KEY, equip, equippedId, filmRolls, FILM_ROLL, type CosmeticSlot } from '@/game/cosmetics';
import { sfx } from '@/audio/sfx';
import { toast } from '@/store/hudStore';
import { MenuButton, MenuCard } from '../kit';
import { STR } from '@/i18n/strings';
import { Preview3D } from './Preview3D';
import { FramePreview, ItemGrid, SLOT_TABS, TabBar, tryOnLook, Wallet } from './CosmeticParts';

type Tab = CosmeticSlot | 'film';

export function StorePanel({ onClose }: { onClose: () => void }) {
  const save = useSave((s) => (s.active !== null ? s.slots[s.active] : null));
  const [tab, setTab] = useState<Tab>('film');
  const [pick, setPick] = useState<string>('');
  const [cheer, setCheer] = useState(0);
  const item = COSMETIC_BY_KEY.get(pick);
  const slotTab = SLOT_TABS.find((t) => t.id === tab);
  const look = tryOnLook(save, item ? { [item.slot]: item.id } : {});
  const blocker = item ? buyBlocker(save, item) : null;
  const owned = blocker === 'Owned';
  const rolls = filmRolls(save);

  const doBuy = () => {
    if (!item) return;
    if (buy(item.key)) {
      sfx.pickup();
      setCheer((c) => c + 1);
      toast('reward', `Nabili: ${item.name}!`, 'Salamat, suki! Isuot mo na?');
    } else sfx.error();
  };

  return (
    <MenuCard title={STR.lobby.storeTitle} subtitle={<span className="flex items-center justify-center gap-3">Aling Nena <Wallet save={save} /></span>} onBack={onClose} width="w-[min(97vw,900px)]">
      <TabBar
        tabs={[{ id: 'film' as Tab, label: 'Film' }, ...SLOT_TABS.map((t) => ({ id: t.id as Tab, label: t.label }))]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          setPick('');
        }}
      />
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="flex shrink-0 flex-col gap-2 md:w-[40%]">
          {tab === 'frame' ? (
            <FramePreview frame={item?.id ?? equippedId(save, 'frame')} className="h-64" />
          ) : (
            <Preview3D {...look} focus={slotTab?.focus ?? 'avatar'} cheer={cheer} className="h-64" />
          )}
          {tab === 'film' ? (
            <div className="rounded-2xl bg-ink/5 p-3">
              <p className="flex items-center gap-1 font-display text-lg font-extrabold">
                <Film className="h-5 w-5 text-sunset" /> {FILM_ROLL.name}
              </p>
              <p className="text-sm">{FILM_ROLL.desc}</p>
              <p className="mt-1 text-xs font-bold opacity-70">
                In your bag: {rolls}/{FILM_ROLL.max} · Difficulties with unlimited film don't need it.
              </p>
            </div>
          ) : item ? (
            <div className="rounded-2xl bg-ink/5 p-3">
              <p className="font-display text-lg font-extrabold leading-tight">{item.name}</p>
              <p className="text-sm">{item.desc}</p>
              {item.slot === 'shutter' && (
                <button data-nav className="mt-1 flex items-center gap-1 rounded-lg bg-white px-2 text-sm font-bold" onClick={() => sfx.shutterOf(item.id)}>
                  <Volume2 className="h-4 w-4" /> Listen
                </button>
              )}
            </div>
          ) : (
            <p className="rounded-2xl bg-ink/5 p-3 text-sm italic">"Suki! Pili ka lang diyan, i-try mo muna bago bilhin!"</p>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="max-h-[44vh] overflow-y-auto p-1">
            {tab === 'film' ? (
              <MenuButton
                variant="primary"
                icon={<ShoppingBag className="h-6 w-6" />}
                label={`Buy Film Roll · ₱${FILM_ROLL.price}`}
                onClick={() => {
                  if (buyFilmRoll()) {
                    sfx.pickup();
                    setCheer((c) => c + 1);
                  } else {
                    sfx.error();
                    toast('warning', rolls >= FILM_ROLL.max ? 'Puno na ang bag mo!' : 'Kulang ang pera mo, suki.', '');
                  }
                }}
              />
            ) : (
              <ItemGrid
                slot={tab}
                save={save}
                selected={pick}
                onSelect={(c) => {
                  setPick(c.key);
                  if (c.slot === 'shutter') sfx.shutterOf(c.id);
                }}
                badge={(c, own) => (own ? null : c.unlock && c.unlock.kind !== 'event' ? null : <span className="text-sunset">₱{c.price}</span>)}
              />
            )}
          </div>
          {tab !== 'film' && item && (
            <div className="flex flex-wrap items-center gap-2">
              {owned ? (
                <MenuButton
                  variant="primary"
                  label={equippedId(save, item.slot) === item.id ? 'Equipped ✓' : 'Wear it now'}
                  onClick={() => {
                    if (equip(item.key)) {
                      sfx.select();
                      setCheer((c) => c + 1);
                    }
                  }}
                  className="flex-1 justify-center"
                />
              ) : (
                <MenuButton
                  variant="primary"
                  icon={<ShoppingBag className="h-6 w-6" />}
                  label={blocker ?? `Buy · ₱${item.price}`}
                  onClick={doBuy}
                  disabled={!!blocker}
                  className="flex-1 justify-center"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </MenuCard>
  );
}

/** Tarsi's progress-aware Liwanag hint shop and the occasional stuck reminder. */
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Gem, Lightbulb, MapPin, Sparkles } from 'lucide-react';
import { CloseButton, ScrollArea, useBackdropDismiss } from '../kit';
import { forTouch } from '../touchText';
import { useEffect, useState, type ReactNode } from 'react';
import { input } from '@/engine/input';
import { useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { activeSave, useSave } from '@/store/saveStore';
import { currentObjective, objectiveTarget } from '@/game/guidance';
import { getLevel } from '@/levels/registry';
import { emit } from '@/game/progressEvents';
import { useMissions } from '@/store/missionStore';
import { usePhotoUI } from '@/store/photoStore';
import { session } from '@/photo/session';
import { TarsiIcon } from '../Tarsi';
import { PHONE_CLEAR, TABLET, useHudUnzoom, useTabletScale, useTouchHudZoom } from './TouchControls';

type HintTier = 'basic' | 'advanced';
type PurchaseRecord = { basic: number; advanced: number; latest: { tier: HintTier; index: number } | null };
type Purchases = Record<string, PurchaseRecord>;

function currentHintStep(def: NonNullable<ReturnType<typeof currentObjective>>['def'], level: ReturnType<typeof getLevel>, tags: string[], progress = 0) {
  const hints = def.hints ?? [];
  const last = Math.max(0, hints.length - 1);
  if (def.sources?.length) {
    const missing = def.sources.findIndex((source) => !tags.includes(source.tag));
    return missing < 0 ? Math.min(def.sources.length, last) : Math.min(missing, last);
  }
  if ((def.kind === 'collect' || def.kind === 'photograph') && progress > 0) return Math.min(progress, last);
  if ('tag' in def && def.tag) return tags.includes(def.tag) ? last : 0;
  if (def.from) {
    const source = level.places?.find((place) => place.id === def.from);
    const poster = source && level.posters?.map((item) => ({ item, distance: Math.hypot(item.position[0] - source.pos[0], item.position[2] - source.pos[2]) }))
      .sort((a, b) => a.distance - b.distance)[0]?.item;
    if (poster && usePhotoUI.getState().slots.some((slot) => session.photos.get(slot.id)?.posterId === poster.id)) return last;
  }
  return 0;
}

function closeHintShop() {
  useHud.setState({ overlay: null });
  input.requestLock();
}

export function TarsiHint() {
  const unzoom = useHudUnzoom();
  // Tablets: start the bubble right of the bigger joystick.
  const k = useTabletScale();
  const hudZoom = useTouchHudZoom();
  // Small phones: the HUD shrinks but the joystick doesn't, so 216 px can fall short of it.
  const clearStick = k
    ? { left: Math.round(((TABLET.stick.x + TABLET.stick.r) * k + 16) / hudZoom), maxWidth: '22rem' }
    : input.touch && PHONE_CLEAR.left / hudZoom > 216
      ? { left: Math.round(PHONE_CLEAR.left / hudZoom), maxWidth: `min(22rem, calc(100vw - ${Math.round(PHONE_CLEAR.left / hudZoom) + 10}px))` }
      : undefined;
  const hint = useHud((s) => s.hint);
  const open = useHud((s) => s.overlay === 'hint');
  const levelId = useGame((s) => s.levelId);
  const missions = useMissions((s) => s.missions);
  const slots = usePhotoUI((s) => s.slots);
  const save = useSave((s) => s.active === null ? null : s.slots[s.active]);
  const level = getLevel(levelId);
  const objective = open ? currentObjective() : null;
  const target = objective ? objectiveTarget(level, objective.def) : null;
  const tagList = slots.flatMap((slot) => slot.tags);
  const step = objective ? currentHintStep(objective.def, level, tagList, objective.progress ?? 0) : 0;
  const hintLines = objective?.def.hints ?? [];
  const currentMission = objective && missions.find((mission) => mission.id === objective.missionId);
  const dismiss = useBackdropDismiss(closeHintShop);
  const objectiveKey = objective ? `${levelId}:${objective.missionId}:${objective.def.id}:${step}` : `${levelId}:none`;
  const [purchases, setPurchases] = useState<Purchases>({});
  const [buying, setBuying] = useState(false);
  const [notice, setNotice] = useState('');
  const bought = purchases[objectiveKey] ?? { basic: 0, advanced: 0, latest: null };
  const targetPlace = level.places?.find((place) => place.name === target?.name);
  const npcId = objective && 'npc' in objective.def ? objective.def.npc : undefined;
  const npcName = npcId ? level.npcs?.find((npc) => npc.id === npcId)?.name : undefined;
  const nextSource = objective?.def.sources?.find((source) => !tagList.includes(source.tag));
  const allSources = objective?.def.sources?.map((source) => level.places?.find((place) => place.id === source.place)?.name).filter((name): name is string => !!name);
  const who = npcName
    ?? (nextSource ? level.places?.find((place) => place.id === nextSource.place)?.name : undefined)
    ?? (allSources?.length ? allSources.join(' + ') : undefined)
    ?? objective?.def.subject
    ?? target?.name
    ?? 'Ikaw at ang kasalukuyang gawain';
  const where = target?.name ?? (objective?.def.at && typeof objective.def.at === 'string' ? level.places?.find((place) => place.id === objective.def.at)?.name : undefined) ?? 'Sundan ang ilaw ng layunin';
  const whereDetails = targetPlace?.desc ?? '';
  const action = hintLines[Math.min(step, Math.max(hintLines.length - 1, 0))]
    ?? (objective ? `Gawin ang “${objective.def.text}” sa ${where}.` : 'Buksan ang mission log at piliin ang kasalukuyang layunin.');
  const steps = hintLines.slice(step);
  const liwanag = save?.liwanag ?? 0;
  const basicClues = [
    { label: 'Sino o ano ang kailangan?', value: who },
    { label: 'Ano ang gagawin?', value: objective?.def.text ?? '' },
    { label: 'Saan pupunta ngayon?', value: `${where}${whereDetails ? ` — ${whereDetails}` : ''}` },
  ];
  const advancedSteps = steps.length ? steps : [action];
  const advancedMax = advancedSteps.length;

  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => useHud.setState({ hint: null }), 8000);
    return () => window.clearTimeout(timer);
  }, [hint]);

  useEffect(() => {
    if (!open) return;
    input.exitLock();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeHintShop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const buy = (tier: HintTier) => {
    const cost = tier === 'basic' ? 1 : 5;
    if (!objective) return;
    const max = tier === 'basic' ? basicClues.length : advancedMax;
    if (bought[tier] >= max) return;
    const current = activeSave();
    if (!current || current.liwanag < cost) {
      setNotice(`Kulang ang Liwanag mo. Kailangan pa ng ${Math.max(0, cost - (current?.liwanag ?? 0))}.`);
      return;
    }
    setBuying(true);
    useSave.getState().update((state) => ({ liwanag: state.liwanag - cost }));
    const index = bought[tier];
    setPurchases((state) => {
      const prev = state[objectiveKey] ?? { basic: 0, advanced: 0, latest: null };
      return { ...state, [objectiveKey]: { ...prev, [tier]: index + 1, latest: { tier, index } } };
    });
    setNotice(tier === 'basic' ? `Clue ${index + 1} lang ang ipinakita. Bumili ulit para sa susunod.` : `Hakbang ${index + 1} lang ang ipinakita. Bumili ulit para sa susunod.`);
    emit({ type: 'hint' });
    window.setTimeout(() => setBuying(false), 250);
  };

  return (
    <>
      <AnimatePresence>
        {hint && !open && (
          <motion.div key={hint.key} className="pointer-events-none absolute bottom-24 left-[216px] z-20 flex max-w-[min(22rem,calc(100vw-226px))] items-end gap-1" style={clearStick} initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }}>
            <TarsiIcon size={72} />
            <div className="relative mb-6 rounded-2xl border-4 border-ink/80 bg-white px-3 py-2 font-display text-sm font-bold leading-snug shadow-chunky">
              <span className="block text-xs text-narra">Tarsi</span>{forTouch(hint.text)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div className="pointer-events-auto absolute inset-0 z-[55] flex cursor-auto items-center justify-center bg-ink/65 p-3 sm:p-6" style={{ cursor: 'auto', ...unzoom }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} {...dismiss}>
            <motion.section role="dialog" aria-modal="true" aria-labelledby="tarsi-hint-title" onWheel={(event) => event.stopPropagation()} className="card relative flex max-h-[calc(100vh-1.5rem)] w-[min(96vw,760px)] cursor-auto flex-col overflow-hidden pt-6 short:pt-4 sm:pt-7" style={{ cursor: 'auto' }} initial={{ y: 16, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, scale: 0.97 }}>
              <div className="jeep-stripe absolute inset-x-0 top-0 h-3" />
              {/* Header stays put; the clues and buy buttons scroll. */}
              <header className="flex items-center justify-between gap-3 px-5 short:px-4 sm:px-7">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="short:hidden"><TarsiIcon size={64} hop={false} /></span>
                  <span className="hidden short:block"><TarsiIcon size={40} hop={false} /></span>
                  <div className="min-w-0">
                    <h2 id="tarsi-hint-title" className="font-display text-2xl font-extrabold leading-tight text-jeep-red short:text-xl">Hint Shop ni Tarsi</h2>
                    <p className="text-sm font-bold text-ink/65 short:text-xs">Mga clue para sa kasalukuyang misyon</p>
                  </div>
                </div>
                <CloseButton onClose={closeHintShop} label="Isara ang Hint Shop" />
              </header>
              <ScrollArea className="px-5 pb-5 short:px-4 short:pb-3 sm:px-7 sm:pb-7">

              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#bfefff] px-3 py-2 font-display font-extrabold short:mt-2 short:py-1">
                <span className="flex items-center gap-2"><Gem className="h-5 w-5 text-jeep-blue" /> Liwanag mo</span>
                <span>{liwanag}</span>
              </div>
              {objective ? (
                <>
                  <div className="mt-3 rounded-2xl border-2 border-jeep-red/30 bg-white p-3 short:mt-2 short:p-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-narra">{currentMission?.title ?? 'Kasalukuyang gawain'}</p>
                    <p className="font-display text-lg font-extrabold leading-snug short:text-base">{forTouch(objective.def.text)}</p>
                  </div>

                  {bought.latest ? (
                    <div className="mt-3">
                      {bought.latest.tier === 'basic'
                        ? <Clue icon={[<Compass key="who" />, <Lightbulb key="what" />, <MapPin key="where" />][bought.latest.index]} label={`${basicClues[bought.latest.index]?.label ?? 'Clue'} · ${bought.latest.index + 1}/3`} value={basicClues[bought.latest.index]?.value ?? ''} />
                        : <Clue icon={<Sparkles />} label={`Sunod-sunod na hakbang · ${bought.latest.index + 1}/${advancedMax}`} value={advancedSteps[bought.latest.index] ?? action} />}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl bg-jeep-yellow/25 p-3 text-sm font-bold leading-relaxed short:mt-2 short:p-2 short:text-xs">
                      Bawat bili ay magpapakita ng iisang clue o hakbang. Bibili ka ulit para makita ang kasunod; papalitan nito ang naunang clue.
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-3 rounded-xl bg-jeep-yellow/25 p-3 text-sm font-bold leading-relaxed">Wala kang aktibong layunin ngayon. Tingnan ang mission log o magpatuloy sa kuwento para makabili ng gabay para sa susunod na gawain.</div>
              )}

              <div className="mt-4 grid gap-3 short:mt-2 short:gap-2 sm:grid-cols-2">
                <HintBuyButton title={`Basic hint · ${Math.min(bought.basic + 1, basicClues.length)}/${basicClues.length}`} description="Isang clue: sino/ano, gagawin, o saan." cost={1} balance={liwanag} disabled={!objective || buying || bought.basic >= basicClues.length} onClick={() => buy('basic')} />
                <HintBuyButton title={`Advanced hint · ${Math.min(bought.advanced + 1, advancedMax)}/${advancedMax}`} description="Isang mas tiyak na hakbang sa bawat bili." cost={5} balance={liwanag} disabled={!objective || buying || bought.advanced >= advancedMax} onClick={() => buy('advanced')} advanced />
              </div>
              {notice && <p aria-live="polite" className="mt-2 text-center text-sm font-extrabold text-jeep-blue">{notice}</p>}
              {!input.touch && <p className="mt-3 text-center text-xs font-bold text-ink/50">Pindutin ang T para buksan · Esc para isara</p>}
              </ScrollArea>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Clue({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="rounded-xl border-2 border-ink/10 bg-white p-3">
    <p className="mb-1 flex items-center gap-1.5 font-display text-sm font-extrabold text-jeep-blue">{icon}{label}</p>
    <p className="text-sm leading-relaxed">{forTouch(value)}</p>
  </div>;
}

function HintBuyButton({ title, description, cost, balance, disabled, onClick, advanced = false }: { title: string; description: string; cost: number; balance: number; disabled: boolean; onClick: () => void; advanced?: boolean }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-4 border-ink/75 p-3 text-left shadow-chunky short:p-2 transition disabled:cursor-not-allowed disabled:opacity-55 ${advanced ? 'bg-jeep-blue/15 hover:bg-jeep-blue/25' : 'bg-jeep-yellow/50 hover:bg-jeep-yellow/75'}`}>
    <span>
      <span className="block font-display font-extrabold">{title}{disabled && balance >= cost ? ' · Kumpleto' : ''}</span>
      <span className="block text-xs leading-snug text-ink/70">{description}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 font-display font-extrabold"><Gem className="h-4 w-4 text-jeep-blue" />{cost}</span>
    {balance < cost && <span className="sr-only">Kailangan pa ng {cost - balance} Liwanag</span>}
  </button>;
}

/**
 * Getting-started guidance:
 *  - WelcomeContent: what this place is, the main goal, 3 first steps and
 *    landmark preview pictures (rendered in-engine), shown on the "Click to
 *    play" card when entering a world.
 *  - EntryBanner: the big title banner right after entering.
 *  - GuideBook (H): reopens the welcome, controls, current goals and landmarks.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CloseButton, ScrollArea, useBackdropDismiss } from '../kit';
import { useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { useMissions } from '@/store/missionStore';
import { getLevel } from '@/levels/registry';
import type { LevelDef } from '@/levels/types';
import { ICON } from '@/game/WorldLabels';
import { useMap } from '@/game/mapState';
import { STR } from '@/i18n/strings';
import { closeOverlay } from './MapScreen';
import { useHudUnzoom } from './TouchControls';
import { input } from '@/engine/input';
import { forTouch } from '../touchText';

export function WelcomeContent({ level }: { level: LevelDef }) {
  const thumbs = useMap((s) => s.thumbs);
  const w = level.welcome;
  if (!w) return null;
  const marks = w.landmarks.map((id) => level.places?.find((p) => p.id === id)).filter((p) => !!p);
  return (
    <div className="mb-3 text-left short:mb-2 short:flex short:items-start short:gap-3">
      <div className="short:min-w-0 short:flex-1">
        <p className="text-sm leading-snug short:text-xs">{forTouch(w.about)}</p>
        <p className="mt-2 rounded-xl bg-jeep-yellow/30 px-2 py-1 text-sm font-extrabold short:mt-1.5 short:text-xs">🎯 {forTouch(w.goal)}</p>
        <ol className="mt-2 list-inside list-decimal space-y-0.5 text-sm font-bold short:mt-1.5 short:text-xs">
          {w.steps.map((s) => (
            <li key={s}>{forTouch(s)}</li>
          ))}
        </ol>
      </div>
      {marks.length > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2 short:mt-0 short:w-[40%] short:shrink-0 short:grid-cols-3 short:gap-1.5">
          {marks.map((p) => (
            <figure key={p!.id} className="overflow-hidden rounded-xl border-2 border-ink/70 bg-ink/10">
              {thumbs[p!.id] ? <img src={thumbs[p!.id]} className="aspect-[16/10] w-full object-cover" /> : <div className="aspect-[16/10] w-full animate-pulse bg-ink/20" />}
              <figcaption className="truncate px-1 text-center text-[11px] font-extrabold short:text-[9px]">
                {ICON[p!.icon]} {p!.name}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

export function EntryBanner() {
  const banner = useHud((s) => s.banner);
  const started = useGame((s) => s.started);
  const levelId = useGame((s) => s.levelId);
  const epoch = useGame((s) => s.levelEpoch);
  useEffect(() => {
    if (!started) return;
    const level = getLevel(levelId);
    useHud.setState({ banner: { title: level.welcome?.title ?? level.name, sub: level.welcome?.subtitle ?? '', key: Date.now() } });
    const t = window.setTimeout(() => useHud.setState({ banner: null }), 3800);
    return () => window.clearTimeout(t);
  }, [started, levelId, epoch]);
  return (
    <AnimatePresence>
      {banner && (
        <motion.div key={banner.key} className="pointer-events-none absolute inset-x-0 top-[30%] z-20 flex flex-col items-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <p className="font-display text-5xl font-extrabold text-white drop-shadow-[0_3px_0_rgba(43,33,24,0.9)]" style={{ WebkitTextStroke: '2px #2b2118' }}>
            {banner.title}
          </p>
          {banner.sub && <p className="mt-1 rounded-full bg-ink/70 px-4 py-1 font-display text-lg font-bold text-capiz">{banner.sub}</p>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const TABS = ['Welcome', 'Controls', 'Goals', 'Landmarks'] as const;

export function GuideBook() {
  const unzoom = useHudUnzoom();
  const open = useHud((s) => s.overlay === 'guide');
  const levelId = useGame((s) => s.levelId);
  const missions = useMissions((s) => s.missions);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Welcome');
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' || e.code === 'Escape') closeOverlay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const level = getLevel(levelId);
  const dismiss = useBackdropDismiss(closeOverlay);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-ink/50" style={unzoom} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} {...dismiss}>
          <div className="card relative flex max-h-[calc(100vh-1.5rem)] w-[min(96vw,820px)] flex-col p-5 pt-7 short:px-4 short:pb-3 short:pt-5">
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3 rounded-t-3xl" />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold leading-tight text-jeep-red short:text-xl">
                  <BookOpen className="h-6 w-6 short:h-5 short:w-5" /> Gabay
                </h2>
                <p className="truncate font-display font-bold leading-tight text-narra short:text-sm">{level.welcome?.title ?? level.name}</p>
              </div>
              <CloseButton onClose={closeOverlay} label="Isara ang Gabay" />
            </div>
            <div className="my-2 flex flex-wrap gap-1 short:my-1.5">
              {TABS.map((t) => (
                <button key={t} className={`rounded-full border-2 px-3 py-0.5 text-sm font-extrabold ${tab === t ? 'border-ink bg-jeep-yellow' : 'border-ink/30 bg-white'}`} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            <ScrollArea wrapClassName="flex-1" className="max-h-[60vh] pb-1 short:max-h-none">
              {tab === 'Welcome' && (level.welcome ? <WelcomeContent level={level} /> : <p className="py-4 text-sm">Mag-explore ka! Sundan ang ilaw para sa susunod na gagawin.</p>)}
              {tab === 'Controls' && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  {(input.touch ? STR.touchControlList : [...STR.controlList, ['T', 'Hint shop ni Tarsi'], ['H', 'Gabay (ito)'], ['M', 'Mapa']]).map(([k, label]) => (
                    <div key={k + label} className="flex items-center gap-2">
                      <span className="keycap">{k}</span>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Goals' && (
                <div className="space-y-2">
                  {missions.map((m) => (
                    <div key={m.id} className="rounded-2xl border-2 border-ink/20 bg-white p-2 text-sm">
                      <p className="font-extrabold">
                        {m.kind === 'main' ? '🎯' : m.kind === 'side' ? '📜' : '⭐'} {m.title} {m.done && '✓'}
                      </p>
                      <ul className="ml-4 list-disc">
                        {m.objectives.map((o) => (
                          <li key={o.id} className={o.done ? 'line-through opacity-50' : ''}>
                            {forTouch(o.text)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Landmarks' && (
                <div className="grid grid-cols-2 gap-1.5 text-sm">
                  {(level.places ?? []).map((p) => (
                    <div key={p.id} className="rounded-xl bg-white px-2 py-1">
                      <p className="font-extrabold">
                        {ICON[p.icon]} {p.name}
                      </p>
                      {p.desc && <p className="text-xs opacity-75">{p.desc}</p>}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
            {!input.touch && <p className="mt-2 text-xs font-bold text-ink/60">H / Esc para isara</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

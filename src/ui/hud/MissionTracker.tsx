/**
 * Mission tracker (top-left): the main mission's objectives with checkmarks and
 * counters, plus a timer for timed missions. Tab opens the full mission log.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Clock, Flag, Star, Trophy, Compass } from 'lucide-react';
import { CloseButton, ScrollArea, useBackdropDismiss } from '../kit';
import { input } from '@/engine/input';
import { useHudUnzoom, useTouchHudZoom } from './TouchControls';
import { useMissions, type MissionState } from '@/store/missionStore';
import { useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { getLevel } from '@/levels/registry';
import { formatTime } from '@/engine/levelClock';
import { useEffect, useRef } from 'react';
import { guideScreen } from '@/game/ObjectiveBeacon';
import { trackedMission } from '@/game/guidance';
import { objDef } from '@/game/missions';
import { forTouch } from '../touchText';

function Objectives({ m, level, compact }: { m: MissionState; level: ReturnType<typeof getLevel>; compact?: boolean }) {
  return (
    <ul className="mt-1 space-y-0.5">
      {m.objectives.map((o) => (
        <li key={o.id} className={`flex items-start gap-1.5 text-sm leading-snug ${o.done ? 'text-ink/45 line-through' : ''}`}>
          {o.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rice" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" />}
          <span>
            {forTouch(o.text)}
            {!compact && (() => {
              const def = objDef(m.id, o.id);
              if (!def?.from) return null;
              const source = level.places?.find((p) => p.id === def.from)?.name ?? def.from;
              const targetId = typeof def.at === 'string' ? def.at : undefined;
              const target = targetId ? level.places?.find((p) => p.id === targetId)?.name : undefined;
              const guide = def.kind === 'placeInZone' && def.lens === 'double'
                ? `Double Exposure (C): kunin ang lumang litrato ni Lola Remy sa stand sa terasa ng Museo ng Sining, at kunan ang Higanteng Parol sa Plaza Liwanag. Piliin ang Double Exposure; piliin at i-click muna ang litrato ni Lola, saka piliin at i-click ang kuha ng parol para pagsamahin at ilagay ito sa kumikinang na marka sa Arko, sa Plaza Liwanag.`
                : def.kind === 'flag'
                ? `Postcard guide: kunin ang ${def.subject ?? 'lumang larawan'} sa ${source} (E), saka piliin at ilagay sa ${target ?? 'kumikinang na marka'}.`
                : `Photo guide: kunan ang ${def.subject ?? 'bagay'} sa ${source}, saka ilagay sa ${target ?? 'minarkahang lugar'}.`;
              return <span className="mt-0.5 block text-xs font-medium leading-relaxed text-jeep-blue">{forTouch(guide)}</span>;
            })()}
            {o.target !== undefined && !compact && (
              <span className="ml-1 font-bold text-jeep-blue">
                ({o.progress ?? 0}/{o.target})
              </span>
            )}
            {o.target !== undefined && compact && <span className="ml-1 font-bold text-jeep-blue">{o.progress ?? 0}/{o.target}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "📍 Plaza de Roma · 45 m" for the current objective (updated a few times a second). */
function WhereLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      const g = guideScreen;
      if (!ref.current) return;
      ref.current.style.display = g.active ? 'block' : 'none';
      ref.current.textContent = `📍 ${g.name ? `${g.name} · ` : 'Sundan ang ilaw · '}${Math.round(g.dist)} m`;
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  return <p ref={ref} className="mt-1 text-xs font-extrabold text-jeep-blue" style={{ display: 'none' }} />;
}

export function MissionTracker() {
  const missions = useMissions((s) => s.missions);
  const open = useHud((s) => s.trackerOpen);
  const zoom = useTouchHudZoom();
  const main = trackedMission() ?? missions.find((m) => m.kind === 'main');
  const timed = missions.find((m) => m.timeLeft !== undefined && !m.done && !m.failed);
  if (!main) return null;
  // Phones: fold to the current objective, and when open never reach down to the joystick.
  const touch = input.touch;
  const folded = touch && !open;
  const current = main.objectives.find((o) => !o.done);
  const shown = folded ? { ...main, objectives: current ? [current] : [] } : main;
  const maxHeight = touch ? (window.innerHeight * 0.6) / zoom : undefined;
  const toggle = (e: React.PointerEvent) => {
    e.stopPropagation();
    useHud.setState((s) => ({ trackerOpen: !s.trackerOpen }));
  };
  return (
    <motion.div className="pointer-events-none absolute left-3 top-3 z-20 w-72" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
      <div
        className={`rounded-2xl border-4 border-ink/80 bg-capiz/90 px-3 py-2 shadow-chunky ${touch && open ? 'pointer-events-auto overflow-y-auto overscroll-contain' : ''}`}
        style={{ maxHeight, touchAction: touch && open ? 'pan-y' : undefined }}
      >
        <p className="flex items-center gap-1.5 font-display font-extrabold leading-tight text-jeep-red">
          <Flag className="h-4 w-4 shrink-0" /> <span className="flex-1">{main.title}</span>
          {main.done && <CheckCircle2 className="h-4 w-4 shrink-0 text-rice" />}
          {touch && (
            <button
              type="button"
              aria-label={open ? 'I-minimize ang mga gawain' : 'Ipakita ang lahat ng gawain'}
              className="pointer-events-auto -my-1 -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[3px] border-ink/70 bg-white text-ink shadow-chunky"
              style={{ touchAction: 'none' }}
              onPointerDown={toggle}
            >
              {open ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
            </button>
          )}
        </p>
        <Objectives m={shown} level={getLevel(useGame.getState().levelId)} compact />
        {folded && main.objectives.length > 1 && (
          <p className="mt-0.5 text-[11px] font-bold text-ink/50">
            {main.objectives.filter((o) => o.done).length}/{main.objectives.length} tapos na
          </p>
        )}
        <WhereLine />
        {timed && (
          <p className={`mt-1 flex items-center gap-1 font-display font-bold ${timed.timeLeft! < 15 ? 'animate-pulse text-jeep-red' : 'text-jeep-blue'}`}>
            <Clock className="h-4 w-4" /> {formatTime(Math.max(0, timed.timeLeft!))}
          </p>
        )}
        {!touch && <p className="mt-1 text-[10px] font-bold text-ink/50">Tab: mission log</p>}
      </div>
    </motion.div>
  );
}

export function MissionLog() {
  const unzoom = useHudUnzoom();
  const open = useHud((s) => s.missionLog);
  const missions = useMissions((s) => s.missions);
  const levelId = useGame((s) => s.levelId);
  const level = getLevel(levelId);
  const close = () => useHud.setState({ missionLog: false });
  const dismiss = useBackdropDismiss(close);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-ink/30 p-3 sm:p-5" style={unzoom} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} {...dismiss}>
          <motion.div onWheel={(e) => e.stopPropagation()} className="card relative flex max-h-[calc(100vh-1.5rem)] w-[min(94vw,620px)] flex-col overflow-hidden pt-6 short:pt-4" initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3" />
            {/* Header stays put (X always reachable); the list scrolls. */}
            <div className="flex items-center justify-between gap-2 px-5 short:px-4">
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-extrabold leading-tight text-jeep-red short:text-xl">Mission Log</h2>
                <p className="truncate font-display font-bold leading-tight text-narra short:text-sm">{level.name}</p>
              </div>
              <span className="flex items-center gap-2 text-xs font-bold text-ink/60">
                {!input.touch && 'Tab'}
                <CloseButton onClose={close} label="Isara ang Mission Log" />
              </span>
            </div>
            <ScrollArea className="px-5 pb-5 pt-2 short:px-4 short:pb-3">
            <p className="mb-3 rounded-xl bg-jeep-blue/10 p-2 text-xs leading-relaxed text-ink/75 short:mb-2 short:leading-snug">{input.touch ? 'Gabay sa larawan: sundan ang beacon papunta sa puwang o bagay. Kunin ang postcard sa stand gamit ang Hand button, i-tap ang litrato sa ibaba para hawakan, at pindutin ang asul na button para ilagay kapag berde ang frame. Para sa sarili mong kuha, pindutin ang camera button at kumuha gamit ang pulang shutter.' : 'Gabay sa larawan: sundan ang beacon papunta sa puwang o bagay. Kunin ang postcard sa stand gamit ang E, piliin ito gamit ang 1–5 o mouse wheel, at mag-click para ilagay kapag berde ang frame. Para sa sarili mong kuha, itaas ang camera gamit ang kanang click at kumuha gamit ang kaliwang click.'}</p>
            {missions.length === 0 && <p className="py-6 text-center opacity-60">Malaya kang maglibot dito!</p>}
            <div className="space-y-2 short:space-y-1.5">
              {missions.map((m) => (
                <div key={m.id} className={`rounded-2xl border-2 p-2.5 short:p-2 ${m.kind === 'main' ? 'border-jeep-red/40 bg-white' : 'border-jeep-blue/30 bg-white/70'}`}>
                  <p className="flex items-center gap-1.5 font-display font-extrabold leading-tight">
                    {m.kind === 'main' ? <Flag className="h-4 w-4 shrink-0 text-jeep-red" /> : m.kind === 'side' ? <Compass className="h-4 w-4 shrink-0 text-rice" /> : <Trophy className="h-4 w-4 shrink-0 text-jeep-blue" />}
                    {m.title}
                    {m.kind === 'challenge' && <Star className={`h-4 w-4 ${m.done ? 'text-jeep-yellow' : 'text-ink/20'}`} fill="currentColor" />}
                    {m.failed && <span className="rounded-full bg-jeep-red px-2 text-xs text-white">Bigo</span>}
                  </p>
                  {m.desc && <p className="text-xs italic opacity-75">{forTouch(m.desc)}</p>}
                  <Objectives m={m} level={level} />
                </div>
              ))}
            </div>
            </ScrollArea>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

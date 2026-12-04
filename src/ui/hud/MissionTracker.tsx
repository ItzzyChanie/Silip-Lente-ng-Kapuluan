/**
 * Mission tracker (top-left): the main mission's objectives with checkmarks and
 * counters, plus a timer for timed missions. Tab opens the full mission log.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Circle, Clock, Flag, Star, Trophy, X, Compass } from 'lucide-react';
import { useMissions, type MissionState } from '@/store/missionStore';
import { useHud } from '@/store/hudStore';
import { useGame } from '@/store/gameStore';
import { getLevel } from '@/levels/registry';
import { formatTime } from '@/engine/levelClock';
import { useEffect, useRef } from 'react';
import { guideScreen } from '@/game/ObjectiveBeacon';
import { trackedMission } from '@/game/guidance';

function Objectives({ m, compact }: { m: MissionState; compact?: boolean }) {
  return (
    <ul className="mt-1 space-y-0.5">
      {m.objectives.map((o) => (
        <li key={o.id} className={`flex items-start gap-1.5 text-sm leading-snug ${o.done ? 'text-ink/45 line-through' : ''}`}>
          {o.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rice" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" />}
          <span>
            {o.text}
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
  const main = trackedMission() ?? missions.find((m) => m.kind === 'main');
  const timed = missions.find((m) => m.timeLeft !== undefined && !m.done && !m.failed);
  if (!main) return null;
  return (
    <motion.div className="pointer-events-none absolute left-3 top-3 z-20 w-72" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
      <div className="rounded-2xl border-4 border-ink/80 bg-capiz/90 px-3 py-2 shadow-chunky">
        <p className="flex items-center gap-1.5 font-display font-extrabold leading-tight text-jeep-red">
          <Flag className="h-4 w-4" /> {main.title}
          {main.done && <CheckCircle2 className="h-4 w-4 text-rice" />}
        </p>
        <Objectives m={main} compact />
        <WhereLine />
        {timed && (
          <p className={`mt-1 flex items-center gap-1 font-display font-bold ${timed.timeLeft! < 15 ? 'animate-pulse text-jeep-red' : 'text-jeep-blue'}`}>
            <Clock className="h-4 w-4" /> {formatTime(Math.max(0, timed.timeLeft!))}
          </p>
        )}
        <p className="mt-1 text-[10px] font-bold text-ink/50">Tab: mission log</p>
      </div>
    </motion.div>
  );
}

export function MissionLog() {
  const open = useHud((s) => s.missionLog);
  const missions = useMissions((s) => s.missions);
  const levelId = useGame((s) => s.levelId);
  const level = getLevel(levelId);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-ink/30 p-3 sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="card my-auto max-h-[calc(100dvh-1.5rem)] w-[min(94vw,620px)] overflow-y-auto overscroll-contain p-5 pt-7" initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
            <div className="jeep-stripe absolute inset-x-0 top-0 h-3 rounded-t-3xl" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-jeep-red">Mission Log</h2>
              <span className="flex items-center gap-1 text-xs font-bold text-ink/60">
                Tab <X className="h-3 w-3" />
              </span>
            </div>
            <p className="mb-2 font-display font-bold text-narra">{level.name}</p>
            {missions.length === 0 && <p className="py-6 text-center opacity-60">Malaya kang maglibot dito!</p>}
            <div className="space-y-2">
              {missions.map((m) => (
                <div key={m.id} className={`rounded-2xl border-2 p-2.5 ${m.kind === 'main' ? 'border-jeep-red/40 bg-white' : 'border-jeep-blue/30 bg-white/70'}`}>
                  <p className="flex items-center gap-1.5 font-display font-extrabold">
                    {m.kind === 'main' ? <Flag className="h-4 w-4 text-jeep-red" /> : m.kind === 'side' ? <Compass className="h-4 w-4 text-rice" /> : <Trophy className="h-4 w-4 text-jeep-blue" />}
                    {m.title}
                    {m.kind === 'challenge' && <Star className={`h-4 w-4 ${m.done ? 'text-jeep-yellow' : 'text-ink/20'}`} fill="currentColor" />}
                    {m.failed && <span className="rounded-full bg-jeep-red px-2 text-xs text-white">Bigo</span>}
                  </p>
                  {m.desc && <p className="text-xs italic opacity-75">{m.desc}</p>}
                  <Objectives m={m} />
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

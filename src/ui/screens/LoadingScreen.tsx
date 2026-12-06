/**
 * Loading screen: says what is being built right now (terrain, buildings, placing
 * pieces with a live count, shaders), how long it has taken, and that the game is
 * still running. Enters the level only once the world is really ready.
 *
 * The spinner, Tarsi's hop and the bar's creep are CSS animations/transitions, which
 * the browser runs off the main thread: they keep moving even while one big build
 * step (a whole city in one function) blocks the page for a few seconds.
 */
import { motion } from 'framer-motion';
import { Check, Circle, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useGame } from '@/store/gameStore';
import { LOAD_STAGES, nextPaint, useLoad, type LoadStage } from '@/store/loadStore';
import { useSettings } from '@/store/settingsStore';
import { getLevel } from '@/levels/registry';
import { TarsiIcon } from '../Tarsi';
import { Banderitas } from '../kit';
import { STR } from '@/i18n/strings';

/** Shortest time on screen, so a fast load doesn't just flash. */
const MIN_MS = 900;
/** After this long, add the "big world, still working" note. */
const SLOW_MS = 5000;

/** Bar range [start, end] of each stage. */
const RANGE: Record<LoadStage, [number, number]> = {
  scene: [0.02, 0.15],
  terrain: [0.15, 0.2],
  build: [0.2, 0.4],
  place: [0.4, 0.85],
  paint: [0.85, 0.95],
  finish: [0.95, 0.99],
  ready: [1, 1],
};
/** Stages that are one long blocking step: the bar creeps toward their end on its own. */
const CREEP: Partial<Record<LoadStage, number>> = { scene: 12, terrain: 2, build: 8, paint: 6 };

/** Short screens (phones held sideways, small tablets): matches the Tailwind `low:` variant. */
function useShortScreen() {
  const q = '(max-height: 720px)';
  const [short, setShort] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setShort(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return short;
}

export function LoadingScreen() {
  const short = useShortScreen();
  const levelId = useGame((s) => s.levelId);
  const reduce = useSettings((s) => s.reduceMotion);
  const [mountedAt] = useState(() => performance.now());
  const tip = useMemo(() => STR.tips[Math.floor(Math.random() * STR.tips.length)], []);
  const epoch = useGame((s) => s.levelEpoch);
  // Progress of another level or an earlier start doesn't count.
  const load = useLoad();
  const mine = load.levelId === levelId && load.epoch === epoch;
  const stage = mine ? load.stage : 'scene';
  const done = mine ? load.done : 0;
  const total = mine ? load.total : 0;
  const ready = mine && stage === 'ready';
  const [elapsed, setElapsed] = useState(0);

  // Once this screen is on the glass, let the canvas swap to the new world (App).
  useEffect(() => {
    let live = true;
    nextPaint()
      .then(nextPaint)
      .then(() => {
        const s = useLoad.getState();
        if (live && !(s.levelId === levelId && s.epoch === epoch)) s.prepare(levelId, epoch);
      });
    return () => {
      live = false;
    };
  }, [levelId, epoch]);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(performance.now() - mountedAt), 250);
    return () => window.clearInterval(id);
  }, [mountedAt]);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(350, MIN_MS - (performance.now() - mountedAt));
    const id = window.setTimeout(() => {
      // Only enter the game if nothing else navigated away meanwhile.
      if (useGame.getState().screen === 'loading') useGame.getState().go('game');
    }, wait);
    return () => window.clearTimeout(id);
  }, [ready, mountedAt]);

  const [a, b] = RANGE[stage];
  const placeK = stage === 'place' && total > 0 ? done / total : 0;
  const creep = CREEP[stage];
  // Long steps: aim near the stage's end with a slow transition; otherwise the exact value.
  const target = creep ? b - 0.01 : a + (b - a) * placeK;
  const transition = creep ? `transform ${creep}s cubic-bezier(.15,.7,.35,1)` : 'transform 0.25s ease-out';
  const pct = Math.round((stage === 'ready' ? 1 : a + (b - a) * placeK) * 100);
  const secs = Math.floor(elapsed / 1000);
  const current = LOAD_STAGES.indexOf(stage);

  return (
    <motion.div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#ffd59a] via-[#ffb27a] to-[#ff8a5c] px-4 low:flex-row low:gap-6 low:pt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.5 } }}>
      <Banderitas count={24} className="absolute inset-x-4 top-0" />
      {/* Phones sideways: Tarsi, name and tip on the left, progress on the right. */}
      <div className="flex flex-col items-center low:w-[36%] low:max-w-xs">
        <div className={reduce ? '' : 'animate-hop'} style={{ transformOrigin: '50% 100%' }}>
          <TarsiIcon size={short ? 84 : 130} hop={false} />
        </div>
        <p className="mt-2 text-center font-display text-3xl font-extrabold text-ink low:mt-1 low:text-2xl low:leading-tight">{getLevel(levelId).name}</p>
        {short && <p className="mt-2 rounded-2xl border-[3px] border-ink/70 bg-capiz/90 px-3 py-1.5 text-center text-xs italic shadow-chunky">{tip}</p>}
      </div>

      <div className="mt-3 w-[min(92vw,460px)] rounded-3xl border-4 border-ink/80 bg-capiz/95 px-5 py-4 shadow-chunky low:mt-0 low:w-[min(56vw,440px)] low:py-3" role="status" aria-live="polite">
        <div className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
          {ready ? <Check className="h-5 w-5 text-rice" strokeWidth={3} /> : <Loader2 className="h-5 w-5 animate-spin text-jeep-blue" strokeWidth={3} />}
          <span>{ready ? STR.loading.ready : STR.loading.title}</span>
          <span className="ml-auto font-body text-sm font-bold tabular-nums text-ink/60">
            {pct}% · {STR.loading.seconds(secs)}
          </span>
        </div>

        <div className="mt-2 h-5 overflow-hidden rounded-full border-[3px] border-ink bg-white/70">
          <div
            className="h-full w-full origin-left"
            style={{ transform: `scaleX(${Math.max(0.03, ready ? 1 : target)})`, transition, background: 'linear-gradient(to bottom, #e23b3b 0 33%, #ffc93c 33% 66%, #2f6fdb 66% 100%)' }}
          />
        </div>

        <ul className="mt-3 space-y-1 text-left low:mt-2 low:grid low:grid-cols-2 low:gap-x-3 low:gap-y-0.5 low:space-y-0">
          {LOAD_STAGES.map((s, i) => {
            const state = ready || i < current ? 'done' : i === current ? 'now' : 'todo';
            return (
              <li key={s} className={`flex items-center gap-2 font-display text-[15px] font-bold low:text-[13px] ${state === 'todo' ? 'text-ink/40' : 'text-ink'}`}>
                {state === 'done' ? (
                  <Check className="h-4 w-4 shrink-0 text-rice" strokeWidth={3.5} />
                ) : state === 'now' ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-jeep-red" strokeWidth={3} />
                ) : (
                  <Circle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                )}
                <span>
                  {STR.loading.stages[s as Exclude<LoadStage, 'ready'>]}
                  {state === 'now' && s !== 'place' && '…'}
                </span>
                {s === 'place' && state === 'now' && total > 0 && (
                  <span className="ml-auto font-body text-sm tabular-nums text-ink/60">
                    {done} / {total}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-ink/70 low:mt-2 low:text-xs">
          <span className={`inline-block h-2 w-2 rounded-full bg-rice ${reduce ? '' : 'animate-pulse'}`} />
          {STR.loading.alive}
        </p>
        {elapsed > SLOW_MS && !ready && <p className="mt-2 rounded-xl border-2 border-jeep-yellow bg-jeep-yellow/25 px-3 py-2 text-sm font-semibold text-ink">{STR.loading.slow}</p>}
      </div>

      {!short && <p className="mt-6 max-w-md rounded-2xl border-4 border-ink/70 bg-capiz/90 px-4 py-2 text-center italic shadow-chunky">{tip}</p>}
    </motion.div>
  );
}

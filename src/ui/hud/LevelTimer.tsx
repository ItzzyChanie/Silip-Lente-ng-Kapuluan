/** Speedrun timer (always on in Batikan), under the compass. */
import { useEffect, useRef } from 'react';
import { Timer } from 'lucide-react';
import { formatTime, levelClock } from '@/engine/levelClock';
import { useSave } from '@/store/saveStore';
import { useGame } from '@/store/gameStore';
import { getLevel } from '@/levels/registry';
import { DIFFICULTIES } from '@/game/difficulty';

export function LevelTimer() {
  const diff = useSave((s) => (s.active !== null ? s.slots[s.active]?.difficulty : null));
  const levelId = useGame((s) => s.levelId);
  const ref = useRef<HTMLSpanElement>(null);
  const show = !!diff && DIFFICULTIES[diff].speedrunTimer && !getLevel(levelId).hub;
  useEffect(() => {
    if (!show) return;
    let raf = 0;
    const loop = () => {
      if (ref.current) ref.current.textContent = formatTime(levelClock.time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [show]);
  if (!show) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-12 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border-4 border-ink/80 bg-jeep-red px-3 font-mono text-lg font-bold text-white shadow-chunky">
      <Timer className="h-4 w-4" /> <span ref={ref}>0:00.00</span>
    </div>
  );
}

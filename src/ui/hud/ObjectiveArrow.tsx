/**
 * Screen-edge arrow toward the current objective (with the distance in
 * meters), or a small distance tag over it when it's on screen.
 */
import { useEffect, useRef } from 'react';
import { guideScreen } from '@/game/ObjectiveBeacon';

export function ObjectiveArrow() {
  const el = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const e = el.current;
      if (e) {
        const g = guideScreen;
        e.style.display = g.active && g.dist > 2.5 ? 'flex' : 'none';
        e.style.left = `${g.x * 100}%`;
        e.style.top = `${g.y * 100}%`;
        if (arrow.current) {
          arrow.current.style.display = g.onScreen ? 'none' : 'block';
          arrow.current.style.transform = `rotate(${g.angle}rad)`;
        }
        if (label.current) label.current.textContent = `${g.name ? `${g.name} · ` : ''}${Math.round(g.dist)} m`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={el} className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ display: 'none' }}>
      <div ref={arrow} className="h-0 w-0" style={{ borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderLeft: '26px solid #ffc93c', filter: 'drop-shadow(0 0 2px #2b2118) drop-shadow(0 0 1px #2b2118)' }} />
      <span ref={label} className="whitespace-nowrap rounded-full border-2 border-ink/80 bg-capiz/90 px-2 py-0.5 font-display text-xs font-extrabold text-ink shadow-chunky" />
    </div>
  );
}

/**
 * Mini compass strip (top-center): N/E/S/W headings and markers for points of
 * interest. Updated with requestAnimationFrame (no React re-render per frame).
 */
import { useEffect, useRef } from 'react';
import { playerState } from '@/engine/playerState';
import { allPois, type Poi } from '@/engine/pois';

const WIDTH = 320;
/** Degrees visible across the strip. */
const SPAN = 150;
const HEADINGS: [string, number][] = [
  ['N', 0],
  ['NE', 45],
  ['E', 90],
  ['SE', 135],
  ['S', 180],
  ['SW', 225],
  ['W', 270],
  ['NW', 315],
];
const POI_STYLE: Record<Poi['kind'], { char: string; color: string }> = {
  goal: { char: '✦', color: '#ffc93c' },
  npc: { char: '!', color: '#ffc93c' },
  coin: { char: '₱', color: '#ff8a3d' },
  tarsi: { char: '●', color: '#a7825f' },
  mission: { char: '◆', color: '#2bc4b4' },
};

/** Heading in degrees where 0 = north (-Z), 90 = east (+X). */
function headingOf(yaw: number) {
  return (((-yaw * 180) / Math.PI) % 360 + 360) % 360;
}

function rel(target: number, heading: number) {
  return ((target - heading + 540) % 360) - 180;
}

export function Compass() {
  const strip = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const h = headingOf(playerState.yaw);
      const s = strip.current;
      if (s) {
        for (const el of Array.from(s.children) as HTMLElement[]) {
          const deg = parseFloat(el.dataset.deg ?? '0');
          const r = rel(deg, h);
          el.style.opacity = Math.abs(r) > SPAN / 2 ? '0' : String(1 - Math.abs(r) / (SPAN / 2) * 0.6);
          el.style.transform = `translateX(${(r / SPAN) * WIDTH}px)`;
        }
      }
      const m = markers.current;
      if (m) {
        const list = [...allPois()];
        while (m.children.length < list.length) {
          const d = document.createElement('div');
          d.className = 'absolute left-1/2 top-0 -ml-2 w-4 text-center font-display text-sm font-extrabold drop-shadow-[0_1px_0_#2a1f1a]';
          m.appendChild(d);
        }
        Array.from(m.children).forEach((el, i) => {
          const e = el as HTMLElement;
          const p = list[i];
          if (!p) {
            e.style.display = 'none';
            return;
          }
          const dx = p.pos.x - playerState.position.x;
          const dz = p.pos.z - playerState.position.z;
          const bearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
          const r = Math.max(-SPAN / 2, Math.min(SPAN / 2, rel(bearing, h)));
          const st = POI_STYLE[p.kind];
          e.style.display = 'block';
          e.textContent = st.char;
          e.style.color = st.color;
          e.style.transform = `translateX(${(r / SPAN) * WIDTH}px)`;
          e.style.opacity = Math.abs(r) >= SPAN / 2 ? '0.45' : '1';
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2">
      <div className="relative h-9 overflow-hidden rounded-full border-4 border-ink/80 bg-capiz/90 shadow-chunky" style={{ width: WIDTH }}>
        <div ref={strip} className="absolute inset-0">
          {HEADINGS.map(([label, deg]) => (
            <div key={label} data-deg={deg} className={`absolute left-1/2 top-1 -ml-3 w-6 text-center font-display font-extrabold ${label === 'N' ? 'text-jeep-red' : label.length === 1 ? 'text-ink' : 'text-ink/50 text-xs leading-6'}`}>
              {label}
            </div>
          ))}
        </div>
        <div ref={markers} className="absolute inset-x-0 bottom-0 h-4" />
        <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-jeep-red/70" />
      </div>
    </div>
  );
}

/** Blue tint + caustic shimmer while the camera is under the water surface. */
import { useEffect, useRef } from 'react';
import { playerState } from '@/engine/playerState';
import { setMuffled } from '@/audio/sfx';

export function UnderwaterTint() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let was = false;
    const loop = () => {
      const u = playerState.underwater;
      if (el.current) el.current.style.opacity = u ? '1' : '0';
      if (u !== was) {
        was = u;
        setMuffled(u);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setMuffled(false);
    };
  }, []);
  return (
    <div
      ref={el}
      className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
      style={{ opacity: 0, background: 'radial-gradient(ellipse at 50% 20%, rgba(90,180,220,0.35), rgba(10,60,110,0.6))', mixBlendMode: 'multiply' }}
    />
  );
}

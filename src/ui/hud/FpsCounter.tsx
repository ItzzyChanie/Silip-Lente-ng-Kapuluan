/** Small FPS / draw-call readout (Settings → Show FPS, or the dev panel). */
import { useEffect, useState } from 'react';
import { perf } from '@/engine/perf';

export function FpsCounter() {
  const [s, setS] = useState({ fps: 0, calls: 0, tris: 0 });
  useEffect(() => {
    const id = window.setInterval(() => setS({ fps: Math.round(perf.fps), calls: perf.drawCalls, tris: perf.triangles }), 500);
    return () => window.clearInterval(id);
  }, []);
  const color = s.fps >= 55 ? 'text-rice' : s.fps >= 35 ? 'text-jeep-yellow' : 'text-jeep-red';
  return (
    <div className="pointer-events-none absolute bottom-3 right-3 z-30 rounded-xl bg-ink/70 px-3 py-1 font-mono text-xs text-white">
      <span className={`font-bold ${color}`}>{s.fps} FPS</span> · {s.calls} calls · {(s.tris / 1000).toFixed(0)}k tris
    </div>
  );
}

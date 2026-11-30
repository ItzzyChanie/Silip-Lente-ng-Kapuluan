/**
 * Jeepney ride transition: a parallax road trip (hills, palms, road dashes)
 * with a bouncing jeepney, then the level loads. ~2.8 seconds.
 */
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useGame } from '@/store/gameStore';
import { useLobby } from '@/store/lobbyStore';
import { getLevel } from '@/levels/registry';
import { sfx } from '@/audio/sfx';
import { STR } from '@/i18n/strings';

function Jeep() {
  return (
    <svg width="260" height="140" viewBox="0 0 260 140">
      <g stroke="#2a1f1a" strokeWidth="4" strokeLinejoin="round">
        <rect x="20" y="30" width="170" height="70" rx="14" fill="#e23b3b" />
        <rect x="20" y="22" width="178" height="14" rx="6" fill="#faf6ee" />
        {[36, 74, 112, 150].map((x) => (
          <rect key={x} x={x} y="44" width="30" height="24" rx="5" fill="#9fd8f0" />
        ))}
        <rect x="20" y="78" width="170" height="8" fill="#ffc93c" />
        <rect x="20" y="86" width="170" height="6" fill="#2f6fdb" />
        <path d="M190 50 h34 q14 0 16 16 v28 h-50 z" fill="#d9e2ea" />
        <rect x="232" y="72" width="12" height="10" rx="3" fill="#ffd27a" />
        <path d="M206 50 l8 -16 l6 16" fill="#d9e2ea" />
      </g>
      {[60, 200].map((x) => (
        <motion.g key={x} animate={{ rotate: 360 }} transition={{ duration: 0.4, repeat: Infinity, ease: 'linear' }} style={{ originX: `${x}px`, originY: '104px' }}>
          <circle cx={x} cy="104" r="20" fill="#2b2b30" stroke="#2a1f1a" strokeWidth="4" />
          <circle cx={x} cy="104" r="8" fill="#d9e2ea" />
          <rect x={x - 2} y="88" width="4" height="12" fill="#d9e2ea" />
        </motion.g>
      ))}
    </svg>
  );
}

export function JeepneyRide() {
  const ride = useLobby((s) => s.ride);
  useEffect(() => {
    if (!ride) return;
    sfx.select();
    const t = window.setTimeout(() => {
      useLobby.getState().endRide();
      useGame.getState().startLevel(ride);
    }, 2800);
    return () => window.clearTimeout(t);
  }, [ride]);
  if (!ride) return null;
  const name = getLevel(ride).name;

  return (
    <motion.div className="absolute inset-0 z-40 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'linear-gradient(#7cc4ff, #ffe5c4 70%)' }}>
      {/* far hills */}
      <motion.div className="absolute bottom-[34%] flex" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} className="mx-[-30px] h-40 w-72 rounded-t-full border-4 border-ink/40" style={{ background: i % 2 ? '#5fa86a' : '#6dbb4a' }} />
        ))}
      </motion.div>
      {/* palms */}
      <motion.div className="absolute bottom-[28%] flex gap-40" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} className="relative h-48 w-10">
            <div className="absolute bottom-0 left-4 h-40 w-3 rounded bg-[#9b7653]" />
            <div className="absolute left-0 top-0 h-10 w-12 rounded-full bg-[#3f9f4a]" />
          </div>
        ))}
      </motion.div>
      {/* road */}
      <div className="absolute inset-x-0 bottom-0 h-[30%] border-t-8 border-[#c9b89c] bg-[#5a5a60]">
        <motion.div className="absolute top-1/2 flex gap-16" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}>
          {Array.from({ length: 40 }, (_, i) => (
            <div key={i} className="h-3 w-16 rounded bg-jeep-yellow" />
          ))}
        </motion.div>
      </div>
      <motion.div className="absolute bottom-[14%] left-1/2 -translate-x-1/2" initial={{ x: '-120vw' }} animate={{ x: ['-60vw', '-50%', '-50%', '60vw'] }} transition={{ duration: 2.8, times: [0, 0.3, 0.75, 1] }}>
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 0.25, repeat: Infinity }}>
          <Jeep />
        </motion.div>
      </motion.div>
      <motion.p className="absolute inset-x-0 top-[18%] text-center font-display text-5xl font-extrabold text-white [-webkit-text-stroke:4px_#2a1f1a] [paint-order:stroke_fill]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }}>
        {STR.lobby.rideTo(name)}
      </motion.p>
      <motion.p className="absolute inset-x-0 top-[30%] text-center font-display text-2xl font-bold text-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        {STR.lobby.para}
      </motion.p>
    </motion.div>
  );
}

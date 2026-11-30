/** Radial emote menu (hold G, flick the mouse toward an emote, release). */
import { AnimatePresence, motion } from 'framer-motion';
import { useHud } from '@/store/hudStore';
import { EMOTES, WHEEL_EMOTES } from '@/characters/poses';

const ICONS: Record<string, string> = { wave: '👋', peace: '✌️', pogi: '😎', mano: '🙏', dance: '💃', snap: '📸', cheer: '🎉', think: '🤔', sit: '🪑' };
const R = 118;

export function EmoteWheel() {
  const open = useHud((s) => s.emoteWheel);
  const sel = useHud((s) => s.wheelSel);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-30 m-auto h-[320px] w-[320px]"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        >
          <div className="absolute inset-6 rounded-full border-4 border-ink/70 bg-capiz/80 shadow-chunky backdrop-blur-sm" />
          {WHEEL_EMOTES.map((id, i) => {
            const a = (i / WHEEL_EMOTES.length) * Math.PI * 2;
            const x = 160 + Math.sin(a) * R;
            const y = 160 - Math.cos(a) * R;
            const on = i === sel;
            return (
              <motion.div
                key={id}
                className={`absolute flex h-16 w-16 flex-col items-center justify-center rounded-full border-4 ${on ? 'border-ink bg-jeep-yellow' : 'border-ink/40 bg-white'}`}
                style={{ left: x - 32, top: y - 32 }}
                animate={{ scale: on ? 1.22 : 1 }}
              >
                <span className="text-2xl leading-none">{ICONS[id]}</span>
              </motion.div>
            );
          })}
          <div className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-ink/80 bg-jeep-red text-center font-display text-sm font-extrabold leading-tight text-white">
            {sel >= 0 ? EMOTES[WHEEL_EMOTES[sel]].label : 'Emote'}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

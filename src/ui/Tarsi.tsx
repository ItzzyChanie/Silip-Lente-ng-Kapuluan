/**
 * Tarsi the tarsier as a 2D UI mascot (loading screen, hint bubbles): fluffy
 * round body, huge shiny eyes that blink and look around, curly tail.
 */
import { motion } from 'framer-motion';

export function TarsiIcon({ size = 120, hop = true }: { size?: number; hop?: boolean }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      animate={hop ? { y: [0, -10, 0, 0], scaleY: [1, 1.04, 0.94, 1] } : undefined}
      transition={hop ? { duration: 1.2, repeat: Infinity, times: [0, 0.3, 0.55, 1], ease: 'easeInOut' } : undefined}
    >
      {/* tail */}
      <motion.path
        d="M84 92 C108 96 112 74 98 70 C88 67 86 80 95 80"
        fill="none"
        stroke="#8a6a4f"
        strokeWidth="5"
        strokeLinecap="round"
        animate={{ rotate: [0, 8, 0] }}
        style={{ originX: '84px', originY: '92px' }}
        transition={{ duration: 1.6, repeat: Infinity }}
      />
      {/* body */}
      <ellipse cx="60" cy="86" rx="26" ry="22" fill="#a7825f" stroke="#2a1f1a" strokeWidth="3" />
      <ellipse cx="60" cy="90" rx="15" ry="13" fill="#c9a98a" />
      {/* ears */}
      <ellipse cx="30" cy="30" rx="12" ry="14" fill="#a7825f" stroke="#2a1f1a" strokeWidth="3" />
      <ellipse cx="90" cy="30" rx="12" ry="14" fill="#a7825f" stroke="#2a1f1a" strokeWidth="3" />
      <ellipse cx="30" cy="31" rx="6" ry="8" fill="#e3a3a3" />
      <ellipse cx="90" cy="31" rx="6" ry="8" fill="#e3a3a3" />
      {/* head */}
      <circle cx="60" cy="50" r="32" fill="#b48d69" stroke="#2a1f1a" strokeWidth="3" />
      {/* eyes */}
      {[42, 78].map((x) => (
        <g key={x}>
          <circle cx={x} cy="48" r="15" fill="#fff8e6" stroke="#2a1f1a" strokeWidth="2.5" />
          <motion.g animate={{ x: [0, 3, 3, -3, -3, 0] }} transition={{ duration: 5, repeat: Infinity }}>
            <circle cx={x} cy="49" r="10.5" fill="#3b2418" />
            <circle cx={x + 3.5} cy="45" r="3.6" fill="#fff" />
            <circle cx={x - 3} cy="53" r="1.6" fill="#fff" />
          </motion.g>
          {/* eyelid blink */}
          <motion.rect
            x={x - 16}
            y={32}
            width={32}
            fill="#b48d69"
            initial={{ height: 0 }}
            animate={{ height: [0, 0, 32, 0, 0] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }}
          />
        </g>
      ))}
      {/* nose + smile */}
      <ellipse cx="60" cy="64" rx="3.5" ry="2.5" fill="#5e3a24" />
      <path d="M54 69 Q60 74 66 69" fill="none" stroke="#2a1f1a" strokeWidth="2.5" strokeLinecap="round" />
      {/* hands */}
      <ellipse cx="44" cy="100" rx="6" ry="4.5" fill="#c9a98a" stroke="#2a1f1a" strokeWidth="2" />
      <ellipse cx="76" cy="100" rx="6" ry="4.5" fill="#c9a98a" stroke="#2a1f1a" strokeWidth="2" />
    </motion.svg>
  );
}

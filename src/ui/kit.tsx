/**
 * Shared UI kit: chunky rounded menu cards, buttons, sliders and toggles with
 * Filipino accents (jeepney stripe, banderitas), plus keyboard navigation.
 */
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { FESTIVE } from '@/art/palette';
import { sfx } from '@/audio/sfx';

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

/** Row of little triangular flags. */
export function Banderitas({ count = 14, className = '' }: { count?: number; className?: string }) {
  return (
    <div className={`pointer-events-none flex justify-between ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          style={{
            width: 0,
            height: 0,
            borderLeft: '10px solid transparent',
            borderRight: '10px solid transparent',
            borderTop: `18px solid ${hex(FESTIVE[i % FESTIVE.length])}`,
            filter: 'drop-shadow(0 2px 0 rgba(42,31,26,0.35))',
            transformOrigin: 'top center',
          }}
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2.4 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }}
        />
      ))}
    </div>
  );
}

/**
 * Arrow-key / WASD navigation between `[data-nav]` elements in a container,
 * Escape → onBack. Focuses the first item on mount.
 */
export function useMenuNav(onBack?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = () => [...el.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')];
    const t = window.setTimeout(() => items()[0]?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        list[(i + 1) % list.length]?.focus();
        sfx.click();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        list[(i - 1 + list.length) % list.length]?.focus();
        sfx.click();
      } else if (e.code === 'Escape' && onBack) {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onBack]);
  return ref;
}

export function MenuCard({
  title,
  subtitle,
  children,
  onBack,
  width = 'w-[min(94vw,520px)]',
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  width?: string;
}) {
  const ref = useMenuNav(onBack);
  return (
    <motion.div
      ref={ref}
      className={`card relative max-h-[92vh] overflow-y-auto p-6 pt-8 ${width}`}
      initial={{ scale: 0.9, y: 24, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.94, y: 12, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div className="jeep-stripe absolute inset-x-0 top-0 h-3" />
      {onBack && (
        <button
          className="absolute left-3 top-5 rounded-xl p-1.5 hover:bg-ink/10 focus-visible:ring-4 focus-visible:ring-jeep-blue"
          onClick={() => {
            sfx.click();
            onBack();
          }}
          aria-label="Back"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
      )}
      {title && <h2 className="text-center font-display text-3xl font-extrabold text-jeep-red drop-shadow-[0_2px_0_#2a1f1a]">{title}</h2>}
      {subtitle && <p className="mb-2 text-center font-display font-semibold text-narra">{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </motion.div>
  );
}

export function MenuButton({
  icon,
  label,
  hint,
  onClick,
  variant = 'secondary',
  disabled,
  className = '',
}: {
  icon?: ReactNode;
  label: ReactNode;
  hint?: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  className?: string;
}) {
  const bg = variant === 'primary' ? 'btn-primary' : variant === 'danger' ? 'bg-jeep-red text-white' : 'btn-secondary';
  return (
    <button
      data-nav
      disabled={disabled}
      className={`btn ${bg} flex w-full items-center gap-3 text-left text-xl disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
      onMouseEnter={(e) => !disabled && e.currentTarget.focus()}
      onClick={() => {
        if (disabled) return;
        sfx.click();
        onClick?.();
      }}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="flex-1">
        {label}
        {hint && <span className="block font-body text-xs font-normal opacity-70">{hint}</span>}
      </span>
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format = (v) => v.toFixed(2),
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="flex items-center gap-3 py-1.5">
      <span className="w-40 shrink-0 font-display font-bold">{label}</span>
      <input
        data-nav
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-3 flex-1 cursor-pointer accent-jeep-red"
      />
      <span className="w-14 text-right font-mono text-sm">{format(value)}</span>
    </label>
  );
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button
      data-nav
      className="flex w-full items-center gap-3 rounded-xl py-1.5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-jeep-blue"
      onClick={() => {
        sfx.click();
        onChange(!value);
      }}
    >
      <span className="w-40 shrink-0 font-display font-bold">{label}</span>
      <span className={`relative h-7 w-14 rounded-full border-4 border-ink/70 transition-colors ${value ? 'bg-rice' : 'bg-ink/20'}`}>
        <motion.span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow" animate={{ left: value ? 28 : 3 }} />
      </span>
      {hint && <span className="text-xs opacity-70">{hint}</span>}
    </button>
  );
}

/** Full-screen dim + center layout for menus over the 3D background. */
export function Backdrop({ children, dim = 0.35 }: { children: ReactNode; dim?: number }) {
  return (
    <motion.div
      className="absolute inset-0 z-30 flex items-center justify-center"
      style={{ background: `radial-gradient(ellipse at center, rgba(42,31,26,${dim * 0.5}) 0%, rgba(42,31,26,${dim}) 100%)` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {children}
    </motion.div>
  );
}

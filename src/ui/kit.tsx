/**
 * Shared UI kit: chunky rounded menu cards, buttons, sliders and toggles with
 * Filipino accents (jeepney stripe, banderitas), plus keyboard navigation.
 */
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronsDown, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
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
    // preventScroll: a long card opens at its top (the ↓ arrow shows there is more).
    const t = window.setTimeout(() => items()[0]?.focus({ preventScroll: true }), 60);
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

/**
 * Round "more below" button for a scroll box: shown while there is content
 * under the fold, scrolls down when tapped, hidden at the very end (and shown
 * again after scrolling back up).
 */
export function ScrollMoreArrow({ target, className = '' }: { target: RefObject<HTMLElement>; className?: string }) {
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const update = () => setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 6);
    const ro = new ResizeObserver(update);
    const watch = () => {
      ro.disconnect();
      ro.observe(el);
      for (const c of el.children) ro.observe(c);
      update();
    };
    // Content changes (tabs, pictures loading) change the height.
    const mo = new MutationObserver(watch);
    mo.observe(el, { childList: true, subtree: true });
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    watch();
    return () => {
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [target]);
  return (
    <button
      type="button"
      data-scroll-more
      aria-label="Mag-scroll pababa"
      tabIndex={-1}
      aria-hidden={!more}
      className={`absolute bottom-2 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-[3px] border-ink/70 bg-jeep-yellow text-ink shadow-chunky transition-opacity duration-200 active:scale-95 ${more ? 'opacity-100' : 'pointer-events-none opacity-0'} ${className}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        const el = target.current;
        if (el) el.scrollBy({ top: Math.max(80, el.clientHeight * 0.7), behavior: 'smooth' });
      }}
    >
      <ChevronsDown className="h-5 w-5 animate-bounce" strokeWidth={3} />
    </button>
  );
}

/**
 * Scrollable box with the ↓ arrow. `className` styles the scrolling element
 * (put max-h / grid / padding there); `wrapClassName` the non-scrolling frame.
 */
export function ScrollArea({
  children,
  className = '',
  wrapClassName = '',
  style,
  arrowClassName,
  scrollRef,
}: {
  children: ReactNode;
  className?: string;
  wrapClassName?: string;
  style?: CSSProperties;
  arrowClassName?: string;
  scrollRef?: RefObject<HTMLDivElement>;
}) {
  const own = useRef<HTMLDivElement>(null);
  const ref = scrollRef ?? own;
  return (
    <div className={`relative flex min-h-0 flex-col ${wrapClassName}`}>
      <div ref={ref} className={`min-h-0 overflow-y-auto overscroll-contain ${className}`} style={{ touchAction: 'pan-y', ...style }} onWheel={(e) => e.stopPropagation()}>
        {children}
      </div>
      <ScrollMoreArrow target={ref} className={arrowClassName} />
    </div>
  );
}

/**
 * Props for a modal's dim backdrop: a tap/click on the backdrop itself (not on
 * the card, and only if the press also started there) closes the modal.
 */
export function useBackdropDismiss(onClose?: () => void) {
  const down = useRef(false);
  if (!onClose) return {};
  return {
    onPointerDown: (e: React.PointerEvent) => {
      down.current = e.target === e.currentTarget;
    },
    onClick: (e: React.MouseEvent) => {
      if (down.current && e.target === e.currentTarget) {
        down.current = false;
        sfx.click();
        onClose();
      }
    },
  };
}

/** Big round X for modals (easy to hit with a thumb). */
export function CloseButton({ onClose, label = 'Isara', className = '' }: { onClose: () => void; label?: string; className?: string }) {
  return (
    <button
      type="button"
      data-modal-close
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[3px] border-ink/70 bg-white text-ink shadow-chunky hover:bg-jeep-yellow/40 active:bg-jeep-yellow ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        sfx.click();
        onClose();
      }}
    >
      <X className="h-5 w-5" strokeWidth={3} />
    </button>
  );
}

export function MenuCard({
  title,
  subtitle,
  children,
  onBack,
  width = 'w-[min(94vw,520px)]',
  dismissOnOutside = true,
  bodyClassName = '',
  footer,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  width?: string;
  /** Tapping the dim area around the card = Back (off for forms being typed in). */
  dismissOnOutside?: boolean;
  bodyClassName?: string;
  /** Pinned under the scrolling body (always visible), e.g. the main button. */
  footer?: ReactNode;
}) {
  const ref = useMenuNav(onBack);
  const scroll = useRef<HTMLDivElement>(null);
  const back = useRef(onBack);
  back.current = onBack;
  // Tap outside the card (on the backdrop it sits in) = Back.
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || !dismissOnOutside) return;
    let down = false;
    const onDown = (e: PointerEvent) => (down = e.target === parent);
    const onClick = (e: MouseEvent) => {
      if (!down || e.target !== parent || !back.current) return;
      down = false;
      sfx.click();
      back.current();
    };
    parent.addEventListener('pointerdown', onDown);
    parent.addEventListener('click', onClick);
    return () => {
      parent.removeEventListener('pointerdown', onDown);
      parent.removeEventListener('click', onClick);
    };
  }, [ref, dismissOnOutside]);
  return (
    <motion.div
      ref={ref}
      className={`card relative flex max-h-[92vh] flex-col overflow-hidden ${width}`}
      initial={{ scale: 0.9, y: 24, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.94, y: 12, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div className="jeep-stripe absolute inset-x-0 top-0 z-10 h-3" />
      {onBack && (
        <button
          data-modal-close
          className="absolute left-3 top-5 z-10 rounded-xl p-1.5 hover:bg-ink/10 focus-visible:ring-4 focus-visible:ring-jeep-blue short:top-4"
          onClick={() => {
            sfx.click();
            onBack();
          }}
          aria-label="Back"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
      )}
      {/* The body scrolls; the stripe and the back arrow stay put. */}
      <ScrollArea scrollRef={scroll} wrapClassName="flex-1" className={`p-6 pt-8 short:px-4 short:pb-3 short:pt-4 ${footer ? '!pb-1' : ''} ${bodyClassName}`}>
        {title && <h2 className={`text-center font-display text-3xl font-extrabold text-jeep-red drop-shadow-[0_2px_0_#2a1f1a] short:text-2xl short:leading-tight ${onBack ? 'px-9' : ''}`}>{title}</h2>}
        {subtitle && <p className="mb-2 text-center font-display font-semibold text-narra short:mb-0.5 short:text-sm">{subtitle}</p>}
        <div className="mt-3 short:mt-1.5">{children}</div>
      </ScrollArea>
      {footer && <div className="shrink-0 px-6 pb-5 pt-2 short:px-4 short:pb-3 short:pt-1.5">{footer}</div>}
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
      className={`btn ${bg} flex w-full items-center gap-3 text-left text-xl disabled:cursor-not-allowed disabled:opacity-45 short:gap-2 short:py-1.5 short:text-lg ${className}`}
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
        {hint && <span className="block font-body text-xs font-normal opacity-70 short:hidden">{hint}</span>}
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

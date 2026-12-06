/**
 * On-screen controls for phones and tablets (input.touch):
 * - TouchLookLayer: left part of the screen is a floating joystick, the rest
 *   swipes the camera. A quick tap advances dialogue.
 * - TouchButtons: jump, camera (aim), shutter/place, interact, undo, dive and
 *   a side column for pause, map, mission log and the less used actions.
 * Buttons press the actions' bound keys, so every system that already reads
 * the keyboard (dialogue, HUD, photo system) works unchanged.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowBigUp, BookOpen, Camera, ChevronsDown, Ellipsis, Hand, ImagePlus, Lightbulb, Map, Pause, RotateCcw, ScrollText, Smartphone, Smile, SwitchCamera, X, ZoomIn, ZoomOut } from 'lucide-react';
import { input } from '@/engine/input';
import type { Action } from '@/engine/bindings';
import { playerState } from '@/engine/playerState';
import { useInteract } from '@/engine/interact';
import { useGame } from '@/store/gameStore';
import { usePhotoUI } from '@/store/photoStore';
import { useDialogue } from '@/game/dialogue';
import { useSettings } from '@/store/settingsStore';

/** Joystick radius in CSS px. */
const R = 56;
/** Swipe → mouse-movement units (the player controller applies sensitivity). */
const LOOK_SCALE = 1.5;

/** Touch screens: shrink the HUD on short (phone) screens so it leaves room for the controls. */
export function useTouchHudZoom() {
  const calc = () => (input.touch ? Math.min(1, Math.max(0.55, window.innerHeight / 680)) : 1);
  const [zoom, setZoom] = useState(calc);
  useEffect(() => {
    if (!input.touch) return;
    const on = () => setZoom(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return zoom;
}

/**
 * Tablets (touch screens whose short side is 600 px or more) get bigger
 * controls placed further from the edges. Returns the size factor for the
 * tablet layout (1 on a 820 px tall tablet, 0.85 to 1.25 on others), or 0 on
 * phones and desktops.
 */
export function tabletScale() {
  const short = Math.min(window.innerWidth, window.innerHeight);
  return input.touch && short >= 600 ? Math.min(1.25, Math.max(0.85, short / 820)) : 0;
}

export function useTabletScale() {
  const [k, setK] = useState(tabletScale);
  useEffect(() => {
    if (!input.touch) return;
    const on = () => setK(tabletScale());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return k;
}

/**
 * Tablet layout, in px at scale 1, measured from the screen corner to each
 * control's centre. Other HUD parts (dialogue, Tarsi hint) read it to stay clear.
 */
export const TABLET = {
  /** Joystick rest spot from the bottom-left corner, and its radius. */
  stick: { x: 195, y: 184, r: 72 },
  /** Right cluster from the bottom-right corner: [x, y, size]. */
  jump: [96, 96, 96],
  camera: [168, 172, 80],
  interact: [276, 182, 80],
  shoot: [212, 262, 92],
  undo: [180, 44, 52],
  putAway: [244, 44, 52],
  zoomIn: [356, 214, 52],
  zoomOut: [356, 150, 52],
  /** Top of the cluster shown outside photo mode (interact button top). */
  clusterTop: 222,
} as const;

/**
 * Phones: the free band between the joystick and the right-hand buttons, in
 * screen px from each edge (10 px gap). The dialogue box fits itself in there.
 * Keep in step with the phone spots in TouchButtons.
 */
export const PHONE_CLEAR = {
  /** Joystick rest ring: left 40 + diameter. */
  left: 40 + R * 2 + 10,
  /** Interact button: right 176 + size 60. */
  right: 176 + 60 + 10,
  /** In photo mode the zoom / put-away column (right 250 + size 44) reaches further. */
  rightPhoto: 250 + 44 + 10,
} as const;

/**
 * Style for a HUD overlay (dialog, log, guide) that should not shrink with the
 * phone HUD: `size` is the on-screen scale wanted (1 = normal size).
 */
export function useHudUnzoom(size = 1): { zoom: number } | undefined {
  const zoom = useTouchHudZoom();
  return zoom !== 1 ? { zoom: Math.max(zoom, size) / zoom } : undefined;
}

function useTouchPlaying() {
  const screen = useGame((s) => s.screen);
  const locked = useGame((s) => s.locked);
  const result = useGame((s) => s.result);
  return input.touch && screen === 'game' && locked && !result;
}

export function TouchLookLayer() {
  const playing = useTouchPlaying();
  const k = useTabletScale();
  const talking = useDialogue((s) => !!s.script);
  /** Stick radius: bigger on tablets. */
  const r = k ? Math.round(TABLET.stick.r * k) : R;
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const looks = useRef(new globalThis.Map<number, { x: number; y: number; t: number; moved: number }>());
  const [base, setBase] = useState<{ x: number; y: number } | null>(null);
  const knob = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (playing) return;
    stick.current = null;
    looks.current.clear();
    setBase(null);
    input.touchAxes = { x: 0, y: 0 };
    input.touchAction('run', false);
  }, [playing]);

  if (!playing) return null;

  const moveStick = (x: number, y: number) => {
    const s = stick.current!;
    let dx = x - s.x;
    let dy = y - s.y;
    const len = Math.hypot(dx, dy);
    if (len > r) {
      dx *= r / len;
      dy *= r / len;
    }
    const m = Math.min(1, len / r);
    const dead = m < 0.15;
    input.touchAxes = dead ? { x: 0, y: 0 } : { x: dx / r, y: -dy / r };
    // Push the stick all the way to run.
    input.touchAction('run', m > 0.92);
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  return (
    <div
      className="absolute inset-0 z-0 select-none"
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        if (!stick.current && e.clientX < window.innerWidth * 0.4) {
          stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          setBase({ x: e.clientX, y: e.clientY });
          return;
        }
        looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 });
      }}
      onPointerMove={(e) => {
        if (stick.current?.id === e.pointerId) {
          moveStick(e.clientX, e.clientY);
          return;
        }
        const l = looks.current.get(e.pointerId);
        if (!l) return;
        const dx = e.clientX - l.x;
        const dy = e.clientY - l.y;
        l.x = e.clientX;
        l.y = e.clientY;
        l.moved += Math.abs(dx) + Math.abs(dy);
        input.touchLook(dx * LOOK_SCALE, dy * LOOK_SCALE);
      }}
      onPointerUp={(e) => end(e.pointerId, true)}
      onPointerCancel={(e) => end(e.pointerId, false)}
    >
      {base ? (
        <div className="pointer-events-none absolute" style={{ left: base.x - r, top: base.y - r }}>
          <div className="rounded-full border-4 border-white/70 bg-ink/25" style={{ width: r * 2, height: r * 2 }} />
          <div ref={knob} className="absolute rounded-full border-4 border-ink/70 bg-white/85 shadow-chunky" style={circle(r, 0.57)} />
        </div>
      ) : (
        // Resting hint. On tablets the lifted dialogue box would cover it, so it hides while talking.
        !(k && talking) && (
          <div
            className="pointer-events-none absolute rounded-full border-4 border-dashed border-white/50 bg-ink/10"
            style={k ? { width: r * 2, height: r * 2, left: Math.round(TABLET.stick.x * k) - r, bottom: Math.round(TABLET.stick.y * k) - r } : { width: R * 2, height: R * 2, left: 40, bottom: 32 }}
          >
            <div className="absolute rounded-full bg-white/40" style={circle(r, 0.43)} />
          </div>
        )
      )}
    </div>
  );

  function end(id: number, tap: boolean) {
    if (stick.current?.id === id) {
      stick.current = null;
      setBase(null);
      input.touchAxes = { x: 0, y: 0 };
      input.touchAction('run', false);
      return;
    }
    const l = looks.current.get(id);
    looks.current.delete(id);
    // A quick tap (no swipe) advances dialogue like E / click.
    if (tap && l && l.moved < 12 && performance.now() - l.t < 300 && useDialogue.getState().script) input.tapCode('Enter');
  }
}

/** A circle `f` × the stick's diameter, centred in its parent (margins, not transform: the knob's transform follows the thumb). */
function circle(r: number, f: number): React.CSSProperties {
  const d = Math.round(r * 2 * f);
  return { width: d, height: d, left: '50%', top: '50%', marginLeft: -d / 2, marginTop: -d / 2 };
}

/** Round button: holds its action while pressed (or taps it once with `tap`). */
function Btn({ action, tap, onPress, children, size = 56, className = '', style, active }: {
  action?: Action;
  tap?: boolean;
  onPress?: () => void;
  children: ReactNode;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  active?: boolean;
}) {
  const [down, setDown] = useState(false);
  const release = () => {
    if (!down) return;
    setDown(false);
    if (action && !tap) input.touchAction(action, false);
  };
  return (
    <button
      type="button"
      className={`pointer-events-auto absolute flex select-none items-center justify-center rounded-full border-4 border-ink/80 shadow-chunky transition-transform ${
        down || active ? 'scale-95 bg-jeep-yellow' : 'bg-capiz/90'
      } ${className}`}
      style={{ width: size, height: size, touchAction: 'none', ...style }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDown(true);
        if (onPress) onPress();
        else if (action) {
          if (tap) input.tapAction(action);
          else input.touchAction(action, true);
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** Small side-column button. */
function SideBtn(props: Parameters<typeof Btn>[0]) {
  return <Btn size={44} {...props} className={`!relative ${props.className ?? ''}`} />;
}

type Spot = readonly [number, number, number];

export function TouchButtons() {
  const playing = useTouchPlaying();
  const k = useTabletScale();
  const hudZoom = useTouchHudZoom();
  /**
   * Size and position of a button: `phone` is [right, bottom, size] from the
   * bottom-right corner; on tablets the TABLET spot (centre) is used, scaled.
   */
  const at = (phone: Spot, tablet: Spot) => {
    if (!k) return { size: phone[2], style: { right: phone[0], bottom: phone[1] } };
    const size = Math.round(tablet[2] * k);
    return { size, style: { right: Math.round(tablet[0] * k - size / 2), bottom: Math.round(tablet[1] * k - size / 2) } };
  };
  const side = k ? Math.max(44, Math.round(52 * k)) : 44;
  const pad = k ? 24 : 0;
  const mode = usePhotoUI((s) => s.mode);
  const lens = usePhotoUI((s) => s.lens);
  const canUndo = usePhotoUI((s) => s.canUndo);
  const prompt = useInteract((s) => s.prompt);
  const talking = useDialogue((s) => !!s.script);
  const [more, setMore] = useState(false);
  const [swimming, setSwimming] = useState(false);
  const [emote, setEmote] = useState(false);

  // playerState isn't reactive: poll the swim flag for the dive button.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSwimming(playerState.swimming), 250);
    return () => window.clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (playing) return;
    setMore(false);
    setEmote(false);
  }, [playing]);

  if (!playing) return null;
  const aiming = mode === 'aim';
  const big = k ? 'h-11 w-11' : 'h-9 w-9';
  const icon = k ? 'h-9 w-9' : 'h-7 w-7';
  const small = k ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div className="pointer-events-none absolute inset-0 z-[26] select-none">
      {/* Main cluster, bottom-right */}
      <Btn action="jump" {...at([24, 28, 76], TABLET.jump)}>
        <ArrowBigUp className={big} />
      </Btn>
      {(aiming || mode === 'hold') && (
        <Btn action="shoot" tap {...at([112, 18, 76], TABLET.shoot)} className={aiming ? '!bg-jeep-red text-white' : '!bg-jeep-blue text-white'}>
          {aiming ? <Camera className={big} /> : <ImagePlus className={big} />}
        </Btn>
      )}
      {!swimming && (
        <Btn
          {...at([100, 100, 60], TABLET.camera)}
          active={aiming}
          onPress={() => {
            // Toggle: the photo system raises the camera while "aim" is held.
            if (aiming) input.touchAction('aim', false);
            else input.touchAction('aim', true);
          }}
        >
          <Camera className={icon} />
        </Btn>
      )}
      {swimming && (
        <Btn action="dive" {...at([100, 100, 60], TABLET.camera)}>
          <ChevronsDown className={icon} />
        </Btn>
      )}
      <Btn action="interact" tap {...at([176, 104, 60], TABLET.interact)} className={prompt || talking ? '' : 'opacity-50'} active={!!prompt}>
        <Hand className={icon} />
      </Btn>
      {/* Zoom lens: the mouse wheel's job (magnification changes the placed photo's size). */}
      {aiming && lens === 'zoom' && (
        <>
          <Btn {...at([250, 118, 44], TABLET.zoomIn)} onPress={() => input.tapCode('WheelUp')}>
            <ZoomIn className={small} />
          </Btn>
          <Btn {...at([250, 66, 44], TABLET.zoomOut)} onPress={() => input.tapCode('WheelDown')}>
            <ZoomOut className={small} />
          </Btn>
        </>
      )}
      {mode === 'hold' && (
        <Btn action="putAway" tap {...at([250, 24, 44], TABLET.putAway)}>
          <X className={small} />
        </Btn>
      )}
      {canUndo && (
        <Btn action="undo" tap {...at([198, 24, 44], TABLET.undo)}>
          <RotateCcw className={small} />
        </Btn>
      )}

      {/* Side column, right edge: pause, more (opens sideways), map, log */}
      {/* Starts just under the clock (the clock is part of the zoomed HUD). */}
      <div className="absolute flex flex-col items-end gap-2" style={{ right: 12 + pad, top: Math.round(92 * hudZoom) + 4 + pad / 2 }}>
        <SideBtn size={side} onPress={() => input.exitLock()}>
          <Pause className={small} />
        </SideBtn>
        <div className="flex flex-row-reverse items-center gap-2">
          <SideBtn size={side} active={more} onPress={() => setMore((m) => !m)}>
            <Ellipsis className={small} />
          </SideBtn>
          {more && (
            <>
              <SideBtn size={side} action="toggleView" tap>
                <SwitchCamera className={small} />
              </SideBtn>
              <SideBtn size={side} action="guide" tap>
                <BookOpen className={small} />
              </SideBtn>
              <SideBtn size={side} action="hint" tap>
                <Lightbulb className={small} />
              </SideBtn>
              <SideBtn
                size={side}
                active={emote}
                onPress={() => {
                  // Tap to open the emote wheel, swipe to pick, tap again to play it.
                  input.touchAction('emote', !emote);
                  setEmote(!emote);
                }}
              >
                <Smile className={small} />
              </SideBtn>
            </>
          )}
        </div>
        <SideBtn size={side} action="map" tap>
          <Map className={small} />
        </SideBtn>
        <SideBtn size={side} action="missionLog" tap>
          <ScrollText className={small} />
        </SideBtn>
      </div>
    </div>
  );
}

/** Asks to turn the phone sideways while playing in portrait. */
export function RotatePhoneHint() {
  const [portrait, setPortrait] = useState(() => input.touch && window.innerHeight > window.innerWidth);
  const tutorials = useSettings((s) => s.tutorials);
  useEffect(() => {
    if (!input.touch) return;
    const on = () => setPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  if (!portrait) return null;
  return (
    <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-ink/90 p-8 text-center text-white">
      <Smartphone className="h-16 w-16 rotate-90 animate-pulse" />
      <p className="font-display text-2xl font-extrabold">I-rotate ang phone</p>
      <p className="text-sm opacity-80">{tutorials ? 'Mas maganda ang laro nang nakahiga ang phone (landscape).' : 'Landscape mode, please.'}</p>
    </div>
  );
}

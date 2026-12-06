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

/** Tablets (touch screens whose short side is 600 px or more): extra room between the controls and the screen edges. */
export function useTabletPad() {
  const calc = () => (input.touch && Math.min(window.innerWidth, window.innerHeight) >= 600 ? 24 : 0);
  const [pad, setPad] = useState(calc);
  useEffect(() => {
    if (!input.touch) return;
    const on = () => setPad(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return pad;
}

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
  const pad = useTabletPad();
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
    if (len > R) {
      dx *= R / len;
      dy *= R / len;
    }
    const m = Math.min(1, len / R);
    const dead = m < 0.15;
    input.touchAxes = dead ? { x: 0, y: 0 } : { x: dx / R, y: -dy / R };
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
        <div className="pointer-events-none absolute" style={{ left: base.x - R, top: base.y - R }}>
          <div className="h-28 w-28 rounded-full border-4 border-white/70 bg-ink/25" />
          <div ref={knob} className="absolute left-1/2 top-1/2 -ml-8 -mt-8 h-16 w-16 rounded-full border-4 border-ink/70 bg-white/85 shadow-chunky" />
        </div>
      ) : (
        <div className="pointer-events-none absolute h-28 w-28 rounded-full border-4 border-dashed border-white/50 bg-ink/10" style={{ left: 40 + pad, bottom: 32 + pad }}>
          <div className="absolute left-1/2 top-1/2 -ml-6 -mt-6 h-12 w-12 rounded-full bg-white/40" />
        </div>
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

export function TouchButtons() {
  const playing = useTouchPlaying();
  const pad = useTabletPad();
  const hudZoom = useTouchHudZoom();
  /** Button position measured from the bottom-right corner (+ tablet edge room). */
  const at = (right: number, bottom: number) => ({ right: right + pad, bottom: bottom + pad });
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
  const icon = 'h-7 w-7';
  const small = 'h-5 w-5';

  return (
    <div className="pointer-events-none absolute inset-0 z-[26] select-none">
      {/* Main cluster, bottom-right */}
      <Btn action="jump" size={76} style={at(24, 28)}>
        <ArrowBigUp className="h-9 w-9" />
      </Btn>
      {(aiming || mode === 'hold') && (
        <Btn action="shoot" tap size={76} style={at(112, 18)} className={aiming ? '!bg-jeep-red text-white' : '!bg-jeep-blue text-white'}>
          {aiming ? <Camera className="h-9 w-9" /> : <ImagePlus className="h-9 w-9" />}
        </Btn>
      )}
      {!swimming && (
        <Btn
          size={60}
          active={aiming}
          style={at(100, 100)}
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
        <Btn action="dive" size={60} style={at(100, 100)}>
          <ChevronsDown className={icon} />
        </Btn>
      )}
      <Btn action="interact" tap size={60} style={at(176, 104)} className={prompt || talking ? '' : 'opacity-50'} active={!!prompt}>
        <Hand className={icon} />
      </Btn>
      {/* Zoom lens: the mouse wheel's job (magnification changes the placed photo's size). */}
      {aiming && lens === 'zoom' && (
        <>
          <Btn size={44} style={at(250, 118)} onPress={() => input.tapCode('WheelUp')}>
            <ZoomIn className={small} />
          </Btn>
          <Btn size={44} style={at(250, 66)} onPress={() => input.tapCode('WheelDown')}>
            <ZoomOut className={small} />
          </Btn>
        </>
      )}
      {mode === 'hold' && (
        <Btn action="putAway" tap size={44} style={at(250, 24)}>
          <X className={small} />
        </Btn>
      )}
      {canUndo && (
        <Btn action="undo" tap size={44} style={at(198, 24)}>
          <RotateCcw className={small} />
        </Btn>
      )}

      {/* Side column, right edge: pause, more (opens sideways), map, log */}
      {/* Starts just under the clock (the clock is part of the zoomed HUD). */}
      <div className="absolute flex flex-col items-end gap-2" style={{ right: 12 + pad, top: Math.round(92 * hudZoom) + 4 + pad / 2 }}>
        <SideBtn onPress={() => input.exitLock()}>
          <Pause className={small} />
        </SideBtn>
        <div className="flex flex-row-reverse items-center gap-2">
          <SideBtn active={more} onPress={() => setMore((m) => !m)}>
            <Ellipsis className={small} />
          </SideBtn>
          {more && (
            <>
              <SideBtn action="toggleView" tap>
                <SwitchCamera className={small} />
              </SideBtn>
              <SideBtn action="guide" tap>
                <BookOpen className={small} />
              </SideBtn>
              <SideBtn action="hint" tap>
                <Lightbulb className={small} />
              </SideBtn>
              <SideBtn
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
        <SideBtn action="map" tap>
          <Map className={small} />
        </SideBtn>
        <SideBtn action="missionLog" tap>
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

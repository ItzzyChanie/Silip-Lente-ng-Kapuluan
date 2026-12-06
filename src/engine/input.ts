/**
 * Input system: keyboard + mouse + pointer lock, mapped to rebindable actions.
 * Game code polls it every frame (isDown / pressed); edges are cleared after
 * each rendered frame via R3F's addAfterEffect (see GameCanvas).
 */
import { DEFAULT_BINDINGS, type Action, type Bindings } from './bindings';
import { NATIVE } from '@/platform';

type LockListener = (locked: boolean) => void;

/**
 * Touch mode: phones/tablets (coarse pointer) or `?touch` in the URL for
 * testing on a PC. There is no pointer lock on touch screens, so "locked"
 * becomes a virtual flag meaning "playing" — every system that checks
 * input.locked keeps working — and the on-screen controls feed the actions.
 */
function detectTouch() {
  if (typeof window === 'undefined') return false;
  const q = new URLSearchParams(window.location.search);
  if (q.has('touch')) return q.get('touch') !== '0';
  return window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
}
export const TOUCH = detectTouch();

class InputManager {
  private down = new Set<string>();
  private pressedCodes = new Set<string>();
  private releasedCodes = new Set<string>();
  private lockListeners = new Set<LockListener>();
  private errorListeners = new Set<(msg: string) => void>();
  private element: HTMLElement | null = null;
  private lastUnlock = 0;

  bindings: Bindings = DEFAULT_BINDINGS;
  mouseDX = 0;
  mouseDY = 0;
  wheel = 0;
  locked = false;
  /** When false (menus/dialogue open) game actions read as idle. */
  enabled = true;
  /** On-screen controls instead of keyboard/mouse + pointer lock. */
  readonly touch = TOUCH;
  /** Virtual joystick, x = strafe right, y = forward, each in [-1, 1]. */
  touchAxes = { x: 0, y: 0 };

  attach(el: HTMLElement) {
    if (this.element === el) return;
    this.detach();
    this.element = el;
    window.addEventListener('keydown', this.onKeyDown, { capture: true });
    window.addEventListener('keyup', this.onKeyUp, { capture: true });
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('contextmenu', this.onContextMenu);
    document.addEventListener('pointerlockchange', this.onLockChange);
    document.addEventListener('pointerlockerror', this.onLockError);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  detach() {
    if (!this.element) return;
    window.removeEventListener('keydown', this.onKeyDown, { capture: true });
    window.removeEventListener('keyup', this.onKeyUp, { capture: true });
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('contextmenu', this.onContextMenu);
    document.removeEventListener('pointerlockchange', this.onLockChange);
    document.removeEventListener('pointerlockerror', this.onLockError);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.element = null;
  }

  // ---------- Queries ----------
  isDown(a: Action) {
    if (!this.enabled) return false;
    return this.bindings[a].some((c) => this.down.has(c));
  }
  pressed(a: Action) {
    if (!this.enabled) return false;
    return this.bindings[a].some((c) => this.pressedCodes.has(c));
  }
  released(a: Action) {
    return this.bindings[a].some((c) => this.releasedCodes.has(c));
  }
  /** Raw code edge (used by the key-rebinding screen and dev shortcuts). */
  codePressed(code: string) {
    return this.pressedCodes.has(code);
  }

  /** Movement axes in [-1, 1]: x = strafe right, y = forward. */
  moveAxes() {
    const x = (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
    const y = (this.isDown('forward') ? 1 : 0) - (this.isDown('back') ? 1 : 0);
    if (x === 0 && y === 0 && this.touch && this.enabled) return { x: this.touchAxes.x, y: this.touchAxes.y };
    return { x, y };
  }

  // ---------- Touch controls ----------
  /** Hold/release an action from an on-screen button (presses its first bound key). */
  touchAction(a: Action, down: boolean) {
    const code = this.bindings[a][0];
    if (!code) return;
    if (down) this.press(code);
    else this.release(code);
  }
  /** One-shot tap of an action. */
  tapAction(a: Action) {
    this.touchAction(a, true);
    window.setTimeout(() => this.touchAction(a, false), 60);
  }
  /** One-shot tap of a raw key code (e.g. Enter to advance dialogue). */
  tapCode(code: string) {
    this.press(code);
    window.setTimeout(() => this.release(code), 60);
  }
  /** Camera swipe, in mouse-movement units. */
  touchLook(dx: number, dy: number) {
    if (!this.locked) return;
    this.mouseDX += dx;
    this.mouseDY += dy;
  }
  private setVirtualLock(v: boolean) {
    if (this.locked === v) return;
    if (!v) this.onBlur();
    this.locked = v;
    this.lockListeners.forEach((l) => l(v));
  }
  private enterFullscreen() {
    // The Android app is already full screen and landscape (MainActivity).
    if (NATIVE) return;
    const d = document.documentElement;
    if (document.fullscreenElement || !d.requestFullscreen) return;
    d.requestFullscreen({ navigationUI: 'hide' })
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
      .catch(() => {});
  }

  /** Test hook: simulate a key/mouse code being held or released. */
  simulate(code: string, down: boolean) {
    if (down) this.press(code);
    else this.release(code);
  }

  /** Test hook: pretend the pointer is locked (headless browsers can't lock). */
  forceLocked(v: boolean) {
    this.locked = v;
    this.lockListeners.forEach((l) => l(v));
  }

  endFrame() {
    this.pressedCodes.clear();
    this.releasedCodes.clear();
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.wheel = 0;
  }

  // ---------- Pointer lock ----------
  requestLock() {
    if (this.touch) {
      this.enterFullscreen();
      this.setVirtualLock(true);
      return;
    }
    const el = this.element;
    if (!el || this.locked) return;
    // Browsers refuse re-locking ~1s after the user pressed Esc.
    if (performance.now() - this.lastUnlock < 1100) {
      this.errorListeners.forEach((l) => l('Sandali lang... click again in a moment.'));
      return;
    }
    try {
      const anyEl = el as HTMLElement & { requestPointerLock: (o?: unknown) => Promise<void> | void };
      const res = anyEl.requestPointerLock({ unadjustedMovement: true });
      if (res && typeof (res as Promise<void>).catch === 'function') {
        (res as Promise<void>).catch(() => {
          // unadjustedMovement unsupported on some platforms: retry plain.
          const r2 = anyEl.requestPointerLock();
          if (r2 && typeof (r2 as Promise<void>).catch === 'function') {
            (r2 as Promise<void>).catch(() => this.errorListeners.forEach((l) => l('Click again to play.')));
          }
        });
      }
    } catch {
      this.errorListeners.forEach((l) => l('Click again to play.'));
    }
  }

  exitLock() {
    if (this.touch) this.setVirtualLock(false);
    if (document.pointerLockElement) document.exitPointerLock();
  }

  onLock(l: LockListener) {
    this.lockListeners.add(l);
    return () => this.lockListeners.delete(l);
  }
  onLockErr(l: (msg: string) => void) {
    this.errorListeners.add(l);
    return () => this.errorListeners.delete(l);
  }

  // ---------- DOM handlers ----------
  private press(code: string) {
    if (!this.down.has(code)) this.pressedCodes.add(code);
    this.down.add(code);
  }
  private release(code: string) {
    if (this.down.has(code)) this.releasedCodes.add(code);
    this.down.delete(code);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (this.locked && (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'KeyF')) {
      e.preventDefault();
    }
    if (e.repeat) return;
    this.press(e.code);
  };
  private onKeyUp = (e: KeyboardEvent) => this.release(e.code);
  private onMouseDown = (e: MouseEvent) => {
    // Phones fire compatibility mouse events after every tap: ignore them.
    if (!this.locked || this.touch) return;
    this.press(`Mouse${e.button}`);
  };
  private onMouseUp = (e: MouseEvent) => this.release(`Mouse${e.button}`);
  private onMouseMove = (e: MouseEvent) => {
    if (!this.locked || this.touch) return;
    // Clamp occasional browser spikes right after locking.
    const clamp = (v: number) => Math.max(-250, Math.min(250, v));
    this.mouseDX += clamp(e.movementX);
    this.mouseDY += clamp(e.movementY);
  };
  private onWheel = (e: WheelEvent) => {
    if (!this.locked) return;
    this.wheel += Math.sign(e.deltaY);
    const code = e.deltaY < 0 ? 'WheelUp' : 'WheelDown';
    this.pressedCodes.add(code);
  };
  private onBlur = () => {
    this.down.forEach((c) => this.releasedCodes.add(c));
    this.down.clear();
    this.touchAxes = { x: 0, y: 0 };
  };
  private onContextMenu = (e: MouseEvent) => {
    if (this.locked || this.touch || e.target === this.element) e.preventDefault();
  };
  /** Touch: leaving the app (home button, call) pauses the game. */
  private onVisibility = () => {
    if (document.hidden && this.touch) this.exitLock();
  };
  private onLockChange = () => {
    const locked = document.pointerLockElement === this.element && !!this.element;
    if (!locked && this.locked) {
      this.lastUnlock = performance.now();
      this.onBlur();
    }
    this.locked = locked;
    this.lockListeners.forEach((l) => l(locked));
  };
  private onLockError = () => {
    this.errorListeners.forEach((l) => l('Click again to play.'));
  };
}

export const input = new InputManager();

/**
 * Input actions and their default key bindings. Codes are KeyboardEvent.code
 * values, plus "Mouse0/1/2" for mouse buttons and "WheelUp/WheelDown".
 */
export const ACTIONS = [
  'forward',
  'back',
  'left',
  'right',
  'run',
  'jump',
  'aim',
  'shoot',
  'slot1',
  'slot2',
  'slot3',
  'slot4',
  'slot5',
  'putAway',
  'undo',
  'interact',
  'missionLog',
  'emote',
  'toggleView',
  'photoMode',
  'hint',
  'guide',
  'map',
  'dive',
  'lens',
  'pause',
] as const;

export type Action = (typeof ACTIONS)[number];
export type Bindings = Record<Action, string[]>;

export const DEFAULT_BINDINGS: Bindings = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  run: ['ShiftLeft', 'ShiftRight'],
  jump: ['Space'],
  aim: ['Mouse2'],
  shoot: ['Mouse0'],
  slot1: ['Digit1'],
  slot2: ['Digit2'],
  slot3: ['Digit3'],
  slot4: ['Digit4'],
  slot5: ['Digit5'],
  putAway: ['KeyQ'],
  undo: ['KeyR'],
  interact: ['KeyE'],
  missionLog: ['Tab'],
  emote: ['KeyG'],
  toggleView: ['KeyV'],
  photoMode: ['KeyF'],
  hint: ['KeyT'],
  guide: ['KeyH'],
  map: ['KeyM'],
  dive: ['ControlLeft', 'KeyC'],
  lens: ['KeyC'],
  pause: ['Escape'],
};

/** Human-readable label for a binding code (used in prompts & settings). */
export function codeLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    Mouse0: 'Left Click',
    Mouse1: 'Middle Click',
    Mouse2: 'Right Click',
    ShiftLeft: 'Shift',
    ShiftRight: 'R-Shift',
    Space: 'Space',
    Escape: 'Esc',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    WheelUp: 'Wheel Up',
    WheelDown: 'Wheel Down',
  };
  return map[code] ?? code;
}

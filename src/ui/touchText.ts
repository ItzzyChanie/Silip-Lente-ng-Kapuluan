/**
 * Level text (welcome steps, objectives, hints, dialogue) is written for the
 * keyboard and mouse. On phones / tablets this swaps those instructions for
 * the on-screen buttons: ✋ = interact, the lens box under the photos, the
 * camera button and the red shutter, the side buttons (🗺 map, 📘 guide).
 */
import { input } from '@/engine/input';

const RULES: [RegExp, string][] = [
  [/Maglakad gamit ang WASD, tumingin gamit ang mouse/g, 'Maglakad gamit ang joystick, i-swipe ang kanang bahagi ng screen para lumingon'],
  [/gamit ang WASD/g, 'gamit ang joystick'],
  [/(tumingin|lumingon) gamit ang mouse/g, '$1 sa pag-swipe'],
  [/Hold Right Click para itaas ang kamera/g, 'Pindutin ang camera button para itaas ang kamera'],
  [/Right[- ]Click para itaas ang kamera/gi, 'camera button para itaas ang kamera'],
  [/Left[- ]Click para kumuha/gi, 'pulang shutter para kumuha'],
  [/Habang nakataas, Left[- ]Click/gi, 'Habang nakataas, pindutin ang pulang shutter'],
  [/[Rr]ight[- ][Cc]lick/g, 'camera button'],
  [/[Ll]eft[- ][Cc]lick/g, 'pulang shutter'],
  [/kanang click/g, 'camera button'],
  [/kaliwang click/g, 'pulang shutter'],
  [/\(scroll habang nakataas ang kamera\)/g, '(pindutin ang + habang nakataas ang kamera)'],
  [/\(E\)/g, '(✋)'],
  [/\b(Pindutin|gamit|Gamitin) ang E\b/g, '$1 ang ✋'],
  [/\bPindutin ang C\b/g, 'I-tap ang lens box sa ibaba'],
  [/\(C\)/g, '(i-tap ang lens box)'],
  [/\bPindutin ang T\b/g, 'Pindutin ang 💡 (sa •••)'],
  [/\bPindutin ang V\b/g, 'Pindutin ang view button (sa •••)'],
  [/\bPindutin ang R\b/g, 'Pindutin ang ↶'],
  [/\bH = Gabay, M = Mapa\b/g, '📘 Gabay (sa •••) at 🗺 Mapa sa gilid'],
  [/\bM = Mapa, H = Gabay\b/g, '🗺 Mapa at 📘 Gabay (sa •••) sa gilid'],
  [/\(M\)/g, '(🗺)'],
  [/\bT = hint\b/g, '💡 = hint (sa •••)'],
];

/** `text` as a touch player should read it (unchanged with keyboard and mouse). */
export function forTouch(text: string): string;
export function forTouch(text: string | undefined): string | undefined;
export function forTouch(text: string | undefined) {
  if (!text || !input.touch) return text;
  let out = text;
  for (const [re, to] of RULES) out = out.replace(re, to);
  return out;
}

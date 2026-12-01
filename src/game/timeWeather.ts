/**
 * Time of day + weather. The clock starts at the level's own lighting and,
 * in Auto mode, runs through Umaga → Tanghali → Hapon → Gabi over the chosen
 * cycle length; it can be locked to one period in Settings. Weather is Auto
 * (mostly clear, sometimes fog or rain) or fixed. Caves keep their own light.
 * Lola's Orasan (in some places) skips to the next period.
 */
import { create } from 'zustand';
import type { LightPresetId } from '@/art/lightPresets';

export type Period = 'umaga' | 'tanghali' | 'hapon' | 'gabi';
export type Weather = 'clear' | 'fog' | 'rain';

export const PERIOD_PRESET: Record<Period, LightPresetId> = { umaga: 'morning', tanghali: 'noon', hapon: 'sunset', gabi: 'night' };
export const PERIOD_START: Record<Period, number> = { umaga: 6 * 60, tanghali: 11 * 60, hapon: 16.5 * 60, gabi: 19 * 60 };
export const PERIOD_NAME: Record<Period, string> = { umaga: 'Umaga', tanghali: 'Tanghali', hapon: 'Hapon', gabi: 'Gabi' };
export const PERIOD_ICON: Record<Period, string> = { umaga: '🌅', tanghali: '☀️', hapon: '🌇', gabi: '🌙' };
export const WEATHER_NAME: Record<Weather, string> = { clear: 'Maaraw', fog: 'Maulap', rain: 'Umuulan' };
export const WEATHER_ICON: Record<Weather, string> = { clear: '', fog: '🌫️', rain: '🌧️' };
const PERIODS: Period[] = ['umaga', 'tanghali', 'hapon', 'gabi'];

export function presetToPeriod(p: LightPresetId): Period {
  return p === 'noon' ? 'tanghali' : p === 'sunset' ? 'hapon' : p === 'night' ? 'gabi' : 'umaga';
}

export function periodAt(minutes: number): Period {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m >= PERIOD_START.umaga && m < PERIOD_START.tanghali) return 'umaga';
  if (m >= PERIOD_START.tanghali && m < PERIOD_START.hapon) return 'tanghali';
  if (m >= PERIOD_START.hapon && m < PERIOD_START.gabi) return 'hapon';
  return 'gabi';
}

export function nextPeriod(p: Period): Period {
  return PERIODS[(PERIODS.indexOf(p) + 1) % PERIODS.length];
}

/** "7:30 AM" */
export function clockText(minutes: number) {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

interface TimeState {
  /** Minutes since midnight. */
  minutes: number;
  period: Period;
  weather: Weather;
  /** The level keeps its own light (caves, indoor): no cycle, no weather. */
  fixed: boolean;
}

export const useTime = create<TimeState>()(() => ({ minutes: 7 * 60, period: 'umaga', weather: 'clear', fixed: false }));

/** Shared with Lighting (fog) and the rain particles; mutated every frame. */
export const weatherFx = { fog: 0, rain: 0 };

/** Jump the clock to a period (Orasan, story events like the Boracay sunset). */
export function setPeriod(p: Period) {
  useTime.setState({ minutes: PERIOD_START[p] + 30, period: p });
}

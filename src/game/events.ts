/**
 * Seasonal events. Paskong Pinoy runs through December (system date); a debug
 * override lets testers turn it on/off any time (localStorage 'silip-event').
 */
export type EventId = 'pasko';

export const EVENT_NAMES: Record<EventId, string> = { pasko: 'Paskong Pinoy' };

const KEY = 'silip-event';

export function eventOverride(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function setEventOverride(id: EventId, on: boolean | null) {
  const o = eventOverride();
  if (on === null) delete o[id];
  else o[id] = on;
  localStorage.setItem(KEY, JSON.stringify(o));
}

export function isEventActive(id: EventId, now = new Date()) {
  const o = eventOverride();
  if (id in o) return !!o[id];
  if (id === 'pasko') return now.getMonth() === 11;
  return false;
}

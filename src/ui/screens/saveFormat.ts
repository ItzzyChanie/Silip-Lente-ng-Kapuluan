import type { SaveData } from '@/store/saveStore';

export function formatPlayTime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function totalStars(s: SaveData) {
  return Object.values(s.levels).reduce((n, l) => n + l.stars, 0);
}

export function formatDate(ms: number) {
  return new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

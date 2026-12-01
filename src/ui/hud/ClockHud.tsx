/** Small clock pill (top-right, under the wallet): time of day + weather. */
import { useTime, clockText, PERIOD_ICON, PERIOD_NAME, WEATHER_ICON, WEATHER_NAME } from '@/game/timeWeather';

export function ClockHud() {
  const minutes = useTime((s) => s.minutes);
  const period = useTime((s) => s.period);
  const weather = useTime((s) => s.weather);
  const fixed = useTime((s) => s.fixed);
  if (fixed) return null;
  return (
    <div className="pointer-events-none absolute right-3 top-14 z-10 flex items-center gap-1 rounded-full border-2 border-ink/70 bg-capiz/90 px-2.5 py-0.5 font-display text-sm font-extrabold text-ink shadow-chunky">
      <span>{PERIOD_ICON[period]}</span>
      <span>{clockText(minutes)}</span>
      <span className="text-ink/60">· {PERIOD_NAME[period]}</span>
      {weather !== 'clear' && (
        <span className="ml-1">
          {WEATHER_ICON[weather]} {WEATHER_NAME[weather]}
        </span>
      )}
    </div>
  );
}

/**
 * Procedural ambient soundscapes per biome (no audio files): continuous beds
 * (waves, river, wind, insects, traffic hum, cave drone) plus random one-shot
 * events (bird chirps, roosters, church bells, tricycle horns, distant chatter,
 * water drips). Follows the SFX volume setting.
 */
import { useEffect } from 'react';
import { audio } from './sfx';
import { useSettings } from '@/store/settingsStore';

export type AmbienceId = 'birds' | 'insects' | 'waves' | 'wind' | 'river' | 'town' | 'traffic' | 'bells' | 'roosters' | 'cave' | 'jungle' | 'crowd' | 'lava';

let noiseBuf: AudioBuffer | null = null;
function noise(ctx: AudioContext) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/** A looping filtered-noise bed with a slow swell. Returns a stop function. */
function bed(out: AudioNode, ctx: AudioContext, type: BiquadFilterType, freq: number, q: number, level: number, swellHz: number, swellDepth: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = level;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = swellHz;
  const lg = ctx.createGain();
  lg.gain.value = level * swellDepth;
  lfo.connect(lg).connect(g.gain);
  src.connect(f).connect(g).connect(out);
  src.start();
  lfo.start();
  return () => {
    try {
      src.stop();
      lfo.stop();
    } catch {
      /* already stopped */
    }
  };
}

function tone(out: AudioNode, ctx: AudioContext, f0: number, f1: number, dur: number, peak: number, type: OscillatorType = 'sine', delay = 0) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function burst(out: AudioNode, ctx: AudioContext, freq: number, q: number, dur: number, peak: number, delay = 0) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

/** One-shot events per ambience: [min, max] seconds between them + the sound. */
const EVENTS: Partial<Record<AmbienceId, [number, number, (o: AudioNode, c: AudioContext) => void]>> = {
  birds: [0.6, 3.5, (o, c) => {
    const base = 2200 + Math.random() * 1800;
    const n = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) tone(o, c, base * (1 + Math.random() * 0.3), base * (0.7 + Math.random() * 0.6), 0.08 + Math.random() * 0.08, 0.025, 'sine', i * 0.12);
  }],
  jungle: [0.8, 3, (o, c) => {
    if (Math.random() < 0.3) tone(o, c, 900, 1400, 0.25, 0.02, 'triangle'); // hornbill-ish call
    else for (let i = 0; i < 3; i++) tone(o, c, 3000 + Math.random() * 1500, 2600, 0.06, 0.02, 'sine', i * 0.09);
  }],
  roosters: [14, 40, (o, c) => {
    tone(o, c, 520, 900, 0.12, 0.03, 'sawtooth');
    tone(o, c, 900, 820, 0.1, 0.03, 'sawtooth', 0.13);
    tone(o, c, 820, 1150, 0.45, 0.03, 'sawtooth', 0.24);
    tone(o, c, 1150, 600, 0.25, 0.022, 'sawtooth', 0.7);
  }],
  bells: [35, 70, (o, c) => {
    for (let k = 0; k < 3; k++) for (const [m, a] of [[1, 0.05], [2.4, 0.025], [3.1, 0.015]] as const) tone(o, c, 330 * m, 330 * m * 0.995, 2.6, a, 'sine', k * 1.1);
  }],
  town: [2, 6, (o, c) => {
    if (Math.random() < 0.25) for (const d of [0, 0.18]) tone(o, c, 440, 430, 0.12, 0.015, 'square', d); // tricycle horn
    else burst(o, c, 700 + Math.random() * 600, 4, 0.5 + Math.random() * 0.6, 0.02); // distant chatter
  }],
  crowd: [0.8, 2.2, (o, c) => burst(o, c, 600 + Math.random() * 900, 3, 0.4 + Math.random() * 0.5, 0.025)],
  traffic: [3, 9, (o, c) => {
    if (Math.random() < 0.5) for (const d of [0, 0.25]) tone(o, c, 392, 392, 0.2, 0.02, 'square', d); // jeepney horn
    else tone(o, c, 90, 140, 1.6, 0.03, 'sawtooth'); // passing engine
  }],
  cave: [1.5, 5, (o, c) => tone(o, c, 1400 + Math.random() * 900, 400, 0.12, 0.03, 'sine')], // water drip
  lava: [4, 10, (o, c) => tone(o, c, 45, 30, 2.2, 0.06, 'sawtooth')], // rumble
};

/** Continuous beds: filter type, freq, Q, level, swell Hz, swell depth. */
const BEDS: Partial<Record<AmbienceId, [BiquadFilterType, number, number, number, number, number]>> = {
  waves: ['lowpass', 520, 0.7, 0.05, 0.12, 0.8],
  river: ['bandpass', 1400, 0.8, 0.025, 0.3, 0.2],
  wind: ['lowpass', 380, 0.6, 0.025, 0.07, 0.7],
  insects: ['bandpass', 5200, 6, 0.01, 3.5, 0.6],
  traffic: ['lowpass', 160, 0.7, 0.03, 0.05, 0.3],
  cave: ['lowpass', 220, 1.2, 0.03, 0.04, 0.4],
  jungle: ['bandpass', 4200, 4, 0.008, 2.6, 0.7],
  lava: ['lowpass', 90, 1, 0.05, 0.15, 0.5],
};

export function Ambience({ ids }: { ids: AmbienceId[] }) {
  useEffect(() => {
    if (!ids.length) return;
    let alive = true;
    const stops: (() => void)[] = [];
    const timers: number[] = [];
    let started = false;
    const start = () => {
      if (started || !alive) return;
      let a: ReturnType<typeof audio>;
      try {
        a = audio();
      } catch {
        return;
      }
      if (a.ctx.state !== 'running') return; // wait for a user gesture
      started = true;
      const out = a.ctx.createGain();
      out.gain.value = 0.9;
      out.connect(a.out);
      stops.push(() => out.disconnect());
      for (const id of ids) {
        const b = BEDS[id];
        if (b) stops.push(bed(out, a.ctx, ...b));
        const e = EVENTS[id];
        if (e) {
          const loop = () => {
            if (!alive) return;
            if (useSettings.getState().sfxVolume > 0) e[2](out, a.ctx);
            timers.push(window.setTimeout(loop, (e[0] + Math.random() * (e[1] - e[0])) * 1000));
          };
          timers.push(window.setTimeout(loop, Math.random() * e[1] * 1000));
        }
      }
    };
    const poll = window.setInterval(start, 1000);
    start();
    return () => {
      alive = false;
      window.clearInterval(poll);
      timers.forEach((t) => window.clearTimeout(t));
      stops.forEach((s) => s());
    };
  }, [ids]);
  return null;
}

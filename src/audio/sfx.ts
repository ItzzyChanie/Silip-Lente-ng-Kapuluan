/**
 * Procedural sound effects with the raw Web Audio API (no audio files).
 * The AudioContext is created lazily on the first user gesture.
 */
import { useSettings } from '@/store/settingsStore';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  master!.gain.value = useSettings.getState().sfxVolume;
  return { ctx, out: master! };
}

/** Call from any user gesture so audio is allowed to start. */
export function unlockAudio() {
  try {
    audio();
  } catch {
    /* audio unsupported */
  }
}

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', peak = 0.2, delay = 0, slideTo?: number) {
  const { ctx, out } = audio();
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env(g, t, 0.005, peak, dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur: number, peak = 0.3, filterFreq = 3000, type: BiquadFilterType = 'bandpass', delay = 0, q = 1) {
  const { ctx, out } = audio();
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = filterFreq;
  f.Q.value = q;
  const g = ctx.createGain();
  env(g, t, 0.003, peak, dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.05);
}

function safe(fn: () => void) {
  return () => {
    try {
      fn();
    } catch {
      /* ignore audio errors */
    }
  };
}

export const sfx = {
  shutter: safe(() => {
    noise(0.04, 0.5, 4500, 'highpass');
    tone(1800, 0.03, 'square', 0.08);
    noise(0.06, 0.35, 2200, 'bandpass', 0.07, 2);
    tone(900, 0.04, 'square', 0.06, 0.07);
  }),
  print: safe(() => {
    for (let i = 0; i < 6; i++) tone(140 + (i % 2) * 30, 0.05, 'sawtooth', 0.04, 0.15 + i * 0.06);
    noise(0.4, 0.06, 900, 'lowpass', 0.15);
  }),
  place: safe(() => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.05));
    noise(0.7, 0.08, 6000, 'highpass', 0.05);
    tone(220, 0.6, 'triangle', 0.15, 0, 440);
  }),
  undo: safe(() => {
    tone(900, 0.35, 'sine', 0.12, 0, 220);
    tone(1200, 0.3, 'triangle', 0.06, 0.05, 300);
    noise(0.35, 0.08, 1500, 'bandpass', 0, 3);
  }),
  error: safe(() => {
    tone(160, 0.12, 'square', 0.1);
    tone(120, 0.16, 'square', 0.1, 0.13);
  }),
  pickup: safe(() => {
    tone(880, 0.12, 'triangle', 0.15);
    tone(1320, 0.18, 'triangle', 0.15, 0.08);
  }),
  click: safe(() => tone(1200, 0.03, 'triangle', 0.08)),
  raise: safe(() => {
    noise(0.08, 0.06, 1200, 'bandpass', 0, 2);
    tone(500, 0.06, 'sine', 0.04, 0.02, 700);
  }),
  select: safe(() => tone(700, 0.05, 'triangle', 0.08)),
};

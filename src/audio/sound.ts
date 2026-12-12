import type { Impact } from '../core/sim';
import type { Material } from '../parts/types';
import { onSettings, settings } from '../ui/settings';

// Every sound is synthesised on the fly with Web Audio: no sample files.

let ctx: AudioContext | null = null;
let sfxBus: GainNode;
let musicBus: GainNode;
let noise: AudioBuffer;

/** The audio context, created on first use (browsers only allow it after a user gesture). */
function audio(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  sfxBus = ctx.createGain();
  musicBus = ctx.createGain();
  sfxBus.connect(master);
  musicBus.connect(master);
  const apply = () => {
    sfxBus.gain.value = settings().sfx;
    musicBus.gain.value = settings().music * 0.35;
  };
  apply();
  onSettings(apply);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  return ctx;
}

// Fall silent while the page is hidden (another tab, or the app in the background).
globalThis.document?.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend();
  else void ctx.resume();
});

/** Call from user gestures: unlocks audio where autoplay is restricted. */
export function unlockAudio(): void {
  const a = audio();
  if (a && a.state === 'suspended') void a.resume();
}

interface Env {
  attack?: number;
  decay: number;
  peak?: number;
}

function envelope(a: AudioContext, at: number, e: Env): GainNode {
  const g = a.createGain();
  const peak = e.peak ?? 0.3;
  const attack = e.attack ?? 0.004;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + e.decay);
  return g;
}

function tone(type: OscillatorType, from: number, to: number, e: Env, delay = 0, bus?: AudioNode): void {
  const a = audio();
  if (!a || a.state !== 'running') return;
  const at = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + (e.attack ?? 0.004) + e.decay);
  const g = envelope(a, at, e);
  o.connect(g).connect(bus ?? sfxBus);
  o.start(at);
  o.stop(at + (e.attack ?? 0.004) + e.decay + 0.05);
}

function hiss(filter: BiquadFilterType, freq: number, e: Env, delay = 0, bus?: AudioNode): void {
  const a = audio();
  if (!a || a.state !== 'running') return;
  const at = a.currentTime + delay;
  const src = a.createBufferSource();
  src.buffer = noise;
  const f = a.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  const g = envelope(a, at, e);
  src.connect(f).connect(g).connect(bus ?? sfxBus);
  src.start(at, Math.random() * 0.5);
  src.stop(at + (e.attack ?? 0.004) + e.decay + 0.05);
}

export const sfx = {
  click: () => tone('square', 880, 880, { decay: 0.03, peak: 0.08 }),
  pick: () => tone('square', 440, 660, { decay: 0.06, peak: 0.08 }),
  place: () => {
    tone('sine', 180, 90, { decay: 0.09, peak: 0.25 });
    hiss('highpass', 3000, { decay: 0.02, peak: 0.05 });
  },
  rotate: () => tone('square', 1200, 1000, { decay: 0.02, peak: 0.05 }),
  remove: () => tone('square', 500, 200, { decay: 0.1, peak: 0.08 }),
  link: () => {
    tone('triangle', 600, 900, { decay: 0.08, peak: 0.12 });
    tone('triangle', 900, 1200, { decay: 0.08, peak: 0.1 }, 0.06);
  },
  start: () => [523, 659, 784].forEach((f, i) => tone('square', f, f, { decay: 0.08, peak: 0.08 }, i * 0.06)),
  stop: () => [784, 659, 523].forEach((f, i) => tone('square', f, f, { decay: 0.08, peak: 0.07 }, i * 0.05)),
  denied: () => tone('square', 200, 150, { decay: 0.12, peak: 0.08 }),
  win: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, { decay: 0.14, peak: 0.1 }, i * 0.11));
    tone('square', 1047, 1047, { decay: 0.5, peak: 0.1 }, 0.44);
    tone('triangle', 131, 131, { decay: 0.9, peak: 0.25 }, 0.44);
  },
  pop: () => hiss('highpass', 2500, { decay: 0.06, peak: 0.35 }),
  boom: () => {
    hiss('lowpass', 600, { attack: 0.01, decay: 0.9, peak: 0.6 });
    tone('sine', 90, 35, { attack: 0.01, decay: 0.7, peak: 0.5 });
  },
  snip: () => {
    hiss('highpass', 5000, { decay: 0.02, peak: 0.25 });
    hiss('highpass', 5000, { decay: 0.02, peak: 0.25 }, 0.05);
  },
  flip: () => tone('square', 1500, 1500, { decay: 0.015, peak: 0.08 }),
  light: () => tone('sine', 1200, 1800, { decay: 0.15, peak: 0.06 }),
  /** Nana's alarmed double bark: look out! */
  bark: () => {
    const p = 0.94 + Math.random() * 0.12;
    [0, 0.15].forEach((d, i) => {
      tone('sawtooth', 720 * p - i * 50, 320 * p, { attack: 0.005, decay: 0.09, peak: 0.16 }, d);
      tone('square', 360 * p, 170 * p, { attack: 0.005, decay: 0.08, peak: 0.06 }, d);
      hiss('bandpass', 1400, { attack: 0.005, decay: 0.06, peak: 0.16 }, d);
    });
  },
  /** Nana's happy little bark. */
  woof: () => {
    tone('sawtooth', 420, 240, { attack: 0.01, decay: 0.12, peak: 0.12 });
    hiss('bandpass', 900, { attack: 0.01, decay: 0.08, peak: 0.12 });
    tone('sawtooth', 460, 260, { attack: 0.01, decay: 0.1, peak: 0.1 }, 0.18);
    hiss('bandpass', 950, { attack: 0.01, decay: 0.07, peak: 0.1 }, 0.18);
  },
};

/** A knock whose colour depends on what hit what and how hard. */
function impactSound(m: Material, loud: number): void {
  const peak = 0.05 + loud * 0.3;
  switch (m) {
    case 'steel':
    case 'copper':
      tone('square', 1800, 1700, { decay: 0.12, peak: peak * 0.3 });
      tone('sine', 2650, 2600, { decay: 0.2, peak: peak * 0.4 });
      break;
    case 'rubber':
    case 'tennis':
    case 'basket':
    case 'bounce':
    case 'cloth':
      tone('sine', 320, 160, { decay: 0.12, peak });
      break;
    case 'glass':
      tone('sine', 2400, 2400, { decay: 0.25, peak: peak * 0.5 });
      break;
    case 'wood':
    case 'plank':
    case 'dark':
    case 'wax':
      tone('triangle', 420, 300, { decay: 0.05, peak });
      hiss('bandpass', 1500, { decay: 0.03, peak: peak * 0.4 });
      break;
    default:
      tone('sine', 120, 70, { decay: 0.08, peak });
      hiss('lowpass', 900, { decay: 0.05, peak: peak * 0.6 });
  }
}

/** Plays the impacts a simulation recorded after a given tick; returns the newest tick seen. */
export function playImpacts(impacts: readonly Impact[], afterTick: number): number {
  let last = afterTick;
  let played = 0;
  for (const i of impacts) {
    if (i.tick <= afterTick) continue;
    last = Math.max(last, i.tick);
    if (played >= 4) continue;
    played++;
    // The more dynamic-sounding material speaks (a ball on stone sounds like a ball).
    const [a, b] = i.materials;
    const m = a === 'stone' || a === 'brick' ? b : a;
    impactSound(m, Math.min(1, (i.speed - 2) / 14));
  }
  return last;
}

// ---- Music: a small original chiptune loop ----

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);
const BPM = 112;
/** Lead melody in MIDI note numbers (0 = rest), one entry per eighth note; 4 bars, then 4 more. */
const LEAD = [
  72, 0, 76, 79, 77, 76, 74, 0, 72, 74, 76, 0, 74, 72, 71, 0,
  69, 0, 72, 76, 74, 72, 71, 0, 72, 0, 67, 0, 0, 0, 0, 0,
  72, 0, 76, 79, 81, 79, 77, 76, 74, 76, 77, 0, 76, 74, 72, 0,
  71, 72, 74, 0, 79, 77, 76, 74, 72, 0, 72, 0, 0, 0, 0, 0,
];
/** Bass roots per bar (C, A minor, F, G, C, A minor, D minor, G). */
const BASS = [48, 45, 41, 43, 48, 45, 50, 43];

let musicTimer = 0;
let nextTime = 0;
let step = 0;

function scheduleMusic(): void {
  const a = audio();
  if (!a || a.state !== 'running') return;
  const eighth = 60 / BPM / 2;
  while (nextTime < a.currentTime + 0.3) {
    const t = nextTime - a.currentTime;
    const n = LEAD[step % LEAD.length];
    if (n) tone('square', NOTE(n), NOTE(n), { decay: eighth * 0.9, peak: 0.07 }, t, musicBus);
    if (step % 2 === 0) {
      const root = BASS[Math.floor(step / 8) % BASS.length];
      tone('triangle', NOTE(root), NOTE(root), { decay: eighth * 1.6, peak: 0.22 }, t, musicBus);
    }
    if (step % 4 === 2) hiss('highpass', 7000, { decay: 0.03, peak: 0.05 }, t, musicBus);
    if (step % 8 === 0) tone('sine', 110, 45, { decay: 0.1, peak: 0.3 }, t, musicBus);
    nextTime += eighth;
    step++;
  }
}

/** Starts the background music (it keeps looping until stopped). */
export function startMusic(): void {
  const a = audio();
  if (!a || musicTimer) return;
  nextTime = a.currentTime + 0.1;
  step = 0;
  musicTimer = window.setInterval(scheduleMusic, 100);
}

export function stopMusic(): void {
  clearInterval(musicTimer);
  musicTimer = 0;
}

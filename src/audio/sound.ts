import type { Impact } from '../core/sim';
import type { Material } from '../parts/types';
import { onSettings, settings } from '../ui/settings';
import { compile, ENDING, TUNES, type NoteEvent } from './tunes';

// Every sound is synthesised on the fly with Web Audio: no sample files.

let ctx: AudioContext | null = null;
let master: GainNode;
let sfxBus: GainNode;
let musicBus: GainNode;
let noise: AudioBuffer;

/** The audio context, created on first use (browsers only allow it after a user gesture). */
function audio(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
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
  /** A firework bursting far away: a soft thump and a crackle. */
  firework: () => {
    const p = 0.8 + Math.random() * 0.4;
    tone('sine', 140 * p, 50, { attack: 0.01, decay: 0.35, peak: 0.18 });
    hiss('lowpass', 1200, { attack: 0.01, decay: 0.4, peak: 0.12 });
    for (let i = 0; i < 6; i++) hiss('highpass', 4000, { decay: 0.02, peak: 0.05 + Math.random() * 0.05 }, 0.25 + i * 0.05 + Math.random() * 0.04);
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

// ---- Music: ten small original chiptunes (see tunes.ts) ----

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);
const SONGS = TUNES.map(compile);
const ENDING_SONG = compile(ENDING);

let musicTimer = 0;
let song = SONGS[0];
/** Each tune plays through its own gain, so a change of tune can fade the old one out. */
let songBus: GainNode | null = null;
let songStart = 0;
let loop = 0;
let next = 0;
/** A tune that plays once has played. */
let done = false;

/** A held note for the music: quick attack, a gentle sag while held, then a short release. */
function note(type: OscillatorType, midi: number, at: number, dur: number, peak: number, legato: boolean, bus: AudioNode): void {
  const a = ctx!;
  const o = a.createOscillator();
  o.type = type;
  o.frequency.value = NOTE(midi);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.006);
  if (legato) {
    const end = Math.max(at + 0.02, at + dur - 0.04);
    g.gain.linearRampToValueAtTime(peak * 0.6, end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + 0.06);
    // A touch of vibrato on long notes.
    if (dur > 0.3) {
      const lfo = a.createOscillator();
      const depth = a.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(NOTE(midi) * 0.006, at + 0.25);
      lfo.connect(depth).connect(o.frequency);
      lfo.start(at);
      lfo.stop(end + 0.1);
    }
  } else {
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.006 + dur * 0.9);
  }
  o.connect(g).connect(bus);
  o.start(at);
  o.stop(at + dur + 0.12);
}

function playEvent(e: NoteEvent, at: number, s16: number): void {
  const bus = songBus!;
  const delay = at - ctx!.currentTime;
  const dur = e.dur * s16;
  const t = song.tune;
  const lead = t.leadPeak ?? 0.07;
  switch (e.voice) {
    case 'lead': return note(t.leadWave, e.midi, at, dur, lead, !!t.legato, bus);
    case 'echo': return note(t.leadWave, e.midi, at, dur, lead * 0.3, !!t.legato, bus);
    case 'bass': return note('triangle', e.midi, at, Math.min(dur, s16 * 6), 0.22, true, bus);
    case 'arp': return note(t.arpWave ?? 'square', e.midi, at, Math.min(dur, s16 * 2), t.arpWave === 'square' || !t.arpWave ? 0.03 : 0.07, false, bus);
    case 'kick': return tone('sine', 110, 45, { decay: 0.1, peak: 0.3 }, delay, bus);
    case 'snare':
      hiss('bandpass', 1800, { decay: 0.09, peak: 0.1 }, delay, bus);
      return tone('triangle', 190, 140, { decay: 0.05, peak: 0.08 }, delay, bus);
    case 'hat': return hiss('highpass', 7000, { decay: 0.03, peak: 0.05 }, delay, bus);
    case 'open': return hiss('highpass', 6000, { decay: 0.18, peak: 0.04 }, delay, bus);
  }
}

function scheduleMusic(): void {
  const a = audio();
  if (!a || a.state !== 'running' || !songBus || done) return;
  const s16 = 60 / song.tune.bpm / 4;
  const swing = (song.tune.swing ?? 0) * s16;
  for (;;) {
    const e = song.events[next];
    const at = songStart + (loop * song.length + e.at) * s16 + (e.at % 4 === 2 ? swing : 0);
    if (at > a.currentTime + 0.3) break;
    // Notes that fell behind (say, after the tab was hidden) are skipped, not crammed in.
    if (at >= a.currentTime - 0.05) playEvent(e, Math.max(at, a.currentTime), s16);
    if (++next === song.events.length) {
      next = 0;
      loop++;
      if (song.tune.once) {
        done = true;
        return;
      }
    }
  }
}

function begin(a: AudioContext): void {
  songStart = a.currentTime + 0.1;
  loop = 0;
  next = 0;
  done = false;
}

/** The puzzle tune last asked for, to go back to after the ending. */
let puzzleTune = 0;

/** Switches to a tune (by its number in TUNES), fading out the one playing. */
export function playTune(index: number): void {
  puzzleTune = index % SONGS.length;
  switchTo(SONGS[puzzleTune]);
}

/**
 * Starts the ending's tune from its first note (it plays once). Returns the
 * audio clock time of that first note, to keep pictures in step, or null
 * without audio.
 */
export function playEnding(): number | null {
  if (song === ENDING_SONG) song = SONGS[puzzleTune];
  switchTo(ENDING_SONG);
  return ctx && songBus && ctx.state === 'running' ? songStart : null;
}

/** Back to the puzzles' music after the ending. */
export function resumeTunes(): void {
  switchTo(SONGS[puzzleTune]);
}

/** The audio clock's time in seconds, or null without audio. */
export function audioTime(): number | null {
  return ctx && ctx.state === 'running' ? ctx.currentTime : null;
}

/**
 * Development: a stream of everything the game plays, to record it along
 * with the picture (see the ending's recording tool).
 */
export function audioStream(): MediaStream | null {
  const a = audio();
  if (!a) return null;
  const out = a.createMediaStreamDestination();
  master.connect(out);
  return out.stream;
}

function switchTo(wanted: typeof song): void {
  if (wanted === song) return;
  song = wanted;
  const a = ctx;
  if (!a || !songBus) return;
  const old = songBus;
  old.gain.setValueAtTime(old.gain.value, a.currentTime);
  old.gain.linearRampToValueAtTime(0, a.currentTime + 0.4);
  setTimeout(() => old.disconnect(), 1000);
  songBus = a.createGain();
  songBus.connect(musicBus);
  begin(a);
  songStart += 0.3;
  if (!musicTimer) musicTimer = window.setInterval(scheduleMusic, 100);
}

/** Starts the background music (it keeps looping until stopped). */
export function startMusic(): void {
  const a = audio();
  if (!a || musicTimer) return;
  songBus ??= a.createGain();
  songBus.connect(musicBus);
  begin(a);
  musicTimer = window.setInterval(scheduleMusic, 100);
}

export function stopMusic(): void {
  clearInterval(musicTimer);
  musicTimer = 0;
}

// The ending's script: where everything is at any moment of the one-minute
// parade. Pure data and arithmetic, no drawing, so it can be tested and so
// the picture depends only on the time (and keeps in step with the music).
//
// Units are the pixels of the ending's 960×540 picture; y grows downwards
// except for heights above the ground.

import { CHAPTERS } from '../levels/index';
import type { Level } from '../levels/types';
import type { Icon, Pose, TailPose } from '../mascot/sprites';

export const DURATION = 60;
export const VIEW = { w: 960, h: 540 };
/** The top of the ground. */
export const GROUND = 440;
/** Nana's (and the props') pixels are this many picture pixels. */
export const SCALE = 3;
/** One board block, in picture pixels, at Nana's scale. */
export const BLOCK = 16 * SCALE;
/** Where Nana trots during the parade, and where she ends up. */
export const ANCHOR = 330;
export const CENTRE = VIEW.w / 2;

/** The boards of the parade: puzzle pictures on posts. */
export const BOARD = { block: 6, w: 240, h: 144, frame: 6, top: 96 };
export const BOARD_OUTER = BOARD.w + 2 * BOARD.frame;
const SPACING = BOARD_OUTER + 40;
const CHAPTER_GAP = 200;
const FIRST = VIEW.w + 40;

export const PARADE_START = 3;
/** The parade stops, night falls and the finale begins. */
export const FINALE = 52;
const SLOWDOWN = 48;

/** Where she stops along the way, and what for. */
const STOPS = [
  { t: 11, d: 1.6, kind: 'sniffAir' },
  { t: 21.5, d: 1.5, kind: 'inspect' },
  { t: 32, d: 1.8, kind: 'woof' },
  { t: 41, d: 1.3, kind: 'sniff' },
] as const;
type Stop = (typeof STOPS)[number];
/** When she trots with her nose down, on a trail. */
const TRAILS = [
  [6, 9],
  [26.5, 29.5],
  [44, 46.5],
] as const;
/** Balls rolling at her, which she leaps over: t is the middle of the leap. */
export const LEAPS = [
  { t: 17.5, type: 'ball.basket', radius: 0.6, height: 100 },
  { t: 37.5, type: 'ball.rubber', radius: 0.35, height: 70 },
] as const;
const LEAP_TIME = 0.62;
const BALL_SPEED = 140;
/** From her centre to the tip of her nose when it's on the ground. */
const NOSE = 78;

/** In the finale: happy barks, and little hops of joy. */
const BARKS = [53.4, 54.2, 55.0, 56.6, 57.4, 58.6];
const HOPS = [55.6, 57.9];
const HOP_TIME = 0.42;
const SIT = 59.2;
/** After the minute, she keeps sitting and barks now and then. */
const AFTER_BARK_EVERY = 3;

const DT = 1 / 120;
const STEPS = Math.ceil(DURATION / DT) + 1;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** 0 → 1, smoothly, as x goes 0 → 1. */
export const smooth = (x: number) => {
  const u = clamp(x, 0, 1);
  return u * u * (3 - 2 * u);
};

/** How fast the parade moves (0 to 1) at a moment, before scaling. */
function pace(t: number): number {
  if (t <= PARADE_START) return 0;
  let p = smooth(t - PARADE_START);
  for (const s of STOPS) p *= 1 - 0.8 * (smooth((t - s.t) / 0.3) - smooth((t - s.t - s.d) / 0.5));
  return p * (1 - smooth((t - SLOWDOWN) / (FINALE - SLOWDOWN)));
}

export interface ParadeBoard {
  level: Level;
  chapter: number;
  /** Label such as "2-5". */
  label: string;
  /** Distance from the first board. */
  offset: number;
}

export const BOARDS: ParadeBoard[] = CHAPTERS.flatMap((c, ci) => c.levels.map((level, li) => ({ level, chapter: ci, label: `${ci + 1}-${li + 1}` }))).map(
  (b, i) => ({ ...b, offset: i * SPACING + b.chapter * CHAPTER_GAP }),
);

/** How far the parade must move for the last board to stop in the middle. */
const DISTANCE = FIRST + BOARDS[BOARDS.length - 1].offset - (CENTRE - BOARD_OUTER / 2);

type Mode = 'enter' | 'trot' | 'trail' | 'stop' | 'arrive' | 'finale';

function stopAt(t: number): Stop | undefined {
  return STOPS.find((s) => t >= s.t && t < s.t + s.d);
}

function modeAt(t: number): Mode {
  if (t >= FINALE) return 'finale';
  if (t >= SLOWDOWN) return 'arrive';
  if (t < PARADE_START + 0.2) return 'enter';
  if (stopAt(t)) return 'stop';
  if (TRAILS.some(([a, b]) => t >= a && t < b)) return 'trail';
  return 'trot';
}

/** The parade and Nana's walk, worked out once at a fine time step. */
const table = (() => {
  let sum = 0;
  for (let k = 0; k < STEPS; k++) sum += pace(k * DT) * DT;
  const speed = DISTANCE / sum;
  const scroll = new Float64Array(STEPS);
  const x = new Float64Array(STEPS);
  const legs = new Float64Array(STEPS);
  const legSpeed = new Float64Array(STEPS);
  let s = 0;
  let nx = -140;
  let walked = 0;
  for (let k = 0; k < STEPS; k++) {
    const t = k * DT;
    const c = speed * pace(t);
    let leg: number;
    switch (modeAt(t)) {
      case 'enter':
        leg = t < 0.6 ? 0 : c + clamp(2.5 * (ANCHOR - nx), 0, 190);
        break;
      case 'stop':
        leg = 0;
        break;
      case 'arrive':
      case 'finale':
        leg = c + clamp(1.6 * (CENTRE - nx), -60, 230);
        break;
      default:
        // Back to her place after a stop, at a gallop.
        leg = c + clamp(2.5 * (ANCHOR - nx), -0.3 * c, 0.9 * c + 60);
    }
    scroll[k] = s;
    x[k] = nx;
    legs[k] = walked;
    legSpeed[k] = leg;
    s += c * DT;
    nx += (leg - c) * DT;
    walked += leg * DT;
  }
  return { speed, scroll, x, legs, legSpeed };
})();

function sample(a: Float64Array, t: number): number {
  const k = clamp(t / DT, 0, STEPS - 1);
  const i = Math.floor(k);
  const j = Math.min(STEPS - 1, i + 1);
  return a[i] + (a[j] - a[i]) * (k - i);
}

/** How far the parade has moved. */
export const scrollAt = (t: number) => sample(table.scroll, t);
/** The parade's top speed, in pixels per second. */
export const PARADE_SPEED = table.speed;

/** A board's left edge on screen. */
export const boardX = (b: ParadeBoard, t: number) => FIRST + b.offset - scrollAt(t);
/** How far the boards have sunk into the ground (they make room for the fireworks). */
export const boardSink = (t: number) => smooth((t - (FINALE + 0.2)) / 1.4) * (GROUND - BOARD.top + 30);
/** When a board's machine starts running: a second before it comes into view. */
export function boardStart(b: ParadeBoard): number {
  const lead = VIEW.w + PARADE_SPEED;
  let lo = 0;
  let hi = DURATION;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (boardX(b, mid) > lead) lo = mid;
    else hi = mid;
  }
  return hi;
}

export interface NanaState {
  x: number;
  /** Height of her paws above the ground. */
  y: number;
  pose: Pose;
  tail: TailPose;
  icon: Icon | null;
}

const cycle = <T>(frames: readonly T[], every: number, at: number): T => frames[Math.floor(at / every) % frames.length];
const near = (times: readonly number[], t: number, after: number) => times.some((b) => t >= b && t < b + after);
const TROT = ['walkA', 'walkB', 'walkC', 'walkD'] as const;

function leapAt(t: number): { height: number; at: number } | null {
  for (const l of LEAPS) {
    const u = (t - (l.t - LEAP_TIME / 2)) / LEAP_TIME;
    if (u >= 0 && u <= 1) return { height: l.height * (1 - (2 * u - 1) ** 2), at: u };
  }
  return null;
}

export function nanaAt(t: number): NanaState {
  const x = sample(table.x, t);
  const walked = sample(table.legs, t);
  const leg = sample(table.legSpeed, t);
  const mode = modeAt(t);
  const wag = (every: number) => (Math.floor(t / every) % 2 === 0 ? 'up' : 'wag');
  const walking: Pose = leg < 25 ? 'stand' : cycle(TROT, 22, walked);
  const out: NanaState = { x, y: 0, pose: walking, tail: wag(0.2), icon: null };
  if (LEAPS.some((l) => t >= l.t - 0.9 && t < l.t - 0.35)) out.icon = 'bang';

  switch (mode) {
    case 'trail':
      out.pose = cycle(['trackA', 'trackB', 'trackC', 'trackD'] as const, 30, walked);
      break;
    case 'stop': {
      const s = stopAt(t)!;
      if (s.kind === 'sniffAir') {
        out.pose = cycle(['sniffAir', 'sniffAirB'] as const, 0.18, t);
        out.tail = 'up';
        out.icon = 'scent';
      } else if (s.kind === 'woof') {
        out.pose = near(woofsOf(s), t, 0.25) ? 'bark' : 'stand';
        out.tail = wag(0.09);
        out.icon = 'heart';
      } else {
        out.pose = cycle(['sniff', 'sniffB'] as const, 0.13, t);
      }
      break;
    }
    case 'finale':
      out.tail = wag(0.09);
      if (t >= BARKS[0]) out.icon = 'heart';
      if (t >= DURATION) {
        out.pose = (t - DURATION) % AFTER_BARK_EVERY < 0.25 ? 'sitBark' : 'sit';
        out.tail = Math.floor(t / 0.12) % 2 ? 'lowWag' : 'low';
      } else if (t >= SIT) {
        out.pose = near(BARKS, t, 0.25) ? 'sitBark' : 'sit';
        out.tail = Math.floor(t / 0.12) % 2 ? 'lowWag' : 'low';
      } else {
        const hop = HOPS.find((h) => t >= h && t < h + HOP_TIME);
        if (hop !== undefined) {
          const u = (t - hop) / HOP_TIME;
          out.y = 40 * (1 - (2 * u - 1) ** 2);
          out.pose = 'leap';
        } else {
          out.pose = near(BARKS, t, 0.25) ? 'bark' : leg < 25 ? 'stand' : walking;
        }
      }
      break;
  }
  const leap = leapAt(t);
  if (leap) {
    out.y = leap.height;
    if (leap.height > 6) out.pose = 'leap';
  }
  return out;
}

const woofsOf = (s: Stop) => [s.t + 0.3, s.t + 1.0];

// ---------------------------------------------------------------- props

export interface Prop {
  type: string;
  /** Centre, on screen. */
  x: number;
  /** Height of its bottom above the ground. */
  y: number;
  angle: number;
}

/** A spot on the ground that moves with the parade, fixed so that at time `at` it's at screen x `x`. */
const onGround = (x: number, at: number, t: number) => x + scrollAt(at) - scrollAt(t);

export function propsAt(t: number): Prop[] {
  const out: Prop[] = [];
  for (const l of LEAPS) {
    // Rolling at her, so that it passes right under her in the middle of her leap.
    const rolled = BALL_SPEED * (t - l.t);
    const x = onGround(sample(table.x, l.t), l.t, t) - rolled;
    out.push({ type: l.type, x, y: 0, angle: rolled / (l.radius * BLOCK) });
  }
  for (const s of STOPS) {
    const at = sample(table.x, s.t + 0.05);
    if (s.kind === 'inspect') out.push({ type: 'crate', x: onGround(at + NOSE + BLOCK / 2 + 2, s.t, t), y: 0, angle: 0 });
    if (s.kind === 'woof') {
      // A balloon floats up in front of her.
      const rise = Math.max(0, t - (s.t - 1.2)) * 75;
      out.push({ type: 'balloon', x: onGround(at + 210, s.t, t) + 6 * Math.sin(t * 2.2), y: rise - 80, angle: 0.06 * Math.sin(t * 1.7) });
    }
  }
  return out.filter((p) => p.x > -100 && p.x < VIEW.w + 100 && p.y < VIEW.h);
}

// ---------------------------------------------------------------- captions

export interface Caption {
  key: string;
  args?: Record<string, string | number>;
  /** A chapter's title, already in the player's language: shown as is. */
  chapter?: number;
  size: number;
  y: number;
  alpha: number;
}

export function captionsAt(t: number): Caption[] {
  const out: Caption[] = [];
  const intro = smooth((t - 0.4) / 0.6) * (1 - smooth((t - 3.4) / 0.6));
  if (intro > 0) out.push({ key: 'All {n} puzzles solved!', args: { n: BOARDS.length }, size: 32, y: 60, alpha: intro });
  CHAPTERS.forEach((_, ci) => {
    const first = BOARDS.find((b) => b.chapter === ci)!;
    const x = boardX(first, t);
    const a = smooth((VIEW.w - x) / 150) * (1 - smooth((420 - x) / 150));
    if (a > 0) out.push({ key: '', chapter: ci, size: 24, y: 50, alpha: a });
  });
  const show = (from: number) => smooth((t - from) / 0.7);
  if (t >= FINALE + 0.8) out.push({ key: 'The End', size: 56, y: 110, alpha: show(FINALE + 0.8) });
  if (t >= 54.6) out.push({ key: 'Thank you, Nana, for your presence, company, joy and, of course, supervision.', size: 24, y: 180, alpha: show(54.6) });
  if (t >= 57.2) out.push({ key: 'Thanks for playing!', size: 24, y: 270, alpha: show(57.2) });
  return out;
}

/** How dark the sky is (0 day, 1 night). */
export const nightAt = (t: number) => smooth((t - (FINALE - 0.4)) / 2.4);
/** The fade in from black at the start. */
export const fadeAt = (t: number) => 1 - smooth(t / 0.8);

// ---------------------------------------------------------------- fireworks

export interface Burst {
  /** When the rocket leaves the ground, and when it bursts. */
  launch: number;
  at: number;
  x: number;
  y: number;
  colors: [string, string];
  sparks: number;
  speed: number;
  seed: number;
}

const COLORS = ['#e43b44', '#ffcd75', '#73eff7', '#a7f070', '#f4efe6', '#ff9df0', '#41a6f6', '#ef7d57'];
export const RISE = 0.85;
export const SPARK_LIFE = 1.6;

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The fireworks: from the finale on, for ten minutes, then the sky rests. */
export const BURSTS: Burst[] = (() => {
  const r = rng(2024);
  // On the final chord: three big ones at once.
  const out: Burst[] = [240, 480, 720].map((x, i) => ({
    launch: FINALE + 0.9 - RISE,
    at: FINALE + 0.9,
    x,
    y: 120 + (i === 1 ? -30 : 20),
    colors: [COLORS[i * 2], COLORS[i * 2 + 1]] as [string, string],
    sparks: 56,
    speed: 230,
    seed: 77 + i,
  }));
  let at = FINALE + 1.8;
  while (at < 660) {
    const c1 = COLORS[Math.floor(r() * COLORS.length)];
    const c2 = COLORS[Math.floor(r() * COLORS.length)];
    out.push({
      launch: at - RISE,
      at,
      x: 90 + r() * (VIEW.w - 180),
      y: 70 + r() * 170,
      colors: [c1, c2],
      sparks: 28 + Math.floor(r() * 20),
      speed: 110 + r() * 90,
      seed: Math.floor(r() * 1e9),
    });
    // A busy start, then a steadier rhythm.
    at += at < DURATION ? 0.35 + r() * 0.45 : 0.6 + r() * 0.9;
  }
  return out;
})();

export interface Spark {
  x: number;
  y: number;
  color: string;
  /** 1 when fresh, fading to 0. */
  life: number;
}

/** Rockets on their way up, and sparks of bursts, at a moment. */
export function fireworksAt(t: number, calm = false): { rockets: { x: number; y: number }[]; sparks: Spark[] } {
  const rockets: { x: number; y: number }[] = [];
  const sparks: Spark[] = [];
  BURSTS.forEach((b, i) => {
    if (calm && i % 2) return;
    if (t < b.launch || t > b.at + SPARK_LIFE) return;
    if (t < b.at) {
      const u = (t - b.launch) / RISE;
      const ease = 1 - (1 - u) ** 2;
      rockets.push({ x: b.x + (1 - u) * 20, y: GROUND - (GROUND - b.y) * ease });
      return;
    }
    const age = t - b.at;
    const r = rng(b.seed);
    for (let j = 0; j < b.sparks; j++) {
      const angle = (j / b.sparks) * Math.PI * 2 + r() * 0.3;
      const speed = b.speed * (0.55 + 0.45 * r()) * (calm ? 0.6 : 1);
      // Fast at first, slowing in the air, and falling.
      const d = (speed * (1 - Math.exp(-2.2 * age))) / 2.2;
      sparks.push({
        x: b.x + Math.cos(angle) * d,
        y: b.y + Math.sin(angle) * d + 0.5 * 70 * age * age,
        color: b.colors[j % 2],
        life: 1 - age / SPARK_LIFE,
      });
    }
  });
  return { rockets, sparks };
}

// ---------------------------------------------------------------- sounds

export type Cue = 'woof' | 'firework';

/** Sounds that happen in (t0, t1]. */
export function cuesBetween(t0: number, t1: number, calm = false): Cue[] {
  const out: Cue[] = [];
  const within = (t: number) => t > t0 && t <= t1;
  for (const s of STOPS) if (s.kind === 'woof') for (const w of woofsOf(s)) if (within(w)) out.push('woof');
  for (const b of BARKS) if (within(b)) out.push('woof');
  if (t1 > DURATION) {
    const n0 = Math.floor((Math.max(t0, DURATION) - DURATION) / AFTER_BARK_EVERY);
    const n1 = Math.floor((t1 - DURATION) / AFTER_BARK_EVERY);
    if (n1 > n0 || (t0 <= DURATION && t1 > DURATION)) out.push('woof');
  }
  BURSTS.forEach((b, i) => {
    if ((!calm || i % 2 === 0) && within(b.at)) out.push('firework');
  });
  return out;
}

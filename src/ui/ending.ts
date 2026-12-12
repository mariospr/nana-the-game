// The ending: a one-minute parade of every puzzle, starring Nana, with its own
// tune and fireworks at the end. The script (src/ending/script.ts) says where
// everything is at any moment; this draws it, texel for texel, at 960×540.

import { audioTime, playEnding, resumeTunes, sfx } from '../audio/sound';
import { Simulation, STEP } from '../core/sim';
import {
  BOARD, BOARD_OUTER, BOARDS, boardSink, boardStart, boardX, captionsAt, cuesBetween, DURATION, fadeAt, fireworksAt,
  GROUND, nanaAt, nightAt, propsAt, SCALE, scrollAt, VIEW, type Caption, type ParadeBoard,
} from '../ending/script';
import { t } from '../i18n';
import { CHAPTERS } from '../levels/index';
import { withPlayerParts } from '../levels/types';
import { iconFrame, nanaFrame } from '../mascot/sprites';
import { paintBackground } from '../render/canvas';
import { WorldPainter } from '../render/painter';
import { TEXELS } from '../render/textures';
import { h } from './dom';
import type { Screen } from './screens';
import { settings } from './settings';

const DAY = ['#5fb3e8', '#6dbbea', '#7cc4ec', '#8bcdee', '#9ad5f0', '#a9ddf2', '#b8e5f4'];
const NIGHT = ['#10122a', '#151936', '#1a2042', '#20284d', '#262f57', '#2c3660', '#333d69'];
const INK = '#1a1c2c';
const OUTLINE = '#2a1a14';

function mix(a: string, b: string, k: number): string {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k);
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
}

/** Deterministic noise for the scenery. */
function noise(n: number, seed: number): number[] {
  let s = seed;
  return Array.from({ length: n }, () => (s = (s * 16807) % 2147483647) / 2147483647);
}

/** A board of the parade with its machine running. */
interface LiveBoard {
  sim: Simulation;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  painter: WorldPainter;
  start: number;
  steps: number;
}

/** A game part drawn on its own, at Nana's scale (it can be turned). */
class PropPicture {
  readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;
  private readonly painter: WorldPainter;
  private readonly sim: Simulation;
  private angle = NaN;

  constructor(type: string) {
    this.sim = new Simulation({ width: 8, height: 8, parts: [{ id: 'p', type, x: 4, y: 4 }] });
    this.canvas.width = this.canvas.height = 4 * TEXELS;
    this.ctx = this.canvas.getContext('2d')!;
    this.painter = new WorldPainter(this.ctx);
  }

  /** Its picture, turned by an angle; the part's centre is the canvas's centre. */
  at(angle: number): HTMLCanvasElement {
    if (angle !== this.angle) {
      this.angle = angle;
      for (const b of this.sim.parts.get('p')!.bodies) b.setTransform(b.getPosition(), angle);
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, this.canvas.width, this.canvas.height);
      c.setTransform(TEXELS, 0, 0, -TEXELS, -2 * TEXELS, 6 * TEXELS);
      this.painter.paint(c, this.sim);
    }
    return this.canvas;
  }

  /** How far its lowest point is below its centre, in texels. */
  get drop(): number {
    const b = this.sim.parts.get('p')!;
    let low = 0;
    for (const body of b.bodies) {
      for (let f = body.getFixtureList(); f; f = f.getNext()) {
        const aabb = f.getAABB(0);
        low = Math.max(low, 4 - aabb.lowerBound.y);
      }
    }
    return low * TEXELS;
  }
}

export class EndingScreen implements Screen {
  readonly element: HTMLElement;
  private readonly screen: HTMLCanvasElement;
  private readonly buffer = document.createElement('canvas');
  private readonly g: CanvasRenderingContext2D;
  private readonly calm = settings().reducedMotion;
  private readonly boards = new Map<ParadeBoard, LiveBoard>();
  private readonly boardSky = paintBackground(40, 24);
  private readonly props = new Map<string, PropPicture>();
  private readonly ground: HTMLCanvasElement;
  private readonly hills = [noise(64, 11), noise(64, 23)];
  private readonly stars = noise(180, 5);
  private readonly heading: HTMLElement;
  private readonly back: HTMLButtonElement;
  private readonly skip: HTMLButtonElement;
  private font = 'monospace';
  private frameHandle = 0;
  /** Clock: the audio clock's time of the tune's first note, or the page's. */
  private audioStart: number | null = null;
  private pageStart = 0;
  private time = 0;
  private readonly onKey: (e: KeyboardEvent) => void;
  private readonly onResize = () => this.resize();

  constructor(actions: { back(): void }) {
    this.screen = h('canvas', { class: 'ending-canvas', role: 'img', 'aria-label': t('The End') });
    this.buffer.width = VIEW.w;
    this.buffer.height = VIEW.h;
    this.g = this.buffer.getContext('2d')!;
    this.ground = this.paintGround();
    this.skip = h('button', { type: 'button', onclick: () => actions.back() }, t('Skip ▶▶'));
    this.back = h('button', { type: 'button', class: 'go', hidden: true, onclick: () => actions.back() }, t('All puzzles'));
    // Not shown: it gives the captions the same typeface as the game's headings.
    this.heading = h('h2', { class: 'ending-font', 'aria-hidden': 'true' }, 'N');
    this.element = h(
      'div',
      { class: 'screen ending' },
      h('div', { class: 'ending-stage' }, this.screen),
      h('div', { class: 'ending-ui' }, this.skip, this.back),
      this.heading,
    );
    this.onKey = (e) => {
      if (e.key === 'Escape') actions.back();
    };
  }

  start(): void {
    this.font = getComputedStyle(this.heading).fontFamily || 'monospace';
    // Load the captions' glyphs (fonts for some scripts only load when asked for).
    const texts = [
      t('All {n} puzzles solved!', { n: BOARDS.length }),
      ...CHAPTERS.map((c, i) => `${i + 1}. ${t(c.title)}`),
      t('The End'),
      t('Thank you, Nana, for your presence, company, joy and, of course, supervision.'),
      t('Thanks for playing!'),
    ];
    for (const text of texts) void document.fonts?.load(`24px ${this.font}`, text).catch(() => {});
    this.audioStart = playEnding();
    this.pageStart = performance.now();
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', this.onResize);
    this.resize();
    this.skip.focus();
    this.frameHandle = requestAnimationFrame(() => this.frame());
  }

  destroy(): void {
    cancelAnimationFrame(this.frameHandle);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    resumeTunes();
    this.element.remove();
  }

  private resize(): void {
    const parent = this.screen.parentElement!;
    const dpr = window.devicePixelRatio || 1;
    this.screen.width = Math.floor(parent.clientWidth * dpr);
    this.screen.height = Math.floor(parent.clientHeight * dpr);
    this.screen.style.width = `${parent.clientWidth}px`;
    this.screen.style.height = `${parent.clientHeight}px`;
  }

  /** Seconds since the start, in step with the music when there is music. */
  private clock(): number {
    if (this.audioStart !== null) {
      const now = audioTime();
      // Audio pauses while the page is hidden: so does the parade.
      return now === null ? this.time : Math.max(0, now - this.audioStart);
    }
    return (performance.now() - this.pageStart) / 1000;
  }

  private frame(): void {
    const before = this.time;
    const now = this.clock();
    this.time = now;
    // Sounds of the moment (not a pile of them after a pause).
    if (now - before < 0.5) {
      for (const cue of cuesBetween(before, now, this.calm)) {
        if (cue === 'woof') sfx.woof();
        else sfx.firework();
      }
    }
    if (now >= DURATION && this.back.hidden) {
      this.back.hidden = false;
      this.skip.hidden = true;
      this.back.focus();
    }
    this.draw(now);
    this.frameHandle = requestAnimationFrame(() => this.frame());
  }

  /** Draws the picture at a moment (also used to record it). */
  draw(time: number): void {
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    const night = nightAt(time);
    const scroll = scrollAt(time);
    this.drawSky(night, scroll, time);
    this.drawFireworks(time);
    this.drawBoards(time);
    this.drawGround(scroll, night);
    this.drawProps(time);
    this.drawNana(time);
    for (const c of captionsAt(time)) this.drawCaption(c);
    const fade = fadeAt(time);
    if (fade > 0) {
      g.fillStyle = `rgba(0,0,0,${fade})`;
      g.fillRect(0, 0, VIEW.w, VIEW.h);
    }
    this.present();
  }

  private present(): void {
    const s = this.screen.getContext('2d', { alpha: false })!;
    const w = this.screen.width;
    const hgt = this.screen.height;
    const dpr = window.devicePixelRatio || 1;
    const fit = Math.min(w / VIEW.w, hgt / VIEW.h);
    const k = fit >= 2 && dpr < 2 ? Math.floor(fit) : fit;
    s.imageSmoothingEnabled = false;
    s.fillStyle = '#000';
    s.fillRect(0, 0, w, hgt);
    s.drawImage(this.buffer, Math.floor((w - VIEW.w * k) / 2), Math.floor((hgt - VIEW.h * k) / 2), VIEW.w * k, VIEW.h * k);
  }

  private drawSky(night: number, scroll: number, time: number): void {
    const g = this.g;
    const band = Math.ceil(GROUND / DAY.length);
    DAY.forEach((c, i) => {
      g.fillStyle = mix(c, NIGHT[i], night);
      g.fillRect(0, i * band, VIEW.w, band);
    });
    if (night > 0) {
      // Stars come out, twinkling.
      for (let i = 0; i < this.stars.length; i += 3) {
        const twinkle = Math.floor(time * 3 + i) % 7 === 0 ? 0.4 : 1;
        g.fillStyle = `rgba(255,255,240,${night * twinkle * (0.5 + this.stars[i + 2] * 0.5)})`;
        g.fillRect(Math.floor(this.stars[i] * VIEW.w), Math.floor(this.stars[i + 1] * 300), 3, 3);
      }
    }
    // Clouds drift by, far away; they fade at night.
    g.fillStyle = `rgba(255,255,255,${0.7 * (1 - night)})`;
    const clouds = [
      [80, 70, 6],
      [420, 40, 4],
      [700, 95, 5],
      [1050, 60, 7],
    ];
    for (const [x0, y, n] of clouds) {
      const x = ((((x0 - scroll * 0.06) % 1200) + 1200) % 1200) - 120;
      for (let k = 0; k < n; k++) {
        const tall = k === 0 || k === n - 1 ? 12 : 24;
        g.fillRect(x + k * 12, y - tall, 12, tall);
      }
      g.fillRect(x - 12, y - 6, (n + 2) * 12, 6);
    }
    // Two rows of stepped hills, the nearer one moving faster.
    const rows: [number[], number, string, string, number, number][] = [
      [this.hills[0], 0.12, '#a3d3e6', '#252c4e', 150, 60],
      [this.hills[1], 0.25, '#98cbe0', '#1d2342', 90, 45],
    ];
    for (const [hill, speed, day, dark, base, amp] of rows) {
      g.fillStyle = mix(day, dark, night);
      const step = 24;
      const shift = scroll * speed;
      const first = Math.floor(shift / step);
      for (let i = 0; i <= VIEW.w / step + 1; i++) {
        const n = hill[(((first + i) % hill.length) + hill.length) % hill.length];
        const top = GROUND - base - Math.round((n * amp) / 12) * 12;
        g.fillRect(Math.floor(i * step - (shift % step)), top, step, GROUND - top);
      }
    }
  }

  private drawFireworks(time: number): void {
    const g = this.g;
    const { rockets, sparks } = fireworksAt(time, this.calm);
    for (const r of rockets) {
      const x = Math.round(r.x / SCALE) * SCALE;
      const y = Math.round(r.y / SCALE) * SCALE;
      g.fillStyle = 'rgba(255,205,117,0.35)';
      g.fillRect(x, y + 12, SCALE, 24);
      g.fillStyle = 'rgba(255,205,117,0.6)';
      g.fillRect(x - SCALE / 2, y + 6, SCALE * 2, 6);
      g.fillStyle = '#fff6d8';
      g.fillRect(x - SCALE / 2, y, SCALE * 2, 6);
    }
    // Each spark leaves a short trail of where it just was.
    const trail = [fireworksAt(time - 0.1, this.calm).sparks, fireworksAt(time - 0.05, this.calm).sparks];
    trail.forEach((old, k) => {
      g.globalAlpha = 0.25 + k * 0.2;
      old.forEach((s) => {
        if (s.life <= 0.15) return;
        g.fillStyle = s.color;
        g.fillRect(Math.round(s.x / SCALE) * SCALE, Math.round(s.y / SCALE) * SCALE, SCALE, SCALE);
      });
    });
    sparks.forEach((s, i) => {
      if (s.life <= 0) return;
      // The last of each spark flickers out.
      if (s.life < 0.3 && Math.floor(time * 24 + i) % 2) return;
      g.globalAlpha = Math.min(1, s.life * 1.6);
      g.fillStyle = s.life > 0.85 ? '#fff6d8' : s.color;
      const size = s.life > 0.5 ? SCALE * 2 : SCALE;
      g.fillRect(Math.round(s.x / SCALE) * SCALE - (size - SCALE) / 2, Math.round(s.y / SCALE) * SCALE - (size - SCALE) / 2, size, size);
    });
    g.globalAlpha = 1;
  }

  private drawBoards(time: number): void {
    const g = this.g;
    const sink = boardSink(time);
    const top = BOARD.top + sink;
    const outerH = BOARD.h + 2 * BOARD.frame;
    g.save();
    g.beginPath();
    g.rect(0, 0, VIEW.w, GROUND);
    g.clip();
    for (const b of BOARDS) {
      const x = Math.round(boardX(b, time));
      const live = this.boards.get(b);
      if (x > VIEW.w + 400 || x < -BOARD_OUTER) {
        if (live && x < -BOARD_OUTER) this.boards.delete(b);
        continue;
      }
      const board = live ?? this.liveBoard(b);
      this.run(board, time);
      if (x > VIEW.w) continue;
      // Two posts down to the ground.
      const postH = GROUND - top - outerH;
      for (const px of postH > 0 ? [x + 34, x + BOARD_OUTER - 46] : []) {
        g.fillStyle = OUTLINE;
        g.fillRect(px - 3, top + outerH, 18, postH);
        g.fillStyle = '#8b9bb4';
        g.fillRect(px, top + outerH, 12, postH);
        g.fillStyle = '#c0cbdc';
        g.fillRect(px, top + outerH, 3, postH);
      }
      // A wooden frame around the picture.
      g.fillStyle = OUTLINE;
      g.fillRect(x - 3, top - 3, BOARD_OUTER + 6, outerH + 6);
      g.fillStyle = '#8a5a32';
      g.fillRect(x, top, BOARD_OUTER, outerH);
      g.fillStyle = '#b07a46';
      g.fillRect(x, top, BOARD_OUTER, 3);
      g.fillRect(x, top, 3, outerH);
      g.drawImage(board.canvas, x + BOARD.frame, top + BOARD.frame);
      // Its number, on a little plaque.
      g.font = `16px ${this.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const plaqueW = 56;
      const cx = x + BOARD_OUTER / 2;
      g.fillStyle = OUTLINE;
      g.fillRect(cx - plaqueW / 2 - 3, top - 27, plaqueW + 6, 27);
      g.fillStyle = '#3a2a22';
      g.fillRect(cx - plaqueW / 2, top - 24, plaqueW, 21);
      g.fillStyle = '#ffcd75';
      g.direction = 'ltr';
      g.fillText(b.label, cx, top - 13);
    }
    g.restore();
  }

  private liveBoard(b: ParadeBoard): LiveBoard {
    const canvas = document.createElement('canvas');
    canvas.width = BOARD.w;
    canvas.height = BOARD.h;
    const ctx = canvas.getContext('2d')!;
    const board: LiveBoard = {
      sim: new Simulation(withPlayerParts(b.level, b.level.solution.parts, b.level.solution.links ?? [])),
      canvas,
      ctx,
      painter: new WorldPainter(ctx),
      start: boardStart(b),
      steps: -1,
    };
    this.boards.set(b, board);
    return board;
  }

  /** Runs a board's machine up to the moment, and paints it. */
  private run(board: LiveBoard, time: number): void {
    const target = this.calm ? 0 : Math.max(0, Math.floor((time - board.start) / STEP));
    if (target === board.steps) return;
    // Catch up a little at a time after a pause.
    const end = board.steps < 0 ? target : Math.min(target, board.steps + 30);
    for (let i = Math.max(0, board.steps); i < end; i++) board.sim.step();
    board.steps = Math.max(end, 0);
    const c = board.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(this.boardSky, 0, 0, BOARD.w, BOARD.h);
    c.imageSmoothingEnabled = false;
    c.setTransform(BOARD.block, 0, 0, -BOARD.block, 0, BOARD.h);
    board.painter.paint(c, board.sim);
  }

  /** A strip of the game's stone floor, at Nana's scale, to tile along the ground. */
  private paintGround(): HTMLCanvasElement {
    const sim = new Simulation({ width: 8, height: 4, parts: [{ id: 'g', type: 'wall.stone', x: 2, y: 1, w: 4, h: 2 }] });
    const c = document.createElement('canvas');
    c.width = 4 * TEXELS;
    c.height = 2 * TEXELS;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(TEXELS, 0, 0, -TEXELS, 0, 2 * TEXELS);
    new WorldPainter(ctx).paint(ctx, sim);
    return c;
  }

  private drawGround(scroll: number, night: number): void {
    const g = this.g;
    const w = this.ground.width * SCALE;
    const hgt = this.ground.height * SCALE;
    const shift = Math.round(scroll / SCALE) * SCALE;
    for (let x = -(shift % w); x < VIEW.w; x += w) {
      for (let y = GROUND; y < VIEW.h; y += hgt) g.drawImage(this.ground, x, y, w, hgt);
    }
    if (night > 0) {
      g.fillStyle = `rgba(16,18,42,${0.55 * night})`;
      g.fillRect(0, GROUND, VIEW.w, VIEW.h - GROUND);
    }
  }

  private drawProps(time: number): void {
    const g = this.g;
    g.save();
    g.beginPath();
    g.rect(0, 0, VIEW.w, GROUND);
    g.clip();
    for (const p of propsAt(time)) {
      let pic = this.props.get(p.type);
      if (!pic) this.props.set(p.type, (pic = new PropPicture(p.type)));
      const img = pic.at(p.angle);
      const size = img.width * SCALE;
      // The picture's centre is the part's centre; its lowest point sits on the ground.
      const cy = GROUND - p.y - pic.drop * SCALE;
      g.drawImage(img, Math.round(p.x - size / 2), Math.round(cy - size / 2), size, size);
    }
    g.restore();
  }

  private drawNana(time: number): void {
    const g = this.g;
    const n = nanaAt(time);
    const img = nanaFrame(n.pose, n.tail, 1);
    const w = img.width * SCALE;
    const hgt = img.height * SCALE;
    if (n.y > 0) {
      // Her shadow stays on the ground while she's in the air.
      const shrink = Math.min(1, n.y / 120);
      g.fillStyle = 'rgba(26,28,44,0.35)';
      const sw = Math.round((120 * (1 - shrink * 0.5)) / SCALE) * SCALE;
      g.fillRect(Math.round(n.x - sw / 2), GROUND - 3, sw, 6);
    }
    // The frame's bottom row is the outline under her paws.
    const x = Math.round(n.x - w / 2);
    const y = Math.round(GROUND - hgt + SCALE - n.y);
    g.drawImage(img, x, y, w, hgt);
    if (n.icon) {
      const icon = iconFrame(n.icon);
      const k = SCALE * 2;
      const high = n.pose.startsWith('sit') ? 2.3 : n.pose.startsWith('sniffAir') ? 2.5 : 2.25;
      const bob = Math.floor(time * 3) % 2 ? k : 0;
      g.drawImage(icon, Math.round(n.x + 66 - (icon.width * k) / 2), Math.round(GROUND - n.y - high * 48 - icon.height * k - bob), icon.width * k, icon.height * k);
    }
  }

  private drawCaption(c: Caption): void {
    const g = this.g;
    const text = c.chapter !== undefined ? `${c.chapter + 1}. ${t(CHAPTERS[c.chapter].title)}` : t(c.key, c.args);
    g.save();
    g.globalAlpha = c.alpha;
    g.font = `${c.size}px ${this.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    const lines = this.wrap(text, 820);
    const lineH = Math.round(c.size * 1.35);
    lines.forEach((line, i) => {
      const y = c.y + (i - (lines.length - 1) / 2) * lineH;
      g.lineWidth = Math.max(4, c.size / 6);
      g.lineJoin = 'round';
      g.strokeStyle = INK;
      g.strokeText(line, CENTRE_X, y);
      g.fillStyle = c.size >= 40 ? '#ffcd75' : '#f4efe6';
      g.fillText(line, CENTRE_X, y);
    });
    g.restore();
  }

  /** Splits a caption into lines that fit (by words, or by characters in scripts without spaces). */
  private wrap(text: string, max: number): string[] {
    const g = this.g;
    if (g.measureText(text).width <= max) return [text];
    // Without spaces, break after punctuation where possible, otherwise anywhere.
    const words = text.includes(' ')
      ? text.split(' ')
      : (text.match(/[^、，。：！]+[、，。：！]*/g) ?? [text]).flatMap((w) => (g.measureText(w).width > max ? [...w] : [w]));
    const glue = text.includes(' ') ? ' ' : '';
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const next = line ? line + glue + w : w;
      if (line && g.measureText(next).width > max) {
        lines.push(line);
        line = w;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
}

const CENTRE_X = VIEW.w / 2;

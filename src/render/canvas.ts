import type { Simulation } from '../core/sim';
import './decorations';
import { WorldPainter, type Overlay } from './painter';
import type { Renderer } from './renderer';
import { TEXELS } from './textures';

/**
 * Canvas2D renderer with a "chunky pixel" look: the board is drawn into a
 * small off-screen buffer (TEXELS pixels per block) and then scaled up to the
 * screen by a whole number with smoothing off, so every texel becomes a crisp
 * square.
 */
export class CanvasRenderer implements Renderer {
  private readonly screen: HTMLCanvasElement;
  private readonly sctx: CanvasRenderingContext2D;
  private readonly buffer: HTMLCanvasElement;
  private readonly bctx: CanvasRenderingContext2D;
  private readonly painter: WorldPainter;
  private readonly background: HTMLCanvasElement;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private dpr = 1;

  constructor(screen: HTMLCanvasElement, boardWidth: number, boardHeight: number) {
    this.screen = screen;
    this.sctx = screen.getContext('2d', { alpha: false })!;
    this.buffer = document.createElement('canvas');
    this.buffer.width = boardWidth * TEXELS;
    this.buffer.height = boardHeight * TEXELS;
    this.bctx = this.buffer.getContext('2d')!;
    this.painter = new WorldPainter(this.bctx);
    this.background = paintBackground(boardWidth, boardHeight);
    this.resize();
  }

  get blockSize(): number {
    return (TEXELS * this.scale) / this.dpr;
  }

  resize(): void {
    const parent = this.screen.parentElement!;
    this.dpr = window.devicePixelRatio || 1;
    const w = Math.floor(parent.clientWidth * this.dpr);
    const h = Math.floor(parent.clientHeight * this.dpr);
    this.screen.width = w;
    this.screen.height = h;
    this.screen.style.width = `${w / this.dpr}px`;
    this.screen.style.height = `${h / this.dpr}px`;
    const fit = Math.min(w / this.buffer.width, h / this.buffer.height);
    // Whole-number scaling keeps every texel the same size. Below 2x, dropping to 1x
    // would waste most of the window, so use the fractional fit (still unsmoothed).
    this.scale = fit >= 2 ? Math.floor(fit) : fit;
    this.offsetX = Math.floor((w - this.buffer.width * this.scale) / 2);
    this.offsetY = Math.floor((h - this.buffer.height * this.scale) / 2);
  }

  toBoard(clientX: number, clientY: number): { x: number; y: number } {
    const r = this.screen.getBoundingClientRect();
    const px = (clientX - r.left) * this.dpr;
    const py = (clientY - r.top) * this.dpr;
    const bx = (px - this.offsetX) / this.scale / TEXELS;
    const by = (py - this.offsetY) / this.scale / TEXELS;
    return { x: bx, y: this.buffer.height / TEXELS - by };
  }

  toClient(x: number, y: number): { x: number; y: number } {
    const r = this.screen.getBoundingClientRect();
    const px = this.offsetX + x * TEXELS * this.scale;
    const py = this.offsetY + (this.buffer.height / TEXELS - y) * TEXELS * this.scale;
    return { x: r.left + px / this.dpr, y: r.top + py / this.dpr };
  }

  draw(sim: Simulation, overlay: Overlay = {}): void {
    const ctx = this.bctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.background, 0, 0);
    // Block units, y up.
    ctx.setTransform(TEXELS, 0, 0, -TEXELS, 0, this.buffer.height);
    this.painter.paint(ctx, sim, overlay);
    // Sprites are pixel art at the board's own resolution: draw them texel for texel.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    for (const s of overlay.sprites ?? []) {
      const k = s.scale ?? 1;
      const w = s.image.width * k;
      const hgt = s.image.height * k;
      const x = Math.round(s.x * TEXELS - w / 2);
      const y = Math.round(this.buffer.height - s.y * TEXELS - hgt);
      ctx.drawImage(s.image, x, y, w, hgt);
    }

    const s = this.sctx;
    s.imageSmoothingEnabled = false;
    s.fillStyle = '#1a1c2c';
    s.fillRect(0, 0, this.screen.width, this.screen.height);
    s.drawImage(this.buffer, this.offsetX, this.offsetY, this.buffer.width * this.scale, this.buffer.height * this.scale);
  }
}

/** Banded 90s-style sky with distant hills, clouds and a faint block grid. Painted once. */
function paintBackground(bw: number, bh: number): HTMLCanvasElement {
  const bg = document.createElement('canvas');
  bg.width = bw * TEXELS;
  bg.height = bh * TEXELS;
  const ctx = bg.getContext('2d')!;
  const bands = ['#5fb3e8', '#6dbbea', '#7cc4ec', '#8bcdee', '#9ad5f0', '#a9ddf2', '#b8e5f4'];
  const bandH = Math.ceil(bg.height / bands.length);
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, i * bandH, bg.width, bandH);
  });

  // Deterministic scenery, so every board looks the same every time.
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const px = TEXELS / 2; // scenery "pixels" are half a block: big and soft

  // Two layers of far hills, stepped like stacked blocks.
  for (const [color, base, amp] of [
    ['#a3d3e6', 5.5, 2.5],
    ['#98cbe0', 3.5, 1.8],
  ] as const) {
    ctx.fillStyle = color;
    let h: number = base;
    for (let x = 0; x < bg.width; x += px * 2) {
      h = Math.max(base - amp, Math.min(base + amp, h + (rnd() - 0.5) * 1.5));
      const top = bg.height - Math.round(h) * TEXELS;
      ctx.fillRect(x, top, px * 2, bg.height - top);
    }
  }

  // Chunky clouds in the upper half.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = Math.floor(rnd() * bw) * TEXELS;
    const cy = Math.floor(1 + rnd() * bh * 0.4) * TEXELS;
    const w = 3 + Math.floor(rnd() * 4);
    for (let k = 0; k < w; k++) {
      const hgt = k === 0 || k === w - 1 ? 1 : 2;
      ctx.fillRect(cx + k * px, cy - hgt * px, px, hgt * px);
    }
    ctx.fillRect(cx - px, cy - px / 2, (w + 2) * px, px / 2);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let x = 0; x < bw; x++) ctx.fillRect(x * TEXELS, 0, 1, bg.height);
  for (let y = 0; y < bh; y++) ctx.fillRect(0, y * TEXELS, bg.width, 1);
  return bg;
}

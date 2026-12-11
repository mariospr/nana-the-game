import { Circle, Polygon } from 'planck';
import type { Simulation } from '../core/sim';
import type { BodyTag, Material } from '../parts/registry';
import type { Renderer } from './renderer';
import { buildPatterns, OUTLINE, TEXELS } from './textures';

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
  private readonly patterns: Record<Material, CanvasPattern>;
  private readonly background: HTMLCanvasElement;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;

  constructor(screen: HTMLCanvasElement, boardWidth: number, boardHeight: number) {
    this.screen = screen;
    this.sctx = screen.getContext('2d', { alpha: false })!;
    this.buffer = document.createElement('canvas');
    this.buffer.width = boardWidth * TEXELS;
    this.buffer.height = boardHeight * TEXELS;
    this.bctx = this.buffer.getContext('2d')!;
    this.patterns = buildPatterns(this.bctx);
    this.background = this.paintBackground(boardWidth, boardHeight);
    this.resize();
  }

  resize(): void {
    const parent = this.screen.parentElement!;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.floor(parent.clientWidth * dpr);
    const h = Math.floor(parent.clientHeight * dpr);
    this.screen.width = w;
    this.screen.height = h;
    this.screen.style.width = `${w / dpr}px`;
    this.screen.style.height = `${h / dpr}px`;
    const fit = Math.min(w / this.buffer.width, h / this.buffer.height);
    // Whole-number scaling keeps every texel the same size. Below 2x, dropping to 1x
    // would waste most of the window, so use the fractional fit (still unsmoothed).
    this.scale = fit >= 2 ? Math.floor(fit) : fit;
    this.offsetX = Math.floor((w - this.buffer.width * this.scale) / 2);
    this.offsetY = Math.floor((h - this.buffer.height * this.scale) / 2);
  }

  draw(sim: Simulation): void {
    const ctx = this.bctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.background, 0, 0);

    // Block units, y up.
    ctx.setTransform(TEXELS, 0, 0, -TEXELS, 0, this.buffer.height);
    ctx.lineWidth = 1 / TEXELS;
    ctx.lineJoin = 'miter';

    for (let body = sim.world.getBodyList(); body; body = body.getNext()) {
      const tag = body.getUserData() as BodyTag | null;
      if (!tag) continue;
      const pos = body.getPosition();
      const angle = body.getAngle();
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(angle);
      for (let f = body.getFixtureList(); f; f = f.getNext()) {
        const shape = f.getShape();
        if (shape instanceof Circle) this.drawBall(shape, tag.material, angle);
        else if (shape instanceof Polygon) this.drawPolygon(shape, tag.material);
      }
      ctx.restore();
    }

    const s = this.sctx;
    s.imageSmoothingEnabled = false;
    s.fillStyle = '#1a1c2c';
    s.fillRect(0, 0, this.screen.width, this.screen.height);
    s.drawImage(this.buffer, this.offsetX, this.offsetY, this.buffer.width * this.scale, this.buffer.height * this.scale);
  }

  private drawPolygon(shape: Polygon, material: Material): void {
    const ctx = this.bctx;
    const v = shape.m_vertices;
    ctx.beginPath();
    ctx.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
    ctx.closePath();
    ctx.fillStyle = this.patterns[material];
    ctx.fill();
    ctx.strokeStyle = OUTLINE[material];
    ctx.stroke();
  }

  private drawBall(shape: Circle, material: Material, bodyAngle: number): void {
    const ctx = this.bctx;
    const c = shape.getCenter();
    const r = shape.getRadius();
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fillStyle = this.patterns[material];
    ctx.fill();
    ctx.strokeStyle = OUTLINE[material];
    ctx.stroke();
    // A fixed highlight (light comes from the top left, so undo the body's rotation).
    ctx.save();
    ctx.rotate(-bodyAngle);
    const t = 1 / TEXELS;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(c.x - r * 0.5, c.y + r * 0.3, 2 * t, 2 * t);
    ctx.restore();
  }

  /** Banded 90s-style sky with a faint block grid. Painted once. */
  private paintBackground(bw: number, bh: number): HTMLCanvasElement {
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
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x < bw; x++) ctx.fillRect(x * TEXELS, 0, 1, bg.height);
    for (let y = 0; y < bh; y++) ctx.fillRect(0, y * TEXELS, bg.width, 1);
    return bg;
  }
}

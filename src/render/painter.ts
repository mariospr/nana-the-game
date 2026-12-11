import { Circle, Polygon, type Body, type Fixture } from 'planck';
import type { Zone } from '../core/goals';
import { linkPath } from '../core/links';
import type { PartInstance, Simulation } from '../core/sim';
import type { BodyTag, FixtureTag, Material } from '../parts/types';
import { buildPatterns, OUTLINE, TEXELS } from './textures';

/** A draggable handle drawn on the selected part (resize). */
export interface Handle {
  x: number;
  y: number;
}

/** Editor state drawn on top of the world. */
export interface Overlay {
  selected?: string | null;
  invalid?: ReadonlySet<string>;
  handles?: readonly Handle[];
  /** Goal zones; `met` zones are drawn in green. */
  zones?: readonly { zone: Zone; met: boolean }[];
  /** Connection points shown while making a link. */
  ports?: readonly PortMarker[];
  /** The link being made: from its first port, over pulleys, to the pointer. */
  pending?: readonly { x: number; y: number }[];
  /** Pixel sprites drawn over everything (Nana): bottom centre at (x, y), one image pixel per texel. */
  sprites?: readonly { image: HTMLCanvasElement; x: number; y: number; scale?: number }[];
}

export interface PortMarker {
  x: number;
  y: number;
  kind: string;
  /** Can be clicked now. */
  active: boolean;
}

const PORT_COLORS: Record<string, string> = {
  hook: '#feae34',
  pulley: '#feae34',
  wheel: '#0099db',
  plug: '#e43b44',
  socket: '#63c74d',
};

/**
 * Extra per-part drawing (flames, light, ropes...), in block units with y up,
 * after the part's bodies are drawn.
 */
export type Decoration = (ctx: CanvasRenderingContext2D, part: PartInstance, sim: Simulation) => void;

const decorations = new Map<string, Decoration>();

export function registerDecoration(type: string, fn: Decoration): void {
  decorations.set(type, fn);
}

/** Things drawn over all parts (links like ropes and belts, effects). */
export type SceneLayer = (ctx: CanvasRenderingContext2D, sim: Simulation) => void;
const layers: SceneLayer[] = [];

export function registerLayer(fn: SceneLayer): void {
  layers.push(fn);
}

const SELECT = '#ffcd75';
const INVALID = '#e83b3b';
const T = 1 / TEXELS;

/**
 * Draws a simulation's parts into a context that is already set up in block
 * units with y pointing up. Shared by the board renderer and part icons.
 */
export class WorldPainter {
  private readonly patterns: Record<Material, CanvasPattern>;

  constructor(ctx: CanvasRenderingContext2D) {
    this.patterns = buildPatterns(ctx);
  }

  paint(ctx: CanvasRenderingContext2D, sim: Simulation, overlay: Overlay = {}): void {
    for (const z of overlay.zones ?? []) this.paintZone(ctx, z.zone, z.met);
    ctx.lineWidth = T;
    ctx.lineJoin = 'miter';
    for (const part of sim.parts.values()) {
      for (const body of part.bodies) {
        if (sim.isRemoved(body)) continue;
        this.paintBody(ctx, body);
      }
      decorations.get(part.desc.type)?.(ctx, part, sim);
    }
    for (const layer of layers) layer(ctx, sim);

    if (overlay.selected) {
      const link = sim.links.get(overlay.selected);
      if (link) {
        const pts = linkPath(link);
        ctx.save();
        ctx.strokeStyle = SELECT;
        ctx.lineWidth = 3 * T;
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      }
    }
    if (overlay.pending && overlay.pending.length > 1) {
      ctx.save();
      ctx.strokeStyle = SELECT;
      ctx.lineWidth = 2 * T;
      ctx.setLineDash([4 * T, 3 * T]);
      ctx.beginPath();
      overlay.pending.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }
    for (const m of overlay.ports ?? []) {
      const r = m.active ? 5 * T : 3 * T;
      ctx.fillStyle = '#1a1c2c';
      ctx.fillRect(m.x - r - T, m.y - r - T, 2 * r + 2 * T, 2 * r + 2 * T);
      ctx.fillStyle = m.active ? (PORT_COLORS[m.kind] ?? SELECT) : '#5a6988';
      ctx.fillRect(m.x - r, m.y - r, 2 * r, 2 * r);
    }
    if (overlay.invalid) {
      for (const id of overlay.invalid) this.outlinePart(ctx, sim, id, INVALID, true);
    }
    if (overlay.selected) {
      this.outlinePart(ctx, sim, overlay.selected, overlay.invalid?.has(overlay.selected) ? INVALID : SELECT, false);
    }
    for (const h of overlay.handles ?? []) {
      ctx.fillStyle = '#1a1c2c';
      ctx.fillRect(h.x - 4 * T, h.y - 4 * T, 8 * T, 8 * T);
      ctx.fillStyle = SELECT;
      ctx.fillRect(h.x - 3 * T, h.y - 3 * T, 6 * T, 6 * T);
    }
  }

  /** Goal zone: tinted area with a dashed, pixel-stepped border and corner flags. */
  private paintZone(ctx: CanvasRenderingContext2D, z: Zone, met: boolean): void {
    const color = met ? '56,183,100' : '255,205,117';
    ctx.save();
    ctx.fillStyle = `rgba(${color},0.16)`;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = `rgba(${color},0.95)`;
    const dash = 4 * T;
    for (let x = z.x; x < z.x + z.w; x += dash * 2) {
      const len = Math.min(dash, z.x + z.w - x);
      ctx.fillRect(x, z.y, len, T);
      ctx.fillRect(x, z.y + z.h - T, len, T);
    }
    for (let y = z.y; y < z.y + z.h; y += dash * 2) {
      const len = Math.min(dash, z.y + z.h - y);
      ctx.fillRect(z.x, y, T, len);
      ctx.fillRect(z.x + z.w - T, y, T, len);
    }
    // A little flag in the top-left corner.
    ctx.fillRect(z.x + 2 * T, z.y + z.h - 10 * T, T, 8 * T);
    ctx.fillRect(z.x + 3 * T, z.y + z.h - 5 * T, 4 * T, 3 * T);
    ctx.restore();
  }

  private paintBody(ctx: CanvasRenderingContext2D, body: Body): void {
    const tag = body.getUserData() as BodyTag | null;
    if (!tag) return;
    const pos = body.getPosition();
    const angle = body.getAngle();
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);
    for (let f = body.getFixtureList(); f; f = f.getNext()) {
      const ftag = f.getUserData() as FixtureTag | null;
      if (ftag?.hidden) continue;
      const material = ftag?.material ?? tag.material;
      const shape = f.getShape();
      if (shape instanceof Circle) this.paintBall(ctx, shape, material, angle);
      else if (shape instanceof Polygon) this.paintPolygon(ctx, shape, material);
    }
    ctx.restore();
  }

  private paintPolygon(ctx: CanvasRenderingContext2D, shape: Polygon, material: Material): void {
    tracePolygon(ctx, shape);
    ctx.fillStyle = this.patterns[material];
    ctx.fill();
    ctx.strokeStyle = OUTLINE[material];
    ctx.stroke();
  }

  private paintBall(ctx: CanvasRenderingContext2D, shape: Circle, material: Material, bodyAngle: number): void {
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
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(c.x - r * 0.5, c.y + r * 0.3, 2 * T, 2 * T);
    ctx.restore();
  }

  private outlinePart(ctx: CanvasRenderingContext2D, sim: Simulation, id: string, color: string, fill: boolean): void {
    const part = sim.parts.get(id);
    if (!part) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 * T;
    ctx.fillStyle = 'rgba(232,59,59,0.35)';
    for (const body of part.bodies) {
      const pos = body.getPosition();
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(body.getAngle());
      for (let f: Fixture | null = body.getFixtureList(); f; f = f.getNext()) {
        if ((f.getUserData() as FixtureTag | null)?.hidden) continue;
        const shape = f.getShape();
        if (shape instanceof Circle) {
          ctx.beginPath();
          ctx.arc(shape.getCenter().x, shape.getCenter().y, shape.getRadius() + T, 0, Math.PI * 2);
        } else if (shape instanceof Polygon) {
          tracePolygon(ctx, shape);
        } else continue;
        if (fill) ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

function tracePolygon(ctx: CanvasRenderingContext2D, shape: Polygon): void {
  const v = shape.m_vertices;
  ctx.beginPath();
  ctx.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
  ctx.closePath();
}

import { Simulation } from '../core/sim';
import { partBounds } from '../editor/geometry';
import { getPart } from '../parts/registry';
import './decorations';
import { WorldPainter } from './painter';
import { TEXELS } from './textures';

/** Icon size in texels (drawn at 2x CSS pixels in the bin). */
const ICON = 40;

let painter: WorldPainter | null = null;
const cache = new Map<string, string>();

/**
 * A pixel-art icon for a part type, drawn by building the part alone in a
 * tiny simulation and painting it with the same painter as the board.
 * Returns a data: URL (cached).
 */
export function partIcon(type: string): string {
  const hit = cache.get(type);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ICON;
  const ctx = canvas.getContext('2d')!;
  painter ??= new WorldPainter(ctx);

  const def = getPart(type);
  const sim = new Simulation({ width: 100, height: 100, parts: [{ id: 'icon', type, x: 50, y: 50, w: def.size?.w, h: def.size?.h }] });
  const r = partBounds(sim.parts.get('icon')!) ?? { x0: 49, y0: 49, x1: 51, y1: 51 };
  const span = Math.max(r.x1 - r.x0, r.y1 - r.y0);
  // Natural size (16 texels per block) unless the part is too big for the icon.
  const k = Math.min(TEXELS, (ICON - 4) / span);
  const cx = (r.x0 + r.x1) / 2;
  const cy = (r.y0 + r.y1) / 2;
  ctx.setTransform(k, 0, 0, -k, ICON / 2 - cx * k, ICON / 2 + cy * k);
  painter.paint(ctx, sim);
  const url = canvas.toDataURL();
  cache.set(type, url);
  return url;
}

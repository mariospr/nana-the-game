import type { PartDesc } from '../core/scene';

/** Standard board size, in blocks. */
export const W = 40;
export const H = 24;

/** Floor and side walls around a standard board. The floor's top is at y = 1. */
export function frame(): PartDesc[] {
  return [
    { id: 'floor', type: 'wall.stone', x: W / 2, y: 0.5, w: W, h: 1 },
    { id: 'wall-l', type: 'wall.stone', x: 0.5, y: H / 2 + 0.5, w: 1, h: H - 1 },
    { id: 'wall-r', type: 'wall.stone', x: W - 0.5, y: H / 2 + 0.5, w: 1, h: H - 1 },
  ];
}

/** Shorthand for a part description. */
export function part(id: string, type: string, x: number, y: number, extra: Partial<PartDesc> = {}): PartDesc {
  return { id, type, x, y, ...extra };
}

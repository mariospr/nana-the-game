import { describe, expect, it } from 'vitest';
import {
  BLOCK, BOARD_OUTER, BOARDS, boardStart, boardX, captionsAt, CENTRE, cuesBetween, DURATION, FINALE, fireworksAt,
  LEAPS, nanaAt, PARADE_SPEED, propsAt, scrollAt, VIEW,
} from '../src/ending/script';

const times = (from: number, to: number, step = 0.05) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

describe('the ending', () => {
  it('parades every puzzle, in order, and stops with the last one in the middle', () => {
    expect(BOARDS).toHaveLength(45);
    let last = -1;
    for (const t of times(0, DURATION)) {
      expect(scrollAt(t)).toBeGreaterThanOrEqual(last);
      last = scrollAt(t);
    }
    const final = BOARDS[BOARDS.length - 1];
    expect(boardX(final, FINALE) + BOARD_OUTER / 2).toBeCloseTo(CENTRE, 0);
    expect(scrollAt(DURATION)).toBeCloseTo(scrollAt(FINALE), 3);
    // Every board crosses the screen and gets its machine started on the way.
    for (const b of BOARDS) {
      expect(times(0, FINALE).some((t) => boardX(b, t) > 0 && boardX(b, t) + BOARD_OUTER < VIEW.w), b.label).toBe(true);
      expect(boardStart(b)).toBeLessThan(FINALE);
    }
    expect(PARADE_SPEED).toBeGreaterThan(200);
    expect(PARADE_SPEED).toBeLessThan(400);
  });

  it('keeps Nana on screen, and brings her to the middle for the finale', () => {
    for (const t of times(3.5, 70)) {
      const n = nanaAt(t);
      expect(n.x, `t=${t}`).toBeGreaterThan(120);
      expect(n.x, `t=${t}`).toBeLessThan(VIEW.w - 120);
    }
    expect(nanaAt(FINALE).x).toBeCloseTo(CENTRE, -1);
    expect(nanaAt(DURATION).pose).toMatch(/^sit/);
  });

  it('has her leap over each ball as it rolls under her', () => {
    for (const l of LEAPS) {
      const ball = propsAt(l.t).find((p) => p.type === l.type)!;
      const n = nanaAt(l.t);
      expect(Math.abs(ball.x - n.x)).toBeLessThan(2);
      expect(n.pose).toBe('leap');
      expect(n.y).toBeGreaterThan(l.radius * 2 * BLOCK + 10);
      // A little later the ball is behind her, and she's back on the ground.
      expect(propsAt(l.t + 0.6).find((p) => p.type === l.type)!.x).toBeLessThan(nanaAt(l.t + 0.6).x - 60);
      expect(nanaAt(l.t + 0.6).y).toBe(0);
    }
  });

  it('names every chapter on the way, and ends with thanks to Nana', () => {
    const seen = new Set<number>();
    for (const t of times(0, FINALE)) for (const c of captionsAt(t)) if (c.chapter !== undefined && c.alpha > 0.99) seen.add(c.chapter);
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4]);
    const keys = captionsAt(DURATION).map((c) => c.key);
    expect(keys).toEqual(['The End', 'Thank you, Nana, for your presence, company, joy and, of course, supervision.', 'Thanks for playing!']);
  });

  it('barks for joy and lets off fireworks in the finale', () => {
    const cues = times(0, DURATION, 0.1).flatMap((t) => cuesBetween(t - 0.1, t));
    expect(cues.filter((c) => c === 'woof').length).toBeGreaterThanOrEqual(8);
    expect(cuesBetween(0, FINALE).filter((c) => c === 'firework')).toHaveLength(0);
    expect(cuesBetween(FINALE, DURATION).filter((c) => c === 'firework').length).toBeGreaterThan(8);
    expect(fireworksAt(FINALE - 1).sparks).toHaveLength(0);
    expect(fireworksAt(56).sparks.length).toBeGreaterThan(50);
    // The calm version (reduced motion) has half the bursts.
    expect(cuesBetween(FINALE, DURATION, true).length).toBeLessThan(cuesBetween(FINALE, DURATION).length);
  });
});

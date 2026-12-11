import { describe, expect, it } from 'vitest';
import { runLevel } from '../src/levels/check';
import { allLevels, CHAPTERS } from '../src/levels/index';
import { DEFAULT_TIME_LIMIT } from '../src/levels/types';
import { hasPart } from '../src/parts/registry';

describe('levels', () => {
  it('have unique ids', () => {
    const ids = allLevels().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
  });

  for (const level of allLevels()) {
    describe(level.id, () => {
      it('is well formed', () => {
        const ids = new Set(level.scene.parts.map((p) => p.id));
        expect(ids.size).toBe(level.scene.parts.length);
        for (const p of level.scene.parts) expect(hasPart(p.type), p.type).toBe(true);
        for (const type of Object.keys(level.bin)) expect(hasPart(type) || /^link\.(rope|belt|wire)$/.test(type), type).toBe(true);
        for (const g of level.goals) {
          if (g.kind !== 'inZone' || g.part) expect(ids.has((g as { part: string }).part), `goal part ${JSON.stringify(g)}`).toBe(true);
        }
        expect(level.goals.length).toBeGreaterThan(0);
      });

      it('starts with a valid board', () => {
        expect(runLevel(level, [], []).invalid).toEqual([]);
      });

      it('is not solved without the player', () => {
        expect(runLevel(level, [], []).solved).toBe(false);
      });

      it('is solved by its solution, within the time limit', () => {
        const r = runLevel(level);
        expect(r.invalid, 'solution parts overlap or stick out').toEqual([]);
        expect(r.overBudget, 'solution uses parts the bin does not have').toEqual([]);
        expect(r.solved).toBe(true);
        expect(r.time!).toBeLessThanOrEqual(level.timeLimit ?? DEFAULT_TIME_LIMIT);
      });
    });
  }
});

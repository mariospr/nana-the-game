// Level lab: plays levels headlessly and reports what a designer needs.
//
//   npx vitest run -c tools/vitest.lab.config.ts
//
// Environment:
//   CHAPTER=src/levels/chapter2.ts  check the chapter exported by that module (default: all chapters)
//   LEVEL=<id>                      only this level
//   TRACE=part1,part2               print positions of these parts every EVERY seconds (default 0.5)
//   SKIP_ROBUST=1                   skip the robustness check
declare const process: { env: Record<string, string | undefined> };

import { it } from 'vitest';
import { runLevel } from '../src/levels/check';
import { CHAPTERS } from '../src/levels/index';
import type { Chapter, Level } from '../src/levels/types';
import { DEFAULT_TIME_LIMIT } from '../src/levels/types';

async function levels(): Promise<Level[]> {
  let chapters: Chapter[] = CHAPTERS;
  if (process.env.CHAPTER) {
    const mod = (await import(/* @vite-ignore */ `../${process.env.CHAPTER}`)) as Record<string, unknown>;
    chapters = Object.values(mod).filter((v): v is Chapter => !!v && typeof v === 'object' && 'levels' in v);
  }
  const all = chapters.flatMap((c) => c.levels);
  return process.env.LEVEL ? all.filter((l) => l.id === process.env.LEVEL) : all;
}

/** Share of small placement changes (each player part moved a quarter block) that still solve. */
function robustness(level: Level): string {
  const parts = level.solution.parts;
  let ok = 0;
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    for (const [dx, dy] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) {
      const moved = parts.map((p, j) => (j === i ? { ...p, x: p.x + dx, y: p.y + dy } : p));
      const r = runLevel(level, moved);
      total++;
      if (r.solved && r.invalid.length === 0) ok++;
    }
  }
  return total ? `${ok}/${total}` : 'n/a';
}

it('level lab', async () => {
  const ids: string[] = (process.env.TRACE ?? '').split(',').filter(Boolean);
  const every = Math.max(1, Math.round(Number(process.env.EVERY ?? 0.5) * 120));
  for (const level of await levels()) {
    const r = runLevel(level, undefined, undefined, (sim) => {
      if (!ids.length || sim.tick % every) return;
      const pos = ids.map((id) => {
        const p = sim.parts.get(id);
        if (!p) return `${id}?`;
        const b = p.bodies.find((x) => x.isDynamic()) ?? p.bodies[0];
        const q = b.getPosition();
        return `${id}(${q.x.toFixed(2)},${q.y.toFixed(2)}${p.state.gone ? ',gone' : ''})`;
      });
      console.log(`  t=${sim.time.toFixed(2)} ${pos.join(' ')}`);
    });
    const empty = runLevel(level, [], []);
    const limit = level.timeLimit ?? DEFAULT_TIME_LIMIT;
    const verdict = [
      r.solved ? `solved in ${r.time!.toFixed(2)}s${r.time! > limit ? ' (OVER TIME LIMIT)' : ''}` : 'NOT SOLVED',
      empty.solved ? 'SOLVES ITSELF WITHOUT THE PLAYER' : 'needs the player',
      r.invalid.length ? `INVALID PLACEMENT: ${r.invalid.join(', ')}` : '',
      empty.invalid.length ? `PUZZLE PARTS OVERLAP: ${empty.invalid.join(', ')}` : '',
      r.overBudget.length ? `OVER BUDGET: ${r.overBudget.join(', ')}` : '',
      process.env.SKIP_ROBUST ? '' : `robustness ${robustness(level)}`,
    ].filter(Boolean);
    console.log(`LEVEL ${level.id}: ${verdict.join(' | ')}`);
  }
});

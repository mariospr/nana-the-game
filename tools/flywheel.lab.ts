// Targeted shortcut search: a gear placed in a falling ball's path, belted to a free wheel,
// can act as a flywheel and replace a whole chain. Tries every spot on a 1-block grid.
//
//   npx vitest run -c tools/vitest.lab.config.ts tools/flywheel.lab.ts
import { it } from 'vitest';
import type { LinkDesc, PartDesc } from '../src/core/scene';
import { runLevel } from '../src/levels/check';
import { allLevels } from '../src/levels/index';
import { withPlayerParts } from '../src/levels/types';
import { getPart } from '../src/parts/registry';

it('gear flywheel shortcuts', () => {
  for (const level of allLevels()) {
    if (!level.bin.gear || !level.bin['link.belt']) continue;
    const scene = withPlayerParts(level, [], []);
    const used = new Set((scene.links ?? []).flatMap((l) => [`${l.a.part}:${l.a.port}`, `${l.b.part}:${l.b.port}`]));
    const wheels = scene.parts.flatMap((p) => (getPart(p.type).ports?.(p) ?? []).filter((q) => q.kind === 'wheel' && !used.has(`${p.id}:${q.name}`)).map((q) => ({ part: p.id, port: q.name })));
    const found: string[] = [];
    for (const w of [1, 2, 3]) {
      for (let x = 2; x <= 38; x += 1) {
        for (let y = 2; y <= 22; y += 1) {
          for (const wheel of wheels) {
            const gear: PartDesc = { id: 'g', type: 'gear', x, y, w };
            const belt: LinkDesc = { id: 'b', kind: 'belt', a: { part: 'g', port: 'wheel' }, b: wheel };
            const r = runLevel(level, [gear], [belt]);
            if (r.solved && !r.invalid.length) found.push(`gear w${w} at (${x},${y}) belted to ${wheel.part}`);
          }
        }
      }
    }
    const intended = level.solution.parts.length + (level.solution.links?.length ?? 0);
    console.log(`FLY ${level.id} (solution ${intended} pieces): ${found.length ? found.slice(0, 4).join('; ') + (found.length > 4 ? ` … ${found.length} in all` : '') : 'none'}`);
  }
}, 3_600_000);

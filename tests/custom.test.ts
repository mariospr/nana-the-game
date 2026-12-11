import { describe, expect, it } from 'vitest';
import { chapter1 } from '../src/levels/chapter1';
import { exportLevel, importLevel, newCustomLevel, validateLevel } from '../src/ui/custom';

describe('custom levels', () => {
  it('accept every built-in level and a new empty one', () => {
    for (const l of chapter1.levels) expect(validateLevel(l)).toBeNull();
    expect(validateLevel(newCustomLevel())).toBeNull();
  });

  it('round-trip through export and import, with a fresh id', () => {
    const l = { ...newCustomLevel(), title: 'Round trip' };
    const back = importLevel(exportLevel(l));
    expect(typeof back).toBe('object');
    if (typeof back === 'string') return;
    expect(back.title).toBe('Round trip');
    expect(back.id).not.toBe(l.id);
  });

  it('explain what is wrong with bad input', () => {
    expect(importLevel('not json')).toMatch(/JSON/);
    expect(importLevel('{}')).toMatch(/Missing/);
    const l = newCustomLevel();
    l.scene.parts.push({ id: 'x', type: 'unicorn', x: 1, y: 1 });
    expect(importLevel(JSON.stringify(l))).toMatch(/unicorn/);
  });
});

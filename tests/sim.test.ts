import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/sim';
import { demoScene } from '../src/levels/demo';
import { allParts } from '../src/parts/registry';

function run(steps: number): Simulation {
  const sim = new Simulation(demoScene);
  for (let i = 0; i < steps; i++) sim.step();
  return sim;
}

describe('Simulation', () => {
  it('builds every registered part type', () => {
    const scene = {
      width: 40,
      height: 24,
      parts: allParts().map((p, i) => ({ id: `p${i}`, type: p.type, x: 3 + i * 4, y: 10 })),
    };
    const sim = new Simulation(scene);
    expect(sim.parts.size).toBe(allParts().length);
  });

  it('is deterministic: two runs of the same scene match bit for bit', () => {
    expect(run(1200).state()).toEqual(run(1200).state());
  });

  it('actually moves things (the heavy ball leaves its shelf)', () => {
    const sim = run(600);
    const heavy = sim.parts.get('heavy')!.bodies[0].getPosition();
    expect(heavy.x).toBeGreaterThan(6);
  });
});

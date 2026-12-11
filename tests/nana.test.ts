import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/sim';
import type { PartDesc } from '../src/core/scene';
import { freeFloor, Nana, type NanaWorld } from '../src/mascot/nana';
import { frame } from '../src/levels/build';

const board = (parts: PartDesc[] = []) => new Simulation({ width: 40, height: 24, parts: [...frame(), ...parts] });

function live(nana: Nana, w: Partial<NanaWorld> & { sim: Simulation }, seconds: number, each?: () => void): void {
  for (let i = 0; i < seconds * 60; i++) {
    nana.update(1 / 60, { running: false, pointer: null, idle: 0, still: false, ...w });
    each?.();
  }
}

describe('Nana, the beagle', () => {
  it('finds the free floor between walls and parts', () => {
    const segs = freeFloor(board([{ id: 'w', type: 'wall.brick', x: 20, y: 2, w: 2, h: 2 }]), 40);
    expect(segs).toHaveLength(2);
    expect(segs[0][0]).toBeGreaterThan(1);
    expect(segs[0][1]).toBeLessThan(19);
    expect(segs[1][0]).toBeGreaterThan(21);
    expect(segs[1][1]).toBeLessThan(39);
  });

  it('never wanders through a wall', () => {
    const sim = board([{ id: 'w', type: 'wall.brick', x: 20, y: 2, w: 2, h: 2 }]);
    const nana = new Nana(40, sim);
    const side = nana.x < 20;
    live(nana, { sim }, 60, () => expect(nana.x < 20).toBe(side));
  });

  it('naps when nobody is playing, and keeps away from the pointer', () => {
    const sim = board();
    const nana = new Nana(40, sim);
    live(nana, { sim, idle: 40 }, 1);
    expect(nana.mood).toBe('sleep');
    const before = nana.x;
    live(nana, { sim, pointer: { x: before, y: 1.5 } }, 3);
    expect(Math.abs(nana.x - before)).toBeGreaterThan(2);
  });

  it('hops out of the way of something falling on her', () => {
    const sim = board();
    const nana = new Nana(40, sim);
    const x0 = nana.x;
    const ball = new Simulation({ width: 40, height: 24, parts: [...frame(), { id: 'b', type: 'ball.bowling', x: x0, y: 6 }] });
    for (let i = 0; i < 30; i++) ball.step();
    live(nana, { sim: ball, running: true }, 1);
    expect(Math.abs(nana.x - x0)).toBeGreaterThan(1);
  });
});

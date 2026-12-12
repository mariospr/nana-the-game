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

  it('sits out a board with no room for her', () => {
    expect(Nana.hasRoom(board(), 40)).toBe(true);
    // Walls over all the floor but a 2-block gap.
    const crowded = board([
      { id: 'a', type: 'wall.brick', x: 10, y: 3, w: 18, h: 4 },
      { id: 'b', type: 'wall.brick', x: 30, y: 3, w: 18, h: 4 },
    ]);
    expect(Nana.hasRoom(crowded, 40)).toBe(false);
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
    expect(nana.barked).toBe(true);
  });

  /** A board with a ball rolling along the floor at vx, starting dx from Nana. */
  function rolling(dx: number, vx: number): { sim: Simulation; nana: Nana; barks: number[] } {
    const sim = board();
    const nana = new Nana(40, sim);
    const barks: number[] = [];
    nana.onBark = () => barks.push(nana.x);
    const ball = new Simulation({ width: 40, height: 24, parts: [...frame(), { id: 'b', type: 'ball.rubber', x: nana.x + dx, y: 1.5 }] });
    for (let b = ball.world.getBodyList(); b; b = b.getNext()) if (b.isDynamic()) b.setLinearVelocity({ x: vx, y: 0 });
    return { sim: ball, nana, barks };
  }

  it('barks at a ball rolling straight at her, and gets out of its way', () => {
    const { sim, nana, barks } = rolling(5, -8);
    live(nana, { sim, running: true }, 0.5, () => {
      sim.step();
      sim.step();
    });
    expect(barks.length).toBe(1);
    expect(nana.mood === 'dodge' || nana.mood === 'watch').toBe(true);
  });

  it('leaps over a ball she cannot outrun, only as high as it takes', () => {
    // Backed against the left wall, as in the first chapter's ramp puzzles.
    const sim = new Simulation({ width: 40, height: 24, parts: [...frame(), { id: 'b', type: 'ball.basket', x: 10, y: 1.6 }] });
    const nana = new Nana(40, sim);
    nana.x = 2.5;
    let ball = sim.world.getBodyList()!;
    for (let b = sim.world.getBodyList(); b; b = b.getNext()) if (b.isDynamic()) ball = b;
    ball.setLinearVelocity({ x: -9, y: 0 });
    let top = 0;
    let takeoffs = 0;
    let airborne = false;
    live(nana, { sim, running: true }, 1.2, () => {
      sim.step();
      sim.step();
      const y = nana.height;
      top = Math.max(top, y);
      if (y > 0.02 && !airborne) takeoffs++;
      airborne = y > 0.02;
    });
    // One jump, clearing the big ball (1.2 blocks) with a small margin: not half the board.
    expect(takeoffs).toBe(1);
    expect(top).toBeGreaterThan(1.2);
    expect(top).toBeLessThan(2);
  });

  it('is a nose with a dog attached: sniffs the floor, trails, the air and things around her', () => {
    const sim = board([{ id: 'c', type: 'crate', x: 20, y: 1.5 }]);
    const nana = new Nana(40, sim);
    const seen = new Set<string>();
    const turnsWhileScenting = new Set<number>();
    const inspected: number[] = [];
    let last = '';
    live(nana, { sim }, 300, () => {
      seen.add(nana.mood);
      if (nana.mood === 'sniffAir') turnsWhileScenting.add((nana as unknown as { dir: number }).dir);
      if (nana.mood === 'inspect' && last !== 'inspect') inspected.push(nana.x);
      last = nana.mood;
    });
    for (const mood of ['sniff', 'track', 'sniffAir', 'inspect']) expect(seen, mood).toContain(mood);
    // Scenting the air, she looks one way and then the other.
    expect(turnsWhileScenting.size).toBe(2);
    // What she inspected was the crate or the board's walls, right next to her.
    for (const x of inspected) expect(Math.min(Math.abs(x - 18.5), Math.abs(x - 21.5), Math.abs(x - 2), Math.abs(x - 38))).toBeLessThan(1.2);
  });

  it('keeps her nose to herself while things move, and goes back to sniffing once all is quiet', () => {
    const sim = new Simulation({ width: 40, height: 24, parts: [...frame(), { id: 'b', type: 'ball.rubber', x: 30, y: 1.5 }] });
    const nana = new Nana(40, sim);
    nana.x = 8;
    for (let b = sim.world.getBodyList(); b; b = b.getNext()) if (b.isDynamic()) b.setLinearVelocity({ x: 1.5, y: 0 });
    const sniffing = ['sniff', 'track', 'sniffAir', 'inspect'];
    // The ball rolls slowly away: no danger, but something to watch.
    live(nana, { sim, running: true }, 0.8, () => {
      sim.step();
      sim.step();
      expect(sniffing).not.toContain(nana.mood);
    });
    for (let b = sim.world.getBodyList(); b; b = b.getNext()) if (b.isDynamic()) b.setLinearVelocity({ x: 0, y: 0 });
    let sniffed = false;
    live(nana, { sim, running: true }, 30, () => {
      sim.step();
      sim.step();
      sniffed ||= sniffing.includes(nana.mood);
    });
    expect(sniffed).toBe(true);
  });

  it("doesn't bark at a ball rolling away from her", () => {
    const { sim, nana, barks } = rolling(3, 8);
    live(nana, { sim, running: true }, 1, () => {
      sim.step();
      sim.step();
    });
    expect(barks).toHaveLength(0);
  });

  it("doesn't bark at a box sitting on a shelf above her", () => {
    const sim = new Simulation({
      width: 40,
      height: 24,
      parts: [...frame(), { id: 's', type: 'wall.brick', x: 20, y: 6, w: 8, h: 1 }, { id: 'c', type: 'crate', x: 20, y: 7.5 }],
    });
    const nana = new Nana(40, sim);
    nana.x = 20;
    let barks = 0;
    nana.onBark = () => barks++;
    live(nana, { sim, running: true }, 2, () => {
      sim.step();
      sim.step();
    });
    expect(barks).toBe(0);
  });

  it('barks for joy when the machine works', () => {
    const sim = board();
    const nana = new Nana(40, sim);
    let woofs = 0;
    nana.onWoof = () => woofs++;
    nana.cheer();
    live(nana, { sim, running: true }, 3.5);
    expect(woofs).toBe(3);
  });

  it('woofs now and then while you build, but not too often', () => {
    const sim = board();
    const nana = new Nana(40, sim);
    const at: number[] = [];
    let t = 0;
    nana.onWoof = () => at.push(t);
    live(nana, { sim }, 600, () => (t += 1 / 60));
    expect(at.length).toBeGreaterThan(0);
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeGreaterThanOrEqual(25);
  });

  it("doesn't bark nonstop at a busy machine", () => {
    const sim = board();
    const nana = new Nana(40, sim);
    let barks = 0;
    nana.onBark = () => barks++;
    const drop = new Simulation({ width: 40, height: 24, parts: [...frame(), { id: 'b', type: 'ball.bowling', x: nana.x, y: 6 }] });
    for (let i = 0; i < 30; i++) drop.step();
    // A hail of threats, every frame for a second: she barks, but not every time.
    for (let i = 0; i < 60; i++) {
      nana.update(1 / 60, { sim: drop, running: true, pointer: null, idle: 0, still: false });
    }
    expect(barks).toBeGreaterThanOrEqual(1);
    expect(barks).toBeLessThanOrEqual(1);
  });
});

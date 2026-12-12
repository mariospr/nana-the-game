import { describe, expect, it } from 'vitest';
import type { LinkDesc, PartDesc } from '../src/core/scene';
import { Simulation } from '../src/core/sim';

const floor: PartDesc = { id: 'floor', type: 'wall.stone', x: 20, y: 0.5, w: 40, h: 1 };

function sim(parts: PartDesc[], links: LinkDesc[] = []): Simulation {
  return new Simulation({ width: 40, height: 24, parts: [floor, ...parts], links });
}

function run(s: Simulation, seconds: number): Simulation {
  for (let i = 0; i < seconds * 120; i++) s.step();
  return s;
}

const pos = (s: Simulation, id: string, body = 0) => s.parts.get(id)!.bodies[body].getPosition();
const spin = (s: Simulation, id: string, body = 0) => s.parts.get(id)!.bodies[body].getAngularVelocity();
const rope = (id: string, a: string, b: string, via?: string[]): LinkDesc => ({ id, kind: 'rope', a: { part: a, port: 'hook' }, b: { part: b, port: 'hook' }, via });
const wire = (id: string, plug: string, socketPart: string, socket = 'a'): LinkDesc => ({ id, kind: 'wire', a: { part: plug, port: 'plug' }, b: { part: socketPart, port: socket } });
const belt = (id: string, a: string, b: string): LinkDesc => ({ id, kind: 'belt', a: { part: a, port: 'wheel' }, b: { part: b, port: 'wheel' } });

describe('ropes', () => {
  it('hold a crate hanging from a wall hook', () => {
    const s = run(sim([{ id: 'hook', type: 'hook', x: 10, y: 15 }, { id: 'crate', type: 'crate', x: 10, y: 11 }], [rope('r', 'hook', 'crate')]), 3);
    expect(pos(s, 'crate').y).toBeGreaterThan(10.5);
  });

  it('over a pulley, let a heavy weight lift a crate', () => {
    const s = run(
      sim(
        [
          { id: 'p', type: 'pulley', x: 20, y: 18 },
          { id: 'w', type: 'weight', x: 22, y: 12 },
          { id: 'crate', type: 'crate', x: 18, y: 1.5 },
        ],
        [rope('r', 'crate', 'w', ['p'])],
      ),
      2,
    );
    expect(pos(s, 'crate').y).toBeGreaterThan(5);
  });

  it('burn through in a candle flame', () => {
    const s = run(
      sim(
        [
          { id: 'hook', type: 'hook', x: 10, y: 15 },
          { id: 'crate', type: 'crate', x: 10, y: 8 },
          { id: 'shelf', type: 'wall.stone', x: 10.5, y: 10, w: 1.5, h: 0.5 },
          { id: 'candle', type: 'candle', x: 10.3, y: 10.75 },
        ],
        [rope('r', 'hook', 'crate')],
      ),
      2,
    );
    expect(s.links.get('r')!.cut).toBe(true);
    expect(pos(s, 'crate').y).toBeLessThan(2);
  });

  it('get snipped by scissors when something presses the button', () => {
    const s = run(
      sim(
        [
          { id: 'hook', type: 'hook', x: 10, y: 15 },
          { id: 'crate', type: 'crate', x: 10, y: 8 },
          { id: 'scissors', type: 'scissors', x: 9.5, y: 11 },
          { id: 'ball', type: 'ball.tennis', x: 8.9, y: 13 },
        ],
        [rope('r', 'hook', 'crate')],
      ),
      2,
    );
    expect(s.parts.get('scissors')!.state.snipped).toBe(true);
    expect(s.links.get('r')!.cut).toBe(true);
    // The joint really goes: the crate falls (cuts made during a step are deferred).
    expect(pos(s, 'crate').y).toBeLessThan(2);
  });

  it('get snipped by flipped scissors on the mirrored side', () => {
    // Flipped, the button is on the right and the blades reach left.
    const s = run(
      sim(
        [
          { id: 'hook', type: 'hook', x: 9.5, y: 15 },
          { id: 'crate', type: 'crate', x: 9.5, y: 8 },
          { id: 'hook2', type: 'hook', x: 10.9, y: 15 },
          { id: 'crate2', type: 'crate', x: 10.9, y: 8 },
          { id: 'scissors', type: 'scissors', x: 10, y: 11, flip: true },
          { id: 'ball', type: 'ball.tennis', x: 10.6, y: 13 },
        ],
        [rope('r', 'hook', 'crate'), rope('r2', 'hook2', 'crate2')],
      ),
      2,
    );
    expect(s.parts.get('scissors')!.state.snipped).toBe(true);
    expect(s.links.get('r')!.cut).toBe(true);
    // The rope by the handle is out of the blades' reach.
    expect(s.links.get('r2')!.cut).toBeFalsy();
  });
});

describe('power', () => {
  const motorRig = (wired: boolean) =>
    sim(
      [
        { id: 'outlet', type: 'outlet', x: 2, y: 3 },
        { id: 'motor', type: 'motor', x: 6, y: 2 },
        { id: 'g1', type: 'gear', x: 10, y: 5, w: 2 },
        { id: 'g2', type: 'gear', x: 12, y: 5, w: 2 },
      ],
      [...(wired ? [wire('w', 'motor', 'outlet')] : []), belt('b', 'motor', 'g1')],
    );

  it('drives a belted gear (and its meshed neighbour) only while plugged in', () => {
    const on = run(motorRig(true), 1);
    expect(on.powered.has('motor')).toBe(true);
    expect(Math.abs(spin(on, 'g1'))).toBeGreaterThan(1);
    // Meshed gears turn the other way.
    expect(Math.sign(spin(on, 'g2'))).toBe(-Math.sign(spin(on, 'g1')));
    const off = run(motorRig(false), 1);
    expect(Math.abs(spin(off, 'g1'))).toBeLessThan(0.01);
  });

  it('moves things along a plugged-in conveyor belt', () => {
    const s = run(
      sim([
        { id: 'battery', type: 'battery', x: 2, y: 1.5 },
        { id: 'belt', type: 'conveyor', x: 10, y: 3, w: 8 },
        { id: 'crate', type: 'crate', x: 8, y: 3.75 },
      ], [{ id: 'w', kind: 'wire', a: { part: 'belt', port: 'plug' }, b: { part: 'battery', port: 'socket' } }]),
      1.5,
    );
    expect(pos(s, 'crate').x).toBeGreaterThan(10);
  });

  it('moves boxes the same way whichever was added first, the box or the belt', () => {
    for (const first of [true, false]) {
      const box: PartDesc = { id: 'crate', type: 'crate', x: 8, y: 3.75 };
      const belt: PartDesc = { id: 'belt', type: 'conveyor', x: 10, y: 3, w: 8 };
      const s = run(
        sim([{ id: 'battery', type: 'battery', x: 2, y: 1.5 }, ...(first ? [box, belt] : [belt, box])], [
          { id: 'w', kind: 'wire', a: { part: 'belt', port: 'plug' }, b: { part: 'battery', port: 'socket' } },
        ]),
        1.5,
      );
      expect(pos(s, 'crate').x, first ? 'box first' : 'belt first').toBeGreaterThan(10);
    }
  });

  it('lights a bulb from a generator turned by a motor', () => {
    const s = run(
      sim(
        [
          { id: 'outlet', type: 'outlet', x: 2, y: 3 },
          { id: 'motor', type: 'motor', x: 6, y: 2 },
          { id: 'gen', type: 'generator', x: 10, y: 2 },
          { id: 'bulb', type: 'bulb', x: 14, y: 2 },
        ],
        [wire('w1', 'motor', 'outlet'), belt('b', 'motor', 'gen'), { id: 'w2', kind: 'wire', a: { part: 'bulb', port: 'plug' }, b: { part: 'gen', port: 'socket' } }],
      ),
      1,
    );
    expect(s.parts.get('bulb')!.state.lit).toBe(true);
  });

  it('switches a bulb on when something hits the switch', () => {
    const rig = (withBall: boolean) =>
      sim(
        [
          { id: 'outlet', type: 'outlet', x: 2, y: 3 },
          { id: 'switch', type: 'switch', x: 6, y: 1.5 },
          { id: 'bulb', type: 'bulb', x: 10, y: 2 },
          ...(withBall ? [{ id: 'ball', type: 'ball.tennis', x: 6, y: 5 }] : []),
        ],
        [wire('w1', 'switch', 'outlet'), { id: 'w2', kind: 'wire', a: { part: 'bulb', port: 'plug' }, b: { part: 'switch', port: 'socket' } }],
      );
    expect(run(rig(false), 1).parts.get('bulb')!.state.lit).toBe(false);
    expect(run(rig(true), 1).parts.get('bulb')!.state.lit).toBe(true);
  });
});

describe('air', () => {
  it('fans push things away while powered', () => {
    const s = run(
      sim(
        [
          { id: 'battery', type: 'battery', x: 2, y: 1.5 },
          { id: 'fan', type: 'fan', x: 5, y: 1.7 },
          { id: 'ball', type: 'ball.tennis', x: 7, y: 1.25 },
        ],
        [{ id: 'w', kind: 'wire', a: { part: 'fan', port: 'plug' }, b: { part: 'battery', port: 'socket' } }],
      ),
      1,
    );
    expect(pos(s, 'ball').x).toBeGreaterThan(10);
  });

  it('fans do not blow through walls', () => {
    const s = run(
      sim(
        [
          { id: 'battery', type: 'battery', x: 2, y: 1.5 },
          { id: 'fan', type: 'fan', x: 5, y: 1.7 },
          { id: 'wall', type: 'wall.brick', x: 7, y: 3, w: 1, h: 4 },
          { id: 'ball', type: 'ball.tennis', x: 9, y: 1.25 },
        ],
        [{ id: 'w', kind: 'wire', a: { part: 'fan', port: 'plug' }, b: { part: 'battery', port: 'socket' } }],
      ),
      1,
    );
    expect(pos(s, 'ball').x).toBeCloseTo(9, 1);
  });

  it('fans blow out candles', () => {
    const s = run(
      sim(
        [
          { id: 'battery', type: 'battery', x: 2, y: 1.5 },
          { id: 'fan', type: 'fan', x: 5, y: 1.7 },
          { id: 'candle', type: 'candle', x: 9, y: 1.5 },
        ],
        [{ id: 'w', kind: 'wire', a: { part: 'fan', port: 'plug' }, b: { part: 'battery', port: 'socket' } }],
      ),
      0.5,
    );
    expect(s.parts.get('candle')!.state.lit).toBe(false);
  });

  it('balloons rise and pop on needles', () => {
    const free = run(sim([{ id: 'b', type: 'balloon', x: 10, y: 5 }]), 1);
    expect(pos(free, 'b').y).toBeGreaterThan(7);
    const popped = run(sim([{ id: 'b', type: 'balloon', x: 10, y: 5 }, { id: 'n', type: 'needle', x: 10, y: 9, angle: 180 }]), 2);
    expect(popped.parts.get('b')!.state.popped).toBe(true);
  });

  it('balloons can lift a crate on a rope', () => {
    const s = run(sim([{ id: 'b', type: 'balloon', x: 10, y: 4.5 }, { id: 'crate', type: 'crate', x: 10, y: 1.5 }], [rope('r', 'b', 'crate')]), 2);
    expect(pos(s, 'crate').y).toBeGreaterThan(3);
  });
});

describe('fire', () => {
  it('candles light dynamite, which blows things away', () => {
    const s = run(
      sim([
        { id: 'candle', type: 'candle', x: 10, y: 1.5 },
        { id: 'tnt', type: 'dynamite', x: 10.45, y: 1.6 },
        { id: 'crate', type: 'crate', x: 13, y: 1.5 },
      ]),
      2,
    );
    expect(s.parts.get('tnt')!.state.exploded).toBe(true);
    expect(pos(s, 'crate').x).toBeGreaterThan(14);
  });

  it('fans placed after a candle still blow it out (a candle never relights itself)', () => {
    const s = run(
      sim(
        [
          { id: 'candle', type: 'candle', x: 9, y: 1.5 },
          { id: 'battery', type: 'battery', x: 2, y: 1.5 },
          { id: 'fan', type: 'fan', x: 5, y: 1.7 },
        ],
        [{ id: 'w', kind: 'wire', a: { part: 'fan', port: 'plug' }, b: { part: 'battery', port: 'socket' } }],
      ),
      0.5,
    );
    expect(s.parts.get('candle')!.state.lit).toBe(false);
  });

  it('unlit candles catch fire from lit ones', () => {
    const s = run(sim([{ id: 'c1', type: 'candle', x: 10, y: 1.5 }, { id: 'c2', type: 'candle', x: 10.6, y: 1.5, on: false }]), 0.5);
    expect(s.parts.get('c2')!.state.lit).toBe(true);
  });
});

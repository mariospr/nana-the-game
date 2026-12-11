import type { SceneDesc } from '../core/scene';
import { frame, H, part, W } from './build';

/** A board that shows off every kind of mechanism (free play sample, visual checks). */
export const showcaseScene: SceneDesc = {
  width: W,
  height: H,
  parts: [
    ...frame(),
    // Mains power drives a motor, belted to a conveyor that carries a crate off its end.
    part('outlet', 'outlet', 1.9, 5),
    part('motor', 'motor', 4, 1.5),
    part('belt', 'conveyor', 9.5, 3.5, { w: 7 }),
    part('crate', 'crate', 7.5, 4.25),
    // A second motor turns a pair of meshed gears.
    part('motor2', 'motor', 4, 9, { flip: true }),
    part('g1', 'gear', 8, 10, { w: 2 }),
    part('g2', 'gear', 9.5, 10, { w: 1 }),
    // A ball drops on a switch, which lights a bulb from a battery.
    part('battery', 'battery', 14, 13.3),
    part('shelf', 'wall.stone', 17, 12.5, { w: 8, h: 0.5 }),
    part('switch', 'switch', 18, 13.25),
    part('bulb', 'bulb', 20.5, 13.6),
    part('ball', 'ball.tennis', 18, 17),
    // A balloon floats up into a needle.
    part('balloon', 'balloon', 17, 3),
    part('needle', 'needle', 17, 9.5, { angle: 180 }),
    // A fan blows a ball along the floor, up to a wall (wind stops at walls).
    part('battery2', 'battery', 32, 1.3),
    part('fan', 'fan', 30, 1.7, { flip: true }),
    part('ball2', 'ball.tennis', 27, 1.25),
    part('wall', 'wall.brick', 22.5, 2, { w: 1, h: 2 }),
    // A heavy weight over a pulley lifts a bucket.
    part('pulley', 'pulley', 26, 21),
    part('weight', 'weight', 28, 14),
    part('bucket', 'bucket', 24, 12),
    // A candle burns through the rope holding a crate.
    part('hook', 'hook', 33, 21),
    part('crate2', 'crate', 33, 15),
    part('ledge', 'wall.stone', 34.25, 17, { w: 2, h: 0.5 }),
    part('candle', 'candle', 33.3, 17.75),
    // Dynamite by a stack of crates, lit by another candle.
    part('candle2', 'candle', 34, 1.5),
    part('tnt', 'dynamite', 34.6, 1.6),
    part('c1', 'crate', 36.5, 1.5),
    part('c2', 'crate', 36.5, 2.5),
  ],
  links: [
    { id: 'w1', kind: 'wire', a: { part: 'motor', port: 'plug' }, b: { part: 'outlet', port: 'a' } },
    { id: 'b1', kind: 'belt', a: { part: 'motor', port: 'wheel' }, b: { part: 'belt', port: 'wheel' } },
    { id: 'w2', kind: 'wire', a: { part: 'motor2', port: 'plug' }, b: { part: 'outlet', port: 'b' } },
    { id: 'b2', kind: 'belt', a: { part: 'motor2', port: 'wheel' }, b: { part: 'g1', port: 'wheel' } },
    { id: 'w3', kind: 'wire', a: { part: 'switch', port: 'plug' }, b: { part: 'battery', port: 'socket' } },
    { id: 'w4', kind: 'wire', a: { part: 'bulb', port: 'plug' }, b: { part: 'switch', port: 'socket' } },
    { id: 'w5', kind: 'wire', a: { part: 'fan', port: 'plug' }, b: { part: 'battery2', port: 'socket' } },
    { id: 'r1', kind: 'rope', a: { part: 'bucket', port: 'handle' }, b: { part: 'weight', port: 'hook' }, via: ['pulley'] },
    { id: 'r2', kind: 'rope', a: { part: 'hook', port: 'hook' }, b: { part: 'crate2', port: 'hook' } },
  ],
};

import { frame, H, part, W } from './build';
import type { Chapter } from './types';

/** Chapter 1: gravity, ramps and bounces. Only basic parts. */
export const chapter1: Chapter = {
  id: 'basics',
  title: 'First contraptions',
  levels: [
    {
      id: 'roll-with-it',
      title: 'Roll with it',
      goal: 'Get the heavy ball into the bucket.',
      hint: 'Two ramps make a long slide. The wall behind the bucket stops a ball that comes in too fast.',
      scene: {
        width: W,
        height: H,
        parts: [
          ...frame(),
          part('shelf', 'wall.stone', 5, 17, { w: 8, h: 1, angle: -4 }),
          part('ball', 'ball.bowling', 2.5, 18.25),
          part('bucket', 'bucket', 33, 1.7),
          part('backstop', 'wall.stone', 34.25, 4.5, { w: 0.5, h: 7 }),
        ],
      },
      bin: { 'ramp.wood': 2 },
      goals: [{ kind: 'inZone', part: 'ball', zone: { x: 32.2, y: 1, w: 1.6, h: 1.8 } }],
      solution: {
        parts: [part('r1', 'ramp.wood', 16, 13, { w: 13, angle: -25 }), part('r2', 'ramp.wood', 27, 7.5, { w: 10, angle: -20 })],
      },
    },
    {
      id: 'boing',
      title: 'Boing!',
      goal: 'Bounce the tennis ball over the wall.',
      hint: 'A trampoline sends a ball back up almost as high as it fell from.',
      scene: {
        width: W,
        height: H,
        parts: [
          ...frame(),
          part('shelf', 'wall.stone', 4.5, 19, { w: 7, h: 1, angle: -5 }),
          part('ball', 'ball.tennis', 2, 20),
          part('wall', 'wall.brick', 20, 5, { w: 1, h: 8 }),
        ],
      },
      bin: { trampoline: 1, 'ramp.wood': 1 },
      goals: [{ kind: 'inZone', part: 'ball', zone: { x: 21, y: 1, w: 18, h: 6 } }],
      solution: { parts: [part('t1', 'trampoline', 13, 1.5, { w: 2 })] },
    },
    {
      id: 'knock-on',
      title: 'Knock-on effect',
      goal: 'Drop the big ball into the bucket.',
      hint: 'The dominoes are ready to fall. Something heavy just has to start them.',
      scene: {
        width: W,
        height: H,
        parts: [
          ...frame(),
          part('ledge', 'wall.stone', 23.75, 11.5, { w: 13.5, h: 1 }),
          ...Array.from({ length: 8 }, (_, i) => part(`d${i + 1}`, 'domino', 19.5 + i * 1.25, 12.75)),
          part('ball', 'ball.basket', 30.25, 12.6),
          part('bucket', 'bucket', 33, 1.7),
          part('backstop', 'wall.stone', 34.25, 4.5, { w: 0.5, h: 7 }),
        ],
      },
      bin: { 'ball.bowling': 1, 'ramp.wood': 1 },
      goals: [{ kind: 'inZone', part: 'ball', zone: { x: 32.2, y: 1, w: 1.6, h: 1.8 } }],
      solution: {
        parts: [part('r1', 'ramp.wood', 13, 15, { w: 8, angle: -20 }), part('b1', 'ball.bowling', 10, 17)],
      },
    },
    {
      id: 'catapult',
      title: 'Catapult',
      goal: 'Fling the bouncy ball up into the sky zone.',
      hint: 'Slide a seesaw under the bouncy ball so its low end tucks against the little block, with the high end where the heavy ball lands.',
      scene: {
        width: W,
        height: H,
        parts: [
          ...frame(),
          part('shelf', 'wall.stone', 5, 18, { w: 8, h: 1, angle: -5 }),
          part('heavy', 'ball.bowling', 2.5, 19.5),
          part('ball', 'ball.rubber', 19.85, 1.8),
          part('stopper', 'wall.stone', 20.75, 1.4, { w: 0.5, h: 0.8 }),
        ],
      },
      bin: { seesaw: 1 },
      goals: [{ kind: 'inZone', part: 'ball', zone: { x: 12, y: 13, w: 27, h: 10 } }],
      hold: 0,
      solution: { parts: [part('s1', 'seesaw', 16.75, 2, { w: 7, angle: -18 })] },
    },
    {
      id: 'topple',
      title: 'Topple the tower',
      goal: 'Knock the top crate down, past the tower.',
      hint: 'A heavy ball rolling off a ramp keeps flying for a while. Aim it at the top of the tower.',
      scene: {
        width: W,
        height: H,
        parts: [
          ...frame(),
          ...[1.5, 2.5, 3.5, 4.5].map((y, i) => part(`c${i + 1}`, 'crate', 30, y)),
        ],
      },
      bin: { 'ball.bowling': 1, 'ramp.wood': 2, 'wall.brick': 1 },
      goals: [{ kind: 'inZone', part: 'c4', zone: { x: 31, y: 1, w: 8, h: 2 } }],
      solution: {
        parts: [part('r1', 'ramp.wood', 22, 6.5, { w: 8, angle: -15 }), part('b1', 'ball.bowling', 18.75, 8.25)],
      },
    },
  ],
};

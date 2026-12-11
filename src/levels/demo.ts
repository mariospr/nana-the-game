import type { SceneDesc } from '../core/scene';

/** Milestone 0 test bench: a small chain reaction to exercise physics and rendering. */
export const demoScene: SceneDesc = {
  width: 40,
  height: 24,
  parts: [
    // Floor and side walls
    { id: 'floor', type: 'wall.stone', x: 20, y: 0.5, w: 40, h: 1, fixed: true },
    { id: 'wall-l', type: 'wall.stone', x: 0.5, y: 12, w: 1, h: 22, fixed: true },
    { id: 'wall-r', type: 'wall.stone', x: 39.5, y: 12, w: 1, h: 22, fixed: true },

    // Heavy ball on a shelf, rolling down a ramp
    { id: 'shelf', type: 'wall.stone', x: 4, y: 18, w: 6, h: 1, angle: -6, fixed: true },
    { id: 'heavy', type: 'ball.bowling', x: 2.5, y: 19.25, fixed: true },
    { id: 'ramp1', type: 'ramp.wood', x: 9.3, y: 16.2, w: 5.5, angle: -25 },

    // Dominoes on a ledge
    { id: 'ledge', type: 'wall.stone', x: 17, y: 13.5, w: 10, h: 1, fixed: true },
    { id: 'dom1', type: 'domino', x: 13.5, y: 14.75 },
    { id: 'dom2', type: 'domino', x: 14.9, y: 14.75 },
    { id: 'dom3', type: 'domino', x: 16.3, y: 14.75 },
    { id: 'dom4', type: 'domino', x: 17.7, y: 14.75 },
    { id: 'dom5', type: 'domino', x: 19.1, y: 14.75 },
    { id: 'dom6', type: 'domino', x: 20.5, y: 14.75 },
    { id: 'big', type: 'ball.bowling', x: 21.5, y: 14.5 },

    // Seesaw, resting on its right end, that launches the bouncy ball
    { id: 'seesaw', type: 'seesaw', x: 26.6, y: 2, w: 7, angle: -18 },
    { id: 'stopper', type: 'wall.stone', x: 30.6, y: 1.4, w: 0.6, h: 0.8, fixed: true },
    { id: 'bouncy', type: 'ball.rubber', x: 29.7, y: 1.8 },

    // A crate tower to knock over
    { id: 'crate1', type: 'crate', x: 36, y: 1.5 },
    { id: 'crate2', type: 'crate', x: 36, y: 2.5 },
    { id: 'crate3', type: 'crate', x: 36, y: 3.5 },
  ],
};

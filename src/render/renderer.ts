import type { Simulation } from '../core/sim';

/**
 * Anything that can draw a simulation. The game logic only talks to this
 * interface, so the Canvas2D backend can later be swapped for WebGL.
 */
export interface Renderer {
  /** Re-fit to the current container size. */
  resize(): void;
  draw(sim: Simulation): void;
}

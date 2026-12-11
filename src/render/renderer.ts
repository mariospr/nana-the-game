import type { Simulation } from '../core/sim';
import type { Overlay } from './painter';

/**
 * Anything that can draw a simulation. The game logic only talks to this
 * interface, so the Canvas2D backend can later be swapped for WebGL.
 */
export interface Renderer {
  /** Re-fit to the current container size. */
  resize(): void;
  draw(sim: Simulation, overlay?: Overlay): void;
  /** Converts a pointer position (client CSS pixels) to board coordinates in blocks. */
  toBoard(clientX: number, clientY: number): { x: number; y: number };
  /** Converts board coordinates to a client CSS pixel position. */
  toClient(x: number, y: number): { x: number; y: number };
  /** Size of one block on screen, in CSS pixels. */
  readonly blockSize: number;
  /** Whether the view is zoomed in. */
  readonly zoomed: boolean;
  /** Zooms by a factor around a client position. */
  zoomAt(factor: number, clientX: number, clientY: number): void;
  /** Moves the view by client pixels. */
  panBy(dx: number, dy: number): void;
  /** Shows the whole board again. */
  resetView(): void;
}

import { Body, World } from 'planck';
import { getPart } from '../parts/registry';
import type { SceneDesc } from './scene';

/** Fixed simulation step. Never vary this at runtime: determinism depends on it. */
export const STEP = 1 / 120;
const VELOCITY_ITERATIONS = 8;
const POSITION_ITERATIONS = 3;
/** Blocks per second squared. Stronger than Earth's for a snappier, toy-like feel. */
export const GRAVITY = -20;

/**
 * A running instance of a scene. Created fresh from the SceneDesc for every
 * run; there is no in-place reset, so a run can never leak state into the next.
 */
export class Simulation {
  readonly world: World;
  readonly scene: SceneDesc;
  readonly bodies = new Map<string, Body[]>();
  tick = 0;

  constructor(scene: SceneDesc) {
    this.scene = scene;
    this.world = new World({ gravity: { x: 0, y: GRAVITY } });
    // Parts are built in scene order, so body creation order is stable.
    for (const part of scene.parts) {
      this.bodies.set(part.id, getPart(part.type).build(this.world, part));
    }
  }

  step(): void {
    this.world.step(STEP, VELOCITY_ITERATIONS, POSITION_ITERATIONS);
    this.tick++;
  }

  /** Positions and angles of every body, in creation order (for tests and replays). */
  state(): number[] {
    const out: number[] = [];
    for (const bodies of this.bodies.values()) {
      for (const b of bodies) {
        const p = b.getPosition();
        out.push(p.x, p.y, b.getAngle());
      }
    }
    return out;
  }
}

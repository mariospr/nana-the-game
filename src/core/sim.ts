import { Body, Joint, World } from 'planck';
import { getPart } from '../parts/registry';
import type { Behavior, PartDef } from '../parts/types';
import type { PartDesc, SceneDesc } from './scene';

/** Fixed simulation step. Never vary this at runtime: determinism depends on it. */
export const STEP = 1 / 120;
const VELOCITY_ITERATIONS = 8;
const POSITION_ITERATIONS = 3;
/** Blocks per second squared. Stronger than Earth's for a snappier, toy-like feel. */
export const GRAVITY = -20;
/** Bodies further than this outside the board are removed. */
const OUT_OF_BOUNDS_MARGIN = 6;

/** A part as it exists in a running simulation. */
export interface PartInstance {
  desc: PartDesc;
  def: PartDef;
  bodies: Body[];
  joints: Joint[];
  behavior?: Behavior;
  state: Record<string, number | boolean>;
}

/**
 * A running instance of a scene. Created fresh from the SceneDesc for every
 * run; there is no in-place reset, so a run can never leak state into the next.
 */
export class Simulation {
  readonly world: World;
  readonly scene: SceneDesc;
  readonly ground: Body;
  /** Parts by id, in scene order. */
  readonly parts = new Map<string, PartInstance>();
  tick = 0;
  private readonly doomed = new Set<Body>();
  private readonly removed = new WeakSet<Body>();

  constructor(scene: SceneDesc) {
    this.scene = scene;
    this.world = new World({ gravity: { x: 0, y: GRAVITY } });
    this.ground = this.world.createBody({ type: 'static' });
    // Parts are built in scene order, so body creation order is stable.
    for (const desc of scene.parts) {
      const def = getPart(desc.type);
      const built = def.build({ world: this.world, ground: this.ground }, desc);
      this.parts.set(desc.id, {
        desc,
        def,
        bodies: built.bodies,
        joints: built.joints ?? [],
        behavior: built.behavior,
        state: built.state ?? {},
      });
    }
  }

  get time(): number {
    return this.tick * STEP;
  }

  step(): void {
    for (const p of this.parts.values()) p.behavior?.beforeStep?.(this);
    this.world.step(STEP, VELOCITY_ITERATIONS, POSITION_ITERATIONS);
    for (const p of this.parts.values()) p.behavior?.afterStep?.(this);
    this.cullOutOfBounds();
    this.flushRemovals();
    this.tick++;
  }

  /** Removes a body at the end of the current step (safe to call from callbacks). */
  removeBody(body: Body): void {
    this.doomed.add(body);
  }

  isRemoved(body: Body): boolean {
    return this.removed.has(body) || this.doomed.has(body);
  }

  /** Positions and angles of every part body, in creation order (for tests and replays). */
  state(): number[] {
    const out: number[] = [];
    for (const p of this.parts.values()) {
      for (const b of p.bodies) {
        const pos = b.getPosition();
        out.push(pos.x, pos.y, b.getAngle());
      }
    }
    return out;
  }

  private cullOutOfBounds(): void {
    const m = OUT_OF_BOUNDS_MARGIN;
    const { width, height } = this.scene;
    for (let b = this.world.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic()) continue;
      const p = b.getPosition();
      if (p.x < -m || p.x > width + m || p.y < -m || p.y > height + m * 4) this.doomed.add(b);
    }
  }

  private flushRemovals(): void {
    if (this.doomed.size === 0) return;
    for (const b of this.doomed) {
      this.world.destroyBody(b);
      this.removed.add(b);
    }
    this.doomed.clear();
  }
}

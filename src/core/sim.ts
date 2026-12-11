import { Body, Joint, Vec2, World, type Contact, type Fixture } from 'planck';
import { getPart } from '../parts/registry';
import type { Behavior, BodyTag, FixtureTag, Material, PartDef } from '../parts/types';
import { buildLinks, burnRopes, type LinkInstance } from './links';
import { solvePower } from './power';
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

export interface Flame {
  x: number;
  y: number;
  /** The part burning (a candle never relights itself). */
  source?: string;
}

/** Two things hit each other hard enough to hear. */
export interface Impact {
  tick: number;
  /** Closing speed along the contact normal, in blocks per second. */
  speed: number;
  materials: [Material, Material];
  x: number;
  y: number;
}

/** Slowest collision worth a sound, in blocks per second. */
const AUDIBLE_SPEED = 2;
/** Impacts kept per step (the loudest win). */
const MAX_IMPACTS_PER_STEP = 6;

/** A short-lived visual effect (explosion flash, pop), drawn by the renderer. */
export interface Effect {
  kind: 'boom' | 'pop' | 'snip';
  x: number;
  y: number;
  /** Simulation time it started. */
  t: number;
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
  /** Ropes, belts and wires by id. */
  readonly links: Map<string, LinkInstance>;
  /** Parts whose plug is powered this step. */
  powered = new Set<string>();
  /** Flames burning this step (rebuilt every step by the parts that burn). */
  flames: Flame[] = [];
  readonly effects: Effect[] = [];
  /** Collisions loud enough to hear, for the sound layer (most recent last). */
  readonly impacts: Impact[] = [];
  tick = 0;
  private readonly doomed = new Set<Body>();
  /** Joints to destroy once the world is unlocked (cuts made during a step). */
  private readonly doomedJoints: Joint[] = [];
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
    this.links = buildLinks(this);
    this.powered = solvePower(this);
    this.world.on('begin-contact', (c) => {
      this.dispatch(c, 'onContact');
      this.recordImpact(c);
    });
    this.world.on('pre-solve', (c) => this.dispatch(c, 'preSolve'));
  }

  get time(): number {
    return this.tick * STEP;
  }

  step(): void {
    this.powered = solvePower(this);
    this.flames = [];
    for (const p of this.parts.values()) p.behavior?.beforeStep?.(this);
    this.world.step(STEP, VELOCITY_ITERATIONS, POSITION_ITERATIONS);
    for (const p of this.parts.values()) p.behavior?.afterStep?.(this);
    burnRopes(this);
    this.cullOutOfBounds();
    this.flushRemovals();
    this.tick++;
  }

  /** The part a fixture belongs to. */
  partOf(f: Fixture): PartInstance | undefined {
    const tag = f.getBody().getUserData() as BodyTag | null;
    return tag ? this.parts.get(tag.partId) : undefined;
  }

  /** Removes a body at the end of the current step (safe to call from callbacks). */
  removeBody(body: Body): void {
    this.doomed.add(body);
  }

  isRemoved(body: Body): boolean {
    return this.removed.has(body) || this.doomed.has(body);
  }

  /** Removes a whole part (popped, exploded...) and cuts the links attached to it. */
  destroyPart(id: string): void {
    const part = this.parts.get(id);
    if (!part || part.state.gone) return;
    part.state.gone = true;
    for (const b of part.bodies) this.removeBody(b);
    for (const link of this.links.values()) {
      if (link.a.part === part || link.b.part === part) this.cutLink(link.desc.id);
    }
  }

  /** Cuts a rope (or breaks a belt or wire). */
  cutLink(id: string): void {
    const link = this.links.get(id);
    if (!link || link.cut) return;
    link.cut = true;
    if (link.joint) {
      // Planck ignores destroyJoint while the world is stepping: defer it.
      if (this.world.isLocked()) this.doomedJoints.push(link.joint);
      else this.world.destroyJoint(link.joint);
      link.joint = null;
    }
  }

  /** Pushes every dynamic body near (x, y) away, weaker with distance. */
  explode(x: number, y: number, radius: number, impulse: number): void {
    for (let b = this.world.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic() || this.isRemoved(b)) continue;
      const p = b.getWorldCenter();
      const dx = p.x - x;
      const dy = p.y - y;
      const d = Math.hypot(dx, dy);
      if (d >= radius || d < 1e-6) continue;
      const k = (impulse * (1 - d / radius)) / d;
      b.applyLinearImpulse(Vec2(dx * k, dy * k), p, true);
    }
    this.effects.push({ kind: 'boom', x, y, t: this.time });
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

  private recordImpact(c: Contact): void {
    const fa = c.getFixtureA();
    const fb = c.getFixtureB();
    if (fa.isSensor() || fb.isSensor()) return;
    const wm = c.getWorldManifold(null);
    if (!wm || c.getManifold().pointCount === 0) return;
    const p = wm.points[0];
    const va = fa.getBody().getLinearVelocityFromWorldPoint(p);
    const vb = fb.getBody().getLinearVelocityFromWorldPoint(p);
    const speed = Math.abs((vb.x - va.x) * wm.normal.x + (vb.y - va.y) * wm.normal.y);
    if (speed < AUDIBLE_SPEED) return;
    const material = (f: Fixture): Material =>
      (f.getUserData() as FixtureTag | null)?.material ?? (f.getBody().getUserData() as BodyTag | null)?.material ?? 'stone';
    const thisStep = this.impacts.filter((i) => i.tick === this.tick);
    if (thisStep.length >= MAX_IMPACTS_PER_STEP) return;
    this.impacts.push({ tick: this.tick, speed, materials: [material(fa), material(fb)], x: p.x, y: p.y });
    if (this.impacts.length > 64) this.impacts.splice(0, this.impacts.length - 64);
  }

  private dispatch(c: Contact, hook: 'onContact' | 'preSolve'): void {
    const fa = c.getFixtureA();
    const fb = c.getFixtureB();
    const pa = this.partOf(fa);
    const pb = this.partOf(fb);
    pa?.behavior?.[hook]?.(this, fa, fb, c);
    if (pb !== pa) pb?.behavior?.[hook]?.(this, fb, fa, c);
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
    for (const j of this.doomedJoints.splice(0)) this.world.destroyJoint(j);
    if (this.doomed.size === 0) return;
    for (const b of this.doomed) {
      // Joints attached to a removed body go with it; forget them in links too.
      for (const link of this.links.values()) {
        if (link.joint && (link.a.body === b || link.b.body === b)) {
          link.joint = null;
          link.cut = true;
        }
      }
      this.world.destroyBody(b);
      this.removed.add(b);
    }
    this.doomed.clear();
  }
}

import { Box, Circle, Polygon, Vec2, type Body, type Fixture } from 'planck';
import { linkCrosses } from '../core/links';
import type { PartDesc } from '../core/scene';
import { GRAVITY, type Simulation } from '../core/sim';
import { dynamicBody, fx, staticBody, tagBody, tagFixture } from './basic';
import { angleOf, partToWorld, type FixtureTag, type PartDef } from './types';

/** How far a fan blows, in blocks, and how hard. */
const FAN_RANGE = 12;
const FAN_FORCE = 40;
/** Upward pull of a balloon beyond its own weight: enough to carry a crate. */
const BALLOON_LIFT = 25;
const FLAME_REACH = 0.7;
const DYNAMITE_FUSE = 1.2;
const BLAST_RADIUS = 6;
const BLAST_IMPULSE = 45;

const isSolid = (f: Fixture) => !f.isSensor();
/** Whether a flame (other than `self`'s own) burns within r of a point. */
const near = (sim: Simulation, x: number, y: number, r: number, self?: string) =>
  sim.flames.some((f) => f.source !== self && Math.hypot(f.x - x, f.y - y) < r);

function worldOf(d: PartDesc, x: number, y: number): Vec2 {
  const p = partToWorld(d, { x, y });
  return Vec2(p.x, p.y);
}

/** A unit vector along the part's local +x (mirrored if flipped). */
function forward(d: PartDesc): Vec2 {
  const a = angleOf(d);
  const s = d.flip ? -1 : 1;
  return Vec2(Math.cos(a) * s, Math.sin(a) * s);
}

/**
 * Pushes everything in front of a fan, weaker with distance, unless a solid
 * fixed part is in the way. Also blows out candles.
 */
function blow(sim: Simulation, fan: { id: string; bodies: Body[] }, origin: Vec2, dir: Vec2): void {
  const side = Vec2(-dir.y, dir.x);
  const inWind = (p: Vec2): number | null => {
    const rx = p.x - origin.x;
    const ry = p.y - origin.y;
    const d = rx * dir.x + ry * dir.y;
    const lat = Math.abs(rx * side.x + ry * side.y);
    if (d <= 0 || d > FAN_RANGE || lat > 0.8 + d * 0.08) return null;
    let blocked = false;
    sim.world.rayCast(origin, p, (f) => {
      if (f.getBody().isStatic() && isSolid(f) && !fan.bodies.includes(f.getBody())) {
        blocked = true;
        return 0;
      }
      return -1;
    });
    return blocked ? null : d;
  };
  for (let b = sim.world.getBodyList(); b; b = b.getNext()) {
    if (!b.isDynamic() || sim.isRemoved(b) || fan.bodies.includes(b)) continue;
    const fixtures: Fixture[] = [];
    for (let f = b.getFixtureList(); f; f = f.getNext()) if (isSolid(f)) fixtures.push(f);
    for (const f of fixtures) {
      const aabb = f.getAABB(0);
      const c = Vec2((aabb.lowerBound.x + aabb.upperBound.x) / 2, (aabb.lowerBound.y + aabb.upperBound.y) / 2);
      const d = inWind(c);
      if (d === null) continue;
      const k = (FAN_FORCE * (1 - d / FAN_RANGE)) / fixtures.length;
      b.applyForce(Vec2(dir.x * k, dir.y * k), c, true);
    }
  }
  for (const part of sim.parts.values()) {
    if (part.desc.type !== 'candle' || !part.state.lit) continue;
    const wick = part.bodies[0].getWorldPoint(Vec2(0, 0.62));
    const d = inWind(wick);
    if (d !== null && d < FAN_RANGE * 0.7) part.state.lit = false;
  }
}

export const GADGET_PARTS: PartDef[] = [
  // ---- Electricity ----
  {
    type: 'outlet',
    name: 'Wall socket',
    category: 'power',
    size: { w: 0.8, h: 0.8 },
    ports: () => [
      { name: 'a', kind: 'socket', x: 0, y: 0.18 },
      { name: 'b', kind: 'socket', x: 0, y: -0.18 },
    ],
    supplies: () => true,
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Box(0.4, 0.4), { friction: 0.5 });
      return { bodies: [tagBody(body, d, 'wax')] };
    },
  },
  {
    type: 'battery',
    name: 'Battery',
    category: 'power',
    size: { w: 1.2, h: 0.6 },
    rotateStep: 90,
    ports: () => [{ name: 'socket', kind: 'socket', x: 0.45, y: 0 }],
    supplies: () => true,
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Box(0.6, 0.3), { friction: 0.5 });
      return { bodies: [tagBody(body, d, 'copper')] };
    },
  },
  {
    // A lever switch: the first thing to bump the lever flips it (once: a
    // bouncing ball must not flip it back). Start it on to switch something off.
    type: 'switch',
    name: 'Switch',
    category: 'power',
    size: { w: 1, h: 1 },
    flippable: true,
    rotateStep: 90,
    ports: (d) => [
      { name: 'plug', kind: 'plug', x: fx(d, -0.35), y: -0.3 },
      { name: 'socket', kind: 'socket', x: fx(d, 0.35), y: -0.3 },
    ],
    supplies: (part, plugPowered) => plugPowered && !!part.state.on,
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Box(0.5, 0.25, Vec2(0, -0.25)), { friction: 0.5 });
      const lever = body.createFixture(new Box(0.3, 0.3, Vec2(0, 0.3)), { isSensor: true });
      tagFixture(lever, { hidden: true, trigger: true });
      const state = { on: d.on ?? false, flipped: false };
      return {
        bodies: [tagBody(body, d, 'steel')],
        state,
        behavior: {
          onContact(_sim, own, other) {
            if (own !== lever || state.flipped || other.isSensor() || !other.getBody().isDynamic()) return;
            state.on = !state.on;
            state.flipped = true;
          },
        },
      };
    },
  },
  {
    type: 'bulb',
    name: 'Light bulb',
    category: 'power',
    size: { w: 0.8, h: 1.2 },
    rotateStep: 90,
    ports: () => [{ name: 'plug', kind: 'plug', x: 0, y: -0.5 }],
    build({ world }, d) {
      const body = staticBody(world, d);
      tagFixture(body.createFixture(new Circle(Vec2(0, 0.15), 0.4), { friction: 0.3 }), { material: 'glass' });
      body.createFixture(new Box(0.2, 0.2, Vec2(0, -0.4)), { friction: 0.3 });
      const state = { lit: false };
      return {
        bodies: [tagBody(body, d, 'steel')],
        state,
        behavior: {
          afterStep(sim) {
            state.lit = sim.powered.has(d.id);
          },
        },
      };
    },
  },

  // ---- Air ----
  {
    // Blows things away while powered (and blows out candles).
    type: 'fan',
    name: 'Fan',
    category: 'air',
    size: { w: 1, h: 1.4 },
    flippable: true,
    rotateStep: 90,
    ports: (d) => [{ name: 'plug', kind: 'plug', x: fx(d, -0.4), y: -0.55 }],
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Box(0.3, 0.7, Vec2(fx(d, -0.15), 0)), { friction: 0.5 });
      tagFixture(body.createFixture(new Box(0.2, 0.55, Vec2(fx(d, 0.3), 0)), { isSensor: true }), { hidden: true });
      const state = { on: false, reach: FAN_RANGE };
      return {
        bodies: [tagBody(body, d, 'steel')],
        state,
        behavior: {
          beforeStep(sim) {
            state.on = sim.powered.has(d.id);
            if (!state.on) return;
            const origin = worldOf(d, fx(d, 0.45), 0);
            const dir = forward(d);
            blow(sim, { id: d.id, bodies: [body] }, origin, dir);
            // How far the wind gets before a wall, for drawing it.
            state.reach = FAN_RANGE;
            const end = Vec2(origin.x + dir.x * FAN_RANGE, origin.y + dir.y * FAN_RANGE);
            sim.world.rayCast(origin, end, (f, _p, _n, fraction) => {
              if (!f.getBody().isStatic() || f.isSensor() || f.getBody() === body) return -1;
              state.reach = Math.min(state.reach, fraction * FAN_RANGE);
              return fraction;
            });
          },
        },
      };
    },
  },
  {
    // Floats up. Pops on needles and flames. Tie a rope to it.
    type: 'balloon',
    name: 'Balloon',
    category: 'air',
    size: { w: 1, h: 1.6 },
    ports: () => [{ name: 'hook', kind: 'hook', x: 0, y: -0.75 }],
    build({ world }, d) {
      const body = dynamicBody(world, d);
      body.createFixture(new Circle(Vec2(0, 0.25), 0.5), { density: 0.1, friction: 0.3, restitution: 0.3 });
      body.createFixture(new Polygon([Vec2(-0.12, -0.32), Vec2(0.12, -0.32), Vec2(0, -0.2)]), { density: 0.1 });
      body.setLinearDamping(0.8);
      body.setAngularDamping(2);
      const state = { popped: false };
      const pop = (sim: Simulation) => {
        if (state.popped) return;
        state.popped = true;
        const c = body.getWorldCenter();
        sim.effects.push({ kind: 'pop', x: c.x, y: c.y, t: sim.time });
        sim.destroyPart(d.id);
      };
      return {
        bodies: [tagBody(body, d, 'cloth')],
        state,
        behavior: {
          beforeStep(sim) {
            if (state.popped) return;
            body.applyForceToCenter(Vec2(0, body.getMass() * -GRAVITY + BALLOON_LIFT), true);
            // Keep upright, like a real balloon on a string.
            body.applyTorque(-body.getAngle() * 2 - body.getAngularVelocity() * 0.5, true);
            const c = body.getWorldPoint(Vec2(0, 0.25));
            if (near(sim, c.x, c.y, 0.75)) pop(sim);
          },
          onContact(sim, _own, other) {
            if ((other.getUserData() as FixtureTag | null)?.sharp) pop(sim);
          },
        },
      };
    },
  },
  {
    type: 'needle',
    name: 'Needle',
    category: 'air',
    size: { w: 0.3, h: 1.2 },
    rotateStep: 45,
    build({ world }, d) {
      const body = staticBody(world, d);
      tagFixture(body.createFixture(new Polygon([Vec2(-0.12, -0.55), Vec2(0.12, -0.55), Vec2(0, 0.6)]), { friction: 0.3 }), { sharp: true });
      return { bodies: [tagBody(body, d, 'steel')] };
    },
  },

  // ---- Fire & cutting ----
  {
    // Burns ropes, pops balloons, lights fuses and other candles.
    type: 'candle',
    name: 'Candle',
    category: 'fire',
    size: { w: 0.6, h: 1 },
    build({ world }, d) {
      const body = dynamicBody(world, d);
      body.createFixture(new Box(0.15, 0.4, Vec2(0, 0.05)), { density: 1, friction: 0.6 });
      tagFixture(body.createFixture(new Box(0.3, 0.06, Vec2(0, -0.4)), { density: 2, friction: 0.8 }), { material: 'copper' });
      const state = { lit: d.on ?? true };
      return {
        bodies: [tagBody(body, d, 'wax')],
        state,
        behavior: {
          beforeStep(sim) {
            if (!state.lit || sim.isRemoved(body)) return;
            const w = body.getWorldPoint(Vec2(0, 0.62));
            sim.flames.push({ x: w.x, y: w.y, source: d.id });
          },
          afterStep(sim) {
            if (state.lit || sim.isRemoved(body)) return;
            const w = body.getWorldPoint(Vec2(0, 0.55));
            if (near(sim, w.x, w.y, FLAME_REACH, d.id)) state.lit = true;
          },
        },
      };
    },
  },
  {
    // Light the fuse, step back.
    type: 'dynamite',
    name: 'Dynamite',
    category: 'fire',
    size: { w: 0.5, h: 1 },
    build({ world }, d) {
      const body = dynamicBody(world, d);
      body.createFixture(new Box(0.2, 0.42), { density: 1.5, friction: 0.6 });
      const state = { lit: false, litAt: -1, exploded: false };
      return {
        bodies: [tagBody(body, d, 'rubber')],
        state,
        behavior: {
          beforeStep(sim) {
            if (!state.lit || state.exploded || sim.isRemoved(body)) return;
            const fuse = body.getWorldPoint(Vec2(0, 0.55));
            sim.flames.push({ x: fuse.x, y: fuse.y, source: d.id });
          },
          afterStep(sim) {
            if (state.exploded || sim.isRemoved(body)) return;
            const fuse = body.getWorldPoint(Vec2(0, 0.55));
            if (!state.lit && near(sim, fuse.x, fuse.y, FLAME_REACH)) {
              state.lit = true;
              state.litAt = sim.time;
            }
            if (state.lit && sim.time - state.litAt >= DYNAMITE_FUSE) {
              state.exploded = true;
              const c = body.getWorldCenter();
              sim.destroyPart(d.id);
              sim.explode(c.x, c.y, BLAST_RADIUS, BLAST_IMPULSE);
            }
          },
        },
      };
    },
  },
  {
    // Snips any rope across its blades when something presses its button.
    type: 'scissors',
    name: 'Scissors',
    category: 'fire',
    size: { w: 2, h: 0.8 },
    flippable: true,
    rotateStep: 90,
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Box(0.35, 0.25, Vec2(fx(d, -0.6), -0.1)), { friction: 0.5 });
      const button = body.createFixture(new Box(0.25, 0.12, Vec2(fx(d, -0.6), 0.27)), { isSensor: true });
      tagFixture(button, { material: 'rubber', trigger: true });
      const state = { snipped: false };
      return {
        bodies: [tagBody(body, d, 'steel')],
        state,
        behavior: {
          onContact(sim, own, other) {
            if (own !== button || state.snipped || other.isSensor() || !other.getBody().isDynamic()) return;
            state.snipped = true;
            // The blades reach from the pivot to the tip: local x from 0 to 1.
            // worldOf mirrors flipped parts itself: no fx() here.
            const pts = [worldOf(d, -0.1, -0.3), worldOf(d, 1.05, 0.3)];
            const box = { x0: Math.min(pts[0].x, pts[1].x), y0: Math.min(pts[0].y, pts[1].y), x1: Math.max(pts[0].x, pts[1].x), y1: Math.max(pts[0].y, pts[1].y) };
            for (const link of sim.links.values()) {
              if (link.desc.kind === 'rope' && !link.cut && linkCrosses(link, box.x0, box.y0, box.x1, box.y1)) sim.cutLink(link.desc.id);
            }
            const tip = worldOf(d, 0.5, 0);
            sim.effects.push({ kind: 'snip', x: tip.x, y: tip.y, t: sim.time });
          },
        },
      };
    },
  },
];

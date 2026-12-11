import { Body, Box, Circle, Polygon, RevoluteJoint, Vec2, type World } from 'planck';
import type { PartDesc } from '../core/scene';
import { angleOf, sizeOf, type BodyTag, type FixtureTag, type Material, type PartDef } from './types';

export function tagBody(body: Body, d: PartDesc, material: Material): Body {
  const t: BodyTag = { partId: d.id, type: d.type, material };
  body.setUserData(t);
  return body;
}

export function tagFixture(f: ReturnType<Body['createFixture']>, tag: FixtureTag): void {
  f.setUserData(tag);
}

export function dynamicBody(world: World, d: PartDesc, extra: { bullet?: boolean } = {}): Body {
  return world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y), angle: angleOf(d), ...extra });
}

export function staticBody(world: World, d: PartDesc): Body {
  return world.createBody({ type: 'static', position: Vec2(d.x, d.y), angle: angleOf(d) });
}

/** Mirror a local x coordinate if the part is flipped. */
export function fx(d: PartDesc, x: number): number {
  return d.flip ? -x : x;
}

interface BallSpec {
  radius: number;
  density: number;
  friction: number;
  restitution: number;
  material: Material;
}

function ball(type: string, name: string, s: BallSpec): PartDef {
  return {
    type,
    name,
    category: 'balls',
    size: { w: s.radius * 2, h: s.radius * 2 },
    build({ world }, d) {
      const body = dynamicBody(world, d, { bullet: true });
      body.createFixture(new Circle(s.radius), { density: s.density, friction: s.friction, restitution: s.restitution });
      // Rolling resistance, so balls eventually come to rest on flat ground.
      body.setAngularDamping(0.15);
      return { bodies: [tagBody(body, d, s.material)] };
    },
  };
}

interface SolidSpec {
  type: string;
  name: string;
  material: Material;
  dynamic: boolean;
  size: { w: number; h: number };
  resize?: { w?: [number, number]; h?: [number, number] };
  rotateStep?: number;
  density?: number;
  friction: number;
  restitution?: number;
  /** Has a rope hook on top. */
  hook?: boolean;
}

/** A plain rectangle: walls, girders, ramps, planks, crates. */
function solid(s: SolidSpec): PartDef {
  const def: PartDef = {
    type: s.type,
    name: s.name,
    category: 'build',
    size: s.size,
    resize: s.resize,
    rotateStep: s.rotateStep,
    ports: s.hook ? (d) => [{ name: 'hook', kind: 'hook', x: 0, y: (d.h ?? s.size.h) / 2 }] : undefined,
    build({ world }, d) {
      const { w, h } = sizeOf(def, d);
      const body = s.dynamic ? dynamicBody(world, d) : staticBody(world, d);
      body.createFixture(new Box(w / 2, h / 2), {
        density: s.density ?? 1,
        friction: s.friction,
        restitution: s.restitution ?? 0,
      });
      return { bodies: [tagBody(body, d, s.material)] };
    },
  };
  return def;
}

export const BASIC_PARTS: PartDef[] = [
  ball('ball.rubber', 'Bouncy ball', { radius: 0.35, density: 0.6, friction: 0.6, restitution: 0.8, material: 'rubber' }),
  ball('ball.tennis', 'Tennis ball', { radius: 0.25, density: 0.5, friction: 0.7, restitution: 0.6, material: 'tennis' }),
  ball('ball.basket', 'Big ball', { radius: 0.6, density: 0.4, friction: 0.6, restitution: 0.6, material: 'basket' }),
  ball('ball.bowling', 'Heavy ball', { radius: 0.5, density: 6, friction: 0.3, restitution: 0.05, material: 'bowling' }),

  solid({
    type: 'wall.brick',
    name: 'Brick wall',
    material: 'brick',
    dynamic: false,
    size: { w: 2, h: 1 },
    resize: { w: [1, 40], h: [1, 30] },
    friction: 0.6,
  }),
  solid({
    type: 'wall.stone',
    name: 'Stone wall',
    material: 'stone',
    dynamic: false,
    size: { w: 2, h: 1 },
    resize: { w: [0.5, 40], h: [0.5, 30] },
    rotateStep: 3,
    friction: 0.6,
  }),
  solid({
    type: 'girder',
    name: 'Girder',
    material: 'steel',
    dynamic: false,
    size: { w: 4, h: 0.5 },
    resize: { w: [1, 20] },
    rotateStep: 15,
    friction: 0.4,
  }),
  solid({
    type: 'ramp.wood',
    name: 'Ramp',
    material: 'plank',
    dynamic: false,
    size: { w: 4, h: 0.5 },
    resize: { w: [2, 14] },
    rotateStep: 5,
    friction: 0.4,
  }),
  solid({
    type: 'plank',
    name: 'Loose plank',
    material: 'plank',
    dynamic: true,
    size: { w: 4, h: 0.4 },
    resize: { w: [2, 10] },
    rotateStep: 15,
    density: 0.8,
    friction: 0.6,
  }),
  solid({
    type: 'crate',
    name: 'Crate',
    material: 'wood',
    dynamic: true,
    size: { w: 1, h: 1 },
    density: 1,
    friction: 0.6,
    restitution: 0.05,
    hook: true,
  }),
  solid({
    type: 'domino',
    name: 'Domino',
    material: 'dark',
    dynamic: true,
    size: { w: 0.25, h: 1.5 },
    density: 2,
    friction: 0.5,
  }),
  {
    // A plank balanced on a stone wedge. (x, y) is the pivot point; the
    // angle tilts only the plank.
    type: 'seesaw',
    name: 'Seesaw',
    category: 'motion',
    size: { w: 6, h: 1 },
    resize: { w: [3, 10] },
    rotateStep: 6,
    build({ world }, d) {
      const half = (d.w ?? 6) / 2;
      const base = world.createBody({ type: 'static', position: Vec2(d.x, d.y) });
      base.createFixture(new Polygon([Vec2(-0.7, -1), Vec2(0.7, -1), Vec2(0, 0)]), { friction: 0.6 });
      const plank = world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y + 0.15), angle: angleOf(d) });
      plank.createFixture(new Box(half, 0.15), { density: 1, friction: 0.6 });
      const joint = world.createJoint(new RevoluteJoint({}, base, plank, Vec2(d.x, d.y)))!;
      return { bodies: [tagBody(base, d, 'stone'), tagBody(plank, d, 'plank')], joints: [joint] };
    },
  },
  {
    // An open metal bucket that catches things.
    type: 'bucket',
    name: 'Bucket',
    category: 'motion',
    size: { w: 1.8, h: 1.4 },
    ports: () => [{ name: 'handle', kind: 'hook', x: 0, y: 0.9 }],
    build({ world }, d) {
      const body = dynamicBody(world, d);
      const opts = { density: 1.5, friction: 0.6 };
      body.createFixture(new Box(0.9, 0.1, Vec2(0, -0.6)), opts);
      body.createFixture(new Box(0.1, 0.7, Vec2(-0.8, 0)), opts);
      body.createFixture(new Box(0.1, 0.7, Vec2(0.8, 0)), opts);
      return { bodies: [tagBody(body, d, 'steel')] };
    },
  },
  {
    // Springy surface on two legs.
    type: 'trampoline',
    name: 'Trampoline',
    category: 'motion',
    size: { w: 2, h: 1 },
    resize: { w: [2, 6] },
    build({ world }, d) {
      const w = d.w ?? 2;
      const body = staticBody(world, d);
      const top = body.createFixture(new Box(w / 2, 0.12, Vec2(0, 0.38)), { friction: 0.4, restitution: 0.95 });
      tagFixture(top, { material: 'bounce' });
      body.createFixture(new Box(0.1, 0.4, Vec2(-w / 2 + 0.2, -0.1)), { friction: 0.5 });
      body.createFixture(new Box(0.1, 0.4, Vec2(w / 2 - 0.2, -0.1)), { friction: 0.5 });
      return { bodies: [tagBody(body, d, 'steel')] };
    },
  },
];

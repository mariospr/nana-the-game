import { Body, Box, Circle, Polygon, RevoluteJoint, Vec2, World } from 'planck';
import type { PartDesc } from '../core/scene';

/** Visual material: the renderer picks colours and texture from this. */
export type Material = 'stone' | 'wood' | 'plank' | 'rubber' | 'bowling' | 'basket' | 'steel';

/** Attached to every body so the renderer and goals know what it is. */
export interface BodyTag {
  partId: string;
  type: string;
  material: Material;
}

export interface PartDef {
  type: string;
  /** Display name for the parts bin. */
  name: string;
  /** Creates the part's bodies and joints in the world. */
  build(world: World, d: PartDesc): Body[];
}

const DEG = Math.PI / 180;

function tag(body: Body, d: PartDesc, material: Material): Body {
  const t: BodyTag = { partId: d.id, type: d.type, material };
  body.setUserData(t);
  return body;
}

function angleOf(d: PartDesc): number {
  const a = (d.angle ?? 0) * DEG;
  return d.flip ? -a : a;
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
    build(world, d) {
      const body = world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y), angle: angleOf(d), bullet: true });
      body.createFixture(new Circle(s.radius), { density: s.density, friction: s.friction, restitution: s.restitution });
      return [tag(body, d, s.material)];
    },
  };
}

function staticBox(type: string, name: string, material: Material, defW: number, defH: number, friction: number): PartDef {
  return {
    type,
    name,
    build(world, d) {
      const body = world.createBody({ type: 'static', position: Vec2(d.x, d.y), angle: angleOf(d) });
      body.createFixture(new Box((d.w ?? defW) / 2, (d.h ?? defH) / 2), { friction });
      return [tag(body, d, material)];
    },
  };
}

const PARTS: PartDef[] = [
  ball('ball.rubber', 'Bouncy ball', { radius: 0.35, density: 0.6, friction: 0.6, restitution: 0.8, material: 'rubber' }),
  ball('ball.basket', 'Big ball', { radius: 0.6, density: 0.4, friction: 0.6, restitution: 0.6, material: 'basket' }),
  ball('ball.bowling', 'Heavy ball', { radius: 0.5, density: 6, friction: 0.3, restitution: 0.05, material: 'bowling' }),
  staticBox('wall.stone', 'Stone wall', 'stone', 2, 1, 0.6),
  staticBox('ramp.wood', 'Ramp', 'plank', 4, 0.5, 0.4),
  {
    type: 'crate',
    name: 'Crate',
    build(world, d) {
      const body = world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y), angle: angleOf(d) });
      body.createFixture(new Box((d.w ?? 1) / 2, (d.h ?? 1) / 2), { density: 1, friction: 0.6, restitution: 0.05 });
      return [tag(body, d, 'wood')];
    },
  },
  {
    type: 'domino',
    name: 'Domino',
    build(world, d) {
      const body = world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y), angle: angleOf(d) });
      body.createFixture(new Box(0.125, 0.75), { density: 2, friction: 0.5, restitution: 0 });
      return [tag(body, d, 'wood')];
    },
  },
  {
    // A plank balanced on a stone wedge. (x, y) is the pivot point.
    type: 'seesaw',
    name: 'Seesaw',
    build(world, d) {
      const half = (d.w ?? 6) / 2;
      const base = world.createBody({ type: 'static', position: Vec2(d.x, d.y) });
      base.createFixture(new Polygon([Vec2(-0.7, -1), Vec2(0.7, -1), Vec2(0, 0)]), { friction: 0.6 });
      const plank = world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y + 0.15), angle: angleOf(d) });
      plank.createFixture(new Box(half, 0.15), { density: 1, friction: 0.6 });
      world.createJoint(new RevoluteJoint({}, base, plank, Vec2(d.x, d.y)));
      return [tag(base, d, 'stone'), tag(plank, d, 'plank')];
    },
  },
];

const REGISTRY = new Map(PARTS.map((p) => [p.type, p]));

export function getPart(type: string): PartDef {
  const def = REGISTRY.get(type);
  if (!def) throw new Error(`Unknown part type: ${type}`);
  return def;
}

export function allParts(): readonly PartDef[] {
  return PARTS;
}

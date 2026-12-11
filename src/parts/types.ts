import type { Body, Contact, Fixture, Joint, Vec2Value, World } from 'planck';
import type { PartDesc } from '../core/scene';
import type { Simulation } from '../core/sim';

/** Visual material: the renderer picks colours and texture from this. */
export type Material =
  | 'stone'
  | 'brick'
  | 'wood'
  | 'plank'
  | 'rubber'
  | 'bowling'
  | 'basket'
  | 'tennis'
  | 'steel'
  | 'bounce'
  | 'dark'
  | 'cloth'
  | 'glass'
  | 'copper'
  | 'wax';

export type Category = 'balls' | 'build' | 'motion' | 'mech' | 'power' | 'air' | 'fire' | 'links';

export const CATEGORY_NAMES: Record<Category, string> = {
  balls: 'Balls',
  build: 'Building',
  motion: 'Moving parts',
  mech: 'Wheels & ropes',
  power: 'Electricity',
  air: 'Air',
  fire: 'Fire & cutting',
  links: 'Connectors',
};

/** Attached to every part body, so the renderer, goals and editor know what it is. */
export interface BodyTag {
  partId: string;
  type: string;
  material: Material;
}

/** Optional per-fixture data: overrides the body's material, marks sensors. */
export interface FixtureTag {
  material?: Material;
  /** Not drawn (e.g. sensors and helper fixtures). */
  hidden?: boolean;
  /** Pops balloons on contact. */
  sharp?: boolean;
  /** A sensor that something placed on it would set off (switch levers,
   * scissors buttons): counts as solid when checking placement. */
  trigger?: boolean;
}

export type PortKind = 'hook' | 'wheel' | 'plug' | 'socket' | 'pulley';

/** A connection point, in the part's local frame (before flip/rotation). */
export interface PortDef {
  name: string;
  kind: PortKind;
  x: number;
  y: number;
  /** Index (in BuiltPart.bodies) of the body the port is attached to. Default 0. */
  body?: number;
  /** Wheels: radius, and index (in BuiltPart.joints) of the revolute joint the wheel turns on. */
  radius?: number;
  joint?: number;
}

export interface BuildContext {
  world: World;
  /** A static body at the origin, for joints that need a fixed anchor. */
  ground: Body;
}

/** Runtime hooks a part can provide. All run inside Simulation.step, in part order. */
export interface Behavior {
  /** Before the physics step: apply forces, drive motors, ... */
  beforeStep?(sim: Simulation): void;
  /** After the physics step: react to contacts, change state, ... */
  afterStep?(sim: Simulation): void;
  /** A fixture of this part started touching another fixture (called during the step). */
  onContact?(sim: Simulation, own: Fixture, other: Fixture, contact: Contact): void;
  /** Called while two fixtures touch, before the solver runs (conveyor belts set tangent speed here). */
  preSolve?(sim: Simulation, own: Fixture, other: Fixture, contact: Contact): void;
}

export interface BuiltPart {
  bodies: Body[];
  joints?: Joint[];
  behavior?: Behavior;
  /** Free-form state for behaviours and the renderer (lit, popped, powered, ...). */
  state?: Record<string, number | boolean>;
}

export interface PartDef {
  type: string;
  /** Display name for the parts bin. */
  name: string;
  category: Category;
  /** Default size, for resizable parts. */
  size?: { w: number; h: number };
  /** Allowed size range per axis, for resizable parts. */
  resize?: { w?: [number, number]; h?: [number, number] };
  /** Rotation step in degrees; absent means the part cannot be rotated. */
  rotateStep?: number;
  /** Whether the part can be mirrored. */
  flippable?: boolean;
  /** Connection points for ropes, belts and wires. */
  ports?(d: PartDesc): PortDef[];
  /** Electricity: whether this part's sockets are live (given whether its own plug is powered). */
  supplies?(part: { state: Record<string, number | boolean> }, plugPowered: boolean, sim: Simulation): boolean;
  /** A pulley that ropes can run over (its 'pulley' port gives centre and radius). */
  pulley?: boolean;
  build(ctx: BuildContext, d: PartDesc): BuiltPart;
}

export const DEG = Math.PI / 180;

/** World angle of a part, in radians. */
export function angleOf(d: PartDesc): number {
  return (d.angle ?? 0) * DEG;
}

/** Size of a part, taking defaults into account. */
export function sizeOf(def: PartDef, d: PartDesc): { w: number; h: number } {
  return { w: d.w ?? def.size?.w ?? 1, h: d.h ?? def.size?.h ?? 1 };
}

/** Local point (in part space) to world space, honouring flip and rotation. */
export function partToWorld(d: PartDesc, p: Vec2Value): { x: number; y: number } {
  const lx = d.flip ? -p.x : p.x;
  const a = angleOf(d);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: d.x + lx * c - p.y * s, y: d.y + lx * s + p.y * c };
}

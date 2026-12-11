import type { Body, Joint, Vec2Value, World } from 'planck';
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

export type Category = 'balls' | 'build' | 'motion' | 'power' | 'air' | 'fire';

export const CATEGORY_NAMES: Record<Category, string> = {
  balls: 'Balls',
  build: 'Building',
  motion: 'Moving parts',
  power: 'Power',
  air: 'Air',
  fire: 'Fire & cutting',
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
}

export type PortKind = 'hook' | 'wheel' | 'plug' | 'socket';

/** A connection point, in the part's local frame (before flip/rotation). */
export interface PortDef {
  name: string;
  kind: PortKind;
  x: number;
  y: number;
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

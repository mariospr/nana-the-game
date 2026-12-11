import { GearJoint, PulleyJoint, RevoluteJoint, RopeJoint, Vec2, type Body, type Joint } from 'planck';
import { getPart } from '../parts/registry';
import { partToWorld, type PortDef, type PortKind } from '../parts/types';
import type { LinkDesc, LinkKind, PortRef, SceneDesc } from './scene';
import type { PartInstance, Simulation } from './sim';
import { STEP } from './sim';

/** Which port kinds each link joins (either way round). */
export const LINK_ENDS: Record<LinkKind, [PortKind, PortKind]> = {
  rope: ['hook', 'hook'],
  belt: ['wheel', 'wheel'],
  wire: ['plug', 'socket'],
};

export const LINK_NAMES: Record<LinkKind, string> = { rope: 'Rope', belt: 'Belt', wire: 'Wire' };

/** Bin key for a link kind, so links share the parts bin with parts. */
export const linkBinKey = (kind: LinkKind): string => `link.${kind}`;

/** Gears closer than this to touching mesh together, in blocks. */
const MESH_TOLERANCE = 0.2;
/** How long a rope survives in a flame, in seconds. */
const ROPE_BURN_TIME = 0.35;
const FLAME_REACH = 0.4;

export interface Anchor {
  part: PartInstance;
  port: PortDef;
  body: Body;
  /** Anchor point in the body's local frame. */
  local: Vec2;
}

export interface Pulley {
  x: number;
  y: number;
  r: number;
}

export interface LinkInstance {
  desc: LinkDesc;
  a: Anchor;
  b: Anchor;
  pulleys: Pulley[];
  joint: Joint | null;
  cut: boolean;
  /** Seconds this rope has spent in a flame. */
  burning: number;
}

/** A port's definition, or undefined if the part has no such port. */
export function findPort(scene: SceneDesc, ref: PortRef): PortDef | undefined {
  const desc = scene.parts.find((p) => p.id === ref.part);
  if (!desc) return undefined;
  return getPart(desc.type)
    .ports?.(desc)
    .find((p) => p.name === ref.port);
}

function anchorOf(sim: Simulation, ref: PortRef): Anchor | null {
  const part = sim.parts.get(ref.part);
  const port = part?.def.ports?.(part.desc).find((p) => p.name === ref.port);
  if (!part || !port) return null;
  const body = part.bodies[port.body ?? 0];
  if (!body) return null;
  const world = partToWorld(part.desc, port);
  return { part, port, body, local: body.getLocalPoint(Vec2(world.x, world.y)) };
}

export function anchorWorld(a: Anchor): Vec2 {
  return a.body.getWorldPoint(a.local);
}

function pulleyOf(sim: Simulation, id: string): Pulley | null {
  const part = sim.parts.get(id);
  if (!part?.def.pulley) return null;
  const wheel = part.def.ports?.(part.desc).find((p) => p.kind === 'pulley');
  if (!wheel) return null;
  const c = partToWorld(part.desc, wheel);
  return { x: c.x, y: c.y, r: wheel.radius ?? 0.4 };
}

/** Where a rope coming from `from` meets a pulley: the side of the wheel facing it. */
function pulleyContact(p: Pulley, from: { x: number }): Vec2 {
  return Vec2(p.x + (from.x < p.x ? -p.r : p.r), p.y);
}

function revoluteOf(anchor: Anchor): RevoluteJoint | null {
  const j = anchor.part.joints[anchor.port.joint ?? -1];
  return j instanceof RevoluteJoint ? j : null;
}

function buildLink(sim: Simulation, desc: LinkDesc): LinkInstance | null {
  const a = anchorOf(sim, desc.a);
  const b = anchorOf(sim, desc.b);
  if (!a || !b || a.part === b.part) return null;
  const [ka, kb] = LINK_ENDS[desc.kind];
  if (!((a.port.kind === ka && b.port.kind === kb) || (a.port.kind === kb && b.port.kind === ka))) return null;
  const pulleys = (desc.via ?? []).map((id) => pulleyOf(sim, id)).filter((p): p is Pulley => !!p);
  const link: LinkInstance = { desc, a, b, pulleys, joint: null, cut: false, burning: 0 };
  const world = sim.world;
  const pa = anchorWorld(a);
  const pb = anchorWorld(b);

  if (desc.kind === 'rope') {
    if (!a.body.isDynamic() && !b.body.isDynamic()) return link;
    if (pulleys.length === 0) {
      link.joint = world.createJoint(
        new RopeJoint({ bodyA: a.body, bodyB: b.body, localAnchorA: a.local, localAnchorB: b.local, maxLength: Vec2.distance(pa, pb) }),
      );
    } else {
      const ga = pulleyContact(pulleys[0], pa);
      const gb = pulleyContact(pulleys[pulleys.length - 1], pb);
      link.joint = world.createJoint(new PulleyJoint({}, a.body, b.body, ga, gb, pa, pb, 1));
    }
  } else if (desc.kind === 'belt') {
    const ja = revoluteOf(a);
    const jb = revoluteOf(b);
    if (ja && jb) {
      // Wheels on a belt turn the same way, at speeds inversely proportional to their radii.
      const ratio = -(b.port.radius ?? 0.5) / (a.port.radius ?? 0.5);
      link.joint = world.createJoint(new GearJoint({}, ja.getBodyB(), jb.getBodyB(), ja, jb, ratio));
    }
  }
  // Wires have no physics: the power solver reads them.
  return link;
}

/** Builds every link of the scene, plus the meshing between gears that touch. */
export function buildLinks(sim: Simulation): Map<string, LinkInstance> {
  const out = new Map<string, LinkInstance>();
  const used = new Set<string>();
  for (const desc of sim.scene.links ?? []) {
    // A port takes one link only; later duplicates are ignored.
    const keys = [`${desc.a.part}/${desc.a.port}`, `${desc.b.part}/${desc.b.port}`];
    if (keys.some((k) => used.has(k))) continue;
    const link = buildLink(sim, desc);
    if (!link) continue;
    keys.forEach((k) => used.add(k));
    out.set(desc.id, link);
  }
  meshGears(sim);
  return out;
}

/** Gears whose rims touch turn each other (in opposite directions). */
function meshGears(sim: Simulation): void {
  const gears: { part: PartInstance; joint: RevoluteJoint; x: number; y: number; r: number }[] = [];
  for (const part of sim.parts.values()) {
    if (part.desc.type !== 'gear') continue;
    const wheel = part.def.ports?.(part.desc).find((p) => p.kind === 'wheel');
    const joint = part.joints[wheel?.joint ?? -1];
    if (!wheel || !(joint instanceof RevoluteJoint)) continue;
    const c = partToWorld(part.desc, wheel);
    gears.push({ part, joint, x: c.x, y: c.y, r: wheel.radius ?? 1 });
  }
  for (let i = 0; i < gears.length; i++) {
    for (let j = i + 1; j < gears.length; j++) {
      const g = gears[i];
      const h = gears[j];
      const d = Math.hypot(g.x - h.x, g.y - h.y);
      if (Math.abs(d - (g.r + h.r)) > MESH_TOLERANCE) continue;
      sim.world.createJoint(new GearJoint({}, g.joint.getBodyB(), h.joint.getBodyB(), g.joint, h.joint, h.r / g.r));
      g.part.state.meshed = true;
      h.part.state.meshed = true;
    }
  }
}

/** The points a link passes through, in world space (for drawing and for cutting). */
export function linkPath(link: LinkInstance): Vec2[] {
  const pa = anchorWorld(link.a);
  const pb = anchorWorld(link.b);
  if (link.pulleys.length === 0) return [pa, pb];
  const pts: Vec2[] = [pa];
  let prev: { x: number } = pa;
  link.pulleys.forEach((p, i) => {
    const next = i + 1 < link.pulleys.length ? link.pulleys[i + 1] : pb;
    const enter = pulleyContact(p, prev);
    const leave = pulleyContact(p, next);
    pts.push(enter);
    if (enter.x !== leave.x) pts.push(Vec2(p.x, p.y + p.r)); // over the top
    pts.push(leave);
    prev = leave;
  });
  pts.push(pb);
  return pts;
}

function distToSegment(px: number, py: number, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len2));
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
}

/** Distance from a point to a link's path. */
export function distToLink(link: LinkInstance, x: number, y: number): number {
  const path = linkPath(link);
  let d = Infinity;
  for (let i = 1; i < path.length; i++) d = Math.min(d, distToSegment(x, y, path[i - 1], path[i]));
  return d;
}

/** Whether a link's path crosses an axis-aligned box. */
export function linkCrosses(link: LinkInstance, x0: number, y0: number, x1: number, y1: number): boolean {
  const path = linkPath(link);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const half = Math.max(x1 - x0, y1 - y0) / 2;
  for (let i = 1; i < path.length; i++) if (distToSegment(cx, cy, path[i - 1], path[i]) <= half) return true;
  return false;
}

/** Ropes that stay in a flame long enough burn through. Called once per step. */
export function burnRopes(sim: Simulation): void {
  if (sim.flames.length === 0) return;
  for (const link of sim.links.values()) {
    if (link.cut || link.desc.kind !== 'rope') continue;
    const inFlame = sim.flames.some((f) => distToLink(link, f.x, f.y) < FLAME_REACH);
    if (!inFlame) continue;
    link.burning += STEP;
    if (link.burning >= ROPE_BURN_TIME) sim.cutLink(link.desc.id);
  }
}

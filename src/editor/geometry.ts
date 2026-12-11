import { Circle, Polygon, Vec2, testOverlap, type Fixture, type Shape } from 'planck';
import type { PartInstance, Simulation } from '../core/sim';
import type { FixtureTag } from '../parts/types';

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** How far shapes may overlap before it counts as a collision (lets parts touch). */
const TOLERANCE = 0.05;

/** A slightly shrunk copy of a shape, so touching parts don't count as overlapping. */
function shrink(shape: Shape): Shape | null {
  if (shape instanceof Circle) {
    const r = shape.getRadius();
    return new Circle(shape.getCenter(), Math.max(r - TOLERANCE, r * 0.5));
  }
  if (shape instanceof Polygon) {
    const v = shape.m_vertices;
    const n = shape.m_normals;
    const count = v.length;
    const out = v.map((p, i) => {
      // Move each vertex inwards along the bisector of its two edge normals (miter offset).
      const n1 = n[(i + count - 1) % count];
      const n2 = n[i];
      const k = TOLERANCE / (1 + n1.x * n2.x + n1.y * n2.y);
      return Vec2(p.x - (n1.x + n2.x) * k, p.y - (n1.y + n2.y) * k);
    });
    return new Polygon(out);
  }
  return null;
}

function isSolid(f: Fixture): boolean {
  return !f.isSensor() && !(f.getUserData() as FixtureTag | null)?.hidden;
}

/** Solid for placement: also sensors that a part placed on them would trigger. */
function blocksPlacement(f: Fixture): boolean {
  return isSolid(f) || !!(f.getUserData() as FixtureTag | null)?.trigger;
}

/** Bounding box of all of a part's fixtures. */
export function partBounds(p: PartInstance): Rect | null {
  let r: Rect | null = null;
  for (const b of p.bodies) {
    for (let f = b.getFixtureList(); f; f = f.getNext()) {
      const childCount = f.getShape().getChildCount();
      for (let c = 0; c < childCount; c++) {
        const a = f.getAABB(c);
        if (!r) r = { x0: a.lowerBound.x, y0: a.lowerBound.y, x1: a.upperBound.x, y1: a.upperBound.y };
        else {
          r.x0 = Math.min(r.x0, a.lowerBound.x);
          r.y0 = Math.min(r.y0, a.lowerBound.y);
          r.x1 = Math.max(r.x1, a.upperBound.x);
          r.y1 = Math.max(r.y1, a.upperBound.y);
        }
      }
    }
  }
  return r;
}

interface Footprint {
  part: string;
  dynamic: boolean;
  shape: Shape;
  fixture: Fixture;
}

/**
 * Ids of parts that can't be placed where they are: overlapping another part
 * (two fixed walls may overlap, anything that moves may not) or outside the board.
 */
export function findInvalidParts(sim: Simulation): Set<string> {
  const invalid = new Set<string>();
  const { width, height } = sim.scene;
  const prints: Footprint[] = [];
  for (const [id, p] of sim.parts) {
    const r = partBounds(p);
    if (r && (r.x0 < -TOLERANCE || r.y0 < -TOLERANCE || r.x1 > width + TOLERANCE || r.y1 > height + TOLERANCE)) {
      invalid.add(id);
    }
    for (const b of p.bodies) {
      for (let f = b.getFixtureList(); f; f = f.getNext()) {
        if (!blocksPlacement(f)) continue;
        const shape = shrink(f.getShape());
        if (shape) prints.push({ part: id, dynamic: b.isDynamic(), shape, fixture: f });
      }
    }
  }
  for (let i = 0; i < prints.length; i++) {
    const a = prints[i];
    const aabbA = a.fixture.getAABB(0);
    for (let j = i + 1; j < prints.length; j++) {
      const b = prints[j];
      if (a.part === b.part || (!a.dynamic && !b.dynamic)) continue;
      if (invalid.has(a.part) && invalid.has(b.part)) continue;
      const aabbB = b.fixture.getAABB(0);
      if (
        aabbA.upperBound.x < aabbB.lowerBound.x ||
        aabbB.upperBound.x < aabbA.lowerBound.x ||
        aabbA.upperBound.y < aabbB.lowerBound.y ||
        aabbB.upperBound.y < aabbA.lowerBound.y
      ) {
        continue;
      }
      if (testOverlap(a.shape, 0, b.shape, 0, a.fixture.getBody().getTransform(), b.fixture.getBody().getTransform())) {
        invalid.add(a.part);
        invalid.add(b.part);
      }
    }
  }
  return invalid;
}

/** Offsets tried around a point, as fractions of the grab tolerance. */
const PROBES = [
  [0, 0],
  [0.6, 0],
  [-0.6, 0],
  [0, 0.6],
  [0, -0.6],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
] as const;

/**
 * The topmost part under a board point. Thin parts get a small tolerance so
 * they are easy to grab. Later parts are on top.
 */
export function partAt(
  sim: Simulation,
  x: number,
  y: number,
  accept: (id: string) => boolean = () => true,
  /** How far from a part a point still grabs it, in blocks (bigger for fingers on small screens). */
  tolerance = 0.25,
): string | null {
  const parts = [...sim.parts.values()].reverse();
  for (const [dx, dy] of PROBES) {
    const p = Vec2(x + dx * tolerance, y + dy * tolerance);
    for (const inst of parts) {
      if (!accept(inst.desc.id)) continue;
      for (const b of inst.bodies) {
        for (let f = b.getFixtureList(); f; f = f.getNext()) {
          if (isSolid(f) && f.testPoint(p)) return inst.desc.id;
        }
      }
    }
  }
  return null;
}

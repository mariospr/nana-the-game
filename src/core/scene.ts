// Plain-data description of a board. This is what levels, saves and the
// editor manipulate; the physics world is always rebuilt from it, which is
// what makes Stop/Reset exact and every run reproducible.

export interface PartDesc {
  /** Unique within the scene. */
  id: string;
  /** Key into the part registry, e.g. "ball.rubber". */
  type: string;
  /** Position of the part's origin, in blocks (y grows upwards). */
  x: number;
  y: number;
  /** Rotation in degrees, counter-clockwise. */
  angle?: number;
  /** Mirror horizontally. */
  flip?: boolean;
  /** Size in blocks, for resizable parts (walls, ramps, ...). */
  w?: number;
  h?: number;
  /** Part belongs to the puzzle and cannot be moved by the player. */
  fixed?: boolean;
  /** Initial on/off state for parts that have one (switches, candles, ...). */
  on?: boolean;
}

/** A connection point of a part: a rope hook, a belt wheel, a plug or a socket. */
export interface PortRef {
  part: string;
  port: string;
}

export type LinkKind = 'rope' | 'belt' | 'wire';

/** Something that joins two parts: a rope (optionally over pulleys), a belt or a wire. */
export interface LinkDesc {
  id: string;
  kind: LinkKind;
  a: PortRef;
  b: PortRef;
  /** Pulley part ids a rope passes over, in order from a to b. */
  via?: string[];
  /** Belongs to the puzzle and cannot be removed by the player. */
  fixed?: boolean;
}

export interface SceneDesc {
  /** Board size in blocks. */
  width: number;
  height: number;
  parts: PartDesc[];
  links?: LinkDesc[];
}

export function cloneScene(scene: SceneDesc): SceneDesc {
  return structuredClone(scene);
}

/** A fresh id like "crate-3" that is not used by any part or link of the scene. */
export function freshId(scene: SceneDesc, prefix: string): string {
  const used = new Set<string>([...scene.parts.map((p) => p.id), ...(scene.links ?? []).map((l) => l.id)]);
  const base = prefix.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  for (let i = 1; ; i++) {
    const id = `${base}-${i}`;
    if (!used.has(id)) return id;
  }
}

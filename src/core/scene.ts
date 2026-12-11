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
}

export interface SceneDesc {
  /** Board size in blocks. */
  width: number;
  height: number;
  parts: PartDesc[];
}

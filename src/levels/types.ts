import type { Goal } from '../core/goals';
import type { LinkDesc, PartDesc, SceneDesc } from '../core/scene';

/** A puzzle: a board of fixed parts, a bin of parts to add, and goals to reach. */
export interface Level {
  id: string;
  title: string;
  /** What to achieve, shown to the player. */
  goal: string;
  /** Optional nudge, shown on request. */
  hint?: string;
  /** The puzzle's own parts (all treated as fixed). */
  scene: SceneDesc;
  /** Parts the player may add: type → how many. */
  bin: Record<string, number>;
  goals: Goal[];
  /** Seconds all goals must hold at once (default 1). */
  hold?: number;
  /** Seconds after which the player is told it's not working (default 30). */
  timeLimit?: number;
  /** A known solution: the player parts and links to add. Checked by the tests. */
  solution: { parts: PartDesc[]; links?: LinkDesc[] };
}

export interface Chapter {
  id: string;
  title: string;
  levels: Level[];
}

export const DEFAULT_TIME_LIMIT = 30;

/** The scene the player starts from: the puzzle's parts, all fixed. */
export function puzzleScene(level: Level): SceneDesc {
  return {
    ...structuredClone(level.scene),
    parts: level.scene.parts.map((p) => ({ ...p, fixed: true })),
    links: (level.scene.links ?? []).map((l) => ({ ...l, fixed: true })),
  };
}

/** The puzzle with a set of player parts and links added. */
export function withPlayerParts(level: Level, parts: PartDesc[], links: LinkDesc[] = []): SceneDesc {
  const base = puzzleScene(level);
  return { ...base, parts: [...base.parts, ...structuredClone(parts)], links: [...(base.links ?? []), ...structuredClone(links)] };
}

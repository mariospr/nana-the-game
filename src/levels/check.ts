import { GoalTracker } from '../core/goals';
import { linkBinKey } from '../core/links';
import type { LinkDesc, PartDesc } from '../core/scene';
import { Simulation, STEP } from '../core/sim';
import { findInvalidParts } from '../editor/geometry';
import { DEFAULT_TIME_LIMIT, withPlayerParts, type Level } from './types';

export interface RunResult {
  solved: boolean;
  /** Simulated seconds until solved. */
  time: number | null;
  /** Parts that overlap or stick out. */
  invalid: string[];
  /** Part types used beyond what the bin allows. */
  overBudget: string[];
  sim: Simulation;
}

/** Bin entries a set of player parts and links uses beyond what the bin allows. */
function overBudget(level: Level, parts: PartDesc[], links: LinkDesc[]): string[] {
  const used = new Map<string, number>();
  for (const key of [...parts.map((p) => p.type), ...links.map((l) => linkBinKey(l.kind))]) used.set(key, (used.get(key) ?? 0) + 1);
  return [...used].filter(([type, n]) => n > (level.bin[type] ?? 0)).map(([type]) => type);
}

/**
 * Runs a level headlessly with the given player parts, exactly as the game
 * would, until the goals are met or the time limit (plus a margin) passes.
 */
export function runLevel(
  level: Level,
  parts: PartDesc[] = level.solution.parts,
  links: LinkDesc[] = level.solution.links ?? [],
  onStep?: (sim: Simulation) => void,
): RunResult {
  const sim = new Simulation(withPlayerParts(level, parts, links));
  const invalid = [...findInvalidParts(sim)];
  const tracker = new GoalTracker(level.goals, level.hold);
  const maxTicks = Math.ceil(((level.timeLimit ?? DEFAULT_TIME_LIMIT) + 2) / STEP);
  let solved = false;
  for (let i = 0; i < maxTicks && !solved; i++) {
    sim.step();
    onStep?.(sim);
    solved = tracker.update(sim);
  }
  return { solved, time: tracker.solvedAt, invalid, overBudget: overBudget(level, parts, links), sim };
}

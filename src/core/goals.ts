import type { Simulation } from './sim';

/** An axis-aligned area of the board; (x, y) is its bottom-left corner, in blocks. */
export interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Goal =
  /** A part (by id), or any part of a type, has its centre inside a zone. */
  | { kind: 'inZone'; part?: string; type?: string; zone: Zone; count?: number }
  /** A part's runtime state has a value: a bulb lit, a candle burning, a switch on, ... */
  | { kind: 'state'; part: string; key: string; value?: boolean | number }
  /** A part has gone: popped, burnt, or fallen off the board. */
  | { kind: 'gone'; part: string };

/** How long all goals must hold at once, in seconds, unless a level says otherwise. */
export const DEFAULT_HOLD = 1;

function inZone(x: number, y: number, z: Zone): boolean {
  return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
}

/** The body whose position stands for the part: its first dynamic body, else its first body. */
function mainBody(sim: Simulation, id: string) {
  const p = sim.parts.get(id);
  if (!p) return null;
  return p.bodies.find((b) => b.isDynamic()) ?? p.bodies[0] ?? null;
}

export function isMet(sim: Simulation, g: Goal): boolean {
  switch (g.kind) {
    case 'inZone': {
      const ids = g.part ? [g.part] : [...sim.parts.values()].filter((p) => p.desc.type === g.type).map((p) => p.desc.id);
      let n = 0;
      for (const id of ids) {
        const b = mainBody(sim, id);
        if (!b || sim.isRemoved(b)) continue;
        const pos = b.getPosition();
        if (inZone(pos.x, pos.y, g.zone)) n++;
      }
      return n >= (g.count ?? 1);
    }
    case 'state': {
      const v = sim.parts.get(g.part)?.state[g.key];
      return g.value === undefined ? !!v : v === g.value;
    }
    case 'gone': {
      const p = sim.parts.get(g.part);
      return !!p && p.bodies.every((b) => sim.isRemoved(b));
    }
  }
}

/** Zones a goal list refers to, for drawing them on the board. */
export function goalZones(goals: readonly Goal[]): Zone[] {
  return goals.flatMap((g) => (g.kind === 'inZone' ? [g.zone] : []));
}

/**
 * Watches a running simulation and reports success once every goal has been
 * met at the same time for `hold` seconds.
 */
export class GoalTracker {
  private since: number | null = null;
  solvedAt: number | null = null;

  constructor(
    private readonly goals: readonly Goal[],
    private readonly hold = DEFAULT_HOLD,
  ) {}

  /** Call after every simulation step. Returns true once solved (and stays true). */
  update(sim: Simulation): boolean {
    if (this.solvedAt !== null) return true;
    if (this.goals.length === 0) return false;
    const all = this.goals.every((g) => isMet(sim, g));
    if (!all) {
      this.since = null;
      return false;
    }
    this.since ??= sim.time;
    if (sim.time - this.since >= this.hold) this.solvedAt = sim.time;
    return this.solvedAt !== null;
  }

  /** Which goals are met right now (for the HUD). */
  status(sim: Simulation): boolean[] {
    return this.goals.map((g) => isMet(sim, g));
  }
}

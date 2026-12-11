import type { LinkDesc, PartDesc } from '../core/scene';

const PROGRESS_KEY = 'nana.progress.v1';
const ATTEMPT_PREFIX = 'nana.attempt.v1.';

export interface Progress {
  /** Solved level ids, with the best (shortest) machine time in seconds. */
  solved: Record<string, { time: number }>;
}

export interface Attempt {
  parts: PartDesc[];
  links: LinkDesc[];
}

/** localStorage may be unavailable or full; the game must work without it. */
function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not fatal: progress just won't survive a restart.
  }
}

export function loadProgress(): Progress {
  const p = read<Progress>(PROGRESS_KEY);
  return { solved: p?.solved ?? {} };
}

export function markSolved(levelId: string, time: number): Progress {
  const p = loadProgress();
  const best = p.solved[levelId]?.time;
  p.solved[levelId] = { time: best === undefined ? time : Math.min(best, time) };
  write(PROGRESS_KEY, p);
  return p;
}

export function loadAttempt(levelId: string): Attempt | null {
  return read<Attempt>(ATTEMPT_PREFIX + levelId);
}

export function saveAttempt(levelId: string, attempt: Attempt): void {
  write(ATTEMPT_PREFIX + levelId, attempt);
}

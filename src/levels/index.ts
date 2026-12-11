import { chapter1 } from './chapter1';
import type { Chapter, Level } from './types';

export const CHAPTERS: Chapter[] = [chapter1];

export function allLevels(): Level[] {
  return CHAPTERS.flatMap((c) => c.levels);
}

export function findLevel(id: string): Level | undefined {
  return allLevels().find((l) => l.id === id);
}

/** The level after this one, across chapters. */
export function nextLevel(id: string): Level | undefined {
  const all = allLevels();
  const i = all.findIndex((l) => l.id === id);
  return i >= 0 ? all[i + 1] : undefined;
}

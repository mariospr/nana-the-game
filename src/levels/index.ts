import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import { chapter5 } from './chapter5';
import type { Chapter, Level } from './types';

export const CHAPTERS: Chapter[] = [chapter1, chapter2, chapter3, chapter4, chapter5];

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

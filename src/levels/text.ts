import { settings } from '../ui/settings';
import { LEVELS_ES } from './es';
import type { Level } from './types';

export type LevelField = 'title' | 'goal' | 'hint';

/** A level's title, goal or hint in the current language (English if untranslated). */
export function levelText(level: Level, field: LevelField): string {
  const tr = settings().lang === 'es' ? LEVELS_ES[level.id]?.[field] : undefined;
  return tr ?? level[field] ?? '';
}

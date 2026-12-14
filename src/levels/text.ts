import { settings, type Lang } from '../ui/settings';
import { LEVELS_AR } from './ar';
import { LEVELS_DE } from './de';
import { LEVELS_ES } from './es';
import { LEVELS_FA } from './fa';
import { LEVELS_FR } from './fr';
import { LEVELS_GL } from './gl';
import { LEVELS_HE } from './he';
import { LEVELS_IT } from './it';
import { LEVELS_JA } from './ja';
import { LEVELS_KO } from './ko';
import { LEVELS_PL } from './pl';
import { LEVELS_PT } from './pt';
import { LEVELS_ZH } from './zh';
import type { Level } from './types';

export type LevelField = 'title' | 'goal' | 'hint';

/** Each language's texts of the built-in levels, by level id. */
export const LEVEL_TEXTS: Record<Exclude<Lang, 'en'>, Record<string, Partial<Record<LevelField, string>>>> = {
  es: LEVELS_ES,
  gl: LEVELS_GL,
  fr: LEVELS_FR,
  de: LEVELS_DE,
  it: LEVELS_IT,
  pt: LEVELS_PT,
  pl: LEVELS_PL,
  zh: LEVELS_ZH,
  ja: LEVELS_JA,
  ko: LEVELS_KO,
  fa: LEVELS_FA,
  ar: LEVELS_AR,
  he: LEVELS_HE,
};

/** A level's title, goal or hint in the current language (English if untranslated). */
export function levelText(level: Level, field: LevelField): string {
  const lang = settings().lang;
  const tr = lang === 'en' ? undefined : LEVEL_TEXTS[lang][level.id]?.[field];
  return tr ?? level[field] ?? '';
}

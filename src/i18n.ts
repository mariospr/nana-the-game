import { AR } from './locales/ar';
import { DE } from './locales/de';
import { ES } from './locales/es';
import { FA } from './locales/fa';
import { FR } from './locales/fr';
import { GL } from './locales/gl';
import { HE } from './locales/he';
import { IT } from './locales/it';
import { JA } from './locales/ja';
import { KO } from './locales/ko';
import { PL } from './locales/pl';
import { PT } from './locales/pt';
import { ZH } from './locales/zh';
import { settings, type Lang } from './ui/settings';

// English strings are the keys; each language in src/locales maps them.
// Missing entries fall back to English. {name} placeholders are filled from `vars`.

const DICTS: Record<Exclude<Lang, 'en'>, Record<string, string>> = {
  es: ES,
  gl: GL,
  fr: FR,
  de: DE,
  it: IT,
  pt: PT,
  pl: PL,
  zh: ZH,
  ja: JA,
  ko: KO,
  fa: FA,
  ar: AR,
  he: HE,
};

export function t(en: string, vars: Record<string, string | number> = {}): string {
  const lang = settings().lang;
  const s = (lang === 'en' ? undefined : DICTS[lang]?.[en]) ?? en;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

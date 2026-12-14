import { describe, expect, it } from 'vitest';
import { FONT_CHARS } from '../src/fonts/font-chars';
import { PIXEL_LETTERS } from '../src/fonts/pixel-letters';
import { allLevels } from '../src/levels/index';
import { LEVEL_TEXTS } from '../src/levels/text';
import { AR } from '../src/locales/ar';
import { DE } from '../src/locales/de';
import { ES } from '../src/locales/es';
import { FA } from '../src/locales/fa';
import { FR } from '../src/locales/fr';
import { GL } from '../src/locales/gl';
import { HE } from '../src/locales/he';
import { IT } from '../src/locales/it';
import { JA } from '../src/locales/ja';
import { KO } from '../src/locales/ko';
import { PL } from '../src/locales/pl';
import { PT } from '../src/locales/pt';
import { ZH } from '../src/locales/zh';

// Spanish was the first translation: every language has the same texts.
const UI = { es: ES, gl: GL, fr: FR, de: DE, it: IT, pt: PT, pl: PL, zh: ZH, ja: JA, ko: KO, fa: FA, ar: AR, he: HE };

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe.each(Object.entries(UI))('%s', (lang, dict) => {
  it('translates every text of the interface, keeping its placeholders', () => {
    expect(Object.keys(dict).sort()).toEqual(Object.keys(ES).sort());
    for (const [en, tr] of Object.entries(dict)) {
      expect(tr.trim(), en).not.toBe('');
      expect(placeholders(tr), `${lang}: ${en}`).toEqual(placeholders(en));
    }
  });

  it("translates every puzzle's title, goal and hint", () => {
    const texts = LEVEL_TEXTS[lang as keyof typeof LEVEL_TEXTS];
    expect(Object.keys(texts).sort()).toEqual(allLevels().map((l) => l.id).sort());
    for (const level of allLevels()) {
      for (const field of ['title', 'goal', 'hint'] as const) {
        if (!level[field]) continue;
        expect(texts[level.id][field]?.trim(), `${lang}: ${level.id}.${field}`).toBeTruthy();
      }
    }
  });
});

const LATIN = { es: ES, gl: GL, fr: FR, de: DE, it: IT, pt: PT, pl: PL };

/** Every text of a Latin-script language, interface and puzzles. */
const latinTexts = (lang: string, dict: Record<string, string>) =>
  [...Object.values(dict), ...Object.values(LEVEL_TEXTS[lang as 'es']).flatMap((l) => Object.values(l))].join('');

/** Characters the Latin pixel fonts lack (as in tools/make-fonts.py). */
const foreign = (ch: string) => {
  const o = ch.codePointAt(0)!;
  return (o >= 0x0590 && o <= 0x08ff) || (o >= 0x200c && o <= 0x200f) || (o >= 0xfb1d && o <= 0xfeff) || o >= 0x2e80;
};

describe('fonts for non-Latin scripts', () => {
  it('have every character the translations use (else run tools/make-fonts.py)', () => {
    for (const [lang, dict] of [['zh', ZH], ['ja', JA], ['ko', KO], ['fa', FA], ['ar', AR], ['he', HE]] as const) {
      const texts = [...Object.values(dict), ...Object.values(LEVEL_TEXTS[lang]).flatMap((l) => Object.values(l))].join('');
      const missing = [...new Set([...texts].filter((ch) => foreign(ch) && !FONT_CHARS[lang]?.includes(ch)))];
      expect(missing.join(''), lang).toBe('');
    }
  });

  it('are not needed by any Latin-script language', () => {
    for (const [lang, dict] of Object.entries(LATIN)) {
      expect([...latinTexts(lang, dict)].filter(foreign).join(''), lang).toBe('');
    }
  });
});

describe('pixel fonts', () => {
  it('have every letter the Latin-script languages use (else run tools/make-pixel-font.py)', () => {
    for (const [lang, dict] of Object.entries(LATIN)) {
      const missing = [...new Set([...latinTexts(lang, dict)].filter((ch) => /\p{L}/u.test(ch) && !PIXEL_LETTERS.includes(ch)))];
      expect(missing.join(''), lang).toBe('');
    }
  });
});

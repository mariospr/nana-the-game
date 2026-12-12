import { describe, expect, it } from 'vitest';
import { allLevels } from '../src/levels/index';
import { LEVEL_TEXTS } from '../src/levels/text';
import { DE } from '../src/locales/de';
import { ES } from '../src/locales/es';
import { FR } from '../src/locales/fr';
import { GL } from '../src/locales/gl';
import { IT } from '../src/locales/it';
import { PT } from '../src/locales/pt';

// Spanish was the first translation: every language has the same texts.
const UI = { es: ES, gl: GL, fr: FR, de: DE, it: IT, pt: PT };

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

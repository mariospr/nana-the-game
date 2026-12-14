const KEY = 'nana.settings.v1';

/** The game's languages, each with its name in itself (for the language picker). */
export const LANGS = [
  ['en', 'English'],
  ['es', 'Español'],
  ['gl', 'Galego'],
  ['fr', 'Français'],
  ['de', 'Deutsch'],
  ['it', 'Italiano'],
  ['pt', 'Português'],
  ['pl', 'Polski'],
  ['zh', '中文'],
  ['ja', '日本語'],
  ['ko', '한국어'],
  ['fa', 'فارسی'],
  ['ar', 'العربية'],
  ['he', 'עברית'],
] as const;

export type Lang = (typeof LANGS)[number][0];

/** The first of the browser's preferred languages that the game speaks, or English. */
function browserLang(): Lang {
  const prefs = typeof navigator === 'undefined' ? [] : [...(navigator.languages ?? []), navigator.language];
  for (const pref of prefs) {
    const code = pref?.slice(0, 2).toLowerCase();
    const known = LANGS.find(([c]) => c === code);
    if (known) return known[0];
  }
  return 'en';
}

export interface Settings {
  /** 0–1. */
  sfx: number;
  /** 0–1. */
  music: number;
  lang: Lang;
  /** Fewer moving decorations (title machine, wind streaks...). */
  reducedMotion: boolean;
  /** Nana, the beagle, keeps you company on the board. */
  showNana: boolean;
}

function defaults(): Settings {
  const lang = browserLang();
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { sfx: 0.8, music: 0.4, lang, reducedMotion: reduced, showNana: true };
}

let current: Settings | null = null;
/**
 * Only what the player actually changed is saved, so anything left alone
 * (the language above all) keeps following the browser and the system.
 */
let chosen: Partial<Settings> = {};
const listeners = new Set<(s: Settings) => void>();

function load(): Partial<Settings> {
  let stored: Partial<Settings> & { chosenOnly?: boolean } = {};
  try {
    stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') as typeof stored;
  } catch {
    return {};
  }
  // Older versions saved every setting, chosen or not. A saved language
  // that matches the browser's tells nothing: let it follow the browser.
  if (!stored.chosenOnly && stored.lang === defaults().lang) delete stored.lang;
  delete stored.chosenOnly;
  return stored;
}

export function settings(): Settings {
  if (current) return current;
  chosen = load();
  current = { ...defaults(), ...chosen };
  return current;
}

export function updateSettings(patch: Partial<Settings>): void {
  settings();
  chosen = { ...chosen, ...patch };
  current = { ...defaults(), ...chosen };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...chosen, chosenOnly: true }));
  } catch {
    // Not fatal.
  }
  for (const fn of listeners) fn(current);
}

export function onSettings(fn: (s: Settings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

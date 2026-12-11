const KEY = 'nana.settings.v1';

export type Lang = 'en' | 'es';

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
  const lang: Lang = typeof navigator !== 'undefined' && navigator.language?.startsWith('es') ? 'es' : 'en';
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { sfx: 0.8, music: 0.4, lang, reducedMotion: reduced, showNana: true };
}

let current: Settings | null = null;
const listeners = new Set<(s: Settings) => void>();

export function settings(): Settings {
  if (current) return current;
  let stored: Partial<Settings> = {};
  try {
    stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
  } catch {
    // Use the defaults.
  }
  current = { ...defaults(), ...stored };
  return current;
}

export function updateSettings(patch: Partial<Settings>): void {
  current = { ...settings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Not fatal.
  }
  for (const fn of listeners) fn(current);
}

export function onSettings(fn: (s: Settings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

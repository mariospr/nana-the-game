import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'nana.settings.v1';
let store: Map<string, string>;

/** A fresh copy of the settings module, in a browser that prefers `language`. */
async function fresh(language: string) {
  vi.resetModules();
  vi.stubGlobal('navigator', { language });
  return import('../src/ui/settings');
}

beforeEach(() => {
  store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('settings', () => {
  it("follows the browser's language until the player picks one", async () => {
    let s = await fresh('es-ES');
    expect(s.settings().lang).toBe('es');
    s.updateSettings({ music: 0.1 });
    // Same player, now on an English browser: the volume stays, the language follows.
    s = await fresh('en-GB');
    expect(s.settings().music).toBe(0.1);
    expect(s.settings().lang).toBe('en');
  });

  it('keeps a language the player picked', async () => {
    let s = await fresh('en-US');
    s.updateSettings({ lang: 'es' });
    s = await fresh('en-US');
    expect(s.settings().lang).toBe('es');
  });

  it('lets older saved settings follow the browser, unless they show a choice', async () => {
    store.set(KEY, JSON.stringify({ sfx: 0.5, music: 0.4, lang: 'en', reducedMotion: false, showNana: true }));
    let s = await fresh('en-US');
    s.updateSettings({ sfx: 0.6 });
    s = await fresh('es-ES');
    expect(s.settings().lang).toBe('es');

    // Spanish saved on an English browser can only have been picked.
    store.set(KEY, JSON.stringify({ sfx: 0.5, music: 0.4, lang: 'es', reducedMotion: false, showNana: true }));
    s = await fresh('en-US');
    expect(s.settings().lang).toBe('es');
  });
});

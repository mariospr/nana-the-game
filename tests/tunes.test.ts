import { describe, expect, it } from 'vitest';
import { compile, ENDING, midiOf, TUNES, tuneFor } from '../src/audio/tunes';

describe('music', () => {
  it('has ten tunes that all compile', () => {
    expect(TUNES).toHaveLength(10);
    for (const t of TUNES) expect(() => compile(t), t.name).not.toThrow();
  });

  it('reads note names', () => {
    expect(midiOf('C5')).toBe(72);
    expect(midiOf('A4')).toBe(69);
    expect(midiOf('Bb4')).toBe(70);
    expect(midiOf('F#5')).toBe(78);
  });

  it('keeps every tune in a comfortable range, with notes in every bar', () => {
    for (const t of TUNES) {
      const song = compile(t);
      const bar = t.beats * 4;
      const lead = song.events.filter((e) => e.voice === 'lead');
      for (const e of lead) {
        expect(e.midi, t.name).toBeGreaterThanOrEqual(midiOf('E4'));
        expect(e.midi, t.name).toBeLessThanOrEqual(midiOf('E6'));
      }
      for (const e of song.events.filter((e) => e.voice === 'bass')) {
        expect(e.midi, t.name).toBeGreaterThanOrEqual(midiOf('F2'));
        expect(e.midi, t.name).toBeLessThan(midiOf('F2') + 24);
      }
      for (let b = 0; b < song.length / bar; b++) {
        expect(song.events.some((e) => e.voice === 'bass' && Math.floor(e.at / bar) === b), `${t.name} bar ${b + 1}`).toBe(true);
      }
      // Nothing outlasts the loop, except for held notes at most.
      for (const e of song.events) expect(e.at).toBeLessThan(song.length);
    }
  });

  it('gives every tune its own melody and tempo', () => {
    const melodies = new Set(TUNES.map((t) => t.lead.replace(/\s+/g, ' ')));
    expect(melodies.size).toBe(10);
    expect(new Set(TUNES.map((t) => t.bpm)).size).toBeGreaterThanOrEqual(7);
  });

  it('rejects bars of the wrong length', () => {
    const bad = { ...TUNES[0], lead: TUNES[0].lead.replace('C5 . E5 G5 F5 E5 D5 .', 'C5 . E5 G5 F5 E5 D5') };
    expect(() => compile(bad)).toThrow(/lead bar 1/);
  });

  it('plays the tunes in turn, one per puzzle', () => {
    expect([0, 1, 9, 10, 11, 19, 20, 44].map(tuneFor)).toEqual([0, 1, 9, 0, 1, 9, 0, 4]);
  });

  it('has its own one-minute tune that lands on the finale', () => {
    const song = compile(ENDING);
    const seconds = (song.length / 4) * (60 / ENDING.bpm);
    expect(seconds).toBe(60);
    expect(ENDING.once).toBe(true);
    // The final chord's section starts with the fireworks.
    const finaleBar = (52 / (60 / ENDING.bpm) / 4) * 16;
    expect(song.events.some((e) => e.voice === 'lead' && e.at === finaleBar)).toBe(true);
  });
});

// The game's music: ten small original chiptunes, written in a compact
// notation and compiled into note events that the sound module schedules.
//
// Time is counted in sixteenth notes. A tune has one chord per bar (or two,
// written "C,G", splitting the bar in halves). Every part splits a bar into
// equal tokens, so a bar of 8 tokens plays eighth notes, 16 sixteenths.
//
// - lead: notes such as "C5" or "Bb4", "." for a rest and "-" to hold the
//   previous note; bars are separated by "|".
// - bass and arp: one character per token, played on the bar's chord:
//   1 root, 2 second, 3 third, 4 fourth, 5 fifth, 6 sixth, 7 seventh (the
//   sixth when the chord has none), 8 octave, T third up an octave,
//   F fifth up an octave, c the whole triad at once, "." rest, "-" hold.
// - drums: k kick, s snare, h hat, o open hat, x kick and hat, "." nothing.
// A part given as a list uses one pattern per bar, in turn.

export type Voice = 'lead' | 'echo' | 'bass' | 'arp' | 'kick' | 'snare' | 'hat' | 'open';

export interface Tune {
  name: string;
  bpm: number;
  /** Quarter-note beats per bar: 4, or 3 for a waltz. */
  beats: 3 | 4;
  /** Delay of the off-beat eighths, as a fraction of a sixteenth (0.67 is a triplet shuffle). */
  swing?: number;
  lead: string;
  leadWave: OscillatorType;
  leadPeak?: number;
  /** Held lead notes sustain (otherwise they ring out like plucks). */
  legato?: boolean;
  /** A quiet copy of the lead, this many sixteenths later. */
  echo?: number;
  chords: string;
  bass: string | string[];
  arp?: string | string[];
  arpWave?: OscillatorType;
  drums: string | string[];
  /** Plays once instead of looping. */
  once?: boolean;
}

export interface NoteEvent {
  /** Start, in sixteenths from the start of the tune. */
  at: number;
  /** Length, in sixteenths. */
  dur: number;
  voice: Voice;
  /** MIDI note number (0 for drums). */
  midi: number;
}

export interface Song {
  tune: Tune;
  /** Length of one loop, in sixteenths. */
  length: number;
  events: NoteEvent[];
}

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function pitchClass(name: string): number {
  const base = PITCH[name[0]];
  if (base === undefined) throw new Error(`bad note ${name}`);
  const acc = name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0;
  return (base + acc + 12) % 12;
}

/** "C5" → 72. */
export function midiOf(note: string): number {
  const m = /^([A-G][#b]?)(\d)$/.exec(note);
  if (!m) throw new Error(`bad note ${note}`);
  return pitchClass(m[1]) + 12 * (Number(m[2]) + 1);
}

interface Chord {
  root: number;
  third: number;
  fifth: number;
  seventh: number;
}

const QUALITY: Record<string, Omit<Chord, 'root'>> = {
  '': { third: 4, fifth: 7, seventh: 9 },
  m: { third: 3, fifth: 7, seventh: 9 },
  '7': { third: 4, fifth: 7, seventh: 10 },
  m7: { third: 3, fifth: 7, seventh: 10 },
  maj7: { third: 4, fifth: 7, seventh: 11 },
  dim: { third: 3, fifth: 6, seventh: 9 },
  sus4: { third: 5, fifth: 7, seventh: 10 },
};

function chordOf(name: string): Chord {
  const m = /^([A-G][#b]?)(maj7|m7|m|7|dim|sus4)?$/.exec(name);
  if (!m) throw new Error(`bad chord ${name}`);
  return { root: pitchClass(m[1]), ...QUALITY[m[2] ?? ''] };
}

/** The note a pattern character asks for on a chord, from a given root MIDI note. */
function degree(ch: string, c: Chord, root: number): number[] {
  switch (ch) {
    case '1': return [root];
    case '2': return [root + 2];
    case '3': return [root + c.third];
    case '4': return [root + 5];
    case '5': return [root + c.fifth];
    case '6': return [root + 9];
    case '7': return [root + c.seventh];
    case '8': return [root + 12];
    case 'T': return [root + 12 + c.third];
    case 'F': return [root + 12 + c.fifth];
    case 'c': return [root, root + c.third, root + c.fifth];
    default: throw new Error(`bad degree ${ch}`);
  }
}

/** The chord's root placed between two MIDI notes (an octave apart). */
const rootIn = (pc: number, low: number) => low + ((pc - low) % 12 + 12) % 12;

const DRUM: Record<string, Voice[]> = { k: ['kick'], s: ['snare'], h: ['hat'], o: ['open'], x: ['kick', 'hat'] };

export function compile(tune: Tune): Song {
  const bar = tune.beats * 4;
  const bars = tune.chords.trim().split(/\s+/).map((b) => b.split(',').map(chordOf));
  const length = bars.length * bar;
  const events: NoteEvent[] = [];
  const split = (n: number, what: string) => {
    if (n === 0 || bar % n) throw new Error(`${tune.name}: ${what} has ${n} tokens in a bar of ${bar} sixteenths`);
    return bar / n;
  };
  const chordAt = (at: number) => {
    const b = bars[Math.floor(at / bar)];
    return b[Math.min(b.length - 1, Math.floor(((at % bar) / bar) * b.length))];
  };

  // The lead, with holds that may cross bar lines.
  const leadBars = tune.lead.trim().split('|').map((b) => b.trim().split(/\s+/));
  if (leadBars.length !== bars.length) throw new Error(`${tune.name}: ${leadBars.length} lead bars for ${bars.length} chords`);
  let last: NoteEvent | null = null;
  leadBars.forEach((tokens, i) => {
    const step = split(tokens.length, `lead bar ${i + 1}`);
    tokens.forEach((tok, j) => {
      const at = i * bar + j * step;
      if (tok === '-') {
        if (!last) throw new Error(`${tune.name}: hold with nothing to hold`);
        last.dur += step;
      } else if (tok === '.') {
        last = null;
      } else {
        last = { at, dur: step, voice: 'lead', midi: midiOf(tok) };
        events.push(last);
      }
    });
  });
  if (tune.echo) {
    for (const e of events.filter((e) => e.voice === 'lead')) {
      events.push({ ...e, voice: 'echo', at: (e.at + tune.echo) % length });
    }
  }

  // Bass and arpeggio follow the chords.
  const pattern = (p: string | string[], i: number) => (Array.isArray(p) ? p[i % p.length] : p);
  const chordPart = (part: string | string[], voice: Voice, low: number) => {
    for (let i = 0; i < bars.length; i++) {
      const p = pattern(part, i);
      const step = split(p.length, `${voice} pattern "${p}"`);
      let held: NoteEvent[] = [];
      [...p].forEach((ch, j) => {
        const at = i * bar + j * step;
        if (ch === '-') {
          held.forEach((e) => (e.dur += step));
        } else if (ch === '.') {
          held = [];
        } else {
          const c = chordAt(at);
          held = degree(ch, c, rootIn(c.root, low)).map((midi) => ({ at, dur: step, voice, midi }));
          events.push(...held);
        }
      });
    }
  };
  chordPart(tune.bass, 'bass', 41);
  if (tune.arp) chordPart(tune.arp, 'arp', 55);

  for (let i = 0; i < bars.length; i++) {
    const p = pattern(tune.drums, i);
    const step = split(p.length, `drum pattern "${p}"`);
    [...p].forEach((ch, j) => {
      for (const voice of DRUM[ch] ?? []) events.push({ at: i * bar + j * step, dur: step, voice, midi: 0 });
    });
  }

  events.sort((a, b) => a.at - b.at);
  return { tune, length, events };
}

export const TUNES: Tune[] = [
  {
    name: 'Workshop',
    bpm: 112,
    beats: 4,
    leadWave: 'square',
    lead: `C5 . E5 G5 F5 E5 D5 . | C5 D5 E5 . D5 C5 B4 . | A4 . C5 E5 D5 C5 B4 . | C5 . G4 . . . . . |
           C5 . E5 G5 A5 G5 F5 E5 | D5 E5 F5 . E5 D5 C5 . | B4 C5 D5 . G5 F5 E5 D5 | C5 . C5 . . . . .`,
    chords: 'C Am F G C Am Dm G',
    bass: '1111',
    drums: 'k.h...h.',
  },
  {
    name: 'Rolling Along',
    bpm: 132,
    beats: 4,
    leadWave: 'square',
    leadPeak: 0.06,
    lead: `G4 B4 D5 . B4 D5 G5 . | E5 D5 B4 . G4 . E4 . | C5 E5 G5 . E5 C5 E5 G5 | F#5 - E5 D5 A4 . D5 . |
           G4 B4 D5 . B4 D5 G5 B5 | A5 G5 E5 . G5 . B4 . | C5 . E5 A5 G5 E5 C5 A4 | D5 F#5 A5 . F#5 . D5 . |
           E5 - - G5 E5 - C5 . | F#5 - - A5 F#5 - D5 . | D5 F#5 B5 - A5 F#5 D5 B4 | E5 . G5 . B5 - - . |
           C6 B5 A5 G5 E5 . G5 . | A5 G5 F#5 E5 D5 . A4 . | B4 D5 G5 . F#5 . A5 . | G5 - - . . . . .`,
    chords: 'G Em C D G Em Am D C D Bm Em C D G G',
    bass: '1.8.1.8.',
    drums: ['k.h.s.h.k.h.s.h.', 'k.h.s.h.k.k.s.hh'],
  },
  {
    name: "Nana's Waltz",
    bpm: 160,
    beats: 3,
    leadWave: 'triangle',
    leadPeak: 0.16,
    legato: true,
    lead: `C5 - A4 C5 F5 - | E5 - D5 C5 Bb4 - | A4 - C5 - F5 - | D5 - - - Bb4 - |
           C5 - A4 C5 F5 - | G5 - F5 E5 D5 - | C5 - - - A4 - | F4 - - - - . |
           D5 - F5 - Bb5 - | A5 - G5 F5 C5 - | E5 - G5 - Bb5 - | A5 - - - F5 - |
           F5 - E5 D5 A4 - | Bb4 - D5 - G5 - | E5 - D5 C5 Bb4 E5 | F5 - - - . .`,
    chords: 'F C7 F Bb F C7 F F Bb F C7 F Dm Gm C7 F',
    bass: '1..',
    arp: '.cc',
    arpWave: 'triangle',
    drums: 'k.h.h.',
  },
  {
    name: 'Night Shift',
    bpm: 92,
    beats: 4,
    swing: 0.67,
    leadWave: 'sawtooth',
    leadPeak: 0.04,
    legato: true,
    lead: `E5 . C5 A4 G4 A4 C5 E5 | F5 - E5 D5 C5 . A4 . | B4 D5 F5 . E5 D5 B4 G4 | C5 - - E5 G5 - B4 - |
           A5 G5 F5 E5 C5 . A4 . | D5 F5 A5 - G5 F5 D5 . | G#4 B4 D5 E5 G#5 E5 D5 B4 | A4 - - . . . . .`,
    chords: 'Am7 Dm7 G7 Cmaj7 Fmaj7 Dm7 E7 Am7',
    bass: ['1358', '8531'],
    drums: 'k.hhs.hh',
  },
  {
    name: 'Cogs and Springs',
    bpm: 120,
    beats: 4,
    leadWave: 'square',
    leadPeak: 0.06,
    lead: `D5 . . F5 . . A5 . | B5 . A5 G5 . . D5 . | D5 . . F5 . . C6 . | B5 A5 G5 D5 . . . . |
           E5 . . G5 . . C6 . | D6 . C6 Bb5 . . F5 . | E5 . G5 . A5 . C6 . | D6 - - . . . . .`,
    chords: 'Dm7 G Dm7 G C Bb Am7 Dm7',
    bass: '1..8..5.',
    arp: '158T'.repeat(4),
    drums: 'k.h.s.h.k.hks.h.',
  },
  {
    name: 'Sunny Garden',
    bpm: 104,
    beats: 4,
    swing: 0.5,
    leadWave: 'triangle',
    leadPeak: 0.16,
    legato: true,
    echo: 3,
    lead: `F#5 - A5 - F#5 E5 D5 - | D5 - F#5 - B5 - A5 - | G5 - B4 - D5 - G5 - | E5 - - - C#5 - A4 - |
           F#5 - A5 - F#5 E5 D5 - | B5 A5 F#5 D5 B4 - D5 - | E5 - G5 - B5 - G5 E5 | A5 - - - . . A4 . |
           B4 - D5 - G5 - F#5 G5 | A5 - E5 - C#5 - A4 - | C#5 - F#5 - A5 - F#5 - | B5 - A5 - F#5 - D5 - |
           G5 F#5 E5 D5 B4 - D5 - | E5 - - F#5 G5 - E5 - | D5 - F#5 - A5 - F#5 E5 | D5 - - - . . . .`,
    chords: 'D Bm G A D Bm Em A G A F#m Bm G A D D',
    bass: '1.5.1.5.',
    drums: ['k.h.s.h.', 'k.h.s.hk'],
  },
  {
    name: 'Tangled Rope',
    bpm: 144,
    beats: 4,
    leadWave: 'square',
    leadPeak: 0.06,
    lead: `E5 E5 . G5 . B5 A5 G5 | E5 . . C5 E5 G5 . E5 | F#5 F#5 . A5 . D6 C6 A5 | B5 - - - G5 . E5 . |
           E5 E5 . G5 . B5 A5 G5 | C6 . B5 A5 G5 . E5 . | D5 E5 F#5 A5 D6 . A5 . | B5 - - . D#5 . F#5 . |
           G5 - E5 - C5 - E5 G5 | A5 - F#5 - D5 - F#5 A5 | B5 . A5 . F#5 . D5 . | E5 - - - B4 . E5 . |
           A5 G5 E5 C5 A4 . C5 E5 | D#5 F#5 A5 . B5 . A5 F#5 | G5 F#5 E5 . B4 . E5 . | E5 - - - . . . .`,
    chords: 'Em C D Em Em C D B7 C D Bm Em Am B7 Em Em',
    bass: '18181818',
    drums: ['k.h.s.h.k.k.s.h.', 'k.h.s.h.k.k.s.hh'],
  },
  {
    name: 'Lazy Afternoon',
    bpm: 80,
    beats: 4,
    swing: 0.6,
    leadWave: 'triangle',
    leadPeak: 0.17,
    legato: true,
    echo: 3,
    lead: `A4 - C5 - E5 - - - | F5 - E5 D5 C5 - A4 - | Bb4 - D5 - F5 - A5 - | G5 - - - E5 - C5 - |
           C5 - E5 - G5 - - - | A5 - G5 F5 D5 - C5 - | Bb4 - D5 F5 E5 - D5 - | C5 - - - . . . .`,
    chords: 'Fmaj7 Dm7 Gm7 C7 Am7 Dm7 Gm7 C7',
    bass: '1-5-',
    arp: '1357',
    arpWave: 'sine',
    drums: 'k..hs.h.',
  },
  {
    name: 'Big Machine',
    bpm: 120,
    beats: 4,
    leadWave: 'square',
    leadPeak: 0.06,
    lead: `C5 . C5 . Eb5 . G5 . | Ab5 - G5 . Eb5 . C5 . | D5 . D5 . F5 . Bb5 . | G5 - - - Eb5 . . . |
           C5 . C5 . Eb5 . G5 . | C6 - Bb5 . Ab5 . Eb5 . | D5 . G5 . B5 . D6 . | B5 - - - G5 . . . |
           F5 . Ab5 . C6 . Ab5 . | G5 . Eb5 . C5 . Eb5 . | Ab5 . C6 . Eb6 . C6 . | B5 - - - D5 . G5 . |
           Ab5 - G5 F5 Eb5 . F5 . | G5 - F5 Eb5 C5 . Eb5 . | D5 . F5 . B4 . D5 . | C5 - - - . . . .`,
    chords: 'Cm Ab Bb Cm Cm Ab G G Fm Cm Ab G Fm Cm G Cm',
    bass: '1.1.5.1.',
    drums: ['k...s...k.k.s...', 'k...s...k.k.s.ss'],
  },
  {
    name: 'Grand Finale',
    bpm: 138,
    beats: 4,
    leadWave: 'square',
    leadPeak: 0.055,
    echo: 3,
    lead: `G5 - E5 G5 C6 - G5 - | B5 - G5 B5 D6 - B5 - | C6 - A5 C6 E6 - C6 - | A5 G5 F5 E5 F5 - A5 - |
           G5 - E5 G5 C6 - E6 - | D6 - B5 G5 D5 - G5 - | A5 - C6 A5 F5 - A5 - | G5 - - - - - . . |
           E5 - A5 - C6 - B5 A5 | C6 - A5 - F5 - A5 C6 | G5 - E5 - C5 - E5 G5 | D6 - B5 - G5 - B5 D6 |
           C6 - A5 - F5 - G5 A5 | B5 - D6 - G5 - B5 D6 | E6 - D6 C6 G5 - E5 - | C6 - - - . . . .`,
    chords: 'C G Am F C G F G Am F C G F G C C',
    bass: '18181818',
    arp: '1358'.repeat(4),
    drums: ['x.h.s.h.x.h.s.h.', 'x.h.s.hhx.k.s.so'],
  },
];

/** The tune for the puzzle at this position in the game (counting from 0): they take turns. */
export const tuneFor = (puzzle: number) => ((puzzle % TUNES.length) + TUNES.length) % TUNES.length;

const bars = (n: number, pattern: string) => Array<string>(n).fill(pattern);

/**
 * The ending's own tune, heard nowhere else: one minute that plays once, in
 * step with the parade. It starts gently, grows a little with every section,
 * changes key for the last stretch and lands on its final chord as the
 * fireworks start (bar 27, at 52 s).
 */
export const ENDING: Tune = {
  name: 'Good Dog',
  bpm: 120,
  beats: 4,
  once: true,
  leadWave: 'square',
  leadPeak: 0.055,
  legato: true,
  echo: 3,
  lead: `. . . . . . . . | . . . . . . . . |
         E5 - G5 - C6 - B5 A5 | C6 - - A5 E5 - - . | F5 - A5 - C6 - D6 C6 | B5 - - G5 D5 - - . |
         E5 - G5 - C6 - E6 D6 | C6 - A5 - E5 - A5 B5 | A5 - F5 - G5 - B5 - | C6 - - - - - . . |
         A5 - - G5 F5 - C5 - | D5 - - E5 F5 - G5 - | G5 - - E5 B4 - E5 - | A5 - - G5 E5 - C5 - |
         A5 - C6 - A5 - F5 - | B5 - D6 - B5 - G5 - | A5 - - F5 D5 - F5 A5 | C#6 - - A5 E5 - G5 - |
         F#5 - A5 - D6 - C#6 B5 | D6 - - B5 F#5 - - . | G5 - B5 - D6 - E6 D6 | C#6 - - A5 E5 - - . |
         F#5 - A5 - D6 - - E6 | D6 - B5 - F#5 - B5 C#6 | B5 - G5 - A5 - C#6 - | D6 - - - - - A5 B5 |
         D6 - B5 - G5 - B5 D6 | E6 - C#6 - A5 - C#6 E6 | D6 - - A5 F#5 - A5 - | D6 - - - - - - -`,
  chords: `C G
           C Am F G C Am Dm,G C
           F G Em Am F G Dm A7
           D Bm G A D Bm Em,A D
           G A D D`,
  bass: [...bars(2, '1---'), ...bars(8, '1.5.1.5.'), ...bars(8, '1.5.8.5.'), ...bars(8, '18181818'), ...bars(3, '1.1.1.1.'), '1---'],
  arp: [...bars(2, '135T'.repeat(4)), ...bars(8, '.'), ...bars(8, '1358'), ...bars(8, '158T'.repeat(4)), ...bars(3, 'c.c.c.c.'), 'c...'],
  drums: [
    ...bars(2, '.'),
    ...bars(8, 'k.h...h.'),
    ...bars(7, 'k.h.s.h.'),
    'k.h.s.s.',
    ...bars(7, 'x.h.s.h.x.k.s.hh'),
    'x.h.s.h.s.s.ssss',
    'x.h.s.h.x.h.s.so',
    'x.h.s.h.x.h.s.so',
    'k.s.k.s.ssssssss',
    'x...',
  ],
};

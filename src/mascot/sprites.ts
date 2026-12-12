// Nana, the beagle: pixel-art frames drawn from character grids.
// Facing right; '.' is transparent. A dark outline is added automatically
// around every filled pixel, which keeps her readable on any background.

const PALETTE: Record<string, string> = {
  W: '#f4efe6', // white coat
  w: '#d8cfc2', // white in shade
  T: '#c8803c', // tan
  t: '#9a5a26', // tan in shade
  B: '#2b2433', // black saddle
  L: '#8a4a1e', // ear
  E: '#1a1c2c', // eye
  N: '#1a1c2c', // nose
  P: '#e85a6a', // tongue
  H: '#e43b44', // heart
  Z: '#ffffff', // "!" and "?"
  K: '#1a1c2c', // sleep "z"
  S: '#e8eef6', // a whiff of scent
};
const OUTLINE = '#2a1a14';

/**
 * Head down, nose to the ground (13 rows; the legs show through the dots).
 * Laid over a set of legs by withLegs().
 */
const NOSE_DOWN = [
  '......................',
  '......................',
  '......................',
  '...BBBBBBBBBB.........',
  '..TBBBBBBBBBBBT.......',
  '..TBBBBBBBBBBBTT......',
  '..TTBBBBBBBBTTLTT.....',
  '..tTWWWWWWWWWLLTTT....',
  '...WWWWWWWWWWLLLTTT...',
  '...WWWWWWWWWWWLLTTEW..',
  '................TWWW..',
  '.................WWWN.',
  '......................',
] as const;
/** The same, nose drawn in a pixel: alternated, she snuffles. */
const NOSE_DOWN_B = [
  ...NOSE_DOWN.slice(0, 10),
  '...............TWWW...',
  '................WWWN..',
  NOSE_DOWN[12],
] as const;
/** Head up, muzzle in the air, scenting the breeze. */
const NOSE_UP = [
  '..................WN..',
  '................TTWW..',
  '...............TTTWW..',
  '...............TTEW...',
  '...BBBBBBBBBB.TTTTT...',
  '..TBBBBBBBBBBBLLTT....',
  '..TBBBBBBBBBBBLLLW....',
  '..TTBBBBBBBBTTLLW.....',
  '..tTWWWWWWWWWTLL......',
  '...WWWWWWWWWWWW.......',
  '......................',
  '......................',
  '......................',
] as const;
/** The same, nose pushed forward a pixel. */
const NOSE_UP_B = ['..................WWN.', ...NOSE_UP.slice(1)] as const;
const LEGS_STAND = ['...WW.WW...WW.WW......', '...WW.WW...WW.WW......', '...Ww.Ww...Ww.Ww......'] as const;
const LEGS_A = ['...WW..WW..WW..WW.....', '..WW....WW.WW...WW....', '..Ww.....w.w.....Ww...'] as const;
const LEGS_B = ['....WWW.....WWW.......', '....WWW.....WWW.......', '....w.w.....w.w.......'] as const;

/** A 13-row frame: the top over the given legs (in the bottom three rows). */
function withLegs(top: readonly string[], legs: readonly string[]): string[] {
  return top.map((row, y) => {
    const under = legs[y - (top.length - legs.length)];
    return under ? [...row].map((ch, x) => (ch === '.' ? under[x] : ch)).join('') : row;
  });
}

/** Body frames without the tail; the tail is drawn separately so it can wag. */
const BODY = {
  stand: [
    '................TTT...',
    '...............TTTTT..',
    '...............TTTEWW.',
    '..............TTTTWWWN',
    '...BBBBBBBBBB.TLLTWWW.',
    '..TBBBBBBBBBBBLLLTWw..',
    '..TBBBBBBBBBBBLLLW....',
    '..TTBBBBBBBBTTLLW.....',
    '..tTWWWWWWWWWTLL......',
    '...WWWWWWWWWWWW.......',
    '...WW.WW...WW.WW......',
    '...WW.WW...WW.WW......',
    '...Ww.Ww...Ww.Ww......',
  ],
  walkA: [
    '................TTT...',
    '...............TTTTT..',
    '...............TTTEWW.',
    '..............TTTTWWWN',
    '...BBBBBBBBBB.TLLTWWW.',
    '..TBBBBBBBBBBBLLLTWw..',
    '..TBBBBBBBBBBBLLLW....',
    '..TTBBBBBBBBTTLLW.....',
    '..tTWWWWWWWWWTLL......',
    '...WWWWWWWWWWWW.......',
    '...WW..WW..WW..WW.....',
    '..WW....WW.WW...WW....',
    '..Ww.....w.w.....Ww...',
  ],
  walkB: [
    '................TTT...',
    '...............TTTTT..',
    '...............TTTEWW.',
    '..............TTTTWWWN',
    '...BBBBBBBBBB.TLLTWWW.',
    '..TBBBBBBBBBBBLLLTWw..',
    '..TBBBBBBBBBBBLLLW....',
    '..TTBBBBBBBBTTLLW.....',
    '..tTWWWWWWWWWTLL......',
    '...WWWWWWWWWWWW.......',
    '....WWW.....WWW.......',
    '....WWW.....WWW.......',
    '....w.w.....w.w.......',
  ],
  sniff: withLegs(NOSE_DOWN, LEGS_STAND),
  sniffB: withLegs(NOSE_DOWN_B, LEGS_STAND),
  /** Following a scent trail: nose down, on the move. */
  trackA: withLegs(NOSE_DOWN, LEGS_A),
  trackB: withLegs(NOSE_DOWN_B, LEGS_B),
  sniffAir: withLegs(NOSE_UP, LEGS_STAND),
  sniffAirB: withLegs(NOSE_UP_B, LEGS_STAND),
  sit: [
    '.............TTT......',
    '............TTTTT.....',
    '............TTTEWW....',
    '...........TTTTWWWN...',
    '...........TLLTWWP....',
    '......BBBBBLLLTW......',
    '.....BBBBBBLLLW.......',
    '....TBBBBBBTLLW.......',
    '...TTBBBBBTTWW........',
    '...tTTBBBTTWWW........',
    '..tTTTTTTTWWWW........',
    '..WWWWWWWWW.WW........',
    '.wWWWWWWw...Ww........',
  ],
  lie: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '.............TTT......',
    '...BBBBBBBB.TTTTT.....',
    '..TBBBBBBBBBTTTtWW....',
    '.tTBBBBBBBBBLLTWWWN...',
    '.tTTWWWWWWWLLLWWW.....',
    '..TTWWWWWWWLLWW.......',
    '.wWWWWWWWWWWWWWw......',
  ],
} as const;

/** Tails, attached at their bottom-right pixel. */
const TAIL = {
  up: ['W..', 'WT.', '.T.', '.T.', '.TT'],
  wag: ['...', 'W..', '.T.', '.TT', '..T'],
  low: ['....', '....', '....', 'W...', '.TTT'],
  lowWag: ['....', '....', '....', '....', 'WTTT'],
} as const;

export type Pose = keyof typeof BODY;
export type TailPose = keyof typeof TAIL;

/** Where each pose's tail attaches (its bottom-right pixel), in body grid coordinates. */
const TAIL_AT: Record<Pose, [number, number]> = {
  stand: [2, 5],
  walkA: [2, 5],
  walkB: [2, 5],
  sniff: [2, 4],
  sniffB: [2, 4],
  trackA: [2, 4],
  trackB: [2, 4],
  sniffAir: [2, 5],
  sniffAirB: [2, 5],
  sit: [3, 10],
  lie: [2, 11],
};

/** A grid of colours, transparent cells null. */
type Pixels = (string | null)[][];

function compose(pose: Pose, tail: TailPose): Pixels {
  const body = BODY[pose];
  const tg = TAIL[tail];
  const pad = 4; // room on the left/top for the tail
  const w = body[0].length + pad + 2;
  const h = body.length + pad + 2;
  const px: Pixels = Array.from({ length: h }, () => Array<string | null>(w).fill(null));
  const put = (x: number, y: number, ch: string) => {
    if (ch !== '.' && x >= 0 && y >= 0 && x < w && y < h) px[y][x] = PALETTE[ch] ?? null;
  };
  const [ax, ay] = TAIL_AT[pose];
  const tw = tg[0].length;
  tg.forEach((row, y) => [...row].forEach((ch, x) => put(x + pad + 1 + ax - (tw - 1), y + pad + 1 + ay - (tg.length - 1), ch)));
  body.forEach((row, y) => [...row].forEach((ch, x) => put(x + pad + 1, y + pad + 1, ch)));
  return px;
}

function outline(px: Pixels): Pixels {
  const h = px.length;
  const w = px[0].length;
  const out = px.map((r) => [...r]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[y][x]) continue;
      const n = [px[y - 1]?.[x], px[y + 1]?.[x], px[y][x - 1], px[y][x + 1]];
      if (n.some(Boolean)) out[y][x] = OUTLINE;
    }
  }
  return out;
}

function toCanvas(px: Pixels, flip: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = px[0].length;
  c.height = px.length;
  const g = c.getContext('2d')!;
  px.forEach((row, y) =>
    row.forEach((col, x) => {
      if (!col) return;
      g.fillStyle = col;
      g.fillRect(flip ? c.width - 1 - x : x, y, 1, 1);
    }),
  );
  return c;
}

const cache = new Map<string, HTMLCanvasElement>();

/** A frame of Nana, facing right (dir 1) or left (dir -1). Bottom row = her paws. */
export function nanaFrame(pose: Pose, tail: TailPose, dir: 1 | -1): HTMLCanvasElement {
  const key = `${pose}/${tail}/${dir}`;
  let c = cache.get(key);
  if (!c) {
    c = toCanvas(outline(compose(pose, tail)), dir < 0);
    cache.set(key, c);
  }
  return c;
}

/** Nana's paw prints (the slogan's 🐾), in pixel art so they look the same on every system. */
const PAWS = [
  '........G.G.',
  '.......G...G',
  '........GGG.',
  '........GGG.',
  '............',
  '.G.G........',
  'G...G.......',
  '.GGG........',
  '.GGG........',
];

export function pawPrints(): string {
  const c = document.createElement('canvas');
  c.width = PAWS[0].length;
  c.height = PAWS.length;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffcd75';
  PAWS.forEach((row, y) => [...row].forEach((ch, x) => ch === 'G' && g.fillRect(x, y, 1, 1)));
  return c.toDataURL();
}

/** Little floating icons: a heart, sleep "z"s, a "!", a "?" and a "!!" when she barks. */
const ICONS = {
  heart: ['.HH.HH.', 'HHHHHHH', 'HHHHHHH', '.HHHHH.', '..HHH..', '...H...'],
  z: ['KKKK', '..K.', '.K..', 'KKKK'],
  bang: ['Z', 'Z', 'Z', '.', 'Z'],
  what: ['ZZZ', '..Z', '.ZZ', '...', '.Z.'],
  alarm: ['Z.Z', 'Z.Z', 'Z.Z', '...', 'Z.Z'],
  scent: ['.SS..', 'S..S.', '...S.', '..S..', '.S...'],
} as const;

export type Icon = keyof typeof ICONS;

export function iconFrame(icon: Icon): HTMLCanvasElement {
  const key = `icon/${icon}`;
  let c = cache.get(key);
  if (!c) {
    const grid = ICONS[icon];
    const px: Pixels = [Array(grid[0].length + 2).fill(null)];
    for (const row of grid) px.push([null, ...[...row].map((ch) => (ch === '.' ? null : PALETTE[ch])), null]);
    px.push(Array(grid[0].length + 2).fill(null));
    // The sleepy "z" and the faint whiff of scent read better without an outline.
    c = toCanvas(icon === 'z' || icon === 'scent' ? px : outline(px), false);
    cache.set(key, c);
  }
  return c;
}

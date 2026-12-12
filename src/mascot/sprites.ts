// Nana, the beagle: pixel-art frames drawn from character grids (made by
// tools/make-nana.py, in frames.ts). Facing right; '.' is transparent. A dark
// outline is added automatically around every filled pixel, which keeps her
// readable on any background.

import { FRAME_HEIGHT, FRAME_WIDTH, FRAMES, TAIL_AT, TAILS } from './frames';

const PALETTE: Record<string, string> = {
  W: '#f4efe6', // white coat
  w: '#d8cfc2', // white in shade
  f: '#a99f92', // far legs, in the shadow of her body
  F: '#c2b8aa',
  T: '#c8803c', // tan
  t: '#9a5a26', // tan in shade
  B: '#2b2433', // black saddle
  b: '#463a52', // its sheen
  L: '#8a4a1e', // ear
  l: '#6a3414', // ear in shade
  E: '#1a1c2c', // eye
  e: '#ffffff', // its glint
  N: '#1a1c2c', // nose
  n: '#5a5468', // its shine
  M: '#5a2e1c', // mouth, closed eyes
  P: '#e85a6a', // tongue
  O: '#2a1a14', // an inner outline
  H: '#e43b44', // heart
  Z: '#ffffff', // "!" and "?"
  K: '#1a1c2c', // sleep "z"
  S: '#e8eef6', // a whiff of scent
};
const OUTLINE = '#2a1a14';

export type Pose = keyof typeof FRAMES;
export type TailPose = keyof typeof TAILS;

/** A grid of colours, transparent cells null. */
type Pixels = (string | null)[][];

function compose(pose: Pose, tail: TailPose): Pixels {
  const body = FRAMES[pose];
  const tg = TAILS[tail];
  const pad = 9; // room on the left/top for the tail
  const w = FRAME_WIDTH + pad + 2;
  const h = FRAME_HEIGHT + pad + 2;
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

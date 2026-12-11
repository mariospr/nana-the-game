import type { Material } from '../parts/registry';

/** Texture resolution: texels per block. Also the board's internal render resolution. */
export const TEXELS = 16;

type Painter = (px: (x: number, y: number, rgb: RGB) => void, rnd: () => number) => void;
type RGB = [number, number, number];

/** Small deterministic PRNG so textures look identical on every start. */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade([r, g, b]: RGB, k: number): RGB {
  return [r * k, g * k, b * k];
}

/** Picks one of a few tones of a base colour: the chunky noise that gives the blocky look. */
function noisy(base: RGB, rnd: () => number, spread = 0.12): RGB {
  const steps = [1 - spread, 1 - spread / 2, 1, 1, 1 + spread / 2];
  return shade(base, steps[Math.floor(rnd() * steps.length)]);
}

const PAINTERS: Record<Material, Painter> = {
  stone(px, rnd) {
    const base: RGB = [128, 128, 136];
    for (let y = 0; y < TEXELS; y++) for (let x = 0; x < TEXELS; x++) px(x, y, noisy(base, rnd, 0.16));
    // A few darker cracks
    for (let i = 0; i < 3; i++) {
      let x = Math.floor(rnd() * TEXELS);
      let y = Math.floor(rnd() * TEXELS);
      for (let n = 0; n < 4; n++) {
        px(x, y, shade(base, 0.65));
        x = (x + (rnd() < 0.5 ? 1 : 0)) % TEXELS;
        y = (y + 1) % TEXELS;
      }
    }
  },
  wood(px, rnd) {
    // Crate: framed planks
    const base: RGB = [176, 128, 72];
    for (let y = 0; y < TEXELS; y++) {
      for (let x = 0; x < TEXELS; x++) {
        const frame = x < 2 || y < 2 || x > TEXELS - 3 || y > TEXELS - 3;
        const seam = y % 4 === 3;
        px(x, y, frame ? noisy(shade(base, 0.72), rnd, 0.08) : seam ? shade(base, 0.8) : noisy(base, rnd, 0.08));
      }
    }
  },
  plank(px, rnd) {
    const base: RGB = [196, 150, 90];
    for (let y = 0; y < TEXELS; y++) {
      const row = shade(base, y % 8 === 7 ? 0.78 : 1);
      for (let x = 0; x < TEXELS; x++) px(x, y, rnd() < 0.15 ? shade(row, 0.9) : row);
    }
  },
  rubber(px, rnd) {
    const base: RGB = [220, 60, 60];
    for (let y = 0; y < TEXELS; y++) for (let x = 0; x < TEXELS; x++) px(x, y, noisy(base, rnd, 0.06));
  },
  basket(px, rnd) {
    const base: RGB = [232, 128, 40];
    for (let y = 0; y < TEXELS; y++) {
      for (let x = 0; x < TEXELS; x++) {
        const line = x === 7 || y === 7;
        px(x, y, line ? [60, 36, 20] : noisy(base, rnd, 0.06));
      }
    }
  },
  bowling(px, rnd) {
    const base: RGB = [44, 48, 92];
    for (let y = 0; y < TEXELS; y++) for (let x = 0; x < TEXELS; x++) px(x, y, rnd() < 0.08 ? [90, 100, 170] : base);
  },
  steel(px, rnd) {
    const base: RGB = [176, 184, 196];
    for (let y = 0; y < TEXELS; y++) {
      for (let x = 0; x < TEXELS; x++) {
        const rivet = (x === 2 || x === 13) && (y === 2 || y === 13);
        px(x, y, rivet ? shade(base, 0.6) : noisy(base, rnd, 0.05));
      }
    }
  },
};

/** Average colour per material, used for outlines. */
export const OUTLINE: Record<Material, string> = {
  stone: '#3c3c44',
  wood: '#4a2e14',
  plank: '#5a3a18',
  rubber: '#5a1010',
  basket: '#5a2a08',
  bowling: '#0c0e24',
  steel: '#44484e',
};

/**
 * Builds one tiling pattern per material. Each pattern maps 16 texels to one
 * block, so it must be used while the context is in block units.
 */
export function buildPatterns(ctx: CanvasRenderingContext2D): Record<Material, CanvasPattern> {
  const out = {} as Record<Material, CanvasPattern>;
  let seed = 1;
  for (const [material, paint] of Object.entries(PAINTERS) as [Material, Painter][]) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = TEXELS;
    const tctx = tile.getContext('2d')!;
    const img = tctx.createImageData(TEXELS, TEXELS);
    paint(
      (x, y, [r, g, b]) => {
        const i = (y * TEXELS + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      },
      mulberry32(seed++ * 7919),
    );
    tctx.putImageData(img, 0, 0);
    const pattern = ctx.createPattern(tile, 'repeat')!;
    pattern.setTransform(new DOMMatrix().scale(1 / TEXELS));
    out[material] = pattern;
  }
  return out;
}

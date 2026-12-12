// Difficulty probe: how easily does a puzzle fall to random tries?
//
//   npx vitest run -c tools/vitest.lab.config.ts tools/probe.lab.ts
//
// For each level it reports:
// - redundant: parts or links of the known solution that it solves without
//   (then the puzzle is easier than it looks: trim the solution or the puzzle);
// - random: how many of TRIES random placements of the bin's parts (random
//   subsets, positions, sizes, angles, and random links between free ports)
//   solve it, and the fewest parts any of them used. A puzzle that random
//   tries solve, or solve with fewer parts than the intended solution, has a
//   shortcut worth closing.
//
// Environment: CHAPTER=src/levels/chapterN.ts, LEVEL=<id>, TRIES (default 300), SEED,
// SHOW=1 to print the random solutions found.
declare const process: { env: Record<string, string | undefined> };

import { it } from 'vitest';
import { findPort } from '../src/core/links';
import type { LinkDesc, LinkKind, PartDesc } from '../src/core/scene';
import { runLevel } from '../src/levels/check';
import { CHAPTERS } from '../src/levels/index';
import type { Chapter, Level } from '../src/levels/types';
import { withPlayerParts } from '../src/levels/types';
import { getPart } from '../src/parts/registry';
import { LINK_ENDS } from '../src/core/links';

async function levels(): Promise<Level[]> {
  let chapters: Chapter[] = CHAPTERS;
  if (process.env.CHAPTER) {
    const mod = (await import(/* @vite-ignore */ `../${process.env.CHAPTER}`)) as Record<string, unknown>;
    chapters = Object.values(mod).filter((v): v is Chapter => !!v && typeof v === 'object' && 'levels' in v);
  }
  const all = chapters.flatMap((c) => c.levels);
  return process.env.LEVEL ? all.filter((l) => l.id === process.env.LEVEL) : all;
}

/** A small seeded random generator, so a probe can be repeated. */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 0x100000000;
  };
}

const solves = (level: Level, parts: PartDesc[], links: LinkDesc[]) => {
  const r = runLevel(level, parts, links);
  return r.solved && r.invalid.length === 0;
};

/** Parts and links of the solution that it still solves without. */
function redundant(level: Level): string[] {
  const parts = level.solution.parts;
  const links = level.solution.links ?? [];
  const out: string[] = [];
  for (const p of parts) {
    const keep = parts.filter((q) => q !== p);
    const keepLinks = links.filter((l) => l.a.part !== p.id && l.b.part !== p.id && !(l.via ?? []).includes(p.id));
    if (solves(level, keep, keepLinks)) out.push(`${p.id} (${p.type})`);
  }
  for (const l of links) {
    if (solves(level, parts, links.filter((m) => m !== l))) out.push(`${l.id} (${l.kind})`);
  }
  return out;
}

function randomPart(type: string, id: string, rand: () => number): PartDesc {
  const def = getPart(type);
  const grid = (v: number) => Math.round(v * 4) / 4;
  const d: PartDesc = { id, type, x: grid(1.5 + rand() * 37), y: grid(1.5 + rand() * 21) };
  if (def.resize?.w) {
    const [lo, hi] = def.resize.w;
    d.w = Math.round((lo + rand() * (Math.min(hi, lo + 12) - lo)) * 2) / 2;
  }
  if (def.resize?.h && rand() < 0.3) {
    const [lo, hi] = def.resize.h;
    d.h = Math.round((lo + rand() * (Math.min(hi, lo + 6) - lo)) * 2) / 2;
  }
  if (def.rotateStep) {
    const steps = Math.floor(90 / def.rotateStep);
    d.angle = Math.round((rand() * 2 - 1) * steps) * def.rotateStep;
  }
  if (def.flippable && rand() < 0.5) d.flip = true;
  return d;
}

/** Random links of the bin's kinds between free, compatible ports. */
function randomLinks(level: Level, parts: PartDesc[], rand: () => number): LinkDesc[] {
  const scene = withPlayerParts(level, parts, []);
  const used = new Set((scene.links ?? []).flatMap((l) => [`${l.a.part}:${l.a.port}`, `${l.b.part}:${l.b.port}`]));
  const ports = scene.parts.flatMap((p) => (getPart(p.type).ports?.(p) ?? []).map((port) => ({ part: p.id, port: port.name, kind: port.kind })));
  const links: LinkDesc[] = [];
  for (const [key, count] of Object.entries(level.bin)) {
    if (!key.startsWith('link.')) continue;
    const kind = key.slice(5) as LinkKind;
    const [ka, kb] = LINK_ENDS[kind];
    for (let i = 0; i < count && rand() < 0.7; i++) {
      const free = (k: string) => ports.filter((p) => p.kind === k && !used.has(`${p.part}:${p.port}`));
      const as = free(ka);
      const a = as[Math.floor(rand() * as.length)];
      if (!a) break;
      const bs = free(kb).filter((p) => p.part !== a.part);
      const b = bs[Math.floor(rand() * bs.length)];
      if (!b) break;
      used.add(`${a.part}:${a.port}`).add(`${b.part}:${b.port}`);
      const link: LinkDesc = { id: `rl${links.length}`, kind, a: { part: a.part, port: a.port }, b: { part: b.part, port: b.port } };
      if (findPort(scene, link.a) && findPort(scene, link.b)) links.push(link);
    }
  }
  return links;
}

function randomTries(level: Level, tries: number, rand: () => number): { solved: number; tried: number; fewest: string | null } {
  const pool = Object.entries(level.bin).flatMap(([type, n]) => (type.startsWith('link.') ? [] : Array<string>(Math.min(n, 4)).fill(type)));
  const intended = level.solution.parts.length + (level.solution.links?.length ?? 0);
  let solved = 0;
  let tried = 0;
  let best: { n: number; what: string } | null = null;
  for (let attempt = 0; tried < tries && attempt < tries * 20; attempt++) {
    // Mostly small machines: shortcuts are what we're after.
    const k = Math.min(pool.length, 1 + Math.floor(rand() * rand() * Math.max(1, Math.min(pool.length, intended + 1))));
    const picked = [...pool].sort(() => rand() - 0.5).slice(0, k);
    const parts = picked.map((type, i) => randomPart(type, `rp${i}`, rand));
    const links = rand() < 0.6 ? randomLinks(level, parts, rand) : [];
    const r = runLevel(level, parts, links);
    if (r.invalid.length) continue;
    tried++;
    if (r.solved) {
      solved++;
      if (process.env.SHOW) console.log(`  random solution: ${JSON.stringify({ parts, links })}`);
      const n = parts.length + links.length;
      if (!best || n < best.n) best = { n, what: [...parts.map((p) => p.type), ...links.map((l) => l.kind)].join(' + ') };
    }
  }
  return { solved, tried, fewest: best ? `${best.n} (${best.what})` : null };
}

it('difficulty probe', async () => {
  const tries = Number(process.env.TRIES ?? 300);
  const rand = rng(Number(process.env.SEED ?? 1));
  for (const level of await levels()) {
    const intended = level.solution.parts.length + (level.solution.links?.length ?? 0);
    const kinds = new Set([...level.solution.parts.map((p) => p.type), ...(level.solution.links ?? []).map((l) => `link.${l.kind}`)]);
    const red = redundant(level);
    const r = randomTries(level, tries, rand);
    console.log(
      `PROBE ${level.id}: solution ${intended} pieces, ${kinds.size} kinds | redundant: ${red.length ? red.join(', ') : 'none'} | random: ${r.solved}/${r.tried}${r.fewest ? `, fewest ${r.fewest}` : ''}`,
    );
  }
}, 3_600_000);

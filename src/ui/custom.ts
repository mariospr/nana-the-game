import { frame, H, W } from '../levels/build';
import { t } from '../i18n';
import type { Level } from '../levels/types';
import { hasPart } from '../parts/registry';

const KEY = 'nana.custom.v1';

/** A puzzle made in the level editor. */
export interface CustomLevel extends Level {
  /** Solved at least once in a test run (its solution is then known). */
  verified?: boolean;
  /** Last change, in ms since the epoch. */
  updated: number;
}

export function loadCustomLevels(): CustomLevel[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((l): l is CustomLevel => validateLevel(l) === null) : [];
  } catch {
    return [];
  }
}

function saveAll(levels: CustomLevel[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(levels));
  } catch {
    // Not fatal: the level just won't survive a restart.
  }
}

export function saveCustomLevel(level: CustomLevel): void {
  const all = loadCustomLevels();
  const i = all.findIndex((l) => l.id === level.id);
  level.updated = Date.now();
  if (i >= 0) all[i] = level;
  else all.push(level);
  saveAll(all);
}

export function deleteCustomLevel(id: string): void {
  saveAll(loadCustomLevels().filter((l) => l.id !== id));
}

function newId(): string {
  return `custom-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** An empty puzzle: just the floor and walls. */
export function newCustomLevel(): CustomLevel {
  return {
    id: newId(),
    title: t('My machine'),
    goal: t('Describe what the machine must do.'),
    hint: '',
    scene: { width: W, height: H, parts: frame() },
    bin: {},
    goals: [],
    solution: { parts: [] },
    updated: Date.now(),
  };
}

/** Why a value isn't a usable level, or null if it is. */
export function validateLevel(v: unknown): string | null {
  if (!v || typeof v !== 'object') return 'Not a level.';
  const l = v as Partial<Level>;
  if (typeof l.id !== 'string' || typeof l.title !== 'string' || typeof l.goal !== 'string') return 'Missing id, title or goal.';
  if (!l.scene || !Array.isArray(l.scene.parts) || typeof l.scene.width !== 'number' || typeof l.scene.height !== 'number') return 'Missing board.';
  if (l.scene.width !== W || l.scene.height !== H) return `The board must be ${W}×${H}.`;
  for (const p of l.scene.parts) {
    if (!p || typeof p.id !== 'string' || typeof p.type !== 'string' || typeof p.x !== 'number' || typeof p.y !== 'number') return 'A part is malformed.';
    if (!hasPart(p.type)) return `Unknown part type "${p.type}".`;
  }
  if (!l.bin || typeof l.bin !== 'object') return 'Missing bin.';
  if (!Array.isArray(l.goals)) return 'Missing goals.';
  if (!l.solution || !Array.isArray(l.solution.parts)) return 'Missing solution.';
  return null;
}

/** Parses a pasted level. Gives it a fresh id so it never replaces another one. */
export function importLevel(text: string): CustomLevel | string {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return 'That is not valid JSON.';
  }
  const problem = validateLevel(v);
  if (problem) return problem;
  return { ...(v as Level), id: newId(), updated: Date.now() };
}

export function exportLevel(level: CustomLevel): string {
  const { updated: _u, verified: _v, ...rest } = level;
  return JSON.stringify(rest, null, 2);
}

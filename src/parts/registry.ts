import { BASIC_PARTS } from './basic';
import { GADGET_PARTS } from './gadgets';
import { MECHANICAL_PARTS } from './mechanical';
import type { PartDef } from './types';

export type { BodyTag, Material, PartDef } from './types';

const PARTS: PartDef[] = [...BASIC_PARTS, ...MECHANICAL_PARTS, ...GADGET_PARTS];

const REGISTRY = new Map(PARTS.map((p) => [p.type, p]));

export function getPart(type: string): PartDef {
  const def = REGISTRY.get(type);
  if (!def) throw new Error(`Unknown part type: ${type}`);
  return def;
}

export function hasPart(type: string): boolean {
  return REGISTRY.has(type);
}

export function allParts(): readonly PartDef[] {
  return PARTS;
}

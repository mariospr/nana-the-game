import type { Simulation } from './sim';

/**
 * Works out which parts are powered. Electricity has no physics: every step,
 * starting from nothing, sockets go live on parts that supply power (outlets,
 * spinning generators, switched-on switches whose own plug is powered) and
 * a part is powered when its plug is wired to a live socket. Repeats until
 * nothing changes, so chains of switches work.
 */
export function solvePower(sim: Simulation): Set<string> {
  const wires: { plug: string; socket: string }[] = [];
  for (const link of sim.links.values()) {
    if (link.desc.kind !== 'wire' || link.cut) continue;
    const aIsPlug = link.a.port.kind === 'plug';
    wires.push({ plug: aIsPlug ? link.a.part.desc.id : link.b.part.desc.id, socket: aIsPlug ? link.b.part.desc.id : link.a.part.desc.id });
  }
  const powered = new Set<string>();
  const live = new Set<string>();
  for (let round = 0; round <= sim.parts.size; round++) {
    let changed = false;
    for (const part of sim.parts.values()) {
      const supplies = part.def.supplies;
      if (!supplies || live.has(part.desc.id)) continue;
      if (supplies(part, powered.has(part.desc.id), sim)) {
        live.add(part.desc.id);
        changed = true;
      }
    }
    for (const w of wires) {
      if (live.has(w.socket) && !powered.has(w.plug)) {
        powered.add(w.plug);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return powered;
}

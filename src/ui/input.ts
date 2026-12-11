import { sfx } from '../audio/sound';
import type { Zone } from '../core/goals';
import { distToLink, LINK_ENDS } from '../core/links';
import type { LinkKind, PortRef } from '../core/scene';
import { partAt } from '../editor/geometry';
import { GRID, snap, type EditorModel } from '../editor/model';
import { getPart } from '../parts/registry';
import { angleOf, partToWorld, sizeOf } from '../parts/types';
import type { Handle, PortMarker } from '../render/painter';
import type { Renderer } from '../render/renderer';

type Axis = 'w' | 'h';

interface ResizeHandle extends Handle {
  axis: Axis;
}

type Drag =
  | { kind: 'none' }
  /** A part from the bin that hasn't entered the board yet. */
  | { kind: 'pending'; type: string }
  | { kind: 'move'; id: string; dx: number; dy: number; isNew: boolean; moved: boolean }
  | { kind: 'resize'; id: string; axis: Axis; ax: number; ay: number; ux: number; uy: number }
  | { kind: 'zone-move'; zone: Zone; dx: number; dy: number }
  | { kind: 'zone-size'; zone: Zone };

/** Level editor: goal zones that can be dragged and resized on the board. */
export interface ZoneHost {
  zones(): Zone[];
  changed(): void;
}

/** Smallest goal zone, in blocks. */
const MIN_ZONE = 0.5;

/** Handle grab radius, in blocks. */
const HANDLE_RADIUS = 0.45;
/** How close a click must be to a port or a link to pick it, in blocks. */
const PORT_RADIUS = 0.6;
const LINK_PICK = 0.3;

interface LinkTool {
  kind: LinkKind;
  from: PortRef | null;
  via: string[];
}

interface PortTarget extends PortMarker {
  ref: PortRef;
  pulley: boolean;
}

/**
 * Pointer and keyboard editing of the board: drag to move, drag handles to
 * resize, keys and wheel to rotate/flip/delete, drag from the bin to add.
 */
export class BoardInput {
  private drag: Drag = { kind: 'none' };
  private tool: LinkTool | null = null;
  private pointer = { x: 0, y: 0 };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly renderer: Renderer,
    private readonly model: () => EditorModel,
    private readonly enabled: () => boolean,
    /** Element where dropping a part removes it (the bin). */
    private readonly dropTarget: () => HTMLElement,
    /** Called when the link tool's state changes (for the help text). */
    private readonly toolChanged: () => void = () => {},
    /** Level editor only: editable goal zones. */
    private readonly zoneHost?: ZoneHost,
  ) {
    canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    canvas.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    canvas.addEventListener('pointermove', (e) => this.updateCursor(e));
  }

  /** Resize handles of the selected part, in board coordinates. */
  handles(): ResizeHandle[] {
    const m = this.model();
    const id = m.selected;
    const p = id ? m.part(id) : undefined;
    if (!p || !m.canEdit(p.id)) return [];
    const def = getPart(p.type);
    const { w, h } = sizeOf(def, p);
    const out: ResizeHandle[] = [];
    if (def.resize?.w) out.push({ ...partToWorld({ ...p, flip: false }, { x: w / 2, y: 0 }), axis: 'w' });
    if (def.resize?.h) out.push({ ...partToWorld({ ...p, flip: false }, { x: 0, y: h / 2 }), axis: 'h' });
    return out;
  }

  /** Resize handles of goal zones (top-right corners), in the level editor. */
  zoneHandles(): Handle[] {
    return (this.zoneHost?.zones() ?? []).map((z) => ({ x: z.x + z.w, y: z.y + z.h }));
  }

  /** The connector tool in use, if any. */
  get linkTool(): Readonly<LinkTool> | null {
    return this.tool;
  }

  /** Picks the rope, belt or wire tool: next clicks choose what to join. */
  startLink(kind: LinkKind): void {
    if (!this.enabled()) return;
    this.tool = { kind, from: null, via: [] };
    this.model().select(null);
    this.canvas.focus();
    this.toolChanged();
  }

  cancelLink(): void {
    this.tool = null;
    this.toolChanged();
  }

  /** Ports relevant to the current tool, and whether each can be clicked now. */
  portMarkers(): PortTarget[] {
    const t = this.tool;
    if (!t) return [];
    const m = this.model();
    const [ka, kb] = LINK_ENDS[t.kind];
    const out: PortTarget[] = [];
    for (const part of m.sim.parts.values()) {
      for (const port of part.def.ports?.(part.desc) ?? []) {
        const pulley = t.kind === 'rope' && port.kind === 'pulley';
        if (!pulley && port.kind !== ka && port.kind !== kb) continue;
        const ref = { part: part.desc.id, port: port.name };
        let active: boolean;
        if (pulley) active = !!t.from && !t.via.includes(ref.part) && t.from.part !== ref.part;
        else if (!t.from) active = !m.portInUse(ref) && (t.kind !== 'belt' || port.joint !== undefined);
        else active = m.canLink(t.kind, t.from, ref);
        const w = partToWorld(part.desc, port);
        out.push({ ref, x: w.x, y: w.y, kind: port.kind, active, pulley });
      }
    }
    return out;
  }

  /** The link being made, from its first port over its pulleys to the pointer. */
  pendingPath(): { x: number; y: number }[] {
    const t = this.tool;
    if (!t?.from) return [];
    const markers = this.portMarkers();
    const at = (ref: PortRef) => markers.find((mk) => mk.ref.part === ref.part && mk.ref.port === ref.port);
    const start = at(t.from);
    if (!start) return [];
    const via = t.via.map((id) => markers.find((mk) => mk.ref.part === id && mk.pulley)).filter((mk) => !!mk);
    return [start, ...via, this.pointer];
  }

  private linkClick(b: { x: number; y: number }): void {
    const t = this.tool!;
    const m = this.model();
    const hit = this.portMarkers()
      .filter((mk) => mk.active)
      .map((mk) => ({ mk, d: Math.hypot(mk.x - b.x, mk.y - b.y) }))
      .filter((c) => c.d < PORT_RADIUS)
      .sort((p, q) => p.d - q.d)[0]?.mk;
    if (!hit) return;
    if (!t.from) {
      t.from = hit.ref;
      sfx.pick();
    } else if (hit.pulley) {
      t.via.push(hit.ref.part);
      sfx.pick();
    } else {
      m.checkpoint();
      if (m.addLink(t.kind, t.from, hit.ref, t.via)) {
        this.tool = null;
        sfx.link();
      } else {
        m.cancelCheckpoint();
        sfx.denied();
      }
    }
    this.toolChanged();
  }

  /** Starts dragging a new part out of the bin. */
  startNew(type: string, e: PointerEvent): void {
    if (!this.enabled()) return;
    this.model().checkpoint();
    this.drag = { kind: 'pending', type };
    this.onPointerMove(e);
  }

  /** Keyboard alternative to dragging from the bin: drop the part mid-board. */
  addAtCentre(type: string): void {
    if (!this.enabled()) return;
    const m = this.model();
    m.checkpoint();
    if (!m.add(type, m.scene.width / 2, m.scene.height / 2)) m.cancelCheckpoint();
    else sfx.place();
    this.canvas.focus();
  }

  onKey(e: KeyboardEvent): boolean {
    if (!this.enabled()) return false;
    const m = this.model();
    if (this.tool) {
      if (e.key === 'Escape') {
        this.cancelLink();
        return true;
      }
      return false;
    }
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') {
      if (e.shiftKey) m.redo();
      else m.undo();
      return true;
    }
    if (ctrl && e.key.toLowerCase() === 'y') {
      m.redo();
      return true;
    }
    if (e.key === 'Tab') {
      this.cycleSelection(e.shiftKey ? -1 : 1);
      return true;
    }
    const id = m.selected;
    if (!id || !m.canEdit(id)) return false;
    if (m.link(id)) {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        m.checkpoint();
        m.remove(id);
        sfx.remove();
        return true;
      }
      if (e.key === 'Escape') {
        m.select(null);
        return true;
      }
      return false;
    }
    const p = m.part(id)!;
    const step = e.shiftKey ? 1 : GRID;
    const act = (fn: () => void, sound: () => void = sfx.rotate) => {
      m.checkpoint();
      fn();
      sound();
      return true;
    };
    switch (e.key) {
      case 'r':
        return act(() => m.rotate(id, -1));
      case 'R':
        return act(() => m.rotate(id, 1));
      case 'f':
      case 'F':
        return act(() => m.flip(id));
      case 'Delete':
      case 'Backspace':
        return act(() => m.remove(id), sfx.remove);
      case 'Escape':
        m.select(null);
        return true;
      case 'ArrowLeft':
        return act(() => m.move(id, p.x - step, p.y));
      case 'ArrowRight':
        return act(() => m.move(id, p.x + step, p.y));
      case 'ArrowUp':
        return act(() => m.move(id, p.x, p.y + step));
      case 'ArrowDown':
        return act(() => m.move(id, p.x, p.y - step));
      case '+':
      case '=':
        return act(() => this.grow(id, 1));
      case '-':
        return act(() => this.grow(id, -1));
    }
    return false;
  }

  private grow(id: string, dir: 1 | -1): void {
    const m = this.model();
    const p = m.part(id)!;
    const def = getPart(p.type);
    const axis: Axis | null = def.resize?.w ? 'w' : def.resize?.h ? 'h' : null;
    if (axis) m.resize(id, axis, sizeOf(def, p)[axis] + dir * 0.5);
  }

  private cycleSelection(dir: 1 | -1): void {
    const m = this.model();
    const ids = m.scene.parts.filter((p) => m.canEdit(p.id)).map((p) => p.id);
    if (ids.length === 0) return;
    const i = m.selected ? ids.indexOf(m.selected) : -1;
    m.select(ids[(i + dir + ids.length) % ids.length]);
  }

  private onPointerDown(e: PointerEvent): void {
    if (!this.enabled()) return;
    if (this.tool && e.button === 2) {
      this.cancelLink();
      return;
    }
    if (e.button !== 0) return;
    this.canvas.focus();
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);
    if (this.tool) {
      this.linkClick(b);
      e.preventDefault();
      return;
    }

    const handle = this.handles().find((hd) => Math.hypot(hd.x - b.x, hd.y - b.y) < HANDLE_RADIUS);
    if (handle && m.selected) {
      const p = m.part(m.selected)!;
      const { w, h } = sizeOf(getPart(p.type), p);
      const a = angleOf(p);
      const [ux, uy] = handle.axis === 'w' ? [Math.cos(a), Math.sin(a)] : [-Math.sin(a), Math.cos(a)];
      const half = (handle.axis === 'w' ? w : h) / 2;
      m.checkpoint();
      this.drag = { kind: 'resize', id: p.id, axis: handle.axis, ax: p.x - ux * half, ay: p.y - uy * half, ux, uy };
      e.preventDefault();
      return;
    }

    const zones = this.zoneHost?.zones() ?? [];
    const corner = zones.find((z) => Math.hypot(z.x + z.w - b.x, z.y + z.h - b.y) < HANDLE_RADIUS);
    if (corner) {
      this.drag = { kind: 'zone-size', zone: corner };
      e.preventDefault();
      return;
    }

    const id = partAt(m.sim, b.x, b.y);
    const zone = zones.find((z) => b.x >= z.x && b.x <= z.x + z.w && b.y >= z.y && b.y <= z.y + z.h);
    if (zone && !id) {
      m.select(null);
      this.drag = { kind: 'zone-move', zone, dx: zone.x - b.x, dy: zone.y - b.y };
      e.preventDefault();
      return;
    }
    if (id && m.canEdit(id)) {
      const p = m.part(id)!;
      m.select(id);
      m.checkpoint();
      sfx.pick();
      this.drag = { kind: 'move', id, dx: p.x - b.x, dy: p.y - b.y, isNew: false, moved: false };
      e.preventDefault();
    } else {
      // Not on a part: maybe on a rope, belt or wire.
      const link = [...m.sim.links.values()]
        .filter((l) => m.canEdit(l.desc.id))
        .map((l) => ({ id: l.desc.id, d: distToLink(l, b.x, b.y) }))
        .sort((p, q) => p.d - q.d)[0];
      m.select(link && link.d < LINK_PICK ? link.id : null);
    }
  }

  private onPointerMove(e: PointerEvent): void {
    this.pointer = this.renderer.toBoard(e.clientX, e.clientY);
    const d = this.drag;
    if (d.kind === 'none') return;
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);
    switch (d.kind) {
      case 'pending': {
        if (!this.overBoard(b)) return;
        const id = m.add(d.type, b.x, b.y);
        this.drag = id ? { kind: 'move', id, dx: 0, dy: 0, isNew: true, moved: true } : { kind: 'none' };
        if (id) sfx.pick();
        return;
      }
      case 'move': {
        const p = m.part(d.id);
        if (!p) return;
        const x = snap(b.x + d.dx);
        const y = snap(b.y + d.dy);
        if (x !== p.x || y !== p.y) {
          m.move(d.id, x, y);
          d.moved = true;
        }
        return;
      }
      case 'zone-move': {
        const s = m.scene;
        d.zone.x = Math.min(s.width - d.zone.w, Math.max(0, snap(b.x + d.dx)));
        d.zone.y = Math.min(s.height - d.zone.h, Math.max(0, snap(b.y + d.dy)));
        this.zoneHost?.changed();
        return;
      }
      case 'zone-size': {
        const s = m.scene;
        d.zone.w = Math.max(MIN_ZONE, Math.min(s.width - d.zone.x, snap(b.x - d.zone.x)));
        d.zone.h = Math.max(MIN_ZONE, Math.min(s.height - d.zone.y, snap(b.y - d.zone.y)));
        this.zoneHost?.changed();
        return;
      }
      case 'resize': {
        const along = (b.x - d.ax) * d.ux + (b.y - d.ay) * d.uy;
        const p = m.part(d.id)!;
        m.resize(d.id, d.axis, along);
        const size = sizeOf(getPart(p.type), m.part(d.id)!)[d.axis];
        m.reshape(d.id, { x: d.ax + (d.ux * size) / 2, y: d.ay + (d.uy * size) / 2 });
        return;
      }
    }
  }

  private onPointerUp(e: PointerEvent): void {
    const d = this.drag;
    this.drag = { kind: 'none' };
    const m = this.model();
    if (d.kind === 'pending') {
      m.cancelCheckpoint();
    } else if (d.kind === 'move') {
      const overBin = this.dropTarget().contains(document.elementFromPoint(e.clientX, e.clientY));
      if (overBin || (d.isNew && !this.overBoard(this.renderer.toBoard(e.clientX, e.clientY)))) {
        m.remove(d.id);
        sfx.remove();
      } else {
        if (!d.moved) m.cancelCheckpoint();
        sfx.place();
      }
    }
  }

  private onWheel(e: WheelEvent): void {
    if (!this.enabled()) return;
    const m = this.model();
    if (!m.selected || !m.canEdit(m.selected)) return;
    e.preventDefault();
    m.checkpoint();
    m.rotate(m.selected, e.deltaY > 0 ? -1 : 1);
    sfx.rotate();
  }

  private updateCursor(e: PointerEvent): void {
    if (this.drag.kind !== 'none') {
      this.canvas.style.cursor = this.drag.kind === 'resize' || this.drag.kind === 'zone-size' ? 'nwse-resize' : 'grabbing';
      return;
    }
    if (!this.enabled()) {
      this.canvas.style.cursor = 'default';
      return;
    }
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);
    if (this.tool) {
      const over = this.portMarkers().some((mk) => mk.active && Math.hypot(mk.x - b.x, mk.y - b.y) < PORT_RADIUS);
      this.canvas.style.cursor = over ? 'pointer' : 'crosshair';
      return;
    }
    if ([...this.handles(), ...this.zoneHandles()].some((hd) => Math.hypot(hd.x - b.x, hd.y - b.y) < HANDLE_RADIUS)) {
      this.canvas.style.cursor = 'ew-resize';
      return;
    }
    const id = partAt(m.sim, b.x, b.y);
    this.canvas.style.cursor = id ? (m.canEdit(id) ? 'grab' : 'not-allowed') : 'default';
  }

  private overBoard(b: { x: number; y: number }): boolean {
    const s = this.model().scene;
    return b.x >= 0 && b.y >= 0 && b.x <= s.width && b.y <= s.height;
  }
}

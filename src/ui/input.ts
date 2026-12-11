import { partAt } from '../editor/geometry';
import { GRID, snap, type EditorModel } from '../editor/model';
import { getPart } from '../parts/registry';
import { angleOf, partToWorld, sizeOf } from '../parts/types';
import type { Handle } from '../render/painter';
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
  | { kind: 'resize'; id: string; axis: Axis; ax: number; ay: number; ux: number; uy: number };

/** Handle grab radius, in blocks. */
const HANDLE_RADIUS = 0.45;

/**
 * Pointer and keyboard editing of the board: drag to move, drag handles to
 * resize, keys and wheel to rotate/flip/delete, drag from the bin to add.
 */
export class BoardInput {
  private drag: Drag = { kind: 'none' };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly renderer: Renderer,
    private readonly model: () => EditorModel,
    private readonly enabled: () => boolean,
    /** Element where dropping a part removes it (the bin). */
    private readonly dropTarget: () => HTMLElement,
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
    this.canvas.focus();
  }

  onKey(e: KeyboardEvent): boolean {
    if (!this.enabled()) return false;
    const m = this.model();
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
    const p = m.part(id)!;
    const step = e.shiftKey ? 1 : GRID;
    const act = (fn: () => void) => {
      m.checkpoint();
      fn();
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
        return act(() => m.remove(id));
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
    if (!this.enabled() || e.button !== 0) return;
    this.canvas.focus();
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);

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

    const id = partAt(m.sim, b.x, b.y);
    if (id && m.canEdit(id)) {
      const p = m.part(id)!;
      m.select(id);
      m.checkpoint();
      this.drag = { kind: 'move', id, dx: p.x - b.x, dy: p.y - b.y, isNew: false, moved: false };
      e.preventDefault();
    } else {
      m.select(null);
    }
  }

  private onPointerMove(e: PointerEvent): void {
    const d = this.drag;
    if (d.kind === 'none') return;
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);
    switch (d.kind) {
      case 'pending': {
        if (!this.overBoard(b)) return;
        const id = m.add(d.type, b.x, b.y);
        this.drag = id ? { kind: 'move', id, dx: 0, dy: 0, isNew: true, moved: true } : { kind: 'none' };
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
      if (overBin || (d.isNew && !this.overBoard(this.renderer.toBoard(e.clientX, e.clientY)))) m.remove(d.id);
      else if (!d.moved) m.cancelCheckpoint();
    }
  }

  private onWheel(e: WheelEvent): void {
    if (!this.enabled()) return;
    const m = this.model();
    if (!m.selected || !m.canEdit(m.selected)) return;
    e.preventDefault();
    m.checkpoint();
    m.rotate(m.selected, e.deltaY > 0 ? -1 : 1);
  }

  private updateCursor(e: PointerEvent): void {
    if (this.drag.kind !== 'none') {
      this.canvas.style.cursor = this.drag.kind === 'resize' ? 'ew-resize' : 'grabbing';
      return;
    }
    if (!this.enabled()) {
      this.canvas.style.cursor = 'default';
      return;
    }
    const m = this.model();
    const b = this.renderer.toBoard(e.clientX, e.clientY);
    if (this.handles().some((hd) => Math.hypot(hd.x - b.x, hd.y - b.y) < HANDLE_RADIUS)) {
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

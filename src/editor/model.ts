import { findPort, LINK_ENDS, linkBinKey } from '../core/links';
import { cloneScene, freshId, type LinkDesc, type LinkKind, type PartDesc, type PortRef, type SceneDesc } from '../core/scene';
import { Simulation } from '../core/sim';
import { getPart } from '../parts/registry';
import { findInvalidParts } from './geometry';

/** Positions snap to this grid, in blocks. */
export const GRID = 0.25;
/** Sizes snap to this step, in blocks. */
export const SIZE_STEP = 0.5;
const UNDO_LIMIT = 200;

export const snap = (v: number, step = GRID): number => Math.round(v / step) * step;

/** How many of each part the player may still place. Infinity means unlimited. */
export type Bin = Map<string, number>;

export interface EditorOptions {
  /** Level-editor mode: puzzle (fixed) parts can be edited too. */
  editFixed?: boolean;
}

interface Snapshot {
  scene: SceneDesc;
  bin: [string, number][];
}

/**
 * Everything the player can do to a board while it is not running. Every
 * change rebuilds the preview simulation and re-validates placement.
 */
export class EditorModel {
  scene: SceneDesc;
  bin: Bin;
  sim!: Simulation;
  invalid = new Set<string>();
  selected: string | null = null;
  private readonly undoStack: Snapshot[] = [];
  private readonly redoStack: Snapshot[] = [];
  private readonly listeners = new Set<() => void>();

  constructor(
    scene: SceneDesc,
    bin: Bin,
    readonly options: EditorOptions = {},
  ) {
    this.scene = cloneScene(scene);
    this.bin = new Map(bin);
    this.rebuild();
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  get isValid(): boolean {
    return this.invalid.size === 0;
  }

  part(id: string): PartDesc | undefined {
    return this.scene.parts.find((p) => p.id === id);
  }

  link(id: string): LinkDesc | undefined {
    return this.scene.links?.find((l) => l.id === id);
  }

  canEdit(id: string): boolean {
    const p = this.part(id) ?? this.link(id);
    return !!p && (!p.fixed || !!this.options.editFixed);
  }

  /** Whether a port already has a link attached. */
  portInUse(ref: PortRef): boolean {
    return (this.scene.links ?? []).some(
      (l) => (l.a.part === ref.part && l.a.port === ref.port) || (l.b.part === ref.part && l.b.port === ref.port),
    );
  }

  /**
   * Whether a link of this kind may join these two ports: right kinds of
   * port, different parts, both free, and one left in the bin.
   */
  canLink(kind: LinkKind, a: PortRef, b: PortRef): boolean {
    if (a.part === b.part || this.portInUse(a) || this.portInUse(b)) return false;
    if (!this.options.editFixed && this.remaining(linkBinKey(kind)) <= 0) return false;
    const pa = findPort(this.scene, a);
    const pb = findPort(this.scene, b);
    if (!pa || !pb) return false;
    if (kind === 'belt' && (pa.joint === undefined || pb.joint === undefined)) return false;
    const [ka, kb] = LINK_ENDS[kind];
    return (pa.kind === ka && pb.kind === kb) || (pa.kind === kb && pb.kind === ka);
  }

  /** Joins two ports with a rope, belt or wire from the bin. Returns its id. */
  addLink(kind: LinkKind, a: PortRef, b: PortRef, via: string[] = []): string | null {
    if (!this.canLink(kind, a, b)) return null;
    const id = freshId(this.scene, kind);
    const link: LinkDesc = { id, kind, a, b };
    if (kind === 'rope' && via.length) link.via = via;
    if (this.options.editFixed) link.fixed = true;
    (this.scene.links ??= []).push(link);
    this.takeFromBin(linkBinKey(kind));
    this.selected = id;
    this.rebuild();
    return id;
  }

  remaining(type: string): number {
    return this.bin.get(type) ?? 0;
  }

  /** Call once at the start of each user gesture (a drag, a key press) to make it undoable. */
  checkpoint(): void {
    this.undoStack.push(this.snapshot());
    if (this.undoStack.length > UNDO_LIMIT) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  /** Drops the last checkpoint, for a gesture that ended up changing nothing. */
  cancelCheckpoint(): void {
    this.undoStack.pop();
  }

  undo(): void {
    const s = this.undoStack.pop();
    if (!s) return;
    this.redoStack.push(this.snapshot());
    this.restore(s);
  }

  redo(): void {
    const s = this.redoStack.pop();
    if (!s) return;
    this.undoStack.push(this.snapshot());
    this.restore(s);
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  select(id: string | null): void {
    if (this.selected === id) return;
    this.selected = id;
    this.emit();
  }

  /** Takes one part out of the bin and puts it on the board. Returns its id. */
  add(type: string, x: number, y: number): string | null {
    if (!this.options.editFixed && this.remaining(type) <= 0) return null;
    const def = getPart(type);
    const id = freshId(this.scene, type.split('.')[0]);
    const desc: PartDesc = { id, type, x: snap(x), y: snap(y) };
    if (def.resize?.w) desc.w = def.size?.w;
    if (def.resize?.h) desc.h = def.size?.h;
    if (this.options.editFixed) desc.fixed = true;
    this.scene.parts.push(desc);
    this.takeFromBin(type);
    this.selected = id;
    this.rebuild();
    return id;
  }

  move(id: string, x: number, y: number): void {
    this.patch(id, { x: snap(x), y: snap(y) });
  }

  rotate(id: string, direction: 1 | -1): void {
    const p = this.part(id);
    const step = p && getPart(p.type).rotateStep;
    if (!p || !step) return;
    let a = (p.angle ?? 0) + direction * step;
    if (a > 180) a -= 360;
    if (a <= -180) a += 360;
    this.patch(id, { angle: a === 0 ? undefined : a });
  }

  flip(id: string): void {
    const p = this.part(id);
    if (!p || !getPart(p.type).flippable) return;
    this.patch(id, { flip: p.flip ? undefined : true, angle: p.angle ? -p.angle : undefined });
  }

  /** Sets one dimension, clamped to the part's allowed range. */
  resize(id: string, axis: 'w' | 'h', value: number): void {
    const p = this.part(id);
    const range = p && getPart(p.type).resize?.[axis];
    if (!p || !range) return;
    const v = Math.min(range[1], Math.max(range[0], snap(value, SIZE_STEP)));
    this.patch(id, { [axis]: v });
  }

  /** Sets position and size together (used by resize handles that keep one edge fixed). */
  reshape(id: string, patch: Partial<Pick<PartDesc, 'x' | 'y' | 'w' | 'h'>>): void {
    this.patch(id, patch);
  }

  toggleFixed(id: string): void {
    const p = this.part(id);
    if (!p || !this.options.editFixed) return;
    this.patch(id, { fixed: p.fixed ? undefined : true });
  }

  remove(id: string): void {
    const link = this.link(id);
    if (link) {
      if (!this.canEdit(id)) return;
      this.scene.links = this.scene.links!.filter((l) => l !== link);
      this.returnToBin(linkBinKey(link.kind));
      if (this.selected === id) this.selected = null;
      this.rebuild();
      return;
    }
    const i = this.scene.parts.findIndex((p) => p.id === id);
    if (i < 0 || !this.canEdit(id)) return;
    const [p] = this.scene.parts.splice(i, 1);
    // Links attached to the part go back to the bin with it.
    for (const l of this.scene.links ?? []) {
      if (l.a.part === id || l.b.part === id || l.via?.includes(id)) this.returnToBin(linkBinKey(l.kind));
    }
    this.scene.links = this.scene.links?.filter((l) => l.a.part !== id && l.b.part !== id && !l.via?.includes(id));
    this.returnToBin(p.type);
    if (this.selected === id) this.selected = null;
    this.rebuild();
  }

  /** Removes every part the player placed, returning them to the bin. */
  clearPlayerParts(): void {
    for (const l of [...(this.scene.links ?? [])]) if (!l.fixed) this.remove(l.id);
    for (const p of [...this.scene.parts]) if (!p.fixed) this.remove(p.id);
  }

  private patch(id: string, patch: Partial<PartDesc>): void {
    const p = this.part(id);
    if (!p || !this.canEdit(id)) return;
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) delete (p as unknown as Record<string, unknown>)[k];
      else (p as unknown as Record<string, unknown>)[k] = v;
    }
    this.rebuild();
  }

  private takeFromBin(type: string): void {
    if (this.options.editFixed) return;
    const n = this.remaining(type);
    if (Number.isFinite(n)) this.bin.set(type, n - 1);
  }

  private returnToBin(type: string): void {
    if (this.options.editFixed) return;
    const n = this.bin.get(type);
    if (n !== undefined && Number.isFinite(n)) this.bin.set(type, n + 1);
  }

  private snapshot(): Snapshot {
    return { scene: cloneScene(this.scene), bin: [...this.bin] };
  }

  private restore(s: Snapshot): void {
    this.scene = s.scene;
    this.bin = new Map(s.bin);
    if (this.selected && !this.part(this.selected)) this.selected = null;
    this.rebuild();
  }

  private rebuild(): void {
    this.sim = new Simulation(this.scene);
    this.invalid = findInvalidParts(this.sim);
    this.emit();
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}

import { GoalTracker, isMet, type Goal, type Zone } from '../core/goals';
import { LINK_NAMES, linkBinKey } from '../core/links';
import { cloneScene, type SceneDesc } from '../core/scene';
import { Simulation, STEP } from '../core/sim';
import { EditorModel, type Bin } from '../editor/model';
import { DEFAULT_TIME_LIMIT, puzzleScene, type Level } from '../levels/types';
import { getPart } from '../parts/registry';
import { CanvasRenderer } from '../render/canvas';
import type { Overlay } from '../render/painter';
import { PartsBin } from './bin';
import { h } from './dom';
import { BoardInput } from './input';
import { showModal, toast } from './modal';
import type { Attempt } from './storage';
import { loadAttempt, markSolved, saveAttempt } from './storage';
import { PuzzlePanel } from './editor-panel';
import { allParts } from '../parts/registry';

/** Never simulate more than this many steps per frame (avoids a spiral after a stall). */
const MAX_STEPS_PER_FRAME = 12;

export interface PlayOptions {
  /** Shown in the toolbar. */
  title: string;
  /** Free play: the starting board and bin. Ignored for puzzles. */
  scene?: SceneDesc;
  bin?: Bin;
  /** Puzzle mode. */
  level?: Level;
  /** Label like "1-3" shown before the title. */
  label?: string;
  onExit(): void;
  /** Go to the next puzzle (shown after solving, if given). */
  onNext?(): void;
  /** Called with the player's machine when it solves the puzzle. */
  onSolved?(machine: Attempt): void;
  /** Level editor: edit this level's puzzle parts, texts, bin and goals. */
  edit?: { onChange(): void; onTest(): void };
}

/** Everything placeable, unlimited: the level editor's bin. */
function everything(): Bin {
  return new Map([...allParts().map((p) => p.type), 'link.rope', 'link.belt', 'link.wire'].map((t) => [t, Infinity]));
}

/** The board the player starts with: for a puzzle, its parts plus the saved attempt. */
function startingPoint(o: PlayOptions): { scene: SceneDesc; bin: Bin } {
  if (o.edit && o.level) return { scene: puzzleScene(o.level), bin: everything() };
  if (!o.level) return { scene: o.scene!, bin: o.bin ?? new Map() };
  const scene = puzzleScene(o.level);
  const bin: Bin = new Map(Object.entries(o.level.bin));
  const attempt = loadAttempt(o.level.id);
  for (const p of attempt?.parts ?? []) {
    const left = bin.get(p.type) ?? 0;
    if (left <= 0) continue; // the level changed since this was saved
    bin.set(p.type, left - 1);
    scene.parts.push({ ...p, fixed: undefined });
  }
  for (const l of attempt?.links ?? []) {
    const key = linkBinKey(l.kind);
    const left = bin.get(key) ?? 0;
    const ends = [l.a.part, l.b.part, ...(l.via ?? [])];
    if (left <= 0 || !ends.every((id) => scene.parts.some((p) => p.id === id))) continue;
    bin.set(key, left - 1);
    (scene.links ??= []).push({ ...l, fixed: undefined });
  }
  return { scene, bin };
}

/**
 * The main game screen: the board, the parts bin and the toolbar. While
 * editing, the board shows the editor model's preview; while running, a fresh
 * simulation built from a copy of the scene.
 */
export class PlayScreen {
  readonly element: HTMLElement;
  readonly model: EditorModel;
  readonly renderer: CanvasRenderer;
  private readonly input: BoardInput;
  private readonly bin: PartsBin;
  private readonly canvas: HTMLCanvasElement;
  private readonly stage: HTMLElement;
  private readonly ui: Record<'run' | 'undo' | 'redo' | 'clear' | 'status' | 'help', HTMLElement>;
  private readonly level?: Level;
  private readonly editing: boolean;
  private readonly panel?: PuzzlePanel;
  private running: Simulation | null = null;
  private tracker: GoalTracker | null = null;
  private warnedSlow = false;
  private accumulator = 0;
  private lastTime = 0;
  private frameHandle = 0;
  private modalOpen = false;
  private readonly cleanup: (() => void)[] = [];

  constructor(private readonly options: PlayOptions) {
    this.level = options.level;
    this.editing = !!(options.edit && options.level);
    const start = startingPoint(options);
    this.model = new EditorModel(start.scene, start.bin, { editFixed: this.editing });
    this.canvas = h('canvas', { id: 'screen', tabindex: 0, 'aria-label': 'Board' });
    const button = (label: string, title: string, onclick: () => void) => h('button', { type: 'button', title, onclick }, label);
    this.ui = {
      run: h('button', { type: 'button', id: 'run', class: 'go', title: 'Start / Stop (Space)', onclick: () => this.toggleRun() }),
      undo: button('Undo', 'Undo (Ctrl+Z)', () => this.model.undo()),
      redo: button('Redo', 'Redo (Ctrl+Shift+Z)', () => this.model.redo()),
      clear: button('Clear', 'Put all your parts back in the bin', () => this.clear()),
      status: h('span', { id: 'status' }),
      help: h('footer', { id: 'help' }),
    };
    this.bin = new PartsBin(() => this.model, {
      onDragStart: (type, e) => this.input.startNew(type, e),
      onActivate: (type) => this.input.addAtCentre(type),
      onLinkTool: (kind) => this.input.startLink(kind),
    });
    this.stage = h('main', { id: 'stage' }, this.canvas);
    const level = this.level;
    let side: HTMLElement = this.bin.element;
    if (this.editing) {
      const panel = new PuzzlePanel(level!, { selected: () => this.selectedPart(), changed: () => this.levelChanged() });
      this.panel = panel;
      const tabs = [
        ['Parts', this.bin.element],
        ['Puzzle', panel.element],
      ] as const;
      const buttons = tabs.map(([label, el], i) =>
        h(
          'button',
          {
            type: 'button',
            class: i === 0 ? 'tab active' : 'tab',
            onclick: () => {
              tabs.forEach(([, other]) => (other.hidden = other !== el));
              buttons.forEach((b) => b.classList.toggle('active', b.textContent === label));
            },
          },
          label,
        ),
      );
      panel.element.hidden = true;
      side = h('div', { id: 'side' }, h('div', { class: 'tabs' }, ...buttons), this.bin.element, panel.element);
    }
    this.element = h(
      'div',
      { class: 'screen play' },
      h(
        'header',
        { id: 'toolbar' },
        h(
          'div',
          { id: 'logo' },
          button('◀ Menu', 'Back (Esc)', () => options.onExit()),
          h('b', {}, 'N.A.N.A.'),
          h('span', {}, options.label ? `${options.label} · ${options.title}` : options.title),
        ),
        h(
          'div',
          { id: 'controls' },
          this.editing ? button('Test ▶', 'Play this puzzle as a player would', () => options.edit!.onTest()) : null,
          !this.editing && level?.hint ? button('Hint', 'Show a hint', () => this.showHint()) : null,
          this.ui.undo,
          this.ui.redo,
          this.editing ? null : this.ui.clear,
          this.ui.run,
          this.ui.status,
        ),
      ),
      level && !this.editing ? h('div', { id: 'goal', role: 'note' }, h('b', {}, 'Goal: '), level.goal) : null,
      h('div', { id: 'play-main' }, this.stage, side),
      this.ui.help,
    );
    this.renderer = new CanvasRenderer(this.canvas, start.scene.width, start.scene.height);
    this.input = new BoardInput(
      this.canvas,
      this.renderer,
      () => this.model,
      () => !this.running && !this.modalOpen,
      () => this.bin.element,
      () => this.updateUi(),
      this.editing ? { zones: () => this.editableZones(), changed: () => this.levelChanged() } : undefined,
    );

    this.cleanup.push(
      this.model.onChange(() => {
        this.updateUi();
        if (this.editing) this.levelChanged();
        else this.saveAttempt();
      }),
    );
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    const onKey = (e: KeyboardEvent) => this.onKey(e);
    const onResize = () => this.renderer.resize();
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    this.cleanup.push(() => window.removeEventListener('keydown', onKey));
    this.cleanup.push(() => window.removeEventListener('resize', onResize));
  }

  /** Call once the element is in the document (layout is needed to size the canvas). */
  start(): void {
    this.renderer.resize();
    this.updateUi();
    this.frameHandle = requestAnimationFrame((t) => this.frame(t));
    this.panel?.render();
    if (this.level && !this.editing) this.showIntro();
    else this.canvas.focus();
  }

  private selectedPart() {
    const id = this.model.selected;
    return id ? this.model.part(id) : undefined;
  }

  /** Level editor: the zones of the level's zone goals (edited in place). */
  private editableZones(): Zone[] {
    return (this.level?.goals ?? []).flatMap((g) => (g.kind === 'inZone' ? [g.zone] : []));
  }

  /** Level editor: copy the board into the level and save it. */
  private levelChanged(): void {
    const level = this.level!;
    const strip = <T extends { fixed?: boolean }>(x: T): T => {
      const { fixed: _f, ...rest } = x;
      return rest as T;
    };
    level.scene = { ...level.scene, parts: this.model.scene.parts.map(strip), links: (this.model.scene.links ?? []).map(strip) };
    // Goals of parts that no longer exist go away.
    level.goals = level.goals.filter((g) => !('part' in g) || !g.part || level.scene.parts.some((p) => p.id === g.part));
    this.options.edit!.onChange();
  }

  destroy(): void {
    cancelAnimationFrame(this.frameHandle);
    for (const fn of this.cleanup) fn();
    this.element.remove();
  }

  private modal(o: Parameters<typeof showModal>[1]): void {
    this.modalOpen = true;
    const wrap = (fn: () => void) => () => {
      this.modalOpen = false;
      this.canvas.focus();
      fn();
    };
    showModal(this.element, {
      ...o,
      actions: o.actions.map((a) => ({ ...a, onClick: wrap(a.onClick) })),
      onDismiss: o.onDismiss ? wrap(o.onDismiss) : undefined,
    });
  }

  private showIntro(): void {
    const level = this.level!;
    const parts = Object.entries(level.bin)
      .map(([type, n]) => `${n} × ${getPart(type).name.toLowerCase()}`)
      .join(', ');
    this.modal({
      title: this.options.label ? `${this.options.label} · ${level.title}` : level.title,
      body: [level.goal, parts ? `You have: ${parts}.` : 'No parts this time: just press Start.'],
      actions: [{ label: "Let's build", primary: true, onClick: () => {} }],
      onDismiss: () => {},
    });
  }

  private showHint(): void {
    if (!this.level?.hint) return;
    this.modal({ title: 'Hint', body: [this.level.hint], actions: [{ label: 'Got it', primary: true, onClick: () => {} }], onDismiss: () => {} });
  }

  private solved(time: number): void {
    if (this.editing) {
      toast(this.stage, `All goals met in ${time.toFixed(1)} s. Use Test to play it as a player.`);
      return;
    }
    markSolved(this.level!.id, time);
    this.options.onSolved?.({
      parts: this.model.scene.parts.filter((p) => !p.fixed),
      links: (this.model.scene.links ?? []).filter((l) => !l.fixed),
    });
    const actions = [];
    if (this.options.onNext) actions.push({ label: 'Next puzzle ▶', primary: true, onClick: () => this.options.onNext!() });
    actions.push({ label: 'Keep tinkering', primary: !this.options.onNext, onClick: () => {} });
    actions.push({ label: 'All puzzles', onClick: () => this.options.onExit() });
    this.modal({
      title: 'It works!',
      body: [`Your machine did it in ${time.toFixed(1)} seconds.`],
      actions,
      onDismiss: () => {},
      className: 'win',
    });
  }

  private onKey(e: KeyboardEvent): void {
    if (this.modalOpen) return;
    const target = e.target as HTMLElement | null;
    // Typing in the editor's form fields must not drive the game.
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return;
    if (e.key === 'Escape' && !this.model.selected && !this.running && !this.input.linkTool) {
      this.options.onExit();
      return;
    }
    if (e.code === 'Space' && !(target instanceof HTMLButtonElement)) {
      e.preventDefault();
      this.toggleRun();
      return;
    }
    if (target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return;
    if (this.input.onKey(e)) {
      e.preventDefault();
      this.updateUi();
    }
  }

  private toggleRun(): void {
    if (this.running) {
      this.running = null;
      this.tracker = null;
    } else {
      if (!this.model.isValid) return;
      this.running = new Simulation(cloneScene(this.model.scene));
      this.tracker = this.level ? new GoalTracker(this.level.goals, this.level.hold) : null;
      this.warnedSlow = false;
      this.accumulator = 0;
    }
    this.updateUi();
  }

  private clear(): void {
    if (this.running) return;
    this.model.checkpoint();
    this.model.clearPlayerParts();
  }

  private saveAttempt(): void {
    if (!this.level) return;
    const parts = this.model.scene.parts.filter((p) => !p.fixed);
    saveAttempt(this.level.id, { parts, links: (this.model.scene.links ?? []).filter((l) => !l.fixed) });
  }

  private updateUi(): void {
    const run = this.ui.run as HTMLButtonElement;
    const running = !!this.running;
    run.innerHTML = running ? '&#9632; Stop' : '&#9654; Start';
    run.classList.toggle('running', running);
    run.disabled = !running && !this.model.isValid;
    (this.ui.undo as HTMLButtonElement).disabled = running || !this.model.canUndo;
    (this.ui.redo as HTMLButtonElement).disabled = running || !this.model.canRedo;
    (this.ui.clear as HTMLButtonElement).disabled = running;
    this.bin.element.classList.toggle('locked', running);
    this.bin.render();
    this.panel?.render();
    this.ui.help.textContent = this.helpText();
  }

  private helpText(): string {
    if (this.running) return 'Running… press Space or Stop to go back and change your machine.';
    const tool = this.input.linkTool;
    if (tool) {
      const what = { rope: ['hook', 'another hook'], belt: ['wheel', 'another wheel'], wire: ['plug or socket', 'the other end'] }[tool.kind];
      const name = LINK_NAMES[tool.kind];
      if (!tool.from) return `${name}: click a ${what[0]} to start (the coloured squares). Esc cancels.`;
      return `${name}: ${tool.kind === 'rope' ? 'click pulleys to run over them, then ' : 'now click '}${what[1]}. Esc cancels.`;
    }
    if (!this.model.isValid) return 'Parts shown in red overlap something or stick out of the board: move them before starting.';
    const id = this.model.selected;
    const link = id ? this.model.link(id) : undefined;
    if (link) return `${LINK_NAMES[link.kind]}: Del removes it.`;
    const p = id ? this.model.part(id) : undefined;
    if (!p) return 'Drag parts from the bin onto the board, click a part to select it, or pick a rope, belt or wire to join things. Space starts the machine.';
    const def = getPart(p.type);
    const tips = ['Drag to move', 'arrows nudge'];
    if (def.rotateStep) tips.push('R / Shift+R or wheel rotates');
    if (def.flippable) tips.push('F flips');
    if (def.resize) tips.push('drag the yellow handle or +/− to resize');
    tips.push('Del or drag to the bin removes');
    return `${def.name}: ${tips.join(' · ')}.`;
  }

  private zones(sim: Simulation, live: boolean): Overlay['zones'] {
    const goals: Goal[] = this.level?.goals ?? [];
    return goals.flatMap((g) => (g.kind === 'inZone' ? [{ zone: g.zone, met: live && isMet(sim, g) }] : []));
  }

  private frame(time: number): void {
    const dt = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;
    const sim = this.running;
    if (sim) {
      this.accumulator += Math.min(dt, 0.25);
      let steps = 0;
      let justSolved = false;
      while (this.accumulator >= STEP && steps < MAX_STEPS_PER_FRAME) {
        sim.step();
        this.accumulator -= STEP;
        steps++;
        if (this.tracker && this.tracker.solvedAt === null && this.tracker.update(sim)) justSolved = true;
      }
      if (steps === MAX_STEPS_PER_FRAME) this.accumulator = 0;
      this.ui.status.textContent = `RUN ${sim.time.toFixed(1)}s`;
      this.renderer.draw(sim, { zones: this.zones(sim, true) });
      if (justSolved) this.solved(this.tracker!.solvedAt!);
      const limit = this.level?.timeLimit ?? DEFAULT_TIME_LIMIT;
      if (this.tracker && this.tracker.solvedAt === null && !this.warnedSlow && sim.time > limit) {
        this.warnedSlow = true;
        toast(this.stage, 'Not quite there… press Stop and tweak your machine.');
      }
    } else {
      this.ui.status.textContent = 'EDIT';
      this.renderer.draw(this.model.sim, {
        selected: this.model.selected,
        invalid: this.model.invalid,
        handles: [...this.input.handles(), ...this.input.zoneHandles()],
        zones: this.zones(this.model.sim, false),
        ports: this.input.portMarkers(),
        pending: this.input.pendingPath(),
      });
    }
    this.frameHandle = requestAnimationFrame((t) => this.frame(t));
  }
}

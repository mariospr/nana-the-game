import { GoalTracker, isMet, type Goal, type Zone } from '../core/goals';
import { t } from '../i18n';
import { levelText } from '../levels/text';
import { binName } from './bin';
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
import { playImpacts, sfx } from '../audio/sound';
import { Nana } from '../mascot/nana';
import { settings } from './settings';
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
  /** After the last puzzle: watch the ending (shown after solving, if given). */
  onEnding?(): void;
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
  /** Sound bookkeeping for the running simulation. */
  private heardTick = -1;
  private heardEffects = 0;
  private heardStates = new Map<string, string>();
  private tracker: GoalTracker | null = null;
  private warnedSlow = false;
  private accumulator = 0;
  private lastTime = 0;
  private frameHandle = 0;
  private modalOpen = false;
  private readonly partActions: HTMLElement;
  private partCount = 0;
  private closeDrawerWhenLeft = false;
  /** Nana, the beagle (unless switched off in Settings). */
  private nana: Nana | null = null;
  private pointer: { x: number; y: number } | null = null;
  private lastActivity = performance.now();
  private noticed = '';
  private readonly cleanup: (() => void)[] = [];

  constructor(private readonly options: PlayOptions) {
    this.level = options.level;
    this.editing = !!(options.edit && options.level);
    const start = startingPoint(options);
    this.model = new EditorModel(start.scene, start.bin, { editFixed: this.editing });
    this.canvas = h('canvas', { id: 'screen', tabindex: 0, 'aria-label': t('Board') });
    const button = (label: string, title: string, onclick: () => void) => h('button', { type: 'button', title, onclick }, label);
    this.ui = {
      run: h('button', { type: 'button', id: 'run', class: 'go', title: t('Start / Stop (Space)'), onclick: () => this.toggleRun() }),
      undo: button(t('Undo'), t('Undo (Ctrl+Z)'), () => this.model.undo()),
      redo: button(t('Redo'), t('Redo (Ctrl+Shift+Z)'), () => this.model.redo()),
      clear: button(t('Clear'), t('Put all your parts back in the bin'), () => this.clear()),
      status: h('span', { id: 'status' }),
      help: h('footer', { id: 'help' }),
    };
    this.bin = new PartsBin(() => this.model, {
      onDragStart: (type, e) => {
        this.input.startNew(type, e);
        this.closeDrawerWhenLeft = true;
      },
      onActivate: (type) => this.input.addAtCentre(type),
      onLinkTool: (kind) => {
        this.input.startLink(kind);
        this.setDrawer(false);
      },
    });
    const viewButton = (label: string, title: string, fn: () => void) => h('button', { type: 'button', title, 'aria-label': title, onclick: fn }, label);
    const zoomBy = (f: number) => {
      const r = this.canvas.getBoundingClientRect();
      this.renderer.zoomAt(f, r.left + r.width / 2, r.top + r.height / 2);
    };
    const viewControls = h(
      'div',
      { class: 'view-controls' },
      viewButton('+', t('Zoom in'), () => zoomBy(1.5)),
      viewButton('−', t('Zoom out'), () => zoomBy(1 / 1.5)),
      viewButton('▢', t('Whole board'), () => this.renderer.resetView()),
    );
    this.partActions = h('div', { class: 'part-actions', hidden: true });
    // The canvas sits in its own box (the renderer fits the board to it), so small
    // layouts can put the buttons beside or below the board instead of over it.
    this.stage = h('main', { id: 'stage' }, h('div', { class: 'board-box' }, this.canvas), h('div', { class: 'board-tools' }, this.partActions, viewControls));
    const level = this.level;
    let side: HTMLElement = this.bin.element;
    if (this.editing) {
      const panel = new PuzzlePanel(level!, { selected: () => this.selectedPart(), changed: () => this.levelChanged() });
      this.panel = panel;
      const tabs = [
        [t('Parts'), this.bin.element],
        [t('Puzzle'), panel.element],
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
          button(t('◀ Menu'), t('Back (Esc)'), () => options.onExit()),
          h('b', { dir: 'ltr' }, 'N.A.N.A.'),
          h('span', {}, options.label ? `${options.label} · ${options.title}` : options.title),
        ),
        level && !this.editing
          ? h(
              'div',
              { id: 'goal', role: 'note', title: levelText(level, 'goal'), onclick: () => toast(this.stage, levelText(level, 'goal')) },
              h('b', {}, t('Goal: ')),
              levelText(level, 'goal'),
            )
          : null,
        h(
          'div',
          { id: 'controls' },
          this.editing ? button(t('Test ▶'), t('Play this puzzle as a player would'), () => options.edit!.onTest()) : null,
          !this.editing && level?.hint ? button(t('Hint'), t('Show a hint'), () => this.showHint()) : null,
          this.ui.undo,
          this.ui.redo,
          this.editing ? null : this.ui.clear,
          h('button', { type: 'button', class: 'drawer-toggle', onclick: () => this.setDrawer(!this.element.classList.contains('drawer-open')) }, t('Parts')),
          this.ui.run,
          this.ui.status,
        ),
      ),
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
        // A part arrived on the board (dragged or tapped in): out of the way, drawer.
        if (this.model.scene.parts.length > this.partCount) this.setDrawer(false);
        this.partCount = this.model.scene.parts.length;
        this.noticeSelection();
        this.updateUi();
        if (this.editing) this.levelChanged();
        else this.saveAttempt();
      }),
    );
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.partCount = this.model.scene.parts.length;
    const leaveDrawer = (e: PointerEvent) => {
      if (!this.closeDrawerWhenLeft) return;
      const over = document.elementFromPoint(e.clientX, e.clientY);
      if (over && !side.contains(over)) {
        this.closeDrawerWhenLeft = false;
        this.setDrawer(false);
      }
    };
    const stopLeaving = () => (this.closeDrawerWhenLeft = false);
    window.addEventListener('pointermove', leaveDrawer);
    window.addEventListener('pointerup', stopLeaving);
    this.cleanup.push(() => window.removeEventListener('pointermove', leaveDrawer));
    this.cleanup.push(() => window.removeEventListener('pointerup', stopLeaving));
    this.canvas.addEventListener('pointermove', (e) => (this.pointer = this.renderer.toBoard(e.clientX, e.clientY)));
    this.canvas.addEventListener('pointerleave', () => (this.pointer = null));
    const active = () => (this.lastActivity = performance.now());
    for (const type of ['pointerdown', 'keydown', 'wheel'] as const) {
      window.addEventListener(type, active);
      this.cleanup.push(() => window.removeEventListener(type, active));
    }
    if (settings().showNana && Nana.hasRoom(this.model.sim, start.scene.width)) {
      this.nana = new Nana(start.scene.width, this.model.sim);
      this.nana.onBark = () => sfx.bark();
      this.nana.onWoof = () => sfx.woof();
    }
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
      .map(([type, n]) => `${n} × ${binName(type).toLowerCase()}`)
      .join(', ');
    this.modal({
      title: this.options.label ? `${this.options.label} · ${levelText(level, 'title')}` : levelText(level, 'title'),
      body: [levelText(level, 'goal'), parts ? t('You have: {parts}.', { parts }) : t('No parts this time: just press Start.')],
      actions: [{ label: t("Let's build"), primary: true, onClick: () => {} }],
      onDismiss: () => {},
    });
  }

  private showHint(): void {
    if (!this.level?.hint) return;
    this.modal({ title: t('Hint'), body: [levelText(this.level, 'hint')], actions: [{ label: t('Got it'), primary: true, onClick: () => {} }], onDismiss: () => {} });
  }

  private solved(time: number): void {
    sfx.win();
    this.nana?.cheer();
    if (this.editing) {
      toast(this.stage, t('All goals met in {t} s. Use Test to play it as a player.', { t: time.toFixed(1) }));
      return;
    }
    markSolved(this.level!.id, time);
    this.options.onSolved?.({
      parts: this.model.scene.parts.filter((p) => !p.fixed),
      links: (this.model.scene.links ?? []).filter((l) => !l.fixed),
    });
    const actions = [];
    const onward = this.options.onNext ?? this.options.onEnding;
    if (this.options.onNext) actions.push({ label: t('Next puzzle ▶'), primary: true, onClick: () => this.options.onNext!() });
    else if (this.options.onEnding) actions.push({ label: t('The end ▶'), primary: true, onClick: () => this.options.onEnding!() });
    actions.push({ label: t('Keep tinkering'), primary: !onward, onClick: () => {} });
    actions.push({ label: t('All puzzles'), onClick: () => this.options.onExit() });
    this.modal({
      title: t('It works!'),
      body: [t('Your machine did it in {t} seconds.', { t: time.toFixed(1) })],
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
    if (e.key === 'Escape' && this.running) {
      this.toggleRun();
      return;
    }
    if (e.key === 'Escape' && !this.model.selected && !this.input.linkTool) {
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
      sfx.stop();
    } else {
      if (!this.model.isValid) {
        sfx.denied();
        return;
      }
      sfx.start();
      this.heardTick = -1;
      this.heardEffects = 0;
      this.heardStates.clear();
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
    run.textContent = running ? t('■ Stop') : t('▶ Start');
    run.classList.toggle('running', running);
    run.disabled = !running && !this.model.isValid;
    (this.ui.undo as HTMLButtonElement).disabled = running || !this.model.canUndo;
    (this.ui.redo as HTMLButtonElement).disabled = running || !this.model.canRedo;
    (this.ui.clear as HTMLButtonElement).disabled = running;
    this.bin.element.classList.toggle('locked', running);
    this.bin.render();
    this.panel?.render();
    this.ui.help.textContent = this.helpText();
    this.renderPartActions();
  }

  /** Small screens: the bin slides in over the board. */
  private setDrawer(open: boolean): void {
    this.element.classList.toggle('drawer-open', open);
  }

  /** Buttons for the selected part: the touch (and mouse) way to do what keys do. */
  private renderPartActions(): void {
    const bar = this.partActions;
    while (bar.firstChild) bar.firstChild.remove();
    const id = this.model.selected;
    if (!id || this.running || !this.model.canEdit(id)) {
      bar.hidden = true;
      return;
    }
    const m = this.model;
    const act = (label: string, title: string, fn: () => void, sound: () => void = sfx.rotate) =>
      h(
        'button',
        {
          type: 'button',
          title,
          'aria-label': title,
          onclick: () => {
            m.checkpoint();
            fn();
            sound();
          },
        },
        label,
      );
    const remove = act('✕', t('Remove'), () => m.remove(id), sfx.remove);
    const p = m.part(id);
    if (!p) {
      bar.replaceChildren(remove);
      bar.hidden = false;
      return;
    }
    const def = getPart(p.type);
    const axis = def.resize?.w ? 'w' : def.resize?.h ? 'h' : null;
    const size = (dir: 1 | -1) => () => axis && m.resize(id, axis, (p[axis] ?? def.size?.[axis] ?? 1) + dir * 0.5);
    bar.append(
      ...[
        def.rotateStep ? act('↺', t('Rotate left'), () => m.rotate(id, 1)) : null,
        def.rotateStep ? act('↻', t('Rotate right'), () => m.rotate(id, -1)) : null,
        def.flippable ? act('⇆', t('Flip'), () => m.flip(id)) : null,
        axis ? act('+', t('Bigger'), size(1)) : null,
        axis ? act('−', t('Smaller'), size(-1)) : null,
        remove,
      ].filter((b): b is HTMLButtonElement => !!b),
    );
    bar.hidden = false;
  }

  private helpText(): string {
    if (this.running) return t('Running… press Space or Stop to go back and change your machine.');
    const tool = this.input.linkTool;
    if (tool) {
      const what = { rope: ['hook', 'another hook'], belt: ['wheel', 'another wheel'], wire: ['plug or socket', 'the other end'] }[tool.kind].map((w) => t(w));
      const name = t(LINK_NAMES[tool.kind]);
      if (!tool.from) return t('{name}: click a {what} to start (the coloured squares). Esc cancels.', { name, what: what[0] });
      return tool.kind === 'rope'
        ? t('{name}: click pulleys to run over them, then {what}. Esc cancels.', { name, what: what[1] })
        : t('{name}: now click {what}. Esc cancels.', { name, what: what[1] });
    }
    if (!this.model.isValid) return t('Parts shown in red overlap something or stick out of the board: move them before starting.');
    const id = this.model.selected;
    const link = id ? this.model.link(id) : undefined;
    if (link) return t('{name}: Del removes it.', { name: t(LINK_NAMES[link.kind]) });
    const p = id ? this.model.part(id) : undefined;
    if (!p) return t('Drag parts from the bin onto the board, click a part to select it, or pick a rope, belt or wire to join things. Space starts the machine.');
    const def = getPart(p.type);
    const tips = [t('Drag to move'), t('arrows nudge')];
    if (def.rotateStep) tips.push(t('R / Shift+R or wheel rotates'));
    if (def.flippable) tips.push(t('F flips'));
    if (def.resize) tips.push(t('drag the yellow handle or +/− to resize'));
    tips.push(t('Del or drag to the bin removes'));
    return `${t(def.name)}: ${tips.join(' · ')}.`;
  }

  /** Nana goes to look at whatever the player just put down or moved. */
  private noticeSelection(): void {
    const p = this.selectedPart();
    const key = p ? `${p.id}@${p.x},${p.y}` : '';
    if (!p || key === this.noticed) return;
    this.noticed = key;
    this.nana?.notice(p.x);
  }

  /** Plays the sounds of whatever happened in the simulation since the last frame. */
  private listen(sim: Simulation): void {
    this.heardTick = playImpacts(sim.impacts, this.heardTick);
    for (const e of sim.effects.slice(this.heardEffects)) sfx[e.kind]();
    this.heardEffects = sim.effects.length;
    for (const part of sim.parts.values()) {
      const key = `${part.state.on}|${part.state.lit}`;
      const before = this.heardStates.get(part.desc.id);
      this.heardStates.set(part.desc.id, key);
      if (before === undefined || before === key) continue;
      if (part.desc.type === 'switch') sfx.flip();
      else if (part.desc.type === 'bulb' && part.state.lit) sfx.light();
    }
  }

  private updateNana(dt: number, sim: Simulation, running: boolean) {
    const nana = this.nana;
    if (!nana) return [];
    nana.update(dt, {
      sim,
      running,
      pointer: this.pointer,
      idle: (performance.now() - this.lastActivity) / 1000,
      still: settings().reducedMotion,
    });
    return nana.sprites();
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
      this.ui.status.textContent = t('RUN {t}s', { t: sim.time.toFixed(1) });
      this.renderer.draw(sim, { zones: this.zones(sim, true), sprites: this.updateNana(dt, sim, true) });
      this.listen(sim);
      if (justSolved) this.solved(this.tracker!.solvedAt!);
      const limit = this.level?.timeLimit ?? DEFAULT_TIME_LIMIT;
      if (this.tracker && this.tracker.solvedAt === null && !this.warnedSlow && sim.time > limit) {
        this.warnedSlow = true;
        toast(this.stage, t('Not quite there… press Stop and tweak your machine.'));
      }
    } else {
      this.ui.status.textContent = t('EDIT');
      this.renderer.draw(this.model.sim, {
        selected: this.model.selected,
        invalid: this.model.invalid,
        handles: [...this.input.handles(), ...this.input.zoneHandles()],
        zones: this.zones(this.model.sim, false),
        ports: this.input.portMarkers(),
        pending: this.input.pendingPath(),
        sprites: this.updateNana(dt, this.model.sim, false),
      });
    }
    this.frameHandle = requestAnimationFrame((t) => this.frame(t));
  }
}

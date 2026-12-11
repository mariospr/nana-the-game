import { cloneScene, type SceneDesc } from '../core/scene';
import { Simulation, STEP } from '../core/sim';
import { EditorModel, type Bin } from '../editor/model';
import { getPart } from '../parts/registry';
import { CanvasRenderer } from '../render/canvas';
import { PartsBin } from './bin';
import { h } from './dom';
import { BoardInput } from './input';

/** Never simulate more than this many steps per frame (avoids a spiral after a stall). */
const MAX_STEPS_PER_FRAME = 12;

export interface PlayOptions {
  title: string;
  scene: SceneDesc;
  bin: Bin;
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
  private readonly ui: Record<'run' | 'undo' | 'redo' | 'clear' | 'status' | 'help', HTMLElement>;
  private running: Simulation | null = null;
  private accumulator = 0;
  private lastTime = 0;
  private frameHandle = 0;
  private readonly cleanup: (() => void)[] = [];

  constructor(options: PlayOptions) {
    this.model = new EditorModel(options.scene, options.bin);
    this.canvas = h('canvas', { id: 'screen', tabindex: 0, 'aria-label': 'Board' });
    this.ui = {
      run: h('button', { type: 'button', id: 'run', class: 'go', title: 'Start / Stop (Space)', onclick: () => this.toggleRun() }),
      undo: h('button', { type: 'button', title: 'Undo (Ctrl+Z)', onclick: () => this.model.undo() }, 'Undo'),
      redo: h('button', { type: 'button', title: 'Redo (Ctrl+Shift+Z)', onclick: () => this.model.redo() }, 'Redo'),
      clear: h('button', { type: 'button', title: 'Put all your parts back in the bin', onclick: () => this.clear() }, 'Clear'),
      status: h('span', { id: 'status' }),
      help: h('footer', { id: 'help' }),
    };
    this.bin = new PartsBin(() => this.model, {
      onDragStart: (type, e) => this.input.startNew(type, e),
      onActivate: (type) => this.input.addAtCentre(type),
    });
    const stage = h('main', { id: 'stage' }, this.canvas);
    this.element = h(
      'div',
      { class: 'screen play' },
      h(
        'header',
        { id: 'toolbar' },
        h('div', { id: 'logo' }, h('b', {}, 'N.A.N.A.'), h('span', {}, options.title)),
        h('div', { id: 'controls' }, this.ui.undo, this.ui.redo, this.ui.clear, this.ui.run, this.ui.status),
      ),
      h('div', { id: 'play-main' }, stage, this.bin.element),
      this.ui.help,
    );
    this.renderer = new CanvasRenderer(this.canvas, options.scene.width, options.scene.height);
    this.input = new BoardInput(this.canvas, this.renderer, () => this.model, () => !this.running, () => this.bin.element);

    this.cleanup.push(this.model.onChange(() => this.updateUi()));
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
  }

  destroy(): void {
    cancelAnimationFrame(this.frameHandle);
    for (const fn of this.cleanup) fn();
    this.element.remove();
  }

  private onKey(e: KeyboardEvent): void {
    const target = e.target as HTMLElement | null;
    if (e.code === 'Space' && !(target instanceof HTMLButtonElement)) {
      e.preventDefault();
      this.toggleRun();
      return;
    }
    if (target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return;
    if (this.input.onKey(e)) e.preventDefault();
  }

  private toggleRun(): void {
    if (this.running) {
      this.running = null;
    } else {
      if (!this.model.isValid) return;
      this.running = new Simulation(cloneScene(this.model.scene));
      this.accumulator = 0;
    }
    this.updateUi();
  }

  private clear(): void {
    if (this.running) return;
    this.model.checkpoint();
    this.model.clearPlayerParts();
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
    this.ui.help.textContent = this.helpText();
  }

  private helpText(): string {
    if (this.running) return 'Running… press Space or Stop to go back and change your machine.';
    if (!this.model.isValid) return 'Parts shown in red overlap something or stick out of the board: move them before starting.';
    const id = this.model.selected;
    const p = id ? this.model.part(id) : undefined;
    if (!p) return 'Drag parts from the bin onto the board. Click a part to select it. Space starts the machine.';
    const def = getPart(p.type);
    const tips = ['Drag to move', 'arrows nudge'];
    if (def.rotateStep) tips.push('R / Shift+R or wheel rotates');
    if (def.flippable) tips.push('F flips');
    if (def.resize) tips.push('drag the yellow handle or +/− to resize');
    tips.push('Del or drag to the bin removes');
    return `${def.name}: ${tips.join(' · ')}.`;
  }

  private frame(time: number): void {
    const dt = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;
    const sim = this.running;
    if (sim) {
      this.accumulator += Math.min(dt, 0.25);
      let steps = 0;
      while (this.accumulator >= STEP && steps < MAX_STEPS_PER_FRAME) {
        sim.step();
        this.accumulator -= STEP;
        steps++;
      }
      if (steps === MAX_STEPS_PER_FRAME) this.accumulator = 0;
      this.ui.status.textContent = `RUN ${sim.time.toFixed(1)}s`;
      this.renderer.draw(sim);
    } else {
      this.ui.status.textContent = 'EDIT';
      this.renderer.draw(this.model.sim, {
        selected: this.model.selected,
        invalid: this.model.invalid,
        handles: this.input.handles(),
      });
    }
    this.frameHandle = requestAnimationFrame((t) => this.frame(t));
  }
}

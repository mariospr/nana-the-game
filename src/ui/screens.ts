import { Simulation, STEP } from '../core/sim';
import { demoScene } from '../levels/demo';
import { allLevels, CHAPTERS } from '../levels/index';
import type { Level } from '../levels/types';
import { CanvasRenderer } from '../render/canvas';
import { h } from './dom';
import { loadProgress } from './storage';

export interface Screen {
  readonly element: HTMLElement;
  /** Called once the element is in the document. */
  start(): void;
  destroy(): void;
}

/** How long the title screen's demo machine runs before starting over, in seconds. */
const DEMO_LOOP = 13;

export class TitleScreen implements Screen {
  readonly element: HTMLElement;
  private readonly renderer: CanvasRenderer;
  private sim = new Simulation(demoScene);
  private frameHandle = 0;
  private last = 0;
  private acc = 0;

  constructor(actions: { puzzles(): void; freePlay(): void; workshop(): void }) {
    const canvas = h('canvas', { class: 'title-bg', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'title-stage' }, canvas);
    const puzzles = h('button', { type: 'button', class: 'go big', onclick: () => actions.puzzles() }, 'Puzzles');
    this.element = h(
      'div',
      { class: 'screen title' },
      stage,
      h(
        'div',
        { class: 'title-card' },
        h('h1', {}, 'N.A.N.A.'),
        h('p', { class: 'subtitle' }, 'Nifty Apparatus for Needless Automation'),
        h(
          'nav',
          {},
          puzzles,
          h('button', { type: 'button', class: 'big', onclick: () => actions.freePlay() }, 'Free play'),
          h('button', { type: 'button', class: 'big', onclick: () => actions.workshop() }, 'Workshop'),
        ),
      ),
    );
    this.renderer = new CanvasRenderer(canvas, demoScene.width, demoScene.height);
    this.puzzlesButton = puzzles;
  }

  private readonly puzzlesButton: HTMLButtonElement;

  start(): void {
    this.renderer.resize();
    this.puzzlesButton.focus();
    const onResize = () => this.renderer.resize();
    window.addEventListener('resize', onResize);
    this.stopResize = () => window.removeEventListener('resize', onResize);
    this.frameHandle = requestAnimationFrame((t) => this.frame(t));
  }

  private stopResize = () => {};

  destroy(): void {
    cancelAnimationFrame(this.frameHandle);
    this.stopResize();
    this.element.remove();
  }

  private frame(t: number): void {
    this.acc += Math.min(this.last ? (t - this.last) / 1000 : 0, 0.25);
    this.last = t;
    while (this.acc >= STEP) {
      this.sim.step();
      this.acc -= STEP;
    }
    if (this.sim.time > DEMO_LOOP) this.sim = new Simulation(demoScene);
    this.renderer.draw(this.sim);
    this.frameHandle = requestAnimationFrame((tt) => this.frame(tt));
  }
}

/** Level ids the player may open: solved ones and the first unsolved one in order. */
export function unlockedLevels(solved: ReadonlySet<string>, unlockAll = false): Set<string> {
  const out = new Set<string>();
  let previousSolved = true;
  for (const l of allLevels()) {
    if (unlockAll || previousSolved || solved.has(l.id)) out.add(l.id);
    previousSolved = solved.has(l.id);
  }
  return out;
}

/** "1-3" style label for a level. */
export function levelLabel(level: Level): string {
  for (const [ci, c] of CHAPTERS.entries()) {
    const li = c.levels.indexOf(level);
    if (li >= 0) return `${ci + 1}-${li + 1}`;
  }
  return '';
}

export class LevelsScreen implements Screen {
  readonly element: HTMLElement;
  private readonly first: HTMLButtonElement | null = null;
  private readonly onKey: (e: KeyboardEvent) => void;

  constructor(actions: { back(): void; open(level: Level): void }, unlockAll = false) {
    const progress = loadProgress();
    const solved = new Set(Object.keys(progress.solved));
    const unlocked = unlockedLevels(solved, unlockAll);
    const total = allLevels().length;
    let first: HTMLButtonElement | null = null;

    const chapters = CHAPTERS.map((c, ci) =>
      h(
        'section',
        { class: 'chapter' },
        h('h2', {}, `${ci + 1}. ${c.title}`),
        h(
          'div',
          { class: 'level-grid' },
          ...c.levels.map((l) => {
            const open = unlocked.has(l.id);
            const done = progress.solved[l.id];
            const card = h(
              'button',
              {
                type: 'button',
                class: `level-card${done ? ' solved' : ''}`,
                disabled: !open,
                onclick: () => actions.open(l),
                'aria-label': `${levelLabel(l)} ${l.title}${done ? ', solved' : open ? '' : ', locked'}`,
              },
              h('span', { class: 'num' }, levelLabel(l)),
              h('span', { class: 'name' }, l.title),
              h('span', { class: 'state' }, done ? `✔ ${done.time.toFixed(1)}s` : open ? 'New' : 'Locked'),
            );
            if (open && !done && !first) first = card;
            return card;
          }),
        ),
      ),
    );
    this.element = h(
      'div',
      { class: 'screen levels' },
      h(
        'header',
        { id: 'toolbar' },
        h(
          'div',
          { id: 'logo' },
          h('button', { type: 'button', title: 'Back (Esc)', onclick: () => actions.back() }, '◀ Back'),
          h('b', {}, 'N.A.N.A.'),
          h('span', {}, 'Puzzles'),
        ),
        h('div', { id: 'controls' }, h('span', { id: 'status' }, `${solved.size} / ${total} solved`)),
      ),
      h('main', { class: 'level-list' }, ...chapters),
    );
    this.first = first;
    this.onKey = (e) => {
      if (e.key === 'Escape') actions.back();
    };
  }

  start(): void {
    (this.first ?? this.element.querySelector<HTMLButtonElement>('.level-card:not(:disabled)'))?.focus();
    window.addEventListener('keydown', this.onKey);
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKey);
    this.element.remove();
  }
}

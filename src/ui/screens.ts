import { Simulation, STEP } from '../core/sim';
import { t } from '../i18n';
import { levelText } from '../levels/text';
import { demoScene } from '../levels/demo';
import { allLevels, CHAPTERS } from '../levels/index';
import type { Level } from '../levels/types';
import { Nana } from '../mascot/nana';
import { pawPrints } from '../mascot/sprites';
import { CanvasRenderer } from '../render/canvas';
import { h } from './dom';
import { settings } from './settings';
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
  private readonly nana = settings().showNana ? new Nana(demoScene.width, this.sim) : null;
  private frameHandle = 0;
  private last = 0;
  private acc = 0;

  constructor(actions: { puzzles(): void; freePlay(): void; workshop(): void; settings(): void }) {
    const canvas = h('canvas', { class: 'title-bg', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'title-stage' }, canvas);
    const puzzles = h('button', { type: 'button', class: 'go big', onclick: () => actions.puzzles() }, t('Puzzles'));
    this.element = h(
      'div',
      { class: 'screen title' },
      stage,
      h(
        'div',
        { class: 'title-card' },
        h('h1', { dir: 'ltr' }, 'N.A.N.A.'),
        h('p', { class: 'subtitle', dir: 'ltr' }, t('Nifty Apparatus for Needless Automation')),
        h(
          'p',
          // Always in English, like the game's name.
          { class: 'slogan', lang: 'en', dir: 'ltr' },
          'Powered by physics. Approved by a beagle.',
          ' ',
          h('img', { class: 'paws', src: pawPrints(), alt: '🐾', draggable: 'false' }),
        ),
        h(
          'nav',
          {},
          puzzles,
          h('button', { type: 'button', class: 'big', onclick: () => actions.freePlay() }, t('Free play')),
          h('button', { type: 'button', class: 'big', onclick: () => actions.workshop() }, t('Workshop')),
          h('button', { type: 'button', class: 'big', onclick: () => actions.settings() }, t('Settings')),
          matchMedia('(pointer: coarse)').matches && document.fullscreenEnabled
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'big',
                  onclick: () => {
                    void document.documentElement.requestFullscreen().catch(() => {});
                  },
                },
                t('Fullscreen'),
              )
            : null,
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
    const dt = this.last ? (t - this.last) / 1000 : 0;
    this.nana?.update(dt, { sim: this.sim, running: true, pointer: null, idle: 0, still: settings().reducedMotion });
    const sprites = this.nana?.sprites() ?? [];
    if (settings().reducedMotion) {
      // A still picture of the machine.
      this.last = t;
      this.renderer.draw(this.sim, { sprites });
      this.frameHandle = requestAnimationFrame((tt) => this.frame(tt));
      return;
    }
    this.acc += Math.min(this.last ? (t - this.last) / 1000 : 0, 0.25);
    this.last = t;
    while (this.acc >= STEP) {
      this.sim.step();
      this.acc -= STEP;
    }
    if (this.sim.time > DEMO_LOOP) this.sim = new Simulation(demoScene);
    this.renderer.draw(this.sim, { sprites });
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

  constructor(actions: { back(): void; open(level: Level): void; ending(): void }, unlockAll = false) {
    const progress = loadProgress();
    const solved = new Set(Object.keys(progress.solved));
    const unlocked = unlockedLevels(solved, unlockAll);
    const total = allLevels().length;
    let first: HTMLButtonElement | null = null;

    const chapters = CHAPTERS.map((c, ci) =>
      h(
        'section',
        { class: 'chapter' },
        h('h2', {}, `${ci + 1}. ${t(c.title)}`),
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
                'aria-label': `${levelLabel(l)} ${levelText(l, 'title')}${done ? `, ${t('solved')}` : open ? '' : `, ${t('locked')}`}`,
              },
              h('span', { class: 'num' }, levelLabel(l)),
              h('span', { class: 'name' }, levelText(l, 'title')),
              h('span', { class: 'state' }, done ? `✔ ${done.time.toFixed(1)}s` : open ? t('New') : t('Locked')),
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
          h('button', { type: 'button', title: t('Back (Esc)'), onclick: () => actions.back() }, t('◀ Back')),
          h('b', { dir: 'ltr' }, 'N.A.N.A.'),
          h('span', {}, t('Puzzles')),
        ),
        h(
          'div',
          { id: 'controls' },
          // Every puzzle solved: the ending can be watched again.
          solved.size >= total || unlockAll
            ? h('button', { type: 'button', class: 'ending-button', onclick: () => actions.ending() }, t('Watch the ending'))
            : null,
          h('span', { id: 'status' }, t('{n} / {total} solved', { n: solved.size, total })),
        ),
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

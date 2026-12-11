import type { Goal } from '../core/goals';
import { t } from '../i18n';
import { LINK_NAMES } from '../core/links';
import type { PartDesc } from '../core/scene';
import type { Level } from '../levels/types';
import { allParts, getPart } from '../parts/registry';
import { clear, h } from './dom';

export interface PanelHost {
  /** The part selected on the board, if any. */
  selected(): PartDesc | undefined;
  /** The level changed: save it and redraw. */
  changed(): void;
}

const CONNECTORS = ['link.rope', 'link.belt', 'link.wire'] as const;

function binName(key: string): string {
  const link = /^link\.(rope|belt|wire)$/.exec(key);
  return t(link ? LINK_NAMES[link[1] as 'rope' | 'belt' | 'wire'] : getPart(key).name);
}

function partName(level: Level, id: string): string {
  const p = level.scene.parts.find((q) => q.id === id);
  return p ? `${t(getPart(p.type).name)} (${id})` : id;
}

function describeGoal(level: Level, g: Goal): string {
  switch (g.kind) {
    case 'inZone':
      return g.part ? t('{name} reaches its zone', { name: partName(level, g.part) }) : t('{n} × {name} in the zone', { n: g.count ?? 1, name: t(getPart(g.type!).name) });
    case 'state':
      return t('{name}: {state}', { name: partName(level, g.part), state: t(g.value === false ? 'off' : g.key) });
    case 'gone':
      return t('{name} is gone', { name: partName(level, g.part) });
  }
}

/** Goals that make sense for a part, as [label, goal] pairs. */
function goalsFor(p: PartDesc): [string, Goal][] {
  const out: [string, Goal][] = [];
  const dynamicLike = !['wall.brick', 'wall.stone', 'girder', 'ramp.wood', 'trampoline', 'pulley', 'hook', 'outlet', 'battery', 'motor', 'generator', 'switch', 'bulb', 'fan', 'needle', 'scissors', 'conveyor', 'gear', 'paddlewheel'].includes(p.type);
  if (dynamicLike) out.push([t('Must reach a zone'), { kind: 'inZone', part: p.id, zone: { x: Math.max(1, Math.round(p.x) + 3), y: 1, w: 3, h: 2 } }]);
  if (p.type === 'bulb') out.push([t('Must light up'), { kind: 'state', part: p.id, key: 'lit' }]);
  if (p.type === 'balloon') out.push([t('Must pop'), { kind: 'state', part: p.id, key: 'popped' }]);
  if (p.type === 'dynamite') out.push([t('Must explode'), { kind: 'state', part: p.id, key: 'exploded' }]);
  if (p.type === 'candle') out.push([t('Must be lit'), { kind: 'state', part: p.id, key: 'lit' }], [t('Must go out'), { kind: 'state', part: p.id, key: 'lit', value: false }]);
  if (p.type === 'switch') out.push([t('Must be flipped'), { kind: 'state', part: p.id, key: 'on', value: !p.on }]);
  if (p.type === 'scissors') out.push([t('Must snip'), { kind: 'state', part: p.id, key: 'snipped' }]);
  if (dynamicLike) out.push([t('Must be gone'), { kind: 'gone', part: p.id }]);
  return out;
}

/** The level editor's "Puzzle" tab: texts, timing, the player's bin and the goals. */
export class PuzzlePanel {
  readonly element = h('div', { class: 'puzzle-panel' });

  constructor(
    private readonly level: Level,
    private readonly host: PanelHost,
  ) {}

  render(): void {
    const l = this.level;
    clear(this.element);
    const field = (label: string, input: HTMLElement) => h('label', { class: 'field' }, h('span', {}, label), input);
    const text = (key: 'title' | 'goal' | 'hint', multiline: boolean) => {
      const el = multiline ? h('textarea', { rows: 3 }) : h('input', { type: 'text' });
      (el as HTMLInputElement).value = l[key] ?? '';
      el.addEventListener('input', () => {
        l[key] = (el as HTMLInputElement).value;
        this.host.changed();
      });
      return el;
    };
    const num = (value: number, min: number, max: number, step: number, set: (v: number) => void) => {
      const el = h('input', { type: 'number', min, max, step });
      el.value = String(value);
      el.addEventListener('change', () => {
        const v = Math.min(max, Math.max(min, Number(el.value) || 0));
        el.value = String(v);
        set(v);
        this.host.changed();
      });
      return el;
    };

    this.element.append(
      h('h2', {}, t('Puzzle')),
      field(t('Title'), text('title', false)),
      field(t('Goal (shown to the player)'), text('goal', true)),
      field(t('Hint'), text('hint', true)),
      h(
        'div',
        { class: 'field-row' },
        field(t('Time limit (s)'), num(l.timeLimit ?? 30, 5, 120, 5, (v) => (l.timeLimit = v))),
        field(t('Hold (s)'), num(l.hold ?? 1, 0, 10, 0.5, (v) => (l.hold = v))),
      ),
    );

    // The player's bin.
    const rows = h('div', { class: 'bin-rows' });
    for (const [key, n] of Object.entries(l.bin)) {
      const set = (v: number) => {
        if (v <= 0) delete l.bin[key];
        else l.bin[key] = v;
        this.host.changed();
        this.render();
      };
      rows.append(
        h(
          'div',
          { class: 'bin-row' },
          h('span', {}, binName(key)),
          h('button', { type: 'button', title: t('One fewer'), onclick: () => set(n - 1) }, '−'),
          h('b', {}, String(n)),
          h('button', { type: 'button', title: t('One more'), onclick: () => set(n + 1) }, '+'),
        ),
      );
    }
    const add = h('select', { 'aria-label': t('Add a part to the player’s bin') });
    add.append(h('option', { value: '' }, t('Add a part…')));
    for (const key of [...allParts().map((p) => p.type), ...CONNECTORS]) {
      if (!(key in l.bin)) add.append(h('option', { value: key }, binName(key)));
    }
    add.addEventListener('change', () => {
      if (!add.value) return;
      l.bin[add.value] = 1;
      this.host.changed();
      this.render();
    });
    this.element.append(h('h3', {}, t('Player’s parts')), rows.childElementCount ? rows : h('p', { class: 'muted' }, t('None yet: the player can only press Start.')), add);

    // Goals.
    const goals = h('ul', { class: 'goal-list' });
    l.goals.forEach((g, i) => {
      goals.append(
        h(
          'li',
          {},
          h('span', {}, describeGoal(l, g)),
          h(
            'button',
            {
              type: 'button',
              title: t('Remove this goal'),
              onclick: () => {
                l.goals.splice(i, 1);
                this.host.changed();
                this.render();
              },
            },
            '×',
          ),
        ),
      );
    });
    this.element.append(h('h3', {}, t('Goals (all at once)')), l.goals.length ? goals : h('p', { class: 'muted' }, t('No goals yet.')));
    const sel = this.host.selected();
    if (sel) {
      const options = goalsFor(sel);
      this.element.append(
        h('p', { class: 'muted' }, t('Selected: {name}', { name: partName(l, sel.id) })),
        h(
          'div',
          { class: 'goal-buttons' },
          ...options.map(([label, goal]) =>
            h(
              'button',
              {
                type: 'button',
                onclick: () => {
                  l.goals.push(structuredClone(goal));
                  this.host.changed();
                  this.render();
                },
              },
              label,
            ),
          ),
        ),
      );
      if (!options.length) this.element.append(h('p', { class: 'muted' }, t('This part has no goals to give.')));
    } else {
      this.element.append(h('p', { class: 'muted' }, t('Select a part on the board to give it a goal. Drag a goal zone to move it, its corner to resize it.')));
    }
  }
}

import type { EditorModel } from '../editor/model';
import { getPart } from '../parts/registry';
import { CATEGORY_NAMES, type Category } from '../parts/types';
import { partIcon } from '../render/icons';
import { clear, h } from './dom';

export interface BinCallbacks {
  /** Pointer pressed on a bin item: start dragging a new part. */
  onDragStart(type: string, e: PointerEvent): void;
  /** Item activated with the keyboard: place it at the centre of the board. */
  onActivate(type: string): void;
}

/** The parts bin: what the player may still place, grouped by category. */
export class PartsBin {
  readonly element: HTMLElement;

  constructor(
    private readonly model: () => EditorModel,
    private readonly callbacks: BinCallbacks,
  ) {
    this.element = h('aside', { id: 'bin', 'aria-label': 'Parts bin' });
  }

  render(): void {
    const model = this.model();
    clear(this.element);
    this.element.append(h('h2', {}, 'Parts'));
    const groups = new Map<Category, string[]>();
    for (const type of model.bin.keys()) {
      const cat = getPart(type).category;
      groups.set(cat, [...(groups.get(cat) ?? []), type]);
    }
    if (groups.size === 0) this.element.append(h('p', { class: 'empty' }, 'No parts for this one: just press Start.'));
    for (const [cat, types] of groups) {
      const list = h('div', { class: 'bin-items' });
      for (const type of types) list.append(this.item(type, model.remaining(type)));
      this.element.append(h('h3', {}, CATEGORY_NAMES[cat]), list);
    }
  }

  private item(type: string, count: number): HTMLElement {
    const def = getPart(type);
    const empty = count <= 0;
    const btn = h(
      'button',
      {
        type: 'button',
        class: 'bin-item',
        title: `${def.name}: drag it onto the board`,
        'aria-label': Number.isFinite(count) ? `${def.name}, ${count} left` : def.name,
        disabled: empty,
        onkeydown: ((e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            this.callbacks.onActivate(type);
          }
        }) as EventListener,
        onpointerdown: ((e: PointerEvent) => {
          if (empty || e.button !== 0) return;
          e.preventDefault();
          this.callbacks.onDragStart(type, e);
        }) as EventListener,
      },
      h('img', { src: partIcon(type), alt: '', draggable: 'false' }),
      h('span', { class: 'name' }, def.name),
      Number.isFinite(count) ? h('span', { class: 'count' }, `×${count}`) : null,
    );
    return btn;
  }
}

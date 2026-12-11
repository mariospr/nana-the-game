import { LINK_NAMES } from '../core/links';
import { t } from '../i18n';
import type { LinkKind } from '../core/scene';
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
  /** A rope, belt or wire tool was picked. */
  onLinkTool(kind: LinkKind): void;
}

/** Bin keys like "link.rope" are connectors, not parts. */
export function linkKindOf(key: string): LinkKind | null {
  const m = /^link\.(rope|belt|wire)$/.exec(key);
  return m ? (m[1] as LinkKind) : null;
}

const linkIcons = new Map<LinkKind, string>();

/** Small pixel icons for the connector tools: a coil of rope, a belt loop, a plug on a wire. */
function linkIcon(kind: LinkKind): string {
  const hit = linkIcons.get(kind);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 40;
  const g = c.getContext('2d')!;
  const dot = (x: number, y: number, color: string, s = 2) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), s, s);
  };
  if (kind === 'rope') {
    for (let r = 6; r <= 14; r += 4) for (let a = 0; a < 6.28; a += 0.12) dot(20 + Math.cos(a) * r, 20 + Math.sin(a) * r * 0.7, a % 0.7 < 0.35 ? '#c28569' : '#8f563b');
  } else if (kind === 'belt') {
    for (const [cx, r] of [[11, 6], [29, 4]] as const) for (let a = 0; a < 6.28; a += 0.2) dot(cx + Math.cos(a) * r, 20 + Math.sin(a) * r, '#5a6988', 2);
    for (let x = 11; x <= 29; x += 2) {
      dot(x, 14 + ((x - 11) / 18) * 2, '#262b44');
      dot(x, 26 - ((x - 11) / 18) * 2, '#262b44');
    }
  } else {
    for (let x = 4; x < 30; x++) dot(x, 22 + Math.sin(x / 4) * 5, '#e43b44', 2);
    g.fillStyle = '#c0cbdc';
    g.fillRect(29, 14, 8, 10);
    g.fillStyle = '#1a1c2c';
    g.fillRect(37, 16, 3, 2);
    g.fillRect(37, 20, 3, 2);
  }
  const url = c.toDataURL();
  linkIcons.set(kind, url);
  return url;
}

/** The parts bin: what the player may still place, grouped by category. */
export class PartsBin {
  readonly element: HTMLElement;

  constructor(
    private readonly model: () => EditorModel,
    private readonly callbacks: BinCallbacks,
  ) {
    this.element = h('aside', { id: 'bin', 'aria-label': t('Parts bin') });
  }

  render(): void {
    const model = this.model();
    clear(this.element);
    this.element.append(h('h2', {}, t('Parts')));
    const groups = new Map<Category, string[]>();
    for (const type of model.bin.keys()) {
      const cat: Category = linkKindOf(type) ? 'links' : getPart(type).category;
      groups.set(cat, [...(groups.get(cat) ?? []), type]);
    }
    if (groups.size === 0) this.element.append(h('p', { class: 'empty' }, t('No parts for this one: just press Start.')));
    for (const [cat, types] of groups) {
      const list = h('div', { class: 'bin-items' });
      for (const type of types) list.append(this.item(type, model.remaining(type)));
      this.element.append(h('h3', {}, t(CATEGORY_NAMES[cat])), list);
    }
  }

  private item(type: string, count: number): HTMLElement {
    const kind = linkKindOf(type);
    if (kind) return this.linkItem(kind, count);
    const def = getPart(type);
    const name = t(def.name);
    const empty = count <= 0;
    const btn = h(
      'button',
      {
        type: 'button',
        class: 'bin-item',
        title: t('{name}: drag it onto the board', { name }),
        'aria-label': Number.isFinite(count) ? t('{name}, {n} left', { name, n: count }) : name,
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
      h('span', { class: 'name' }, name),
      Number.isFinite(count) ? h('span', { class: 'count' }, `×${count}`) : null,
    );
    return btn;
  }

  private linkItem(kind: LinkKind, count: number): HTMLElement {
    const name = t(LINK_NAMES[kind]);
    const empty = count <= 0;
    return h(
      'button',
      {
        type: 'button',
        class: 'bin-item',
        title: t('{name}: click it, then click the two things to join', { name }),
        'aria-label': Number.isFinite(count) ? t('{name}, {n} left', { name, n: count }) : name,
        disabled: empty,
        onclick: () => !empty && this.callbacks.onLinkTool(kind),
      },
      h('img', { src: linkIcon(kind), alt: '', draggable: 'false' }),
      h('span', { class: 'name' }, name),
      Number.isFinite(count) ? h('span', { class: 'count' }, `×${count}`) : null,
    );
  }
}

/** Display name of a bin entry: a part or a connector, in the current language. */
export function binName(key: string): string {
  const kind = linkKindOf(key);
  return t(kind ? LINK_NAMES[kind] : getPart(key).name);
}

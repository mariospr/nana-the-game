import { h } from './dom';

export interface ModalAction {
  label: string;
  primary?: boolean;
  onClick(): void;
}

export interface ModalOptions {
  title: string;
  body: (Node | string)[];
  actions: ModalAction[];
  /** Called on Escape; if absent, Escape does nothing. */
  onDismiss?(): void;
  className?: string;
}

/** A chunky dialog over `parent`. Returns a function that closes it. */
export function showModal(parent: HTMLElement, o: ModalOptions): () => void {
  const buttons = o.actions.map((a) =>
    h('button', { type: 'button', class: a.primary ? 'go' : '', onclick: () => (close(), a.onClick()) }, a.label),
  );
  const dialog = h(
    'div',
    { class: `modal ${o.className ?? ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title },
    h('h2', {}, o.title),
    ...o.body.map((b) => (typeof b === 'string' ? h('p', {}, b) : b)),
    h('div', { class: 'modal-actions' }, ...buttons),
  );
  const backdrop = h('div', { class: 'modal-backdrop' }, dialog);
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape' && o.onDismiss) {
      e.preventDefault();
      close();
      o.onDismiss();
    }
  };
  // Capture phase, so the game's own shortcuts don't fire behind the dialog.
  window.addEventListener('keydown', onKey, true);
  let closed = false;
  function close(): void {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onKey, true);
    backdrop.remove();
  }
  parent.append(backdrop);
  (buttons.find((_, i) => o.actions[i].primary) ?? buttons[0])?.focus();
  return close;
}

/** A short message at the bottom of `parent` that fades away. */
export function toast(parent: HTMLElement, text: string, ms = 4000): void {
  parent.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, text);
  parent.append(el);
  setTimeout(() => el.remove(), ms);
}

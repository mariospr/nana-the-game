import { deleteCustomLevel, exportLevel, importLevel, loadCustomLevels, newCustomLevel, saveCustomLevel, type CustomLevel } from './custom';
import { t } from '../i18n';
import { clear, h } from './dom';
import { showModal } from './modal';
import type { Screen } from './screens';

export interface WorkshopActions {
  back(): void;
  edit(level: CustomLevel): void;
  play(level: CustomLevel): void;
}

/** Copies text, falling back to selecting it for the user to copy. */
async function copy(text: string, area: HTMLTextAreaElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    area.focus();
    area.select();
    return false;
  }
}

/** The level editor's home: your own puzzles, new ones, import and export. */
export class WorkshopScreen implements Screen {
  readonly element: HTMLElement;
  private readonly list = h('main', { class: 'level-list workshop' });
  private readonly onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !this.element.querySelector('.modal')) this.actions.back();
  };

  constructor(private readonly actions: WorkshopActions) {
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
          h('span', {}, t('Workshop')),
        ),
        h(
          'div',
          { id: 'controls' },
          h('button', { type: 'button', onclick: () => this.importDialog() }, t('Import')),
          h(
            'button',
            {
              type: 'button',
              class: 'go',
              onclick: () => {
                const level = newCustomLevel();
                saveCustomLevel(level);
                actions.edit(level);
              },
            },
            t('New puzzle'),
          ),
        ),
      ),
      this.list,
    );
  }

  start(): void {
    this.render();
    window.addEventListener('keydown', this.onKey);
    this.element.querySelector<HTMLButtonElement>('.go')?.focus();
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKey);
    this.element.remove();
  }

  private render(): void {
    clear(this.list);
    const levels = loadCustomLevels().sort((a, b) => b.updated - a.updated);
    this.list.append(h('h2', {}, t('Your puzzles')));
    if (!levels.length) {
      this.list.append(
        h('p', { class: 'muted' }, t('Build a machine, give it goals and decide which parts the player gets. Test it to prove it can be solved, then share it with Export.')),
      );
      return;
    }
    const grid = h('div', { class: 'level-grid' });
    for (const level of levels) {
      grid.append(
        h(
          'div',
          { class: `level-card custom${level.verified ? ' solved' : ''}` },
          h('span', { class: 'name' }, level.title),
          h('span', { class: 'state' }, level.verified ? t('✔ Tested') : t('Not tested yet')),
          h(
            'div',
            { class: 'card-actions' },
            h('button', { type: 'button', onclick: () => this.actions.edit(level) }, t('Edit')),
            h('button', { type: 'button', onclick: () => this.actions.play(level) }, t('Play')),
            h('button', { type: 'button', onclick: () => this.exportDialog(level) }, t('Export')),
            h('button', { type: 'button', onclick: () => this.deleteDialog(level) }, t('Delete')),
          ),
        ),
      );
    }
    this.list.append(grid);
  }

  private exportDialog(level: CustomLevel): void {
    const text = exportLevel(level);
    const area = h('textarea', { class: 'json', rows: 12, readonly: true, 'aria-label': t('Puzzle data') });
    area.value = text;
    const status = h('p', { class: 'muted' }, t('Anyone can import this text into their own Workshop.'));
    showModal(this.element, {
      title: t('Export “{title}”', { title: level.title }),
      body: [status, area],
      actions: [
        {
          label: t('Copy'),
          primary: true,
          onClick: () => {
            void copy(text, area).then((ok) => {
              if (!ok) this.exportDialog(level);
            });
          },
        },
        { label: t('Close'), onClick: () => {} },
      ],
      onDismiss: () => {},
    });
  }

  private importDialog(error = ''): void {
    const area = h('textarea', { class: 'json', rows: 12, placeholder: t('Paste puzzle text here'), 'aria-label': t('Puzzle data') });
    showModal(this.element, {
      title: t('Import a puzzle'),
      body: [error ? h('p', { class: 'error' }, error) : h('p', { class: 'muted' }, t('Paste the text someone exported from their Workshop.')), area],
      actions: [
        {
          label: t('Import'),
          primary: true,
          onClick: () => {
            const result = importLevel(area.value);
            if (typeof result === 'string') {
              this.importDialog(result);
              return;
            }
            saveCustomLevel(result);
            this.render();
          },
        },
        { label: t('Cancel'), onClick: () => {} },
      ],
      onDismiss: () => {},
    });
    area.focus();
  }

  private deleteDialog(level: CustomLevel): void {
    showModal(this.element, {
      title: t('Delete puzzle?'),
      body: [t('“{title}” will be gone for good.', { title: level.title })],
      actions: [
        { label: t('Keep it'), primary: true, onClick: () => {} },
        {
          label: t('Delete'),
          onClick: () => {
            deleteCustomLevel(level.id);
            this.render();
          },
        },
      ],
      onDismiss: () => {},
    });
  }
}

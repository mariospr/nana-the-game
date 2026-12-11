import { t } from '../i18n';
import { h } from './dom';
import { showModal } from './modal';
import type { Screen } from './screens';
import { settings, updateSettings, type Lang } from './settings';

const LANGS: [Lang, string][] = [
  ['en', 'English'],
  ['es', 'Español'],
];

/** Removes saved progress and attempts, keeping settings and Workshop puzzles. */
function resetProgress(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('nana.progress.') || key.startsWith('nana.attempt.')) localStorage.removeItem(key);
    }
  } catch {
    // Nothing to reset.
  }
}

export class SettingsScreen implements Screen {
  readonly element: HTMLElement;
  private readonly onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !this.element.querySelector('.modal')) this.back();
  };

  constructor(
    private readonly back: () => void,
    /** The language changed: rebuild the screens. */
    private readonly relabel: () => void,
  ) {
    const s = settings();
    const slider = (label: string, value: number, set: (v: number) => void) => {
      const input = h('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': label });
      input.value = String(Math.round(value * 100));
      input.addEventListener('input', () => set(Number(input.value) / 100));
      return h('label', { class: 'field' }, h('span', {}, label), input);
    };
    const lang = h('select', { 'aria-label': t('Language') });
    for (const [code, name] of LANGS) {
      const o = h('option', { value: code }, name);
      if (code === s.lang) o.selected = true;
      lang.append(o);
    }
    lang.addEventListener('change', () => {
      updateSettings({ lang: lang.value as Lang });
      this.relabel();
    });
    const nana = h('input', { type: 'checkbox' });
    nana.checked = s.showNana;
    nana.addEventListener('change', () => updateSettings({ showNana: nana.checked }));
    const motion = h('input', { type: 'checkbox' });
    motion.checked = s.reducedMotion;
    motion.addEventListener('change', () => updateSettings({ reducedMotion: motion.checked }));

    this.element = h(
      'div',
      { class: 'screen levels' },
      h(
        'header',
        { id: 'toolbar' },
        h(
          'div',
          { id: 'logo' },
          h('button', { type: 'button', title: t('Back (Esc)'), onclick: () => back() }, t('◀ Back')),
          h('b', {}, 'N.A.N.A.'),
          h('span', {}, t('Settings')),
        ),
      ),
      h(
        'main',
        { class: 'level-list settings' },
        slider(t('Sound effects'), s.sfx, (v) => updateSettings({ sfx: v })),
        slider(t('Music'), s.music, (v) => updateSettings({ music: v })),
        h('label', { class: 'field' }, h('span', {}, t('Language')), lang),
        h('label', { class: 'check' }, nana, h('span', {}, t('Show Nana, the beagle'))),
        h('label', { class: 'check' }, motion, h('span', {}, t('Fewer moving decorations'))),
        h(
          'div',
          { class: 'settings-actions' },
          document.fullscreenEnabled
            ? h(
                'button',
                {
                  type: 'button',
                  onclick: () => {
                    if (document.fullscreenElement) void document.exitFullscreen();
                    else void document.documentElement.requestFullscreen().catch(() => {});
                  },
                },
                t('Fullscreen'),
              )
            : null,
          h('button', { type: 'button', onclick: () => this.confirmReset() }, t('Reset progress')),
        ),
      ),
    );
  }

  start(): void {
    window.addEventListener('keydown', this.onKey);
    this.element.querySelector<HTMLInputElement>('input')?.focus();
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKey);
    this.element.remove();
  }

  private confirmReset(): void {
    showModal(this.element, {
      title: t('Reset progress?'),
      body: [t('Every solved puzzle and saved machine will be forgotten. Your Workshop puzzles stay.')],
      actions: [
        { label: t('Cancel'), primary: true, onClick: () => {} },
        { label: t('Reset'), onClick: resetProgress },
      ],
      onDismiss: () => {},
    });
  }
}

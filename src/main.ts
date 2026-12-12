import '@fontsource/silkscreen/400.css';
import { t } from './i18n';
import { levelText } from './levels/text';
import '@fontsource/silkscreen/700.css';
import '@fontsource/vt323/400.css';
import { audioStream, playTune, sfx, startMusic, unlockAudio } from './audio/sound';
import { tuneFor } from './audio/tunes';
import { demoScene } from './levels/demo';
import { showcaseScene } from './levels/showcase';
import { allLevels, findLevel, nextLevel } from './levels/index';
import type { Level } from './levels/types';
import { allParts } from './parts/registry';
import { PlayScreen } from './ui/play';
import { LevelsScreen, levelLabel, TitleScreen, type Screen } from './ui/screens';
import { saveCustomLevel, type CustomLevel } from './ui/custom';
import { saveAttempt, type Attempt } from './ui/storage';
import { startGamepadCursor } from './ui/gamepad';
import { SettingsScreen } from './ui/settings-screen';
import { onSettings, settings } from './ui/settings';
import { WorkshopScreen } from './ui/workshop';
import { EndingScreen } from './ui/ending';

const root = document.getElementById('app')!;

// The page speaks the game's language (for screen readers and hyphenation),
// right to left for Persian, Arabic and Hebrew.
const setLang = () => {
  const { lang } = settings();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' || lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr';
};
setLang();
onSettings(setLang);

// Audio may only start after a user gesture; button clicks get a blip.
const wake = () => {
  unlockAudio();
  startMusic();
};
window.addEventListener('pointerdown', wake);
window.addEventListener('keydown', wake);
startGamepadCursor();

document.addEventListener('click', (e) => {
  if ((e.target as Element | null)?.closest?.('button:not(.bin-item)')) sfx.click();
});
const params = new URLSearchParams(location.search);
/** Development: ?unlock opens every level. */
const unlockAll = import.meta.env.DEV && params.has('unlock');

let current: Screen | null = null;

function show(screen: Screen): void {
  current?.destroy();
  current = screen;
  root.append(screen.element);
  screen.start();
  if (import.meta.env.DEV) Object.assign(window, { nana: screen });
}

/**
 * Hooks for native shells such as the Android app. back() acts like Escape
 * (stop the machine, close a dialog, leave the screen) and returns false on
 * the title screen, where the shell should close instead.
 */
Object.assign(window, {
  nanaHost: {
    back(): boolean {
      if (current instanceof TitleScreen) return false;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return true;
    },
  },
});

function title(): void {
  show(new TitleScreen({ puzzles: levels, freePlay: () => freePlay(), workshop, settings: openSettings }));
}

function levels(): void {
  show(new LevelsScreen({ back: title, open: play, ending }, unlockAll));
}

function freePlay(scene = demoScene): void {
  const bin = new Map([...allParts().map((p) => p.type), 'link.rope', 'link.belt', 'link.wire'].map((t) => [t, Infinity]));
  show(new PlayScreen({ title: t('Free play'), scene, bin, onExit: title }));
}

function openSettings(): void {
  show(new SettingsScreen(title, openSettings));
}

function workshop(): void {
  show(new WorkshopScreen({ back: title, edit: editLevel, play: (l) => playCustom(l, workshop) }));
}

function editLevel(level: CustomLevel): void {
  show(
    new PlayScreen({
      title: t('Editing · {title}', { title: level.title }),
      level,
      onExit: workshop,
      edit: { onChange: () => saveCustomLevel(level), onTest: () => playCustom(level, () => editLevel(level)) },
    }),
  );
}

/** Plays a Workshop puzzle; solving it proves it can be solved and keeps the machine as its solution. */
function playCustom(level: CustomLevel, back: () => void): void {
  saveCustomLevel(level);
  show(
    new PlayScreen({
      title: level.title,
      label: t('Workshop'),
      level,
      onExit: back,
      onSolved: (machine: Attempt) => {
        level.solution = machine;
        level.verified = true;
        saveCustomLevel(level);
      },
    }),
  );
}

function play(level: Level): void {
  const next = nextLevel(level.id);
  // Each puzzle has its tune: the ten take turns through the game. Menus keep the last one.
  playTune(tuneFor(allLevels().indexOf(level)));
  show(
    new PlayScreen({
      title: levelText(level, 'title'),
      label: levelLabel(level),
      level,
      onExit: levels,
      onNext: next ? () => play(next) : undefined,
      onEnding: next ? undefined : ending,
    }),
  );
}

/** The ending: a parade of every puzzle, starring Nana. */
function ending(): void {
  show(new EndingScreen({ back: levels }));
}

// Development: ?ending opens the ending, ?level=<id> opens a level directly
// (add &solution to load its known solution).
if (import.meta.env.DEV) Object.assign(window, { nanaAudio: { audioStream } });
const devLevel = import.meta.env.DEV && params.get('level');
const level = devLevel ? findLevel(devLevel) : undefined;
if (import.meta.env.DEV && params.has('ending')) {
  ending();
} else if (import.meta.env.DEV && params.get('scene') === 'showcase') {
  freePlay(showcaseScene);
} else if (level) {
  if (params.has('solution')) saveAttempt(level.id, { parts: level.solution.parts, links: level.solution.links ?? [] });
  play(level);
} else {
  title();
}

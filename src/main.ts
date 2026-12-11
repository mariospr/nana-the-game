import { demoScene } from './levels/demo';
import { showcaseScene } from './levels/showcase';
import { findLevel, nextLevel } from './levels/index';
import type { Level } from './levels/types';
import { allParts } from './parts/registry';
import { PlayScreen } from './ui/play';
import { LevelsScreen, levelLabel, TitleScreen, type Screen } from './ui/screens';
import { saveAttempt } from './ui/storage';

const root = document.getElementById('app')!;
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

function title(): void {
  show(new TitleScreen({ puzzles: levels, freePlay: () => freePlay() }));
}

function levels(): void {
  show(new LevelsScreen({ back: title, open: play }, unlockAll));
}

function freePlay(scene = demoScene): void {
  const bin = new Map([...allParts().map((p) => p.type), 'link.rope', 'link.belt', 'link.wire'].map((t) => [t, Infinity]));
  show(new PlayScreen({ title: 'Free play', scene, bin, onExit: title }));
}

function play(level: Level): void {
  const next = nextLevel(level.id);
  show(
    new PlayScreen({
      title: level.title,
      label: levelLabel(level),
      level,
      onExit: levels,
      onNext: next ? () => play(next) : undefined,
    }),
  );
}

// Development: ?level=<id> opens a level directly; add &solution to load its known solution.
const devLevel = import.meta.env.DEV && params.get('level');
const level = devLevel ? findLevel(devLevel) : undefined;
if (import.meta.env.DEV && params.get('scene') === 'showcase') {
  freePlay(showcaseScene);
} else if (level) {
  if (params.has('solution')) saveAttempt(level.id, { parts: level.solution.parts, links: level.solution.links ?? [] });
  play(level);
} else {
  title();
}

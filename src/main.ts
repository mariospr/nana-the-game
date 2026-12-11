import { allParts } from './parts/registry';
import { demoScene } from './levels/demo';
import { PlayScreen } from './ui/play';

// Free play: the demo board with an unlimited supply of every part.
const bin = new Map(allParts().map((p) => [p.type, Infinity]));
const screen = new PlayScreen({ title: 'Free play', scene: demoScene, bin });
document.getElementById('app')!.append(screen.element);
screen.start();

// Development hook for scripted UI checks.
if (import.meta.env.DEV) Object.assign(window, { nana: screen });

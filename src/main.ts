import { Simulation, STEP } from './core/sim';
import type { SceneDesc } from './core/scene';
import { demoScene } from './levels/demo';
import { CanvasRenderer } from './render/canvas';

type Mode = 'edit' | 'run';

/** Never simulate more than this many steps per frame (avoids a spiral after a stall). */
const MAX_STEPS_PER_FRAME = 12;

class Game {
  private mode: Mode = 'edit';
  private sim: Simulation;
  private readonly renderer: CanvasRenderer;
  private accumulator = 0;
  private lastTime = 0;

  constructor(
    private scene: SceneDesc,
    private readonly ui: { run: HTMLButtonElement; status: HTMLElement; screen: HTMLCanvasElement },
  ) {
    this.sim = new Simulation(scene);
    this.renderer = new CanvasRenderer(ui.screen, scene.width, scene.height);
    ui.run.addEventListener('click', () => this.toggle());
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.toggle();
      }
    });
    window.addEventListener('resize', () => this.renderer.resize());
    requestAnimationFrame((t) => this.frame(t));
  }

  /** Start runs a fresh simulation; Stop throws it away and shows the layout again. */
  private toggle(): void {
    this.mode = this.mode === 'edit' ? 'run' : 'edit';
    this.sim = new Simulation(this.scene);
    this.accumulator = 0;
    this.ui.run.innerHTML = this.mode === 'run' ? '&#9632; Stop' : '&#9654; Start';
    this.ui.run.classList.toggle('running', this.mode === 'run');
  }

  private frame(time: number): void {
    const dt = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;
    if (this.mode === 'run') {
      this.accumulator += dt;
      let steps = 0;
      while (this.accumulator >= STEP && steps < MAX_STEPS_PER_FRAME) {
        this.sim.step();
        this.accumulator -= STEP;
        steps++;
      }
      if (steps === MAX_STEPS_PER_FRAME) this.accumulator = 0;
    }
    this.ui.status.textContent = this.mode === 'run' ? `RUN  ${(this.sim.tick * STEP).toFixed(1)}s` : 'EDIT';
    this.renderer.draw(this.sim);
    requestAnimationFrame((t) => this.frame(t));
  }
}

new Game(demoScene, {
  run: document.getElementById('run') as HTMLButtonElement,
  status: document.getElementById('status')!,
  screen: document.getElementById('screen') as HTMLCanvasElement,
});

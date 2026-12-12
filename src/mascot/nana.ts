import type { Body } from 'planck';
import type { Simulation } from '../core/sim';
import { TEXELS } from '../render/textures';
import { iconFrame, nanaFrame, type Icon, type Pose, type TailPose } from './sprites';

// Nana, the beagle: an ambient mascot who lives on the board's floor. She is
// only drawn, never simulated, and never takes input, so she can't get in
// the way of a machine or of the player. Her whims use Math.random(), which
// is fine: none of it touches the (deterministic) simulation.

/** What Nana needs to know about the board each frame. */
export interface NanaWorld {
  /** What is on the board right now (the edit preview or the running machine). */
  sim: Simulation;
  running: boolean;
  /** The pointer, in board coordinates, or null when it's off the board. */
  pointer: { x: number; y: number } | null;
  /** Seconds since the player last did anything. */
  idle: number;
  /** Fewer moving decorations: she stays put. */
  still: boolean;
}

export interface Sprite {
  image: HTMLCanvasElement;
  /** Board coordinates of the sprite's bottom centre. */
  x: number;
  y: number;
  /** Texels per sprite pixel. */
  scale: number;
}

/** Nana is drawn at the board's own resolution, one of her pixels per texel. */
const SCALE = 1;
const PX = SCALE / TEXELS;
/** Her speech icons are chunkier (2×2 texels a pixel), to read at a glance. */
const ICON_SCALE = 2;
const ICON_PX = ICON_SCALE / TEXELS;

/**
 * sniff: nose to the floor where she stands. track: following a scent trail,
 * nose down. sniffAir: nose up, turning her head, scenting the breeze for
 * something far off. inspect: a good sniff at a wall, a corner or a part.
 */
type State = 'walk' | 'sit' | 'sniff' | 'track' | 'sniffAir' | 'inspect' | 'sleep' | 'watch' | 'dodge' | 'cheer';
/** The states where she is busy with her nose. */
const SNIFFING: State[] = ['sniff', 'track', 'sniffAir', 'inspect'];

const FLOOR = 1;
/** Half her width, in blocks: how close she can get to walls and parts. */
const HALF = 1.5;
/** The narrowest stretch of floor she will live on, in blocks. */
const ROOM = 4;
/** How tall a gap she needs, in blocks. */
const HEIGHT = 2;
const WALK = 2.8;
const TROT = 4.5;
const HOP = 7;
/** Her top speed, running or leaping. */
const DASH = TROT * 1.5;
/** How high above a ball she clears it when she leaps over it, in blocks. */
const CLEARANCE = 0.35;
/** She leaps over something when it is this close, in seconds, to hitting her. */
const LEAP_WHEN = 0.18;
const FALL = 30;
const SLEEPY_AFTER = 30;
/** Seconds of a quiet board, while a machine runs, before she goes back to sniffing. */
const QUIET_AFTER = 2.5;
/** Slower than speeds this small, a part is still enough to sniff. */
const STILL = 0.15;
/** Seconds between alarm barks, so a busy machine doesn't make her yap nonstop. */
const BARK_EVERY = 1.5;
/** When, in seconds into her celebration, she barks for joy. */
const CHEER_WOOFS = [0.45, 1.05, 1.75];
/** At least this long between happy woofs out of the blue. */
const WOOF_EVERY = 25;
/** How far ahead, in seconds, she sees trouble coming. */
const LOOKAHEAD = 0.6;
/** The board's gravity, to guess where falling things will be. */
const GRAVITY = 20;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class Nana {
  x: number;
  private y = FLOOR;
  private vy = 0;
  private dir: 1 | -1 = 1;
  private state: State = 'sit';
  private stateTime = 0;
  private stateLength = 2;
  private target: number;
  private speed = WALK;
  private clock = 0;
  private icon: { kind: Icon; until: number } | null = null;
  /** Something the player just placed, to go and look at. */
  private interest: number | null = null;
  private segment: [number, number];
  private segmentAge = Infinity;
  private lastBark = -Infinity;
  /** Until when her mouth is open, barking or woofing. */
  private mouthOpenUntil = -Infinity;
  /** Seconds the board has been quiet, while a machine runs. */
  private quiet = 0;
  /** What she means to sniff when she gets there: a part or wall at x, or (null x) the floor. */
  private sniffAt: { x: number | null } | null = null;
  /** While scenting the air: whether she has looked the other way yet. */
  private lookedAround = false;
  private lastWoof = -Infinity;
  private cheerWoofs = 0;
  /** Called when she barks at something dangerous (the play screen plays the sound). */
  onBark: (() => void) | null = null;
  /** Called when she barks for joy. */
  onWoof: (() => void) | null = null;

  constructor(
    private readonly width: number,
    sim: Simulation,
  ) {
    // Start in the roomiest stretch of floor, near its left end, saying hello.
    const segs = freeFloor(sim, width);
    const best = segs.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] ?? [2, width - 2];
    this.segment = best;
    this.x = Math.min(best[1], best[0] + 1.5);
    this.target = this.x;
    this.say('heart', 1.5);
  }

  /**
   * Whether a board leaves her somewhere to be: a stretch of free floor at
   * least ROOM wide. On a board built up wall to wall she sits it out rather
   * than squeeze into a gap.
   */
  static hasRoom(sim: Simulation, width: number): boolean {
    return freeFloor(sim, width).some(([a, b]) => b - a >= ROOM);
  }

  /** What she's up to (for tests and debugging). */
  get mood(): State {
    return this.state;
  }

  /** The player put something down at x: go and have a look. */
  notice(x: number): void {
    if (this.state === 'sleep' || this.state === 'cheer') return;
    this.interest = x;
  }

  /** The machine worked! */
  cheer(): void {
    this.go('cheer', 3);
    this.say('heart', 3);
    this.cheerWoofs = 0;
  }

  update(dt: number, w: NanaWorld): void {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    this.stateTime += dt;
    this.segmentAge += dt;
    if (this.segmentAge > 0.25) {
      this.segmentAge = 0;
      this.segment = this.segmentAt(freeFloor(w.sim, this.width));
    }
    const [lo, hi] = this.segment;

    // Hops (dodging, cheering) under her own little gravity.
    if (this.y > FLOOR || this.vy > 0) {
      this.vy -= FALL * dt;
      this.y += this.vy * dt;
      if (this.y <= FLOOR) {
        this.y = FLOOR;
        this.vy = 0;
        this.segmentAge = Infinity; // She may have landed on the other side of something.
      }
    }

    if (w.still && this.state !== 'cheer') {
      if (this.state !== 'sit' && this.state !== 'sleep') this.go('sit', Infinity);
      if (w.idle > SLEEPY_AFTER) this.go('sleep', Infinity);
      return;
    }

    if (this.state === 'cheer') {
      if (this.y === FLOOR && this.stateTime < this.stateLength - 0.5) this.vy = HOP * 0.8;
      if (this.stateTime >= (CHEER_WOOFS[this.cheerWoofs] ?? Infinity)) {
        this.cheerWoofs++;
        this.woof();
      }
      if (this.stateTime > this.stateLength) this.go(w.running ? 'watch' : 'sit', rand(2, 4));
      return;
    }

    if (w.running) this.whileRunning(w, lo, hi, dt);
    else this.whileBuilding(w, lo, hi);

    if (this.state === 'walk' || this.state === 'dodge' || this.state === 'track') {
      const d = this.target - this.x;
      if (Math.abs(d) < 0.05) {
        if (this.state === 'track') this.go('sniff', rand(1, 2.2)); // The trail ends here.
        else if (this.state === 'walk') this.arrive();
        else if (this.y === FLOOR) this.go(w.running ? 'watch' : 'sit', rand(2, 4));
      } else {
        this.dir = d > 0 ? 1 : -1;
        this.x += Math.sign(d) * Math.min(Math.abs(d), this.speed * dt);
      }
    }
    // Mid-leap she may pass over things; on the floor she keeps to her stretch.
    if (this.y === FLOOR) this.x = Math.max(lo, Math.min(hi, this.x));
  }

  private whileBuilding(w: NanaWorld, lo: number, hi: number): void {
    if (w.idle > SLEEPY_AFTER && this.state !== 'sleep' && this.y === FLOOR) {
      this.go('sleep', Infinity);
      return;
    }
    if (this.state === 'sleep') {
      if (w.idle < 1) {
        this.go('sit', 2);
        this.say('bang', 1);
      } else if (!this.icon || this.icon.until < this.clock) {
        this.say('z', 1.6);
      }
      return;
    }
    if (this.state === 'watch') this.go('sit', 1);

    // Keep out of the player's way.
    const p = w.pointer;
    if (p && p.y < FLOOR + 3.5 && Math.abs(p.x - this.x) < 3) {
      const away = p.x < this.x ? 1 : -1;
      let to = this.x + away * rand(4, 6);
      if (to < lo || to > hi) to = this.x - away * rand(4, 6);
      this.walkTo(Math.max(lo, Math.min(hi, to)), TROT);
      return;
    }

    if (this.interest !== null) {
      const x = this.interest;
      this.interest = null;
      const side = x > this.x ? -1 : 1;
      this.walkTo(Math.max(lo, Math.min(hi, x + side * 2.6)), WALK);
      this.lookAt = x;
      return;
    }

    this.scentTheAir(lo, hi);
    if (this.state !== 'walk' && this.stateTime > this.stateLength) {
      if (this.y === FLOOR && Math.random() < 0.12 && this.clock - this.lastWoof > WOOF_EVERY) {
        // Just because.
        this.happyWoof();
        this.go('sit', rand(1.5, 3));
      } else {
        this.pastime(w.sim, lo, hi);
      }
    }
  }

  /**
   * What a beagle does with a quiet moment: mostly, use her nose. Sniff the
   * floor, follow a trail, scent the air, or go and sniff whatever is at
   * either end of her stretch of floor (a wall, a corner, a crate, a ball),
   * as long as it is perfectly still.
   */
  private pastime(sim: Simulation, lo: number, hi: number): void {
    const r = Math.random();
    if (r < 0.2) {
      this.go('sniff', rand(1.5, 3.5));
    } else if (r < 0.36) {
      const to = this.x + (Math.random() < 0.5 ? -1 : 1) * rand(2, 6);
      this.target = Math.max(lo, Math.min(hi, to));
      this.speed = WALK * 0.45;
      this.go('track', Infinity);
    } else if (r < 0.54) {
      this.go('sniffAir', rand(2.2, 3.6));
      this.lookedAround = false;
      this.say('scent', 1.2);
    } else if (r < 0.78 && this.goSniffSomething(sim, lo, hi)) {
      // On her way.
    } else {
      this.walkTo(rand(lo, hi), WALK);
    }
  }

  /** Nose up, she turns her head about; now and then she catches a scent and goes after it. */
  private scentTheAir(lo: number, hi: number): void {
    if (this.state !== 'sniffAir') return;
    if (!this.lookedAround && this.stateTime > this.stateLength * 0.5) {
      this.lookedAround = true;
      this.dir = this.dir > 0 ? -1 : 1;
      this.say('scent', 1);
    }
    if (this.stateTime > this.stateLength && Math.random() < 0.5) {
      // Caught something! Off to where it seems to come from, then nose down.
      const to = this.x + this.dir * rand(5, 12);
      if (to > lo + 1 && to < hi - 1) {
        this.walkTo(to, TROT);
        this.sniffAt = { x: null };
      }
    }
  }

  /** Walks up to something quiet at one end of her stretch of floor, to sniff it. */
  private goSniffSomething(sim: Simulation, lo: number, hi: number): boolean {
    const ends = [
      { at: lo, x: lo - HALF },
      { at: hi, x: hi + HALF },
    ].filter((e) => Math.abs(e.at - this.x) > 0.6 && isStill(sim, e.x));
    if (!ends.length) return false;
    // Rather the nearer one.
    ends.sort((a, b) => Math.abs(a.at - this.x) - Math.abs(b.at - this.x));
    const end = ends.length > 1 && Math.random() < 0.3 ? ends[1] : ends[0];
    this.walkTo(end.at, WALK);
    this.sniffAt = { x: end.x };
    return true;
  }

  private lookAt: number | null = null;

  private whileRunning(w: NanaWorld, lo: number, hi: number, dt: number): void {
    // Watch the busiest thing on the board; bark and get clear of anything about to hit her.
    // Once everything has been quiet a while, she goes back to her nose.
    let busiest = 0.5;
    let busiestX = this.x;
    for (let b = w.sim.world.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic() || w.sim.isRemoved(b)) continue;
      const speed = b.getLinearVelocity().length();
      if (speed > busiest) {
        busiest = speed;
        busiestX = b.getPosition().x;
      }
    }
    this.quiet = busiest > 0.5 ? 0 : this.quiet + dt;
    const calm = this.quiet > QUIET_AFTER;
    if (calm) this.scentTheAir(lo, hi);
    if (!calm) {
      if (this.state === 'sleep' || this.state === 'sit' || this.state === 'walk' || SNIFFING.includes(this.state)) {
        this.go('watch', Infinity);
        this.sniffAt = null;
      }
      if (this.state === 'watch' && Math.abs(busiestX - this.x) > 0.3) this.dir = busiestX > this.x ? 1 : -1;
    } else if (this.state === 'watch' || (this.state === 'sit' && this.stateTime > this.stateLength) || (SNIFFING.includes(this.state) && this.state !== 'track' && this.stateTime > this.stateLength)) {
      this.pastime(w.sim, lo, hi);
    }
    for (let b = w.sim.world.getBodyList(); b; b = b.getNext()) {
      if (!b.isDynamic() || w.sim.isRemoved(b)) continue;
      if (this.state === 'dodge' || this.y > FLOOR) continue;
      const threat = this.threat(b);
      if (threat) this.dodge(threat, b, w.sim, lo, hi);
    }
    // Now and then, a machine in full swing is just too exciting.
    if (this.state === 'watch' && busiest > 5 && this.y === FLOOR && this.clock - this.lastWoof > WOOF_EVERY && this.clock - this.lastBark > 3) {
      if (Math.random() < dt * 0.08) this.happyWoof();
    }
  }

  /**
   * Is this body about to hit her? Looks a moment ahead along its path
   * (falling bodies speed up) and checks it against the space she takes up.
   * Returns where it comes from, or null if she's safe.
   */
  private threat(b: Body): Threat | null {
    const v = b.getLinearVelocity();
    if (Math.hypot(v.x, v.y) < 2.5) return null;
    // The body's extent, from its fixtures.
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (let f = b.getFixtureList(); f; f = f.getNext()) {
      if (f.isSensor()) continue;
      const a = f.getAABB(0);
      x0 = Math.min(x0, a.lowerBound.x);
      x1 = Math.max(x1, a.upperBound.x);
      y0 = Math.min(y0, a.lowerBound.y);
      y1 = Math.max(y1, a.upperBound.y);
    }
    if (x0 > x1) return null;
    // Too far away to matter, even in the time she looks ahead.
    if (y0 > this.y + 8 || x1 < this.x - 7 || x0 > this.x + 7) return null;
    // Airborne things fall; things touching something (rolling, sliding) keep going their way.
    const fall = airborne(b) ? GRAVITY / 2 : 0;
    for (let t = 0; t <= LOOKAHEAD; t += 0.1) {
      const dx = v.x * t;
      const bottom = Math.max(FLOOR, y0 + v.y * t - fall * t * t);
      const overlapsX = x0 + dx < this.x + HALF && x1 + dx > this.x - HALF;
      const overlapsY = bottom < this.y + HEIGHT;
      if (overlapsX && overlapsY) {
        const cx = (x0 + x1) / 2;
        if (this.sheltered(b, Math.max(x0 + dx, this.x - HALF), Math.min(x1 + dx, this.x + HALF), y0)) return null;
        // Coming down on her, or sweeping in from one side?
        const from = y0 > this.y + HEIGHT * 0.75 && v.y < 0 ? 'above' : 'side';
        return { x: cx, from, t, vx: v.x, width: x1 - x0, height: y1 - y0 };
      }
    }
    return null;
  }

  /** Is there something solid (a shelf, a ramp) between the body and her, across x0..x1? */
  private sheltered(body: Body, x0: number, x1: number, top: number): boolean {
    const head = this.y + HEIGHT;
    if (top <= head) return false;
    const world = body.getWorld();
    for (const x of [x0, (x0 + x1) / 2, x1]) {
      let blocked = false;
      world.rayCast({ x, y: top }, { x, y: head }, (f, _point, _normal, fraction) => {
        if (f.isSensor() || f.getBody() === body) return -1; // Look through it.
        blocked = true;
        return fraction;
      });
      if (!blocked) return false;
    }
    return true;
  }

  /**
   * Bark and get out of the way. From something falling she runs aside with
   * a startled little hop. From something coming along the floor she runs
   * if she can outrun it; if not, she faces it and, just before it reaches
   * her, leaps over it: no higher than it takes to clear it.
   */
  private dodge(threat: Threat, body: Body, sim: Simulation, lo: number, hi: number): void {
    this.bark();
    const away = threat.x > this.x ? -1 : 1;
    if (threat.from === 'above') {
      let to = this.x + away * 3.5;
      if (to < lo || to > hi) to = this.x - away * 3.5;
      this.run(Math.max(lo, Math.min(hi, to)));
      this.vy = HOP * 0.45;
      return;
    }
    const room = away > 0 ? hi - this.x : this.x - lo;
    if (Math.abs(threat.vx) < DASH * 0.8 && room > 4) {
      this.run(this.x + away * Math.min(room, 5));
      return;
    }
    this.dir = away > 0 ? -1 : 1; // Eyes on it.
    if (threat.t > LEAP_WHEN) return;
    this.leap(threat, body, sim);
  }

  private run(to: number): void {
    this.target = to;
    this.speed = DASH;
    this.go('dodge', 1);
  }

  /** A leap over the threat, towards where it came from, just high and long enough to clear it. */
  private leap(threat: Threat, body: Body, sim: Simulation): void {
    const toward = threat.x > this.x ? 1 : -1;
    // How far it must pass under her (relative to her), and how high she must be.
    const across = 2 * HALF + threat.width;
    const high = threat.height + CLEARANCE;
    // Long enough in the air for it to pass under, high enough to clear it.
    const time = Math.max(2 * Math.sqrt((2 * high) / FALL), across / (Math.abs(threat.vx) + DASH));
    const reach = Math.max(0.5, across - Math.abs(threat.vx) * time);
    // Land on floor that's free once the threat has moved on.
    const segs = freeFloor(sim, this.width, body);
    const seg = segs.find(([a, b]) => this.x >= a - 0.01 && this.x <= b + 0.01) ?? [this.x, this.x];
    const to = Math.max(seg[0], Math.min(seg[1], this.x + toward * reach));
    this.target = to;
    this.speed = Math.max(0.1, Math.abs(to - this.x) / time);
    this.vy = (FALL * time) / 2;
    this.go('dodge', time);
  }

  /** A happy woof with a little hop. */
  private happyWoof(): void {
    this.vy = HOP * 0.5;
    this.say('heart', 1);
    this.woof();
  }

  private woof(): void {
    this.lastWoof = this.clock;
    this.mouthOpenUntil = this.clock + 0.3;
    this.onWoof?.();
  }

  private bark(): void {
    this.say('alarm', 0.9);
    if (this.clock - this.lastBark < BARK_EVERY) return;
    this.lastBark = this.clock;
    this.mouthOpenUntil = this.clock + 0.35;
    this.onBark?.();
  }

  /** How high off the floor she is, in blocks (for tests). */
  get height(): number {
    return this.y - FLOOR;
  }

  /** Whether she has barked at anything yet (for tests). */
  get barked(): boolean {
    return this.lastBark > -Infinity;
  }

  private arrive(): void {
    if (this.sniffAt) {
      const { x } = this.sniffAt;
      this.sniffAt = null;
      if (x === null) {
        this.go('sniff', rand(1.8, 3)); // Where the scent was.
      } else {
        this.dir = x > this.x ? 1 : -1;
        this.go('inspect', rand(1.8, 3.5));
      }
      return;
    }
    if (this.lookAt !== null) {
      this.dir = this.lookAt > this.x ? 1 : -1;
      this.lookAt = null;
      this.go('sit', rand(3, 5));
      this.say('what', 1.4);
      return;
    }
    this.go(Math.random() < 0.4 ? 'sniff' : 'sit', rand(2.5, 6));
  }

  private walkTo(x: number, speed: number): void {
    this.sniffAt = null;
    this.target = x;
    this.speed = speed;
    this.go('walk', Infinity);
  }

  private go(state: State, length: number): void {
    this.state = state;
    this.stateTime = 0;
    this.stateLength = length;
  }

  private say(kind: Icon, seconds: number): void {
    this.icon = { kind, until: this.clock + seconds };
  }

  /** The free floor stretch she is on (or the nearest one, if something landed on her spot). */
  private segmentAt(segs: [number, number][]): [number, number] {
    if (!segs.length) return [this.x, this.x];
    const inside = segs.find(([a, b]) => this.x >= a - 0.01 && this.x <= b + 0.01);
    if (inside) return inside;
    return segs.reduce((best, s) => (dist(s, this.x) < dist(best, this.x) ? s : best));
  }

  sprites(): Sprite[] {
    let pose: Pose;
    let tail: TailPose;
    const excited = this.state === 'cheer' || this.state === 'watch' || this.state === 'dodge';
    const wag = Math.floor(this.clock / (excited ? 0.09 : 0.2)) % 2 === 0;
    const barking = this.mouthOpenUntil > this.clock;
    const cycle = <T>(frames: T[], every: number): T => frames[Math.floor(this.clock / every) % frames.length];
    const trot: Pose[] = ['walkA', 'walkB', 'walkC', 'walkD'];
    switch (this.state) {
      case 'walk':
        pose = cycle(trot, this.speed > WALK ? 0.07 : 0.1);
        tail = wag ? 'up' : 'wag';
        break;
      case 'dodge':
        pose = this.y > FLOOR ? 'leap' : cycle(trot, 0.06);
        tail = wag ? 'up' : 'wag';
        break;
      case 'sniff':
      case 'inspect':
        // The nose twitches as she sniffs.
        pose = cycle<Pose>(['sniff', 'sniffB'], 0.13);
        tail = wag ? 'up' : 'wag';
        break;
      case 'track':
        pose = cycle<Pose>(['trackA', 'trackB', 'trackC', 'trackD'], 0.16);
        tail = wag ? 'up' : 'wag';
        break;
      case 'sniffAir':
        pose = cycle<Pose>(['sniffAir', 'sniffAirB'], 0.18);
        tail = 'up';
        break;
      case 'sleep':
        // Slow, deep breaths.
        pose = cycle<Pose>(['lie', 'lieB'], 1.1);
        tail = 'low';
        break;
      case 'cheer':
        pose = this.y > FLOOR ? 'leap' : barking ? 'bark' : 'stand';
        tail = wag ? 'up' : 'wag';
        break;
      default:
        pose = barking ? 'sitBark' : 'sit';
        tail = excited && wag ? 'lowWag' : 'low';
    }
    if (barking && (pose === 'stand' || pose.startsWith('walk'))) pose = 'bark';
    const out: Sprite[] = [{ image: nanaFrame(pose, tail, this.dir), x: this.x, y: this.y - PX, scale: SCALE }];
    if (this.icon && this.icon.until > this.clock) {
      const bob = Math.floor(this.clock * 3) % 2 ? ICON_PX : 0;
      const drift = this.icon.kind === 'z' ? ((this.icon.until - this.clock) % 1.6) * -0.4 : 0;
      // Just above her head, wherever it is in this pose.
      const high = pose === 'lie' || pose === 'lieB' ? 1.4 : pose === 'sit' || pose === 'sitBark' ? 2.3 : pose.startsWith('sniffAir') ? 2.5 : 2.25;
      out.push({ image: iconFrame(this.icon.kind), x: this.x + this.dir * 1, y: this.y + high + bob - drift, scale: ICON_SCALE });
    }
    return out;
  }
}

/** Something about to hit her. */
interface Threat {
  /** Where it is (its centre). */
  x: number;
  from: 'above' | 'side';
  /** Seconds until it hits her. */
  t: number;
  /** Its horizontal speed. */
  vx: number;
  width: number;
  height: number;
}

/** Whether whatever stands on the floor around x (a wall, a part) is still: safe to sniff. */
function isStill(sim: Simulation, x: number): boolean {
  for (let b = sim.world.getBodyList(); b; b = b.getNext()) {
    if (sim.isRemoved(b) || !b.isDynamic()) continue;
    for (let f = b.getFixtureList(); f; f = f.getNext()) {
      const a = f.getAABB(0);
      if (a.upperBound.y <= FLOOR || a.lowerBound.y >= FLOOR + HEIGHT + 1) continue;
      if (a.lowerBound.x > x + 0.6 || a.upperBound.x < x - 0.6) continue;
      if (b.getLinearVelocity().length() > STILL || Math.abs(b.getAngularVelocity()) > 0.5) return false;
    }
  }
  return true;
}

function airborne(b: Body): boolean {
  for (let c = b.getContactList(); c; c = c.next) {
    if (c.contact.isTouching() && !c.contact.getFixtureA().isSensor() && !c.contact.getFixtureB().isSensor()) return false;
  }
  return true;
}

function dist([a, b]: [number, number], x: number): number {
  return x < a ? a - x : x > b ? x - b : 0;
}

/**
 * The stretches of floor where she fits: the board's floor minus anything
 * standing on it (walls, parts), as [left, right] ranges for her centre.
 */
export function freeFloor(sim: Simulation, width: number, ignore?: Body): [number, number][] {
  const blocked: [number, number][] = [];
  for (let b = sim.world.getBodyList(); b; b = b.getNext()) {
    if (sim.isRemoved(b) || b === ignore) continue;
    for (let f = b.getFixtureList(); f; f = f.getNext()) {
      if (f.isSensor()) continue;
      const a = f.getAABB(0);
      // Only things in the band she walks through (just above the floor's top).
      if (a.upperBound.y <= FLOOR + 0.05 || a.lowerBound.y >= FLOOR + HEIGHT) continue;
      blocked.push([a.lowerBound.x - HALF, a.upperBound.x + HALF]);
    }
  }
  blocked.sort((p, q) => p[0] - q[0]);
  const free: [number, number][] = [];
  let x = HALF;
  for (const [a, b] of blocked) {
    if (a > x + 0.2) free.push([x, a]);
    x = Math.max(x, b);
  }
  if (width - HALF > x + 0.2) free.push([x, width - HALF]);
  return free;
}

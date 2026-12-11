import { Vec2, type Body } from 'planck';
import { anchorWorld, linkPath, type LinkInstance } from '../core/links';
import type { PartInstance, Simulation } from '../core/sim';
import { partToWorld } from '../parts/types';
import { settings } from '../ui/settings';
import { registerDecoration, registerLayer } from './painter';
import { TEXELS } from './textures';

// Extra drawing for parts whose look isn't just their physics shapes, plus
// the links layer and effects. Everything is in block units, y up.

const T = 1 / TEXELS;
type Ctx = CanvasRenderingContext2D;

/** Runs `fn` in a body's local frame. */
function inBody(ctx: Ctx, body: Body, fn: () => void): void {
  const p = body.getPosition();
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(body.getAngle());
  fn();
  ctx.restore();
}

/** Mirror x if the part is flipped (inside a body frame). */
const fx = (part: PartInstance, x: number) => (part.desc.flip ? -x : x);

function px(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** A pixel-stepped line: fat enough to read at 16 texels per block. */
function line(ctx: Ctx, pts: { x: number; y: number }[], color: string, width: number): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'square';
  ctx.stroke();
}

/** A flickering flame at a point; flicker comes from the tick, so it's deterministic. */
function flame(ctx: Ctx, x: number, y: number, tick: number, scale = 1): void {
  const f = [0, 1, 2, 1][Math.floor(tick / 6) % 4];
  const h = (6 + f) * T * scale;
  const w = 3 * T * scale;
  ctx.fillStyle = '#f77622';
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + (f - 1) * T * 0.5, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#feae34';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y);
  ctx.lineTo(x, y + h * 0.6);
  ctx.closePath();
  ctx.fill();
}

function spokes(ctx: Ctx, r: number, color: string): void {
  px(ctx, -r * 0.8, -T, r * 1.6, 2 * T, color);
  px(ctx, -T, -r * 0.8, 2 * T, r * 1.6, color);
}

// ---- Links ----

function drawRope(ctx: Ctx, link: LinkInstance): void {
  const pts = linkPath(link);
  line(ctx, pts, '#3e2731', 3 * T);
  line(ctx, pts, '#c28569', T);
}

function drawBelt(ctx: Ctx, link: LinkInstance): void {
  const a = anchorWorld(link.a);
  const b = anchorWorld(link.b);
  const ra = link.a.port.radius ?? 0.3;
  const rb = link.b.port.radius ?? 0.3;
  // Outer tangents of the two wheels (good enough for nearly equal wheels).
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / d;
  const ny = (b.x - a.x) / d;
  for (const s of [1, -1]) {
    line(ctx, [Vec2(a.x + nx * ra * s, a.y + ny * ra * s), Vec2(b.x + nx * rb * s, b.y + ny * rb * s)], '#262b44', 3 * T);
  }
}

function drawWire(ctx: Ctx, link: LinkInstance): void {
  const a = anchorWorld(link.a);
  const b = anchorWorld(link.b);
  const sag = Math.min(2, Math.hypot(b.x - a.x, b.y - a.y) * 0.25);
  const cx = (a.x + b.x) / 2;
  const cy = Math.min(a.y, b.y) - sag;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(cx, cy, b.x, b.y);
  ctx.strokeStyle = '#1a1c2c';
  ctx.lineWidth = 3 * T;
  ctx.stroke();
  ctx.strokeStyle = '#e43b44';
  ctx.lineWidth = T;
  ctx.stroke();
  for (const p of [a, b]) px(ctx, p.x - 2 * T, p.y - 2 * T, 4 * T, 4 * T, '#1a1c2c');
}

registerLayer((ctx, sim) => {
  for (const link of sim.links.values()) {
    if (link.cut) continue;
    if (link.desc.kind === 'rope') drawRope(ctx, link);
    else if (link.desc.kind === 'belt') drawBelt(ctx, link);
    else drawWire(ctx, link);
  }
});

// ---- Effects ----

registerLayer((ctx, sim) => {
  for (const e of sim.effects) {
    const age = sim.time - e.t;
    if (e.kind === 'boom' && age < 0.5) {
      const r = 1 + age * 12;
      ctx.fillStyle = `rgba(254,174,52,${1 - age * 2})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 0.8 - age * 3)})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if ((e.kind === 'pop' || e.kind === 'snip') && age < 0.3) {
      const r = 0.3 + age * 3;
      const color = e.kind === 'pop' ? '#ffffff' : '#ffcd75';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        px(ctx, e.x + Math.cos(a) * r - T, e.y + Math.sin(a) * r - T, 2 * T, 2 * T, color);
      }
    }
  }
});

// ---- Parts ----

registerDecoration('gear', (ctx, part) => {
  const body = part.bodies[0];
  const r = (part.desc.w ?? 2) / 2;
  inBody(ctx, body, () => {
    const teeth = Math.round(r * 10);
    for (let i = 0; i < teeth; i++) {
      ctx.save();
      ctx.rotate((i / teeth) * Math.PI * 2);
      px(ctx, r - 0.12, -2 * T, 0.16, 4 * T, '#5a2e10');
      ctx.restore();
    }
    spokes(ctx, r * 0.6, '#5a2e10');
    px(ctx, -2 * T, -2 * T, 4 * T, 4 * T, '#1a1c2c');
  });
});

registerDecoration('paddlewheel', (ctx, part) => {
  inBody(ctx, part.bodies[0], () => px(ctx, -2 * T, -2 * T, 4 * T, 4 * T, '#1a1c2c'));
});

for (const type of ['motor', 'generator']) {
  registerDecoration(type, (ctx, part, sim) => {
    const [housing, wheel] = part.bodies;
    inBody(ctx, wheel, () => {
      ctx.fillStyle = type === 'motor' ? '#c28569' : '#8b9bb4';
      ctx.beginPath();
      ctx.arc(0, 0, 0.3, 0, Math.PI * 2);
      ctx.fill();
      spokes(ctx, 0.3, '#1a1c2c');
    });
    inBody(ctx, housing, () => {
      const on = type === 'motor' ? sim.powered.has(part.desc.id) : !!part.state.live;
      px(ctx, fx(part, -0.5), 0.25, 4 * T, 3 * T, on ? '#63c74d' : '#3e2731');
      if (type === 'generator') {
        // A little lightning mark.
        px(ctx, fx(part, 0.35), -0.1, 2 * T, 4 * T, '#feae34');
        px(ctx, fx(part, 0.35) + T, -0.2, 2 * T, 2 * T, '#feae34');
      }
    });
  });
}

registerDecoration('conveyor', (ctx, part, sim) => {
  const body = part.bodies[0];
  const w = part.desc.w ?? 5;
  const speed = Number(part.state.speed ?? 0) * 2;
  inBody(ctx, body, () => {
    const offset = (((sim.time * speed) % 0.5) + 0.5) % 0.5;
    for (let x = -w / 2 + offset; x < w / 2; x += 0.5) px(ctx, x, 0.19, 2 * T, 2 * T, '#8b9bb4');
    for (const ex of [-w / 2 + 0.25, w / 2 - 0.25]) {
      ctx.fillStyle = '#5a6988';
      ctx.beginPath();
      ctx.arc(ex, 0, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
});

registerDecoration('bulb', (ctx, part) => {
  const body = part.bodies[0];
  const lit = !!part.state.lit;
  inBody(ctx, body, () => {
    if (lit) {
      ctx.fillStyle = 'rgba(254,231,97,0.35)';
      ctx.beginPath();
      ctx.arc(0, 0.15, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fee761';
      ctx.beginPath();
      ctx.arc(0, 0.15, 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    line(ctx, [Vec2(-0.12, 0), Vec2(-0.06, 0.25), Vec2(0.06, 0.25), Vec2(0.12, 0)], lit ? '#ffffff' : '#5a6988', T);
  });
});

registerDecoration('fan', (ctx, part, sim) => {
  const body = part.bodies[0];
  const on = !!part.state.on;
  inBody(ctx, body, () => {
    // Spinning blades seen side-on: their length pulses while on.
    const phase = on ? Math.abs(Math.sin(sim.time * 25)) : 1;
    px(ctx, fx(part, 0.1) - T, -0.6 * phase, 3 * T, 1.2 * phase, '#c0cbdc');
    px(ctx, fx(part, 0.05) - T, -T, 4 * T, 2 * T, '#1a1c2c');
    if (on && !settings().reducedMotion) {
      const dir = part.desc.flip ? -1 : 1;
      const reach = Number(part.state.reach ?? 9);
      for (let i = 0; i < 6; i++) {
        const d = ((sim.time * 6 + i * 1.7) % 9) + 0.6;
        if (d + 0.4 > reach) continue;
        const y = ((i * 37) % 9) / 10 - 0.45;
        px(ctx, dir * d - (dir < 0 ? 0.4 : 0), y, 0.4, T, 'rgba(255,255,255,0.7)');
      }
    }
  });
});

registerDecoration('balloon', (ctx, part) => {
  const body = part.bodies[0];
  inBody(ctx, body, () => {
    line(ctx, [Vec2(0, -0.32), Vec2(0.05, -0.55), Vec2(0, -0.75)], '#f4f4f4', T);
    px(ctx, -0.25, 0.45, 3 * T, 3 * T, 'rgba(255,255,255,0.7)');
  });
});

registerDecoration('candle', (ctx, part, sim) => {
  const body = part.bodies[0];
  inBody(ctx, body, () => {
    px(ctx, -T * 0.5, 0.45, T, 0.1, '#1a1c2c');
    if (part.state.lit) flame(ctx, 0, 0.52, sim.tick + part.desc.id.length);
  });
});

registerDecoration('dynamite', (ctx, part, sim) => {
  const body = part.bodies[0];
  inBody(ctx, body, () => {
    px(ctx, -0.2, -0.1, 0.4, 3 * T, '#1a1c2c');
    line(ctx, [Vec2(0, 0.42), Vec2(0.05, 0.5), Vec2(0, 0.58)], '#3e2731', T);
    if (part.state.lit && !part.state.exploded) flame(ctx, 0, 0.55, sim.tick, 0.6);
  });
});

registerDecoration('scissors', (ctx, part) => {
  const body = part.bodies[0];
  const closed = !!part.state.snipped;
  inBody(ctx, body, () => {
    const open = closed ? 0 : 0.28;
    for (const s of [1, -1]) {
      ctx.fillStyle = '#c0cbdc';
      ctx.beginPath();
      ctx.moveTo(fx(part, -0.25), 0);
      ctx.lineTo(fx(part, 1.05), s * open);
      ctx.lineTo(fx(part, 1.05), s * open + s * 3 * T);
      ctx.closePath();
      ctx.fill();
    }
    px(ctx, fx(part, -0.25) - 2 * T, -2 * T, 4 * T, 4 * T, '#1a1c2c');
    px(ctx, fx(part, -0.6) - 0.25, 0.17, 0.5, 0.2, closed ? '#5a1010' : '#e43b44');
  });
});

registerDecoration('switch', (ctx, part) => {
  const body = part.bodies[0];
  inBody(ctx, body, () => {
    const lean = part.state.on ? 1 : -1;
    line(ctx, [Vec2(0, 0), Vec2(lean * 0.3, 0.45)], '#1a1c2c', 3 * T);
    px(ctx, lean * 0.3 - 2 * T, 0.43, 4 * T, 4 * T, part.state.on ? '#63c74d' : '#e43b44');
  });
});

registerDecoration('outlet', (ctx, part) => {
  inBody(ctx, part.bodies[0], () => {
    for (const y of [0.18, -0.18]) {
      px(ctx, -3 * T, y - T, 2 * T, 2 * T, '#1a1c2c');
      px(ctx, T, y - T, 2 * T, 2 * T, '#1a1c2c');
    }
  });
});

registerDecoration('battery', (ctx, part) => {
  inBody(ctx, part.bodies[0], () => {
    px(ctx, 0.6, -0.12, 2 * T, 0.24, '#c0cbdc');
    px(ctx, 0.2, -T * 0.5, 4 * T, T, '#1a1c2c');
    px(ctx, 0.2 + 1.5 * T, -2 * T, T, 4 * T, '#1a1c2c');
    px(ctx, -0.45, -T * 0.5, 4 * T, T, '#1a1c2c');
  });
});

registerDecoration('pulley', (ctx, part) => {
  inBody(ctx, part.bodies[0], () => {
    ctx.strokeStyle = '#5a6988';
    ctx.lineWidth = 2 * T;
    ctx.beginPath();
    ctx.arc(0, 0, 0.3, 0, Math.PI * 2);
    ctx.stroke();
    px(ctx, -2 * T, -2 * T, 4 * T, 4 * T, '#1a1c2c');
  });
});

registerDecoration('hook', (ctx, part) => {
  inBody(ctx, part.bodies[0], () => px(ctx, -T, -T, 2 * T, 2 * T, '#1a1c2c'));
});

/** World positions of every port of a part (for the link tool). */
export function portPositions(part: PartInstance): { name: string; kind: string; x: number; y: number }[] {
  return (part.def.ports?.(part.desc) ?? []).map((p) => {
    const body = part.bodies[p.body ?? 0];
    // Ports follow their body (the wheel of a motor, the plank of a seesaw...).
    const w0 = partToWorld(part.desc, p);
    const local = body.getLocalPoint(Vec2(w0.x, w0.y));
    const w = body.getWorldPoint(local);
    return { name: p.name, kind: p.kind, x: w.x, y: w.y };
  });
}

export type { Simulation };

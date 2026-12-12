import { Box, Circle, RevoluteJoint, Vec2, type Body, type Fixture, type World } from 'planck';
import type { PartDesc } from '../core/scene';
import type { Simulation } from '../core/sim';
import { dynamicBody, fx, staticBody, tagBody, tagFixture } from './basic';
import { angleOf, partToWorld, sizeOf, type PartDef } from './types';

/** Gears never collide with each other: meshing is done with gear joints. */
const GEAR_GROUP = -1;

/** Motors turn at this speed when powered, in radians per second (clockwise unless flipped). */
const MOTOR_SPEED = 7;
const MOTOR_TORQUE = 2000;
/** Belt surface speed per unit of roller rim speed (the belt is geared up). */
const CONVEYOR_GEARING = 2;
/** A generator's sockets go live above this wheel speed, in radians per second. */
const GENERATOR_THRESHOLD = 1.5;

/** A dynamic wheel body at a world point, turning on a revolute joint fixed to `anchor`. */
export function wheel(world: World, anchor: Body, at: Vec2): { body: Body; joint: RevoluteJoint } {
  const body = world.createBody({ type: 'dynamic', position: at });
  const joint = world.createJoint(new RevoluteJoint({}, anchor, body, at))!;
  return { body, joint };
}

function worldPoint(d: PartDesc, x: number, y: number): Vec2 {
  const p = partToWorld(d, { x, y });
  return Vec2(p.x, p.y);
}

/** Surface speed of a wheel (positive = rim at the top moves right). */
function rimSpeed(body: Body, radius: number): number {
  return -body.getAngularVelocity() * radius;
}

export const MECHANICAL_PARTS: PartDef[] = [
  {
    // A fixed wheel that ropes run over.
    type: 'pulley',
    name: 'Pulley',
    category: 'mech',
    size: { w: 1, h: 1 },
    pulley: true,
    ports: () => [{ name: 'wheel', kind: 'pulley', x: 0, y: 0, radius: 0.45 }],
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Circle(0.45), { friction: 0.2 });
      return { bodies: [tagBody(body, d, 'steel')] };
    },
  },
  {
    // A ring fixed to the wall to tie ropes to.
    type: 'hook',
    name: 'Wall hook',
    category: 'mech',
    size: { w: 0.4, h: 0.4 },
    ports: () => [{ name: 'hook', kind: 'hook', x: 0, y: 0 }],
    build({ world }, d) {
      const body = staticBody(world, d);
      body.createFixture(new Circle(0.18), { friction: 0.3 });
      return { bodies: [tagBody(body, d, 'steel')] };
    },
  },
  {
    type: 'weight',
    name: 'Weight',
    category: 'mech',
    size: { w: 1, h: 1 },
    ports: () => [{ name: 'hook', kind: 'hook', x: 0, y: 0.5 }],
    build({ world }, d) {
      const body = dynamicBody(world, d);
      body.createFixture(new Box(0.5, 0.45, Vec2(0, -0.05)), { density: 5, friction: 0.5 });
      return { bodies: [tagBody(body, d, 'dark')] };
    },
  },
  {
    // A toothed wheel on a fixed axle. Gears whose rims touch drive each other.
    type: 'gear',
    name: 'Gear',
    category: 'mech',
    size: { w: 2, h: 2 },
    resize: { w: [1, 3] },
    ports: (d) => [{ name: 'wheel', kind: 'wheel', x: 0, y: 0, radius: (d.w ?? 2) / 2, joint: 0 }],
    build({ world, ground }, d) {
      const r = (d.w ?? 2) / 2;
      const { body, joint } = wheel(world, ground, Vec2(d.x, d.y));
      body.setAngle(angleOf(d));
      body.createFixture(new Circle(r - 0.08), { density: 1, friction: 0.6, filterGroupIndex: GEAR_GROUP });
      body.setAngularDamping(0.05);
      return { bodies: [tagBody(body, d, 'copper')], joints: [joint] };
    },
  },
  {
    // A wheel with paddles: things falling on it make it spin.
    type: 'paddlewheel',
    name: 'Paddle wheel',
    category: 'mech',
    size: { w: 2.4, h: 2.4 },
    ports: () => [{ name: 'wheel', kind: 'wheel', x: 0, y: 0, radius: 0.35, joint: 0 }],
    build({ world, ground }, d) {
      const { body, joint } = wheel(world, ground, Vec2(d.x, d.y));
      body.setAngle(angleOf(d));
      body.createFixture(new Circle(0.35), { density: 1, friction: 0.5 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        body.createFixture(new Box(1.2, 0.08, Vec2(0, 0), a), { density: 0.5, friction: 0.5 });
      }
      return { bodies: [tagBody(body, d, 'plank')], joints: [joint] };
    },
  },
  {
    // Electric motor: turns its wheel while powered. Belt the wheel to something.
    type: 'motor',
    name: 'Motor',
    category: 'power',
    size: { w: 1.4, h: 1 },
    flippable: true,
    ports: (d) => [
      { name: 'wheel', kind: 'wheel', x: fx(d, 0.15), y: 0.05, radius: 0.3, body: 1, joint: 0 },
      { name: 'plug', kind: 'plug', x: fx(d, -0.55), y: -0.3 },
    ],
    build({ world }, d) {
      const housing = staticBody(world, d);
      housing.createFixture(new Box(0.7, 0.5), { friction: 0.5 });
      const { body, joint } = wheel(world, housing, worldPoint(d, fx(d, 0.15), 0.05));
      tagFixture(body.createFixture(new Circle(0.3), { density: 1, isSensor: true }), { material: 'copper' });
      joint.setMaxMotorTorque(MOTOR_TORQUE);
      const state = { on: false };
      return {
        bodies: [tagBody(housing, d, 'steel'), tagBody(body, d, 'copper')],
        joints: [joint],
        state,
        behavior: {
          beforeStep(sim) {
            const on = sim.powered.has(d.id);
            state.on = on;
            joint.enableMotor(on);
            joint.setMotorSpeed(d.flip ? MOTOR_SPEED : -MOTOR_SPEED);
          },
        },
      };
    },
  },
  {
    // Dynamo: makes electricity while its wheel spins.
    type: 'generator',
    name: 'Generator',
    category: 'power',
    size: { w: 1.4, h: 1 },
    flippable: true,
    ports: (d) => [
      { name: 'wheel', kind: 'wheel', x: fx(d, -0.15), y: 0.05, radius: 0.3, body: 1, joint: 0 },
      { name: 'socket', kind: 'socket', x: fx(d, 0.55), y: -0.3 },
    ],
    supplies: (part) => !!part.state.live,
    build({ world }, d) {
      const housing = staticBody(world, d);
      housing.createFixture(new Box(0.7, 0.5), { friction: 0.5 });
      const { body, joint } = wheel(world, housing, worldPoint(d, fx(d, -0.15), 0.05));
      tagFixture(body.createFixture(new Circle(0.3), { density: 1, isSensor: true }), { material: 'steel' });
      const state = { live: false };
      return {
        bodies: [tagBody(housing, d, 'copper'), tagBody(body, d, 'steel')],
        joints: [joint],
        state,
        behavior: {
          afterStep() {
            state.live = Math.abs(body.getAngularVelocity()) > GENERATOR_THRESHOLD;
          },
        },
      };
    },
  },
  {
    // A belt that carries things along while its roller turns: belt it to a
    // motor or a paddle wheel, or plug it in to use its own little motor.
    type: 'conveyor',
    name: 'Conveyor belt',
    category: 'mech',
    size: { w: 5, h: 0.5 },
    resize: { w: [2, 14] },
    rotateStep: 5,
    flippable: true,
    ports: (d) => {
      const w = d.w ?? 5;
      return [
        { name: 'wheel', kind: 'wheel', x: -w / 2 + 0.25, y: 0, radius: 0.25, body: 1, joint: 0 },
        { name: 'plug', kind: 'plug', x: w / 2 - 0.3, y: -0.15 },
      ];
    },
    build({ world }, d) {
      const { w, h } = sizeOf(conveyorDef, d);
      const belt = staticBody(world, d);
      const surface: Fixture = belt.createFixture(new Box(w / 2, h / 2), { friction: 0.9 });
      const { body: roller, joint } = wheel(world, belt, worldPoint(d, -w / 2 + 0.25, 0));
      tagFixture(roller.createFixture(new Circle(0.22), { density: 1, isSensor: true }), { hidden: true });
      joint.setMaxMotorTorque(MOTOR_TORQUE);
      const state = { speed: 0 };
      return {
        bodies: [tagBody(belt, d, 'dark'), tagBody(roller, d, 'steel')],
        joints: [joint],
        state,
        behavior: {
          beforeStep(sim: Simulation) {
            const own = sim.powered.has(d.id);
            joint.enableMotor(own);
            joint.setMotorSpeed(d.flip ? MOTOR_SPEED : -MOTOR_SPEED);
          },
          afterStep() {
            state.speed = rimSpeed(roller, 0.25);
            // A belt starting later must also move things that have gone to sleep on it.
            if (Math.abs(state.speed) > 0.05) {
              for (let e = belt.getContactList(); e; e = e.next ?? null) {
                if (e.contact.isTouching()) e.other?.setAwake(true);
              }
            }
          },
          preSolve(_sim, ownFixture, _other, contact) {
            if (ownFixture !== surface) return;
            // The same sign works whichever fixture is A: Planck measures the tangent speed
            // so that swapping them already reverses it. (Negating it for B, as Box2D's
            // conveyor example does, sent boxes the wrong way when they were created first.)
            contact.setTangentSpeed(state.speed * CONVEYOR_GEARING);
          },
        },
      };
    },
  },
];

const conveyorDef = MECHANICAL_PARTS.find((p) => p.type === 'conveyor')!;

# Designing N.A.N.A. puzzles

A puzzle is plain data (`src/levels/types.ts`): a board of puzzle parts, a bin
of parts the player may add, goals, and a known solution. Chapters live in
`src/levels/chapterN.ts` and are listed in `src/levels/index.ts`.

```ts
{
  id: 'unique-kebab-id',
  title: 'Short title',
  goal: 'One sentence the player reads.',
  hint: 'Optional nudge.',
  scene: { width: W, height: H, parts: [...frame(), part('ball', 'ball.tennis', 5, 10), ...], links: [] },
  bin: { 'ramp.wood': 2, 'link.rope': 1 },
  goals: [{ kind: 'inZone', part: 'ball', zone: { x: 30, y: 1, w: 2, h: 2 } }],
  hold: 1,          // seconds all goals must hold at once (default 1; 0 = the instant they are met)
  timeLimit: 30,    // default 30
  solution: { parts: [part('r1', 'ramp.wood', 12, 8, { w: 6, angle: -15 })], links: [] },
}
```

## Board and units

- The board is 40 × 24 blocks (`W`, `H` in `src/levels/build.ts`); y grows **upwards**.
- `frame()` adds the floor (top surface at **y = 1**) and side walls (inner faces at x = 1 and x = 39).
- A part's `x, y` is its centre unless noted. `angle` is in degrees, counter-clockwise.
- Gravity is 20 blocks/s². The simulation is deterministic: same layout, same result, every time.
- Players place parts on a **0.25 grid**, sizes snap to **0.5**, angles to the part's rotation step.
  Solutions must follow the same rules, or the player could never reproduce them.

## Parts

Puzzle parts can't be moved by the player but still obey physics: a puzzle
crate still falls. Dynamic puzzle parts must start at rest (resting on
something), unless they are meant to move from the start.

### Balls
| type | radius | notes |
|---|---|---|
| `ball.rubber` | 0.35 | very bouncy (restitution 0.8), light |
| `ball.tennis` | 0.25 | bouncy (0.6), light |
| `ball.basket` | 0.6 | big, light, bouncy (0.6) |
| `ball.bowling` | 0.5 | heavy (density 6), barely bounces |

### Building
| type | body | size (default, range) | rotate | notes |
|---|---|---|---|---|
| `wall.brick` | static | 2×1, w 1–40, h 1–30 | no | |
| `wall.stone` | static | 2×1, w 0.5–40, h 0.5–30 | 3° | |
| `girder` | static | 4×0.5, w 1–20 | 15° | low friction |
| `ramp.wood` | static | 4×0.5, w 2–14 | 5° | |
| `plank` | dynamic | 4×0.4, w 2–10 | 15° | a loose board |
| `crate` | dynamic | 1×1 | no | rope hook on top, port `hook` at (0, 0.5) |
| `domino` | dynamic | 0.25×1.5 | no | |

### Moving parts
| type | notes |
|---|---|
| `seesaw` | `x, y` is the **pivot**; a stone wedge below it reaches y − 1 (so pivot y = 2 sits on the floor). Plank length `w` 3–10 (default 6), 0.3 thick; `angle` tilts the plank (step 6°). A plank resting on the floor with one end tilts about 19° (w 7) to 27° (w 5). |
| `bucket` | dynamic, 1.8 wide × 1.4 tall, open top, inside 1.4 wide. Centre `y` = bottom + 0.7 (on the floor: y = 1.7). Port `handle` (hook) at (0, 0.9). |
| `trampoline` | static, w 2–6; bouncy top surface at y + 0.5, legs down to y − 0.5 (on the floor: y = 1.5). |

### Wheels & ropes
| type | notes |
|---|---|
| `pulley` | static wheel, radius 0.45; ropes run over it. |
| `hook` | static ring for ropes, port `hook`. |
| `weight` | dynamic 1×1 block, mass ≈ 4.5 (a crate is 1); port `hook` on top. |
| `gear` | turns on a fixed axle at its centre; diameter `w` 1–3. Gears mesh when their centres are r₁ + r₂ apart (± 0.2) and then turn in opposite directions. Port `wheel`. |
| `paddlewheel` | turns on a fixed axle; four paddles, 2.4 across. Falling things spin it. Port `wheel` (radius 0.35). |
| `conveyor` | static belt, `w` 2–14, rotate 5°, flippable. Carries things along its top when its roller turns: **right** when the roller turns clockwise. Port `wheel` (left end; belt it to a motor or paddle wheel) and port `plug` (plug it in and its own motor runs, moving things right, or left if flipped). |

### Electricity
| type | notes |
|---|---|
| `outlet` | wall socket, always live; ports `a`, `b` (sockets). |
| `battery` | always live; port `socket`. Rotate 90°. |
| `motor` | static 1.4×1; while powered turns its wheel clockwise at 7 rad/s (flipped: anticlockwise). Ports `wheel` (radius 0.3) and `plug`. |
| `generator` | static; its socket is live while its wheel spins faster than 1.5 rad/s. Ports `wheel`, `socket`. |
| `switch` | static 1×1; ports `plug` (power in) and `socket` (power out, live when on). The **first** moving thing to touch its lever (top half) flips it, once per run. Set `on: true` to start it on. |
| `bulb` | static; port `plug`. State `lit` while powered (goal: `{ kind: 'state', part, key: 'lit' }`). |

### Air
| type | notes |
|---|---|
| `fan` | static 1×1.4, flippable, rotate 90°. While powered blows along +x (−x if flipped) up to 12 blocks, in a cone that widens slowly; the wind stops at static parts. Light things fly, heavy balls barely move. Blows out candles within ~8 blocks. Port `plug`. |
| `balloon` | dynamic; floats up and can carry about one crate on a rope. Port `hook` at (0, −0.75). Pops on a needle or in a flame (state `popped`; or goal `{ kind: 'gone', part }`). |
| `needle` | static, sharp tip at local (0, 0.6); rotate 45° (angle 180 points down). |

### Fire & cutting
| type | notes |
|---|---|
| `candle` | dynamic, 1 tall; lit unless `on: false`. Its flame (local (0, 0.62)) burns through a rope passing within 0.4 in 0.35 s, pops balloons within 0.75, lights candles and fuses within 0.7. |
| `dynamite` | dynamic 0.4×0.84; once its fuse (top) is lit it explodes 1.2 s later: pushes everything within 6 blocks away and disappears (state `exploded`). |
| `scissors` | static 2×0.8, flippable, rotate 90°. The first moving thing to touch the button on the handle end (local (−0.6, 0.27)) snips every rope crossing the blades (local x −0.1 … 1.05, y ±0.3). |

## Links

Put them in `scene.links` (puzzle links) or `solution.links`; the bin key is
`link.rope`, `link.belt` or `link.wire`.

```ts
{ id: 'r1', kind: 'rope', a: { part: 'hook1', port: 'hook' }, b: { part: 'crate', port: 'hook' }, via: ['pulley1'] }
```

- **rope**: hook ↔ hook. Without pulleys it is a rope of the length it has at the start (it can go slack, not stretch). Over pulleys (`via`) its total length stays constant: one end goes down, the other comes up.
- **belt**: wheel ↔ wheel (gear, paddle wheel, motor, generator, conveyor). Belted wheels turn the same way, speeds scaled by their radii.
- **wire**: plug ↔ socket.
- A port takes one link.

## Goals

- `{ kind: 'inZone', part: 'id', zone }`: that part's centre inside the zone.
- `{ kind: 'inZone', type: 'ball.tennis', zone, count: 2 }`: any parts of that type (use only when the player can't just place that type in the zone).
- `{ kind: 'state', part: 'bulb', key: 'lit' }` (also `popped`, `exploded`, `on` for switches, `lit` for candles).
- `{ kind: 'gone', part: 'balloon' }`: popped, exploded or fallen off the board.

## Rules for a good puzzle

1. **Original**: invent the situation; don't recreate puzzles from other games.
2. **Needs the player**: the board alone must not solve itself, and the player must not be able to just drop the target into the goal (make the target a puzzle part).
3. **Forgiving**: if nearby placements (a quarter block off) also work, the puzzle feels fair. The lab's robustness score counts how many of those still solve; aim for at least half.
4. **One idea, then a twist**: early levels in a chapter teach a part, later ones combine it with others.
5. **Quick**: a working machine should finish well under the time limit (ideally under 15 s).
6. **Readable**: goal text says what, the hint nudges how.

## Checking levels

Inside the dev toolbox:

```sh
npx vitest run tests/levels.test.ts                          # every listed level: valid, needs the player, solvable
CHAPTER=src/levels/chapter2.ts npx vitest run -c tools/vitest.lab.config.ts   # lab report for a chapter
CHAPTER=src/levels/chapter2.ts LEVEL=my-level TRACE=ball,crate npx vitest run -c tools/vitest.lab.config.ts
```

```sh
CHAPTER=src/levels/chapter2.ts npx vitest run -c tools/vitest.lab.config.ts tools/probe.lab.ts   # difficulty probe
```

The probe looks for shortcuts: parts of the known solution it still solves
without (**redundant**), and how many random placements of the bin's parts
solve the puzzle by luck, with the fewest pieces any of them needed. Aim for
no redundant parts, at most 1 random solution in 300, and no random solution
smaller than yours. `SHOW=1` prints the random solutions it finds.
`tools/flywheel.lab.ts` searches one known trick: a gear in a falling ball's
path, belted to a free wheel, spins like a flywheel and can replace a chain.

The lab prints, for each level, whether its solution works (and how fast),
whether it solves itself, placement problems, and the robustness score.
In a development build, `?level=<id>&solution` opens a level with its
solution in place, `?unlock` unlocks every level (and the ending), and
`?ending` opens the ending, which parades every level's solution.

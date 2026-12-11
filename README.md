# N.A.N.A. — Nifty Apparatus for Needless Automation

A physics puzzle game about building silly chain-reaction machines. Each
puzzle gives you a half-built contraption and a few parts: ramps, balls,
seesaws, ropes and pulleys, gears and belts, motors, fans, balloons, candles,
dynamite and more. Put them in the right places, press **Start**, and watch.

- **45 puzzles** in five chapters: First contraptions, Strings attached,
  Power up, Hot air and Grand contraptions.
- **Free play** with every part, and a **Workshop** to build, test and share
  your own puzzles (export/import as text).
- Crisp, blocky pixel look; synthesized sound effects and music.
- Mouse, keyboard, touch and gamepad. English and Spanish.
- **Nana**, a small beagle, keeps you company: she supervises while you
  build, watches your machines run and cheers when they work, without ever
  getting in the way (Settings can hide her).

The game is a web application (TypeScript, Canvas2D, Planck.js physics)
packaged for Linux with a small native launcher built on WPE WebKit's
WPEPlatform API. It also runs in any modern browser.

## Playing

| | Mouse / keyboard | Gamepad |
|---|---|---|
| Add a part | drag it from the bin (or select it and press Enter) | point and hold A |
| Move | drag, or arrow keys (Shift: one block) | hold A and move |
| Rotate / flip | R, Shift+R or wheel / F | X / Y |
| Resize | drag the yellow handle, or + / − | drag the handle |
| Remove | Del, or drag back to the bin | Select |
| Rope, belt, wire | pick it in the bin, click the first port, any pulleys, then the second port | same, with A |
| Start / stop | Space | Start |
| Undo / redo | Ctrl+Z / Ctrl+Shift+Z | LB / RB |
| Back, cancel | Esc | B |

In the launcher, **F11** toggles fullscreen and **Ctrl+Q** quits.

## Development setup

The launcher needs WPE WebKit 2.54 with WPEPlatform. Fedora doesn't package
WPE WebKit, so development happens in an Arch Linux
[toolbox](https://containertoolbx.org/), which ships prebuilt `wpewebkit`
2.54.x with WPEPlatform enabled:

```sh
toolbox create --image quay.io/toolbx/arch-toolbox:latest nana-dev
toolbox enter nana-dev
sudo pacman -Syu --needed wpewebkit nodejs npm meson ninja gcc pkgconf mesa \
    gst-plugins-base gst-plugins-good
npm install
```

(`gst-plugins-good` gives WPE an audio output; without it the game is silent.)
Run all the commands below inside the toolbox.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://127.0.0.1:5173 (open it in a browser) |
| `npm test` | Headless tests: simulation, mechanisms, editor, and every level's solution |
| `npm run build` | Typecheck and build the game into `dist/` |
| `npm run launcher:build` | Build the WPE launcher into `build/launcher/nana` |
| `npm run play` | Build everything and run the game in the WPE launcher |
| `npm run play:dev` | Run the launcher against the dev server (start `npm run dev` first) |

Development builds also accept `?level=<id>` (open a level; add `&solution`
to load its known solution), `?unlock` (unlock every level) and
`?scene=showcase` (a board with every mechanism).

## Launcher

`nana [--dir DIR] [--url URL] [--fullscreen] [--dev] [--width PX] [--height PX]`

The launcher serves the built game from `DIR` (default: the installed data
directory, `share/nana`) through the custom `nana://game/` URI scheme, so no
web server is needed. `--url` loads any URL instead, handy with the Vite dev
server; `--dev` enables the inspector (Ctrl+Shift+I), reload (Ctrl+R) and
console output.

## Designing puzzles

See [docs/levels.md](docs/levels.md) for the level format, the full parts
catalogue and the level lab, which reports whether a puzzle is solvable,
needs the player, and how forgiving its solution is:

```sh
CHAPTER=src/levels/chapter2.ts npx vitest run -c tools/vitest.lab.config.ts
```

## Installing

```sh
npm run build
meson setup build --prefix=/usr
meson compile -C build
sudo meson install -C build
```

This installs the `nana` launcher, the game, a desktop entry
(`org.mariospr.games.NANA`), AppStream metadata and the icon.

On Arch Linux, `packaging/arch/PKGBUILD` builds a package from the
repository's committed state, using Arch's prebuilt `wpewebkit`:

```sh
cd packaging/arch && makepkg -si
```

## Hosting on a web server

The web build is plain static files, so any web server works; `public/.htaccess`
(included in every build) sets up Apache: MIME types, compression, caching and
security headers. Serve it over HTTPS: gamepads and the Workshop's Copy button
need a secure page.

```sh
npm run package:web   # release/nana-web-<version>.tar.gz: unpack it into the served folder
```

The build works at the site root or in a subfolder. Progress and Workshop
puzzles are kept in each player's browser.

## Layout

```
src/core/     simulation: scenes, fixed-step world, links, electricity, goals
src/parts/    part definitions (bodies, joints, ports, behaviours)
src/editor/   editing model: placement, validation, undo
src/render/   Canvas2D renderer, textures, decorations, icons
src/levels/   chapters of puzzles, level format and checker, translations
src/audio/    synthesized sound and music
src/ui/       screens, parts bin, input, Workshop, settings, gamepad
tests/        headless tests
tools/        level lab, icon generator
launcher/     native WPE launcher (C)
data/         desktop entry, AppStream metadata, icon
packaging/    distribution packaging
```

## Design notes

- **Deterministic.** The physics world is always rebuilt from plain scene
  data and stepped at a fixed 1/120 s. The same machine always behaves the
  same way, in Node and in WPE alike, which is what lets every puzzle's
  solution be checked by the tests.
- **Crisp blocky look.** The board is drawn at 16 texels per block into a
  small buffer and scaled up by a whole number without smoothing.

## Licence

MIT (see [LICENSE](LICENSE)). The bundled Silkscreen and VT323 fonts are
under the SIL Open Font License 1.1.

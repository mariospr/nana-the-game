# N.A.N.A. — Nifty Apparatus for Needless Automation

A physics puzzle game about building silly chain-reaction machines: place
balls, ramps, seesaws, belts, pulleys and other contraptions on a board, press
Start, and watch everything go just right (or wrong).

The game is a web application (TypeScript, Canvas2D, Planck.js physics) packaged
for Linux with a small native launcher built on WPE WebKit's WPEPlatform API.
Because it is a web app, it also runs in any modern browser.

## Development setup

The launcher needs WPE WebKit 2.54 with WPEPlatform. Fedora doesn't package
WPE WebKit, so development happens in an Arch Linux
[toolbox](https://containertoolbx.org/), which ships prebuilt
`wpewebkit` 2.54.x with WPEPlatform enabled:

```sh
toolbox create --image quay.io/toolbx/arch-toolbox:latest nana-dev
toolbox enter nana-dev
sudo pacman -Syu --needed wpewebkit nodejs npm meson ninja gcc pkgconf mesa
npm install
```

Run all the commands below inside the toolbox.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://127.0.0.1:5173 (open it in a browser) |
| `npm test` | Headless simulation tests (Vitest) |
| `npm run build` | Typecheck and build the game into `dist/` |
| `npm run launcher:build` | Build the WPE launcher into `launcher/build/nana` |
| `npm run play` | Build everything and run the game in the WPE launcher |
| `npm run play:dev` | Run the launcher against the dev server (start `npm run dev` first) |

## Launcher

`launcher/build/nana [--dir DIR] [--url URL] [--fullscreen] [--dev]`

The launcher serves the built game from `DIR` (default: the installed data
directory) through the custom `nana://game/` URI scheme. `--url` loads any URL
instead, which is handy with the Vite dev server.

Keys: **F11** fullscreen, **Ctrl+Q** quit. With `--dev`, also **Ctrl+R** reload
and **Ctrl+Shift+I** inspector.

## Layout

```
src/core/     simulation: scene description, fixed-step world
src/parts/    part definitions (bodies, joints, materials)
src/render/   renderer interface, Canvas2D renderer, procedural textures
src/levels/   level and scene data
src/ui/       styles and UI
tests/        headless tests
launcher/     native WPE launcher (C, Meson)
```

## Design notes

- **Deterministic.** The physics world is always rebuilt from plain scene
  data and stepped at a fixed 1/120 s. The same machine always behaves the
  same way, which the tests check.
- **Crisp blocky look.** The board is drawn at 16 texels per block into a small
  buffer and scaled up by a whole number without smoothing.

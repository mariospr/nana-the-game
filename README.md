# N.A.N.A. — Nifty Apparatus for Needless Automation

A pixel-art physics puzzle game about silly chain-reaction machines. Each
puzzle is a half-built contraption: add the missing ramps, balls, seesaws,
ropes, gears, motors, fans, balloons or dynamite, press **Start**, and watch.

- 45 puzzles in five chapters, free play, and a **Workshop** to make and
  share your own.
- Nana, a small beagle, supervises your machines, and stars in the
  ending: a parade of every puzzle, with its own tune and fireworks.
- Mouse, keyboard, touch and gamepad; desktop and phone; in 14 languages:
  English, Spanish, Galician, French, German, Italian, Portuguese, Polish,
  Chinese, Japanese, Korean, Persian, Arabic and Hebrew.

It runs in any modern browser, and natively on Linux through a small
launcher built on WPE WebKit.

## Screenshots

<p>
  <img src="docs/screenshots/desktop-building.png" width="49%" alt="Building a machine on desktop while Nana trots over to inspect a new ramp">
  <img src="docs/screenshots/desktop-grand-finale.png" width="49%" alt="The grand finale machine running on desktop">
</p>
<p>
  <img src="docs/screenshots/phone-building.png" width="49%" alt="Building a machine on a phone held upright, with Nana on the floor">
  <img src="docs/screenshots/phone-grand-finale.png" width="49%" alt="The grand finale machine running on a phone">
</p>

## Controls

| | Keyboard / mouse | Gamepad |
|---|---|---|
| Add a part | drag it from the bin | hold A |
| Rotate / flip | R, Shift+R, wheel / F | X / Y |
| Resize | drag the yellow handle, + / − | drag the handle |
| Remove | Del, or drag back to the bin | Select |
| Start / stop | Space | Start |
| Undo / redo | Ctrl+Z / Ctrl+Shift+Z | LB / RB |

On touch screens, pinch to zoom and use the buttons beside the board.
Ropes, belts and wires: pick one in the bin, then tap the two things to join.

## Building

Needs Node.js, plus WPE WebKit 2.54 (with WPEPlatform), Meson and GStreamer
(`gst-plugins-good`, for sound) for the native launcher.

```sh
npm install
npm run dev          # play in a browser at http://127.0.0.1:5173
npm test             # simulation, editor and every puzzle's solution
npm run play         # build and run in the WPE launcher (F11 fullscreen, Ctrl+Q quits)
```

To install the launcher, the game, its desktop entry and icon:

```sh
npm run build && meson setup build --prefix=/usr && meson compile -C build
sudo meson install -C build
```

Arch Linux users can use `packaging/arch/PKGBUILD` instead.

## Web hosting

```sh
npm run package:web   # release/nana-web-<version>.tar.gz, .htaccess included
```

Unpack it into any folder Apache serves (preferably over HTTPS).

## Making puzzles

See [docs/levels.md](docs/levels.md) for the puzzle format, the parts
catalogue and the level lab.

## Licence

MIT. The bundled Silkscreen and VT323 fonts, and Nana Pixel (letters
drawn from Silkscreen), are under the SIL Open Font License 1.1.

# Raspberry Pi 4 kiosk image

A 64-bit Raspberry Pi 4 image that boots straight into N.A.N.A., full screen,
on WPE WebKit built from its `main` branch. There is no desktop or compositor:
the launcher draws through WPE's DRM platform and reads input devices
directly. SSH stays on for maintenance (`root`, no password: a development
image).

- `nana-raspberrypi4-64.yml`: the kas configuration. Igalia's
  [meta-wpe-image](https://github.com/Igalia/meta-wpe-image) provides the
  machine, the distro (Moonforge-based, Yocto scarthgap) and WebKit `main`.
- `meta-nana/`: the `nana` recipe (the launcher and the game, built from this
  checkout), its `nana-kiosk` service, and the `nana-image` image (read-only
  root filesystem, game progress kept on the `/data` partition). It also has
  two fixes for build hosts with a recent glibc (Mesa, assimp).

## Building

You need [kas](https://kas.readthedocs.io) and the host tools Yocto asks for,
plus Node.js for the web build. Then:

```sh
packaging/yocto/build.sh
```

The script builds the game (`npm run build`), then the image. The image ends up in
`build/tmp/deploy/images/raspberrypi4-64/` under kas's work directory, as
`nana-image-raspberrypi4-64-*.wic.bz2` with a `.wic.bmap`. Write it to an SD
card with `bmaptool copy`.

By default WebKit `main` is cloned from GitHub (over 10 GB). To build an
existing checkout instead (uncommitted changes included, and only what changed is rebuilt),
set `NANA_WEBKIT_SRC` to its path. A sparse worktree of `Source`, `Tools`,
`WebKitLibraries`, `Configurations`, `metadata` and `resources` is enough.

Plan on 30 to 40 GB of disk and 32 GB of RAM. Sharing `DL_DIR` and
`SSTATE_DIR` with other meta-wpe-image builds saves most of the time. Then
WebKit is most of the work: about 35 minutes on 12 cores.

## On the Pi

The game starts at boot (`systemctl status nana-kiosk`). Sound goes through
ALSA to the HDMI port the screen is on. To try a new build of the game
without reflashing, copy `dist/` over `/usr/share/nana` after
`mount -o remount,rw /`.

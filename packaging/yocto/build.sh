#!/bin/sh
# Builds the Raspberry Pi 4 kiosk image: the web game first, then the image
# with kas. Extra arguments go to kas (for example: -- -k).
#
#   NANA_WEBKIT_SRC=~/src/WebKit packaging/yocto/build.sh
#
# Set KAS_WORK_DIR, DL_DIR and SSTATE_DIR as usual to choose where the build,
# the downloads and the shared state go.
set -eu
cd "$(dirname "$0")/../.."
npm run build
exec kas build packaging/yocto/nana-raspberrypi4-64.yml "$@"

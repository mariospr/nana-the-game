#!/bin/sh
# Builds the web version and packs it, .htaccess included, into
# release/nana-web-<version>.tar.gz: unpack it into the folder Apache serves.
set -eu
cd "$(dirname "$0")/.."
npm run build
version=$(node -p "require('./package.json').version")
mkdir -p release
out="release/nana-web-$version.tar.gz"
tar --owner=0 --group=0 --mode='u+rwX,go+rX,go-w' -czf "$out" -C dist .
echo "$out"
tar -tzf "$out" | sort | sed 's/^/  /'

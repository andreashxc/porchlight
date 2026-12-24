#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# 2026-12-24. Display work only. Invoke from source/0.6.7/web-source.
set -eu
: "${FM1_BASE:?Set FM1_BASE to the pinned fm1-base directory}"
base="$(cd "$FM1_BASE" && pwd -P)"
here="$PWD"
fw="$(cd ../firmware && pwd -P)"
out="$(mktemp -d)"
printf 'Temporary display comparison in %s\n' "$out"
test "$(zig version)" = 0.13.0
cd "$out"
export ZIG_GLOBAL_CACHE_DIR="$PWD/cache" ZIG_LOCAL_CACHE_DIR="$PWD/obj"
export FM1_FONT_TRIM=1 FM1_FONT_PACK=1 FM1_FONT_FULL='' X0X_FONTSET=barlow
unset X0X_FONT_DIRS
python3 -B "$here/shade-scenes.py" "$here/.." scenes.bin
python3 -B "$here/panel-source.py" "$fw" "$base"
cmp screen.c "$here/historical/screen.c"
python3 -B "$base/tools/gen_font.py" felucca_font.h
zig cc -target wasm32-freestanding -Oz -nostdlib -Wl,--no-entry -Wl,--export=buffer -Wl,--export=render -I"$fw" -I. screen.c -o panel.wasm
echo "98b55e1a022f9fc608c11253e47cd8edac1abe00fff7d80a7fef30a147bbd425  panel.wasm" | sha256sum -c -
echo "d33de5a1a41a33ca53591215acc7f5b5438396a25713a62c4f5db9e2aa803580  scenes.bin" | sha256sum -c -

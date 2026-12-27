#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# From web-source/. Supply a fresh directory outside the website.
set -eu
d=${1:?output directory required}
mkdir -p "$d"
d="$(cd "$d" && pwd -P)"
export ZIG_GLOBAL_CACHE_DIR="$d/cache" ZIG_LOCAL_CACHE_DIR="$d/obj"
test "$(zig version)" = "0.13.0"
cc() { zig cc -target wasm32-freestanding -ffp-contract=off -nostdlib -Wl,--no-entry -I../firmware "$@"; }
cc -Oz -Wl,--strip-all -Wl,--export=levels -Wl,--export=panel status.c -o "$d/status.wasm"
cc -O3 -Wl,--strip-all -Wl,--export=output -Wl,--export=boot -Wl,--export=band_tick -Wl,--export=hit -Wl,--export=lead_attacks -Wl,--export=render live.c -o "$d/live.wasm"
cc -O3 -Wl,--strip-all -Wl,--export=io -Wl,--export=startup -Wl,--export=block -Wl,--export=request -Wl,--export=response historical/virtual.c ../firmware/engine.c -o "$d/local.wasm"
cc -O3 -Wl,--strip-all -Wl,--export=check -Wl,--export=input check-factory.c -o "$d/check.wasm"
sha256sum "$d/status.wasm" "$d/live.wasm" "$d/local.wasm"

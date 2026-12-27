#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export ZIG_GLOBAL_CACHE_DIR="$PWD/.zig-global" ZIG_LOCAL_CACHE_DIR="$PWD/.zig-local"
"${ZIG:-.deps/ziglang/zig}" cc -target wasm32-freestanding -O3 -ffp-contract=off -nostdlib -Wl,--no-entry -Wl,--export-memory -Wl,--export=output -Wl,--export=boot -Wl,--export=band_tick -Wl,--export=hit -Wl,--export=lead_attacks -Wl,--export=render engine/band.c -o web/dist/guitar/band.wasm

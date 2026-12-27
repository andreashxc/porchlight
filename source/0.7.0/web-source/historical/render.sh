set -e
python3 renderer.py
export ZIG_GLOBAL_CACHE_DIR="$PWD/.cache" ZIG_LOCAL_CACHE_DIR="$PWD/.obj"
fw=app/fw/source/firmware
.tools/ziglang/zig cc -target wasm32-freestanding -Oz -nostdlib -Wl,--no-entry -Wl,--export=buffer -Wl,--export=render -I$fw -I$fw/build/gen screen.c -o app/web/dist/connect/panel.wasm

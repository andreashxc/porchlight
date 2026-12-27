set -eu
export ZIG_GLOBAL_CACHE_DIR="$PWD/.cache" ZIG_LOCAL_CACHE_DIR="$PWD/.obj"
fw=app/fw/source/firmware
for path in test/art/firmware "$fw";do
 target=silent.wasm
 if [ "$path" = "$fw" ];then target=local/connect/local.wasm;fi
 .tools/ziglang/zig cc -target wasm32-freestanding -O3 -ffp-contract=off -nostdlib -Wl,--no-entry -Wl,--export=io -Wl,--export=startup -Wl,--export=block -Wl,--export=request -Wl,--export=response -I"$path" virtual.c "$path"/engine.c -o "$target"
done

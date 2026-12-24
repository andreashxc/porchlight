#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# Build only the unmodified upstream browser library, without invoking the emulator.
set -eu
: "${FM1_EMU:?Set FM1_EMU to the pinned checkout}"
out=${1:?supply an empty build directory}
mkdir -p "$out"
out="$(cd "$out" && pwd -P)"
test -z "$(ls -A "$out")"
cd "$FM1_EMU"
test "$(git rev-parse HEAD)" = 05c3ba2389966c64c2103e7dcae3740dcaf458d6
test -z "$(git status --porcelain --untracked-files=all)"
test "$(git rev-parse HEAD:web/build.sh)" = 78a4bb2be3ec651822006a809bb9585c4de5d056
echo '6801cd6fb5561c58886657f3de101ab544efb3aaf816f98b1431ce8ac872e4a3  Cargo.lock' | sha256sum -c -
rustc -Vv
cargo -V
rustc -Vv | grep -Fx 'commit-hash: 20ddd01716a87c0fcf06ae4752d85a4abc15bcdf'
unset CARGO_ENCODED_RUSTFLAGS RUSTC_WRAPPER RUSTC_WORKSPACE_WRAPPER
export CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1
export RUSTFLAGS='-Cllvm-args=-inline-threshold=2000 -Clink-arg=--export-table -Clink-arg=--growable-table'
cargo build --locked --release -p fm1-web --target wasm32-unknown-unknown --target-dir "$out/target"
test -z "$(git status --porcelain --untracked-files=all)"
cd "$out"
cp target/wasm32-unknown-unknown/release/fm1_web.wasm .
echo '59b6acd478b904a5116c1f75380f46232a1ad080ec39baed382a73da8507bb6f  fm1_web.wasm' | sha256sum -c -
wc -c fm1_web.wasm

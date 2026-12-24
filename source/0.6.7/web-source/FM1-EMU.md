# FM1-EMU build record

The candidate uses the MIT-licensed [joakimeriksson/fm1-emu](https://github.com/joakimeriksson/fm1-emu/tree/05c3ba2389966c64c2103e7dcae3740dcaf458d6) workspace version 0.6.0. The pinned commit has no tracked fm1_web.wasm. [GitHub Pages CI](https://github.com/joakimeriksson/fm1-emu/blob/05c3ba2389966c64c2103e7dcae3740dcaf458d6/.github/workflows/pages.yml) builds the site. An independently reproduced module does not identify the historical download channel or prove that the file was retrieved from a particular CI run.

- [Browser ABI](https://github.com/joakimeriksson/fm1-emu/blob/05c3ba2389966c64c2103e7dcae3740dcaf458d6/crates/fm1-web/src/lib.rs), Git blob 93af9cb717e6b92016d810c7b0e53f365bf7ffbb.
- [Upstream build](https://github.com/joakimeriksson/fm1-emu/blob/05c3ba2389966c64c2103e7dcae3740dcaf458d6/web/build.sh), Git blob 78a4bb2be3ec651822006a809bb9585c4de5d056. The local script uses its release flags and compiles only the library. No example firmware or upstream site build is required.
- [Cargo.lock](https://github.com/joakimeriksson/fm1-emu/blob/05c3ba2389966c64c2103e7dcae3740dcaf458d6/Cargo.lock), SHA-256 6801cd6fb5561c58886657f3de101ab544efb3aaf816f98b1431ce8ac872e4a3.
- [Rust distribution manifest](https://static.rust-lang.org/dist/channel-rust-1.100.1.toml), host x86_64-unknown-linux-gnu, target wasm32-unknown-unknown. rustc 1.100.1, 20ddd01716a87c0fcf06ae4752d85a4abc15bcdf, LLVM 23.1.5. Cargo 1.100.1, 3acc79c0c.

## Installation and build

From web-source, reuse D from the main build instructions or set D to a fresh temporary directory. Rustup must already be installed.

```sh
set -eu
rustup toolchain install 1.100.1 --profile minimal --target wasm32-unknown-unknown
export RUSTUP_TOOLCHAIN=1.100.1
export FM1_EMU="$D/fm1-emu"
git init -q "$FM1_EMU"
git -C "$FM1_EMU" remote add origin https://github.com/joakimeriksson/fm1-emu.git
git -C "$FM1_EMU" fetch --depth=1 --filter=blob:none origin 05c3ba2389966c64c2103e7dcae3740dcaf458d6
git -C "$FM1_EMU" sparse-checkout set crates .cargo .github/workflows
git -C "$FM1_EMU" checkout --detach FETCH_HEAD
sh build-emu.sh "$D/emu-build"
```

The compiler version was identified from the retained WASM producers section. The reference rebuild used the four official rustc, Cargo, host std and WASM std packages checked against the distribution manifest. Two clean output directories were used, with the second build offline after caching the dependency index. No upstream source edits were necessary. The locked release build used one codegen unit, LLVM inline threshold 2000 and exported, growable function tables. Only two unused-constant warnings in the upstream JIT were observed.

Both 3,881,227-byte outputs matched the retained module via cmp and SHA-256 59b6acd478b904a5116c1f75380f46232a1ad080ec39baed382a73da8507bb6f. This establishes that the tracked upstream source and recorded settings suffice to reproduce the exact executable distributed with the web client. The website's surrounding scripts are separate Porchlight sources in client/.

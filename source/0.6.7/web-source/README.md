# Porchlight 0.6.7 browser source

This directory accompanies the [0.6.7 source tree](../README.md). It contains source for a candidate web build. No deployment or firmware release is implied. Project additions are distributed under [GPL-3.0-only](../LICENSE) subject to [component notices](../NOTICES.md). Preserve all original notices.

## Browser client

[client](client/) mirrors the site's editable text tree. The HTML, CSS and JavaScript are served directly, with no bundler, npm dependencies or generated app bundle. This includes the instrument view, worklets, Connect and Follow, standalone Live Guitar, the guide, five localizations, credits, both watch pages and their text tracks. No audio, compiled modules, device packages, recordings or media assets are contained in this supplement.

[ASSETS.sha256](ASSETS.sha256) identifies the separate files needed by those paths. [WEB-OUTPUTS.tsv](WEB-OUTPUTS.tsv) covers the runtime modules and two data files. [The historical inventory](historical/WEB-OUTPUTS-v28.tsv) refers to the earlier build only. The candidate uses one device image for the browser. The download button still identifies the released 0.6.3 firmware. Keep the two video paths separate.

The client directory alone is incomplete. For local assembly use an empty private directory, an authorized matching asset tree and the checked sources. Copy the client tree and add only paths in ASSETS.sha256, preserving their names. Compare the result before use. The text SHA256SUMS inside client lists the device image separately. The top-level manifest in this directory covers the source supplement. Do not serve the build tools or private QA directories.

## Build prerequisites

Use Linux x86-64, Git, a C linker, Python 3.11 or newer, Node 22 or newer, rustup, and the pinned [fm1-base tree](../SOURCE.md) for the screen. Commands below start in source/0.6.7/web-source of the complete repository. Use a fresh Python environment. The package installations require network access. The tests below do not open a device or invoke audio.

```sh
set -eu
umask 077
D=$(mktemp -d)
python3 -m venv "$D/venv"
. "$D/venv/bin/activate"
python3 -m pip install ziglang==0.13.0 Pillow==13.0.0
ZIG_DIR=$(python3 -c 'import ziglang, pathlib; print(pathlib.Path(ziglang.__file__).parent)')
export PATH="$ZIG_DIR:$PATH"
git clone --filter=blob:none --no-checkout https://github.com/charlesvestal/fm1-base.git "$D/base"
git -C "$D/base" checkout --detach 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2
export FM1_BASE="$D/base"
sha256sum -c SHA256SUMS
python3 -B tests/inputs.py
sh verify-display.sh
sh build-source.sh "$D/web"
(cd "$D/web" && sha256sum -c -) < COMPAT.sha256
python3 -B tests/verify.py --built "$D/web"
node tests/live-noaudio.mjs
```

Build the emulator separately using [FM1-EMU.md](FM1-EMU.md). To compare a complete local candidate and its earlier reference, set DIST and PREVIOUS to trusted, absolute site directories. These optional tests do not fetch missing assets.

```sh
python3 -B tests/verify.py --built "$D/web" --dist "$DIST"
node tests/display-parity.mjs "$PREVIOUS" "$DIST"
cmp "$DIST/fm1_web.wasm" "$D/emu-build/fm1_web.wasm"
```

## Targets and provenance

- **connect/panel.wasm** handles a full device LCD snapshot. [verify-display.sh](verify-display.sh) regenerates the historical screen.c using panel-source.py, the pinned gfx.c subset and the Barlow fonts via tools/gen_font.py. Byte-for-byte build verified. Preserve [MPL 2.0](../licenses/MPL-2.0.txt), [Barlow OFL](../licenses/Barlow-OFL.txt) and the [platform notice](../licenses/fm1-base-NOTICE). The graphics subset retains MPL terms, including section 3.3 for eligible combinations.
- **connect/scenes.bin** contains nine display planes. The same script verifies the byte-exact result of shade-scenes.py using the raw RGB565 artwork and the application's shading rules. The original export script is unavailable.
- **connect/local.wasm** uses historical/virtual.c, firmware/app.c and firmware/engine.c for the virtual endpoint. [LOCAL-INPUTS.tsv](LOCAL-INPUTS.tsv) lists the 24 checked inputs. The original build used virtual.c and app/fw/source/firmware relative to its working directory and matched the retained file exactly. In a relocated build, DWARF source paths change. The optional verifier compares every standard WebAssembly section in order. This module does not provide the direct Live Guitar event and stem interface.
- **connect/status.wasm** replaces the old display.wasm. status.c was adapted from the project's earlier panel.c (SHA-256 f402673fe5c852709f104ede52e6cd920c2341f5a4e808002e1d3a58914d5ebe). For internal indices 16 and above, it retains the skyline before the client overlays the granted scenes. The fallback handles state-only sessions. The display comparison covered 3,072 complete frames, including 32 positions, four banks, three grids and eight state combinations.
- **guitar/live.wasm** replaces band.wasm. live.c is a replacement adapter to the same engine.c used for the virtual endpoint. It supports the current standalone UI, processor and offline stem interface. No historical band.c is claimed. The binary interface and the full data section of 397,967 bytes matched the earlier instrument. The executable code differs. Both replacements reproduced the SHA-256 values in COMPAT.sha256 in separate builds.
- **connect/factory.bin** holds 32 project settings records. In ascending slot order each is the 2,224 bytes of S immediately after factory(slot). check-factory.c checks the original records directly against this implementation without rendering. All 71,168 bytes matched. Keep the test module check.wasm outside the site.
- **fm1_web.wasm** is the unmodified upstream build documented in [FM1-EMU.md](FM1-EMU.md). Retain the [MIT notice](notices/FM1-EMU-MIT.txt), [Three.js notice](notices/Three-MIT.txt), [Inter](notices/Inter-OFL.txt) and [Archivo](notices/Archivo-OFL.txt) with the relevant components.

## Scope of verification

The Live Guitar control test substitutes inert input, context, processor, encoder and stem objects. It checks start, repeated start, stop and restart, input loss, failed module loading, delayed startup cancellation, routing and export labels. It does not measure attack timing, input detection, audio levels, resampling, sustained CPU cost, latency, dropouts or the contents and synchronization of exported WAV files. No physical FM-1 or microphone was used. A browser-source check does not certify the firmware build or establish all distribution rights.

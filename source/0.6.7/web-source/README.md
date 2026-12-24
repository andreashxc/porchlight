# Porchlight 0.6.7 · companion source supplement

24 December 2026. Intended alongside the [application preview](../README.md) in source/0.6.7. The project-owned adapters, modifications and companion code supplied here are offered under [GPL-3.0-only](../LICENSE) as part of the combined work, subject to the [component notices and existing permissions](../NOTICES.md). Retain all original notices. This is a source supplement, not a complete website distribution or a certificate of complete Corresponding Source. No WebAssembly, audio, user project, firmware package or precompiled application is included.

## Reproduced graphics

Using a disposable working directory, Zig 0.13.0, Python 3.11+ and Pillow 13.0.0 with FM1_BASE pointing to [the pinned platform tree](../SOURCE.md), run `sh verify-display.sh` in this folder. No device, audio input, internet or SDK is involved in that check if the listed inputs are already available.

- panel-source.py adapts the paths of historical/renderer.py. It produces the identical screen.c and retains MPL notices in the selected gfx.c code. The renderer uses the original project display routines, the marked host stubs, the matching graphics source, the platform Barlow inputs and tools/gen_font.py. See [MPL 2.0](../licenses/MPL-2.0.txt), [Barlow OFL](../licenses/Barlow-OFL.txt) and [platform NOTICE](../licenses/fm1-base-NOTICE). The platform graphics subset retains its MPL terms. Eligible combined distribution also uses MPL section 3.3. The compiled panel.wasm matched the site's 152544 bytes by SHA-256.
- shade-scenes.py is a new reproduction of the night.h display shading calculation for the nine supplied RGB565 planes. It yielded exactly the 345600 bytes of scenes.bin. The historical exporting script was not recovered.

## Virtual input and Follow

The readable client/connect/ files and the two client/guitar/ imports are the exact client subset for the staged site. They require the site's DOM, separate assets and surrounding modules. Do not deploy this folder as an application. The historical C adapter uses the original application through app.c. The second pass of historical/virtual.sh builds the production virtual endpoint from virtual.c and firmware/engine.c. The other pass was a test in the historical layout. For the production target alone, from this directory, with Zig 0.13.0 and a separate writable output location:

```sh
set -eu
test "$(zig version)" = 0.13.0
D="$(mktemp -d)"
export ZIG_GLOBAL_CACHE_DIR="$D/cache" ZIG_LOCAL_CACHE_DIR="$D/obj"
zig cc -target wasm32-freestanding -O3 -ffp-contract=off -nostdlib -Wl,--no-entry -Wl,--export=io -Wl,--export=startup -Wl,--export=block -Wl,--export=request -Wl,--export=response -I../firmware historical/virtual.c ../firmware/engine.c -o "$D/local.wasm"
sha256sum "$D/local.wasm"
```

This last command sequence is a recipe derived from the archived command. It was not run during the source audit. [The input list](LOCAL-INPUTS.tsv) is based on retained Zig dependency records checked against path, length and modification time. Its SHA-256 column was measured from the surviving source. The output SHA matches the retained local and site copies. These checks do not independently prove a bit-identical rebuild.

## Other components

[Output inventory](WEB-OUTPUTS.tsv) records the seven separate binary dependencies of the checked site in addition to its FWSC. The panel, local endpoint and legacy browser instrument are separate targets. The fallback display and legacy instrument still lack matching build inputs here. Project reset uses separately packed factory data. Do not substitute a guessed export.

The unchanged [FM1-EMU](https://github.com/joakimeriksson/fm1-emu/tree/05c3ba2389966c64c2103e7dcae3740dcaf458d6) module has the same SHA-256 as the earlier site. The link is the revision credited by the site, not a verified rebuild. Preserve its [MIT notice](notices/FM1-EMU-MIT.txt), [three.js notice](notices/Three-MIT.txt), [Inter](notices/Inter-OFL.txt) and [Archivo](notices/Archivo-OFL.txt) with the corresponding distribution. A full deployment also needs its actual matched scripts, guide, styles, sources, notices and source access for all covered object code.

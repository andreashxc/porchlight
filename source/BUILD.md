# Local build and checks

Reference environment · Linux x86-64, Bash, Git, GCC, curl, Python 3.12.16, Pillow 13.0.0, mido 1.3.3, Node 24.24.0. Use a fresh unpacked directory and a separate empty dependency directory. Run the blocks in one shell from the project root. These are previously exercised commands for the archived release. Creating this private export did not rebuild firmware.

## Integrity and build

The initial manifest covers the source snapshot before any local build. Use the packaged headers unchanged. No download of audio or fonts is required beyond the pinned build dependencies.

```bash
sha256sum -c SHA256SUMS
sha256sum -c UPSTREAM.sha256
set -eu
mkdir -p ../porch-deps
D="$(cd ../porch-deps && pwd)"
export FM1_BASE="$D/fm1-base"
git clone --no-checkout https://github.com/charlesvestal/fm1-base.git "$FM1_BASE"
git -C "$FM1_BASE" checkout --detach 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2
git -C "$FM1_BASE" submodule update --init bsp
test "$(git -C "$FM1_BASE/bsp" rev-parse HEAD)" = 135fe4ba3ae1c7988a0c95e41eda4cf22d556844
python3 -m venv "$D/python"
. "$D/python/bin/activate"
python3 -m pip install Pillow==13.0.0 mido==1.3.3
curl -fLsS https://jl-update.oss-cn-shenzhen.aliyuncs.com/jieli-linux-toolchains-20260730.1.tar.xz -o "$D/jl.tar.xz"
echo "a1545cddbc451a06bac43eb5cd96d831470c42a97c5c0b1f98879a20fc7647bd  $D/jl.tar.xz" | sha256sum -c -
tar xf "$D/jl.tar.xz" -C "$D"
export JIELI_TOOLCHAIN="$D/jieli-linux-toolchains-20260730.1"
export AC79_SDK="$D/sdk"
T="$AC79_SDK/cpu/wl82/tools"
mkdir -p "$T/cfg"
for file in uboot.boot cfg_tool.bin cfg/eq_cfg_hw.bin; do
  curl -fLsS "https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/raw/d179b4484759423312073f5fbb232501aa491047/cpu/wl82/tools/$file" -o "$T/$file"
done
echo "4e3b4c220dc96641cb5a723f41e68ce41d5261ae9434bb33fbd7f2c59976ded4  $T/uboot.boot" | sha256sum -c -
echo "276579954f076886a6a7694f65dc71c034a63a2c204b76749065c0ac7b010d1b  $T/cfg_tool.bin" | sha256sum -c -
echo "41167491bffed4651750719c973d2758adeb9021a5670d02d6a53c85ed80ea7d  $T/cfg/eq_cfg_hw.bin" | sha256sum -c -
sh build.sh
(cd firmware/build && sha256sum -c ../../RELEASE.sha256)
```

The output is firmware/build/porchlight-0.5.3-rc1.fwsc. Check the digest before using any image. The application ID, build ID and reference size are in README.md. If checking a separately supplied release asset, put it at the project root in a disposable working copy and use these checks.

```bash
sha256sum -c RELEASE.sha256
cmp porchlight-0.5.3-rc1.fwsc firmware/build/porchlight-0.5.3-rc1.fwsc
python3 audit.py
```

The audit uses the built app and loader, a file-backed simulator and a fake device backend. It needs the pinned base and the candidate at the project root.

## Host checks

```bash
export ASAN_OPTIONS=detect_leaks=0
for i in codec strings isolation hand; do
  cc -std=c11 -O1 -no-pie -fsanitize=address,undefined -fno-sanitize-recover=all -fno-omit-frame-pointer tests/$i.c -lm -o "$D/$i"
  "$D/$i"
done
```

## Optional CPU and LCD tests

A live WASM URL can change. Stop if a digest differs. The following uses the current candidate only. The working directory for captures is disposable.

```bash
git clone --no-checkout https://github.com/joakimeriksson/fm1-emu.git "$D/emu"
git -C "$D/emu" checkout --detach 05c3ba2389966c64c2103e7dcae3740dcaf458d6
export EMU="$D/emu/web"
curl -fLsS https://joakimeriksson.github.io/fm1-emu/fm1_web.wasm -o "$EMU/fm1_web.wasm"
echo "59b6acd478b904a5116c1f75380f46232a1ad080ec39baed382a73da8507bb6f  $EMU/fm1_web.wasm" | sha256sum -c -
echo "33fabc20a8b823a550ab9b2064b5904d87d5f3d6ad6eaeced90562fb0b77bd75  $EMU/worklet.js" | sha256sum -c -
echo "2c15655e5e68c9bb4660c85c5898440902851dcdb9effdecdf7dd41a4115d5e3  $EMU/persistence.js" | sha256sum -c -
A="$PWD"
B="$A/firmware/build/porchlight-0.5.3-rc1.fwsc"
mkdir -p reports/lcd
(
  cd reports/lcd
  node "$A/tests/motion.cjs" "$B"
  node "$A/tests/keys.cjs" "$B"
  TIMING=1 node "$A/tests/load.cjs" "$B" 240
)
```

## Optional comparison with the previous release

For these commands only, supply the candidate separately at the project root and an authorized original 0.5.2 RC1 at rollback/porchlight-0.5.2-rc1.fwsc. Neither image is included. verify.py checks both exact hashes. The full comparison suite also requires the emulator above. Historical helper tests may require older source trees or other fixtures.

```bash
python3 verify.py
python3 tests/map.py rollback/porchlight-0.5.2-rc1.fwsc porchlight-0.5.3-rc1.fwsc
bash tests/run-A.sh
```

The audio generator sources document provenance. Running them is outside the standard build and would replace packed headers. The original intermediate Studio FLAC is not included. CLIPS.tsv records the selected sound inputs in place of the original build log.

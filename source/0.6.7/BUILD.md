# Building the historical 0.6.7 application

Use a clean working copy on Linux x86-64. Start in source/0.6.7 with Git, Bash, Python 3.11+ and venv, a host C compiler, curl, tar/xz and sha256sum. The commands below obtain dependencies and perform local checks only. Make sure you have permission to use the vendor tools. The recipe is based on the recorded inputs and has not been run end to end for this preview. No device is needed. See the [dependency map](SOURCE.md) and [source coverage](PREFERRED-SOURCE.md).

```bash
set -euo pipefail
test "$(uname -sm)" = "Linux x86_64"
test ! -e firmware/build
sha256sum -c LEAD2-INPUTS.sha256
D="$(mktemp -d "$PWD/../lead2-deps.XXXXXXXX")"
D="$(cd "$D" && pwd -P)"
export FM1_BASE="$D/fm1-base" AC79_SDK="$D/sdk"
export JIELI_TOOLCHAIN="$D/jieli-linux-toolchains-20260730.1"
git clone --no-checkout https://github.com/charlesvestal/fm1-base.git "$FM1_BASE"
git -C "$FM1_BASE" checkout --detach 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2
git -C "$FM1_BASE" submodule update --init --checkout -- bsp
test "$(git -C "$FM1_BASE" rev-parse HEAD)" = 72e48cbb3021f0ad5ceaaf922dd0c6d02d003ca2
test "$(git -C "$FM1_BASE/bsp" rev-parse HEAD)" = 135fe4ba3ae1c7988a0c95e41eda4cf22d556844
test -f "$FM1_BASE/tools/romref.py"
test -f "$FM1_BASE/bsp/loader/loader.c"
test -f "$FM1_BASE/bsp/tests/install_fast_test.py"
python3 -m venv "$D/python"
. "$D/python/bin/activate"
python3 -m pip install Pillow==13.0.0 mido==1.3.3
curl -fLsS https://jl-update.oss-cn-shenzhen.aliyuncs.com/jieli-linux-toolchains-20260730.1.tar.xz -o "$D/jl.tar.xz"
echo "a1545cddbc451a06bac43eb5cd96d831470c42a97c5c0b1f98879a20fc7647bd  $D/jl.tar.xz" | sha256sum -c -
tar -xf "$D/jl.tar.xz" -C "$D"
test -x "$JIELI_TOOLCHAIN/pi32v2/bin/clang"
T="$AC79_SDK/cpu/wl82/tools"
mkdir -p "$T/cfg"
SDK_URL=https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/raw/d179b4484759423312073f5fbb232501aa491047
for file in LICENSE cpu/wl82/tools/uboot.boot cpu/wl82/tools/cfg_tool.bin cpu/wl82/tools/cfg/eq_cfg_hw.bin
do
  curl -fLsS "$SDK_URL/$file" -o "$AC79_SDK/$file"
done
echo "c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4  $AC79_SDK/LICENSE" | sha256sum -c -
echo "4e3b4c220dc96641cb5a723f41e68ce41d5261ae9434bb33fbd7f2c59976ded4  $T/uboot.boot" | sha256sum -c -
echo "276579954f076886a6a7694f65dc71c034a63a2c204b76749065c0ac7b010d1b  $T/cfg_tool.bin" | sha256sum -c -
echo "41167491bffed4651750719c973d2758adeb9021a5670d02d6a53c85ed80ea7d  $T/cfg/eq_cfg_hw.bin" | sha256sum -c -
unset PYTHONOPTIMIZE PYTHONPATH FM1B_TOOLCHAIN FM1B_APP_END X0X_FONTSET X0X_FONT_DIRS
export PYTHONDONTWRITEBYTECODE=1
sh build.sh 2>&1 | tee "$D/build.log"
grep -Eq '^build +F95F6850( |$)' "$D/build.log"
echo '34392ddcccceab4d092fdc2bd92330c64deb70307cd4c3780b66bb4a72e2aea0  firmware/build/porchlight-0.6.7-lead2.fwsc' | sha256sum -c -
python3 audit.py 2>&1 | tee "$D/audit.log"
```

The expected ID and digest above are historical comparison values. Stop and investigate any difference. The offline audit uses a simulated memory image. Its result does not establish installation safety on any specific device. [Installation context](INSTALL.md).

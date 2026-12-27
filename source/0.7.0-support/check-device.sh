#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# Supply a clean unpacked copy of the 0.7.0 source and authorized prerequisites.
set -eu
A=$(cd "$1" && pwd)
H=$(cd "$(dirname "$0")" && pwd)
: "${AC79_SDK:?set to your existing pinned SDK subset}"
: "${JIELI_TOOLCHAIN:?set to the pinned compiler}"
(cd "$H/fm1-base" && sha256sum -c --quiet ../platform.sha256)
(cd "$A" && sha256sum -c --quiet SHA256SUMS)
(cd "$AC79_SDK" && sha256sum -c --quiet "$H/sdk-inputs.sha256")
test "$AC79_SDK" = "$(cd "$AC79_SDK" && pwd)"
export FM1_BASE="$H/fm1-base" FM1B_OPT_IR=1 PYTHONDONTWRITEBYTECODE=1
unset FM1B_APP_END FM1B_TOOLCHAIN X0X_FONTSET X0X_FONT_DIRS
T=$(mktemp -d)
printf 'Private output directory %s\n' "$T"
cp -R "$A/firmware" "$T/firmware"
cd "$T"
python3 -B "$FM1_BASE/tools/build.py" firmware --release 0.7.0
cd firmware/build
sha256sum -c "$H/device-outputs.sha256"

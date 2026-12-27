#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# Args: application root, 0.7.0 static site directory. No audio output, USB or network.
set -eu
A=$(cd "$1" && pwd)
D=$(cd "$2" && pwd)
H=$(cd "$(dirname "$0")" && pwd)
W=$A/web-source
F=$H/fm1-base
(cd "$A" && sha256sum -c --quiet SHA256SUMS)
(cd "$F" && sha256sum -c --quiet ../platform.sha256)
(cd "$D" && sha256sum -c --quiet "$W/RUNTIME.sha256")
T=$(mktemp -d)
printf 'Private output directory %s\n' "$T"
export PYTHONDONTWRITEBYTECODE=1
(cd "$W" && sh build-source.sh "$T/modules")
cd "$T"
export ZIG_GLOBAL_CACHE_DIR=$T/zig-global ZIG_LOCAL_CACHE_DIR=$T/zig-local
export FM1_FONT_TRIM=1 FM1_FONT_PACK=1 FM1_FONT_FULL='' X0X_FONTSET=barlow
unset X0X_FONT_DIRS
python3 -B "$W/panel-source.py" "$A/firmware" "$F"
python3 -B "$F/tools/gen_font.py" felucca_font.h
zig cc -target wasm32-freestanding -nostdlib -ffp-contract=off -Wl,--no-entry -I"$A/firmware" -Oz -Wl,--export=buffer -Wl,--export=render -I. screen.c -o modules/panel.wasm
python3 -B - "$W" "$A" "$D" "$H" <<'PY'
from pathlib import Path as P
import runpy,sys,shutil,hashlib
w,a,d,h=map(P,sys.argv[1:])
r=P('verified')
scenes=runpy.run_path(str(w/'shade-scenes.py'))['render'](a)
assert scenes==(d/'connect/scenes.bin').read_bytes()
n={}
for line in (w/'RUNTIME.sha256').read_text().splitlines():
 digest,k=line.split('  ',1)
 if k=='connect/scenes.bin':b=scenes;why='generated'
 elif k=='winter.png':b=(h/k).read_bytes();why='project image'
 elif k in ('fm1_web.wasm','connect/factory.bin') or k.endswith('.fwsc'):b=(d/k).read_bytes();why='verified input'
 elif k.endswith('.wasm'):b=(P('modules')/P(k).name).read_bytes();why='compiled'
 else:b=(w/'client'/k).read_bytes();why='client source'
 assert hashlib.sha256(b).hexdigest()==digest and b==(d/k).read_bytes(),k
 f=r/k;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b);n[why]=n.get(why,0)+1
print(n)
assert sum(n.values())==46
PY
node "$W/check-factory.mjs" modules/check.wasm verified/connect/factory.bin
(cd verified && sha256sum --quiet -c "$W/RUNTIME.sha256")
echo 'PASS 46 web files, including 5 compiled wasm locations. Upstream emulator reused by digest.'

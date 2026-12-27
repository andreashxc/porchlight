#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Host syntax and dependency probe, with no link, code generation or playback."""
import json,subprocess,sys
from pathlib import Path
fw,base=(Path(x).resolve() for x in sys.argv[1:])
probe=Path(__file__).resolve().with_name('panel_syntax.c')
def run(*args):
    return subprocess.check_output(['cc',*args],text=True)
out=dict(cc=run('--version').splitlines()[0])
flags=['-std=gnu11','-Wno-attributes','-fsyntax-only']
run(*flags,fw/'engine.c')
run(*flags,'-I',base/'include','-iquote',fw,probe)
out['syntax_only']=['engine.c','app.c with plat.h and canvas declarations, APP_SYSEX enabled']
units=[('device/unity.c',['-DFM1B_BUILD=0xf95f6850u','-DAPP_VERSION="0.6.7-LEAD2"','-DFELUCCA_ID="FM-1_8973000607"']),
       ('bsp/loader/loader.c',['-DLDR_SLOT_SWITCH=1'])]
for unit,options in units:
    inc=['bsp/chip','bsp/boards/fm1']+(['device','include','lib'] if unit.startswith('device') else [])
    dirs=['-I'+str(base/i) for i in inc]
    if unit.startswith('device'):dirs+=['-iquote',str(fw)]
    deps=run('-std=gnu11','-MM','-MG','-MT','probe',*options,*dirs,base/unit)
    deps=deps.replace('\\\n',' ').replace('\\ ','\0').split(':',1)[1].split()
    paths=[Path(x.replace('\0',' ')) for x in deps]
    missing=sorted(str(x) for x in paths if not x.is_absolute() or not x.is_file())
    out[unit]={'headers_expected_from_generate':missing,'entries':len(paths)}
    if missing!=(['ann_words.h','felucca_font.h'] if unit=='device/unity.c' else []):
        raise ValueError('unexpected missing includes '+repr(missing))
print(json.dumps(out,indent=2))

#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Non-rendering edit tests. Nothing is written to disk."""
from display_source import reindex,check,need,read_art,read_display,write_art,write_display,json_bytes
from pathlib import Path
import sys,json
a,d,b=check(Path(sys.argv[1]))
a=json.loads(json_bytes(a)); d=json.loads(json_bytes(d))
def toggle(rows):
    k=next(j for j,v in enumerate(rows) if v)
    rows[k]=format(int(rows[k][0],16)^1,'x')+rows[k][1:]
g=next(g for g in d['glyphs'] if any(g['alpha']))
for i in [1,0]:
    a[12]['rgb565'][1]^=1
    for item in a:toggle(item['indices'])
    d['styles'][0]['tile']^=1
    toggle(g['alpha'])
    aa=reindex(a)
    ah=write_art(b['art.h'].decode(),aa)
    dh=write_display(b['night_data.h'].decode(),d)
    need(read_art(ah)==aa and read_display(dh)==d,'edited state lost')
    need((ah.encode()!=b['art.h'])==bool(i) and (dh.encode()!=b['night_data.h'])==bool(i),'unexpected delta')
print('palette, 16 index-plane probes, style and coverage edits preserved, reverted byte-for-byte')
a[0]['indices'][0]='?'
try:write_art(b['art.h'].decode(),a)
except ValueError:pass
else:raise RuntimeError('invalid row accepted')
d['fonts'][0][0]=65536
try:write_display(b['night_data.h'].decode(),d)
except ValueError:pass
else:raise RuntimeError('invalid reference accepted')
print('invalid index row and glyph reference rejected')

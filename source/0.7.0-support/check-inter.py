#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# 0.7.0 Inter mask verifier based on the project's hybrid/glyphs.py with bold digit 2.
import string,runpy,sys,hashlib
from pathlib import Path
from PIL import ImageFont,features,__version__
a,medium,bold=map(Path,sys.argv[1:])
read=runpy.run_path(str(a/'maintenance/display_source.py'))['numbers']
s=(a/'firmware/night_data.h').read_text()
print('Pillow',__version__,'FreeType',features.version('freetype2'))
for f in (medium,bold):print(f.name,hashlib.sha256(f.read_bytes()).hexdigest())
data=[];offset=[]
for face,(path,size,charset) in enumerate([(medium,14,None),(medium,20,string.ascii_letters+' '),(medium,20,string.digits),(bold,20,string.ascii_letters+' 2')]):
 ft=ImageFont.truetype(str(path),size)
 base=ft.getbbox('H')[1]
 for code in range(32,123):
  c=chr(code)
  if charset and c not in charset:
   offset.append(0);continue
  mask=ft.getmask(c,mode='L')
  x,y,r,b=mask.getbbox() or (0,0,0,0)
  top=max(0,ft.getbbox(c)[1]+y-base) if c!=' ' else 0
  offset.append(len(data))
  data.extend([r-x,b-y,round(ft.getlength(c))-int(face>0),top])
  pixels=[round(mask[j*mask.size[0]+i]/85) for j in range(y,b) for i in range(x,r)]
  for i in range(0,len(pixels),4):data.append(sum(v<<(2*k) for k,v in enumerate(pixels[i:i+4])))
if data!=read(s,'np_alpha') or offset!=read(s,'np_offset'):raise ValueError('glyph coverage or offsets differ')
print('PASS all',len(data),'coverage bytes and',len(offset),'offsets')

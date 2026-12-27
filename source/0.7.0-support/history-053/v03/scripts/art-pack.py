# Encode the 12 PNG assets as indexed RGB565 data for FM-1's LCD.
from pathlib import Path
import subprocess
def arr(name,items,ty):
 return 'static const unsigned '+ty+' '+name+'[]={\n'+''.join(','.join(map(str,items[j:j+32]))+',\n' for j in range(0,len(items),32))+'};\n'
pal=[];data=[]
for i,name in enumerate(['urbana','kansas','champaign']+['style%d'%i for i in range(3,12)]):
 w,h=(240,80) if i==0 else (156,52)
 raw=subprocess.check_output(['convert','dist/'+name+'.png','-resize',f'{w}x{h}!','+dither','-colors','16','-depth','8','rgb:-'])
 assert len(raw)==w*h*3
 colors={};codes=[]
 for r,g,b in zip(raw[::3],raw[1::3],raw[2::3]):
  col=(r>>3)*2048+(g>>2)*32+(b>>3)
  codes.append(colors.setdefault(col,len(colors)))
 assert len(colors)<=16
 data.extend(a+16*b for a,b in zip(codes[::2],codes[1::2]))
 pal+=list(colors)+[0]*(16-len(colors))
Path('firmware/art.h').write_text(arr('porch_pal',pal,'short')+arr('porch_art',data,'char'))

"""Repack RC4's exact Inter coverage bytes and the 9x8 RGB565 control mesh."""
from pathlib import Path as P
import re,sys
d=P(sys.argv[1])
g=bytes(map(int,re.findall(r'\d+', (d/'home-9x8.inc').read_text())))
a=bytes(map(int,re.findall(r'\d+', (d/'night_data.h').read_text().split('np_alpha[]={')[1].split('};')[0])))
assert len(g)==3750 and len(a)==6713
b=g+a;i=0;out=bytearray()
while i<len(b):
 m=len(out);out.append(0)
 for k in range(8):
  if i==len(b):break
  match=0
  for n in range(min(18,len(b)-i),2,-1):
   j=b.rfind(b[i:i+n],max(0,i-4095),i+n-1)
   if j>=0:match=i-j;break
  if match:
   out[m]|=1<<k;out.extend((match|((n-3)<<12)).to_bytes(2,'little'));i+=n
  else:out.append(b[i]);i+=1
u=bytearray();j=0
while j<len(out):
 m=out[j];j+=1
 for k in range(8):
  if j==len(out):break
  if m>>k&1:
   z=out[j]+256*out[j+1];j+=2
   for _ in range(3+(z>>12)):u.append(u[-(z&4095)])
  else:u.append(out[j]);j+=1
assert u==b
print('grid + font',len(b),'->',len(out),'round trip exact')
(d/'ui-pack.inc').write_text(''.join(','.join(map(str,out[x:x+24]))+',\n' for x in range(0,len(out),24)))

from pathlib import Path
import re, math,zlib
def parse():
 s=Path('old/firmware/art.h').read_text()
 pal,a,idx=[list(map(int,re.findall('[0-9]+',raw))) for raw in re.findall(r'\{([^}]+)\}',s)]
 for b,l in zip(idx,idx[1:]):
  it=iter(a[b:l]);p=[]
  for c in it:
   if c==255:n=next(it);c=next(it)
   else:n=1
   p.extend([c&15,c>>4]*n)
  yield (240 if not b else 156,pal[:16],bytes(p))
  pal=pal[16:]
def pack(w,p):
 data=[]; hist=[[1]*16 for _ in range(256)];lo=0;hi=0xffffffff
 for i,z in enumerate(p):
  k=(p[i-1] if i else 0)*16+(p[i-w] if i>=w else 0)
  row=hist[k];r=(hi-lo)//sum(row);assert r>0
  lo+=sum(row[:z])*r;hi=lo+row[z]*r-1
  row[z]+=8
  while hi^lo<1<<24:
   data.append(lo>>24);lo=lo<<8&0xffffffff;hi=hi<<8&0xffffffff|255
 return bytes(data)+lo.to_bytes(4,'big')
if __name__=='__main__':
 tt=0
 for w,pal,p in parse():
  n=len(pack(w,p));tt+=n;print(w,len(p),n,len(zlib.compress(p,9)))
 print('size',tt)

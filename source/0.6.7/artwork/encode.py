from compact import data
from pathlib import Path as P
import json
def pack(p,left,above,inc):
 hist=[[1]*16 for _ in range(256)]
 buf=bytearray();lo=0;hi=0xffffffff;peak=0
 for z,x,y in zip(p,left,above):
  row=hist[x*16+y];r=(hi-lo)//sum(row)
  if not r:return
  lo+=sum(row[:z])*r;hi=lo+row[z]*r-1
  row[z]+=inc;peak=max(peak,sum(row))
  if peak>65535:return
  while hi^lo<1<<24:
   buf.append(lo>>24);lo=lo<<8&0xffffffff;hi=hi<<8&0xffffffff|255
 return bytes(buf)+lo.to_bytes(4,'big'),peak
def arr(name,vals,ty='char'):
 return 'static const unsigned '+ty+' '+name+'[]={\n'+''.join(','.join(map(str,vals[j:j+30]))+',\n' for j in range(0,len(vals),30))+'};\n'
if __name__=='__main__':
 palette=[];start=[0];incs=[];lim=[];tail=[];blob=bytearray()
 for n in range(17,26):
  m,k,v,pr=data(n)
  j=json.loads(P('input/%d.json'%n).read_text())
  _,inc,b,peak=min((len(t[0]),i,*t) for i in range(1,33) if (t:=pack(m,k,v,i)))
  palette+=j['pal'];blob+=b;start.append(len(blob));incs.append(inc);lim.append(j['limit']);tail.append(j['tail'])
  print(n,len(b),inc,peak)
 h='// Project scenes 17-25. Canonical city ID -> dial_pos -> row.\n'+arr('city_pal',palette,'short')+arr('city_start',start,'short')+arr('city_seed',tail,'int')+arr('city_limit',lim)+arr('city_weight',incs)+arr('city_art',blob)
 P('scenes.h').write_text(h)
 print('payload',len(blob))

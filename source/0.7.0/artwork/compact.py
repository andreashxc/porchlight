import json,sys,collections
from pathlib import Path as P
def enc(p,ctx,bias=1):
 lo=0;hi=0xffffffff;out=bytearray();hist={}
 for i,x in enumerate(p):
  h=hist.setdefault(ctx[i],[bias]*16)
  r=(hi-lo+1)//sum(h)
  if not r:raise Exception()
  lo+=sum(h[:x])*r;hi=lo+r*h[x]-1;h[x]+=4
  while True:
   if (lo^hi)<0x1000000: pass
   elif hi-lo<65536:
    hi=lo+((-lo)&65535)-1
    if hi<lo:raise Exception()
   else:break
   out.append(lo>>24);lo=(lo<<8)&0xffffffff;hi=(hi<<8)&0xffffffff|255
 return bytes(out)+lo.to_bytes(4,'big')
def data(n):
 j=json.loads(P('input/%s.json'%n).read_text());p=P('input/%s.idx'%n).read_bytes()
 cols,h=j['params'];seed=n*782;tail=j['tail'];w=j['limit'];m=[];k=[];pr=[];v=[];left=0
 for i,x in enumerate(p):
  y,u=divmod(i,240)
  seed=(seed*1664525+1013904223)&0xffffffff
  s=cols[max(0,min(len(cols)-1,int(y*len(cols)/h+(seed*13>>32)*.04-.26+(220-u)*-.001)))]
  if y<58 and u<w:
   tail=(tail*1664525+1013904223)&0xffffffff
   if (tail*100>>32)<(66 if u<w-18 else (w-u)*3.6):
    assert x==j['tone']
    continue
  m.append(x);pr.append(s);k.append(left);v.append(p[i-240] if i>=240 else 0);left=x
 return m,k,v,pr
if __name__=='__main__':
 sums=collections.Counter()
 for n in range(17,26):
  m,k,v,pr=data(n)
  for a in [0,1,2,3,4,5]:
   values=[];ctx=[]
   for x,left,up,s in zip(m,k,v,pr):
    c=left*16+up
    if a==0: d=x
    if a==1:d=(x-s)%16
    if a==2:d=0 if x==s else x+int(x<s)
    if a==3:d=x;c=left*2+int(up==left)
    if a==4:d=0 if x==s else x+int(x<s); c=left*2+int(up==left)
    if a==5:d=0 if x==s else x+int(x<s); c=left*2+int(left==s)
    values.append(d);ctx.append(c)
   sums[a]+=len(enc(values,ctx))
  print(n,len(m),len(enc(m,[a*16+b for a,b in zip(k,v)])))
 print(sums)

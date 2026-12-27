#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# Porchlight contributors. 0.7.0 adapter based on maintenance/display_source.py.
# Offline verification only. Optional output is a new directory.
import re,sys,runpy,csv,json,hashlib,struct,subprocess,tempfile,shutil
from pathlib import Path
if not __debug__:raise SystemExit("Run without -O")
a=Path(sys.argv[1]).resolve()
f=a/'firmware'
m=runpy.run_path(str(a/'maintenance/display_source.py'))
ar=m['numbers']
def H(b):return hashlib.sha256(b).hexdigest()
def read(k):return (f/k).read_text()
def nums(s):return list(map(int,re.findall(r'-?\d+',s)))
b=read('bank.h')
clips=ar(b,'clips')
ad=bytes(ar(b,'data_pl'))
ledger=list(csv.DictReader((a/'CLIPS.tsv').open(),delimiter='\t'))
assert len(ledger)==108 and len(clips)==540 and len(ad)==393856
cursor=frames=0
cliprows=['id\tlibrary\tframes\thz\tbytes\tadpcm_sha256\tinput_git_blob_as_recorded\tinput_path_as_recorded']
for i,r in enumerate(ledger):
 start,n,hz,_,_=clips[i*5:i*5+5];size=(n+31)//32*17
 assert i==int(r['clip_id']) and start==cursor==int(r['offset']) and size==int(r['bytes'])
 cursor+=size;frames+=n
 assert H(ad[start:cursor])==r['adpcm_sha256']
 group=next(k for last,k in [(74,'Black and Green'),(83,'Growlybass'),(102,'Virtuosity Drums'),(104,'VSCO 2 CE trumpet'),(105,'Swirly via Keyboardia'),(106,'VCSL via Keyboardia'),(107,'VSCO via Keyboardia')] if i<=last)
 cliprows.append('\t'.join(map(str,[i,group,n,hz,size,r['adpcm_sha256'],r['git_blob'],r['input_path']])))
assert cursor==len(ad) and frames==741376
print('108 clip hashes, offsets and lengths match. No audio decoded.')
coeff=nums(b.split('coeff[8][2]={')[1].split('};')[0])
steps=nums(b.split('steps[32]={')[1].split('};')[0])
assert len(coeff)==16 and len(steps)==32
forecast=sum([coeff[2*i:2*i+2]+[v] for i in range(8) for v in steps],[])
need=m['need']
def codec(w,h,packed=None,indices=None,weight=8):
    encode=indices is not None
    if not encode:
        need(len(packed)>=4,'short plane')
        code=int.from_bytes(packed[:4],'big')
    freq=[[1]*16 for _ in range(256)]
    lo,hi,pos=0,0xffffffff,4
    pixels=bytearray()
    out=bytearray()
    for i in range(w*h):
        f=freq[(pixels[-1] if i else 0)*16+(pixels[i-w] if i>=w else 0)]
        need(sum(f)+weight<=65535,'firmware context count overflow')
        size=(hi-lo)//sum(f)
        need(size>0,'original encoder interval exhausted')
        if encode:
            x=indices[i]
            lo+=sum(f[:x])*size
        else:
            x=0
            while x<15 and code-lo>=f[x]*size:
                lo+=f[x]*size
                x+=1
        hi=lo+f[x]*size-1
        pixels.append(x)
        f[x]+=weight
        while (lo^hi)<(1<<24):
            if encode:
                out.append(lo>>24)
            else:
                need(pos<len(packed),'short interval stream')
                code=((code<<8)&0xffffffff)|packed[pos]
                pos+=1
            lo=(lo<<8)&0xffffffff
            hi=((hi<<8)&0xffffffff)|255
    if encode:
        return bytes(out)+lo.to_bytes(4,'big')
    need(not any(packed[pos:]),'nonzero tail')
    return pixels

grid=bytes(nums(read('home-9x8.inc')))
assert len(grid)==3750 and H(grid)=='f33212cfc2843374e0dbf9dc0d16bc39ad48adb31bcbd5638e06cb0c3d482856'
planes=[];proof=['dial\tshape\tbytes\tpacked_sha256\tpalette_le_sha256\tindices_sha256\tmesh_sha256']
for file,prefix,offsets,count in [('art.h','porch','cover_start',16),('scenes.h','city','city_start',9)]:
 src=read(file);data=bytes(ar(src,prefix+'_art'));pal=ar(src,prefix+'_pal')
 off=ar(src,offsets);weights=[8]*16 if count==16 else ar(src,'city_weight')
 assert off[0]==0 and off[-1]==len(data) and len(off)==count+1 and len(pal)==count*16
 for j in range(count):
  i=len(planes);w,h=m['dimensions'](i)
  buf=data[off[j]:off[j+1]];weight=weights[j]
  p=codec(w,h,packed=buf,weight=weight)
  encoded=codec(w,h,indices=p,weight=weight)
  assert encoded+bytes({13:83,21:31}.get(i+1,0))==buf,(i+1,'encoding')
  colors=pal[j*16:j*16+16];mesh=grid[i*150:(i+1)*150]
  planes.append(dict(dial=i+1,weight=weight,palette=colors,indices=[''.join(format(x,'x') for x in p[k:k+w]) for k in range(0,len(p),w)],crop=list(mesh[:6]),nodes=list(struct.unpack('<72H',mesh[6:]))))
  proof.append('\t'.join(map(str,[i+1,f'{w}x{h}',len(buf),H(buf),H(struct.pack('<16H',*colors)),H(p),H(mesh)])))
print('25 planes round-trip exactly, mesh',H(grid))
s=read('night_data.h')+'\n'+read('night.h')
numbers=ar
def replace(src, key, data):
    a=src.index(key+'[]={')+len(key+'[]={')
    b=src.index('};',a)
    return src[:a]+data+src[b:]

def row(v):
    return ','.join(str(x) for x in v)

def rows(v,n):
    return '\n'+''.join(row(v[i:i+n])+',\n' for i in range(0,len(v),n))

def vector(v,n,lo,hi,key):
    need(isinstance(v,list) and len(v)==n and all(type(x) is int and lo<=x<=hi for x in v),key)
    return v

fields=['tile','focus','mark','text','ink','bg','deep']
def read_display(s):
    a=numbers(s,'np_alpha');o=numbers(s,'np_offset');v=numbers(s,'night_styles')
    need(len(o)==364 and len(v)==224,'panel shape')
    offsets=sorted(set(o));glyphs=[]
    for i,p in enumerate(offsets):
        w,h,adv,top=a[p:p+4]
        end=p+4+(w*h+3)//4
        need(end==(offsets[i+1] if i+1<len(offsets) else len(a)),'non-contiguous glyphs')
        bits=''.join(str((a[p+4+k//4]>>(k%4*2))&3) for k in range(w*h))
        glyphs.append(dict(width=w,height=h,advance=adv,top=top,
                           alpha=[bits[j*w:j*w+w] for j in range(h)]))
    return dict(styles=[dict(zip(fields,v[i:i+7])) for i in range(0,len(v),7)],
                glyphs=glyphs,fonts=[[offsets.index(p) for p in o[i:i+91]] for i in range(0,364,91)],
                sine=numbers(s,'np_sin'),decay=numbers(s,'np_decay'))

def write_display(s,d):
    need(len(d['styles'])==32 and len(d['fonts'])==4,'style or font count')
    styles=['{'+row(vector([t[k] for k in fields],7,0,65535,'RGB565 style'))+'}' for t in d['styles']]
    s=replace(s,'night_styles','\n'+',\n'.join(styles)+'\n')
    data=[];start=[]
    for g in d['glyphs']:
        start.append(len(data))
        w,h,adv,top=vector([g[k] for k in ('width','height','advance','top')],4,0,255,'metrics')
        need(w<=240 and h<=240 and len(g['alpha'])==h and all(len(x)==w and re.fullmatch('[0-3]*',x) for x in g['alpha']),'glyph mask')
        bits=''.join(g['alpha'])
        data.extend((w,h,adv,top))
        for j in range(0,len(bits),4):
            data.append(sum(int(x)<<(2*i) for i,x in enumerate(bits[j:j+4])))
    need(len(data)<=65535,'glyph offset overflow')
    offset=[start[x] for font in d['fonts'] for x in vector(font,91,0,len(start)-1,'font mapping')]
    need(set(offset)==set(start),'unreferenced glyph')
    for k,v in [('np_alpha',data),('np_offset',offset),('np_sin',vector(d['sine'],180,-128,127,'sine')),
                ('np_decay',vector(d['decay'],145,0,255,'decay'))]:
        s=replace(s,k,rows(v,32))
    return s


d=read_display(s)
print('glyphs',len(d['glyphs']),'styles',len(d['styles']),'decay',len(d['decay']))
s2=write_display(s,d)
for key in ['np_alpha','np_offset','night_styles','np_sin','np_decay']:assert ar(s,key)==ar(s2,key)
with tempfile.TemporaryDirectory() as temp:
 for file in ('night_data.h','home-9x8.inc'):shutil.copyfile(f/file,Path(temp)/file)
 subprocess.run([sys.executable,'-B',str(a/'maintenance/pack_ui.py'),temp],check=True)
 assert (Path(temp)/'ui-pack.inc').read_bytes()==(f/'ui-pack.inc').read_bytes()
if __name__=='__main__' and len(sys.argv)>2:
 out=Path(sys.argv[2]);out.mkdir(exist_ok=False)
 for file,obj in [('display',d),('planes',planes)]:(out/(file+'.json')).write_text(json.dumps(obj,indent=2)+'\n')
 for file,obj in [('clips',cliprows),('art',proof)]:(out/(file+'.tsv')).write_text('\n'.join(obj)+'\n')

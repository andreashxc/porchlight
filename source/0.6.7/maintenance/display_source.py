#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# New maintenance adapter for Porchlight 0.6.7, 2026-12-24.
# Format references: firmware/app.c, night.h and historical artcode.py.
# Retain the bundled project MIT and font notices.
"""Offline maintenance of the original indexed graphics and display tables.
Python 3.11+. No rendering, network, compiler invocation or device access.
"""
import argparse, hashlib, json, re
from pathlib import Path

def need(ok, why):
    if not ok:
        raise ValueError(why)

def numbers(src, key):
    m=re.search(r'\b'+key+r'\[\]=\{(.*?)\};',src,re.S)
    need(m,key)
    return [int(x) for x in re.findall(r'-?\d+',m[1])]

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

# Original 16 scenes only. Same left/above contexts as firmware/app.c.
def codec(w,h,packed=None,indices=None):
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
        need(sum(f)+8<=65535,'firmware context count overflow')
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
        f[x]+=8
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
    need(pos==len(packed),'trailing bytes in plane')
    return pixels

def dimensions(i):
    return (240,80) if i==0 or i>=12 else (156,52)

def read_art(s):
    colors=numbers(s,'porch_pal')
    offsets=numbers(s,'cover_start')
    data=bytes(numbers(s,'porch_art'))
    need(len(colors)==256 and len(offsets)==17 and offsets[0]==0 and offsets[-1]==len(data),'art directory')
    result=[]
    for i in range(16):
        w,h=dimensions(i)
        plane=codec(w,h,packed=data[offsets[i]:offsets[i+1]])
        result.append(dict(id=i+1,rgb565=colors[i*16:i*16+16],
                           indices=[''.join(format(x,'x') for x in plane[j:j+w]) for j in range(0,len(plane),w)]))
    return result

def rotate(t,n):
    # Relabel indices and permute the palette together. RGB565 stays invariant.
    need(len(t['rgb565'])==16,'palette')
    p=t['rgb565']
    trans=str.maketrans('0123456789abcdef',''.join(format((i+n)%16,'x') for i in range(16)))
    return dict(t,rgb565=p[-n:]+p[:-n],indices=[x.translate(trans) for x in t['indices']])

def reindex(items):
    result=[]
    for i,t in enumerate(items):
        w,h=dimensions(i)
        pixels=bytes(int(x,16) for x in ''.join(t['indices']))
        for n in range(16):
            u=rotate(t,n)
            q=bytes(int(x,16) for x in ''.join(u['indices']))
            try:
                blob=codec(w,h,indices=q)
            except ValueError:
                continue
            need(codec(w,h,packed=blob)==q,'incorrect coding')
            need(all(t['rgb565'][x]==u['rgb565'][y] for x,y in zip(pixels,q,strict=True)),'color mismatch')
            if n:print('cover',i+1,'palette shifted',n,'with identical colors')
            result.append(u)
            break
        else:raise ValueError('cover '+str(i+1)+': no representable rotation')
    return result

def write_art(s,items):
    need(len(items)==16,'16 covers required')
    colors=[];offsets=[0];data=bytearray()
    for i,item in enumerate(items):
        need(item['id']==i+1,'keep cover order')
        w,h=dimensions(i)
        colors.extend(vector(item['rgb565'],16,0,65535,'palette'))
        lines=item['indices']
        need(len(lines)==h and all(len(x)==w and re.fullmatch('[0-9a-f]+',x) for x in lines),'indexed rows')
        plane=bytes(int(x,16) for x in ''.join(lines))
        packed=codec(w,h,indices=plane)
        need(codec(w,h,packed=packed)==plane,'plane does not round-trip')
        data.extend(packed)
        offsets.append(len(data))
    need(len(data)<65536,'art.h offset overflow')
    s=replace(s,'porch_pal',rows(colors,16))
    s=replace(s,'cover_start',row(offsets))
    return replace(s,'porch_art',rows(data,30))

fields=['tile','focus','mark','text','ink','bg','deep']
def read_display(s):
    a=numbers(s,'np_alpha');o=numbers(s,'np_offset');v=numbers(s,'night_styles')
    need(len(o)==273 and len(v)==224,'panel shape')
    offsets=sorted(set(o));glyphs=[]
    for i,p in enumerate(offsets):
        w,h,adv,top=a[p:p+4]
        end=p+4+(w*h+3)//4
        need(end==(offsets[i+1] if i+1<len(offsets) else len(a)),'non-contiguous glyphs')
        bits=''.join(str((a[p+4+k//4]>>(k%4*2))&3) for k in range(w*h))
        glyphs.append(dict(width=w,height=h,advance=adv,top=top,
                           alpha=[bits[j*w:j*w+w] for j in range(h)]))
    return dict(styles=[dict(zip(fields,v[i:i+7])) for i in range(0,len(v),7)],
                glyphs=glyphs,fonts=[[offsets.index(p) for p in o[i:i+91]] for i in range(0,273,91)],
                sine=numbers(s,'np_sin'),decay=numbers(s,'np_decay'))

def write_display(s,d):
    need(len(d['styles'])==32 and len(d['fonts'])==3,'style or font count')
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

def emit(p,files):
    p.mkdir(parents=True,exist_ok=False)
    for name,data in files.items():
        with (p/name).open('xb') as f:
            f.write(data)

def json_bytes(v):
    return (json.dumps(v,indent=2)+'\n').encode()

def check(fw,work=None,relabel=False):
    old={k:(fw/k).read_bytes() for k in ('art.h','night_data.h')}
    a=read_art(old['art.h'].decode())
    d=read_display(old['night_data.h'].decode())
    if work:
        a=json.loads((work/'covers.json').read_bytes())
        d=json.loads((work/'display.json').read_bytes())
    if relabel:
        a=reindex(a)
    output={'art.h':write_art(old['art.h'].decode(),a).encode(),
            'night_data.h':write_display(old['night_data.h'].decode(),d).encode()}
    need(read_art(output['art.h'].decode())==a and read_display(output['night_data.h'].decode())==d,'round-trip failed')
    if not work:
        need(output==old,'headers are not canonical for this adapter')
    for k,b in output.items():
        print(k,hashlib.sha256(b).hexdigest(),'size delta',len(b)-len(old[k]))
    print('packed art byte delta',len(numbers(output['art.h'].decode(),'porch_art'))-len(numbers(old['art.h'].decode(),'porch_art')))
    print('covers',len(a),'styles',len(d['styles']),'glyph records',len(d['glyphs']))
    return a,d,output

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('firmware',type=Path)
    p.add_argument('--input',type=Path,help='read edited JSON directory instead of original header data')
    mode=p.add_mutually_exclusive_group()
    mode.add_argument('--export',type=Path,help='new editable JSON directory')
    mode.add_argument('--headers',type=Path,help='new standalone output directory')
    p.add_argument('--reindex',action='store_true',help='try equivalent palette rotations on interval exhaustion')
    args=p.parse_args()
    if args.reindex and not args.input:p.error('--reindex needs --input')
    a,d,files=check(args.firmware,args.input,args.reindex)
    if args.export:
        emit(args.export,{'covers.json':json_bytes(a),'display.json':json_bytes(d)})
    if args.headers:
        emit(args.headers,files)

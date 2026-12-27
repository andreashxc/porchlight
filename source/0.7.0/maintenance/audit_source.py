#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Offline static checks for the pinned physical source snapshot only (Python 3.11+)."""
import argparse,csv,json,re,tomllib
from pathlib import Path
from hashlib import sha1,sha256
here=Path(__file__).resolve().parent
def need(v,reason):
    if not v:
        raise ValueError(reason)
def check_file(f,digest):
    need(sha256(f.read_bytes()).hexdigest()==digest,str(f))
def inspect(p):
    s=p.root
    fw=s/'firmware'
    w=p.wrappers or s
    art=p.artwork or s/'artwork'
    out={'commit':'9c91f5205b6317e83d0830188decd486ca686038'}
    for name,folder in [('APP.sha256',s),('ART.sha256',art)]:
        entries=(here/name).read_text().splitlines()
        for line in entries:
            digest,path=line.split('  ',1)
            f=(w/path if path in ('audit.py','build.sh') else folder/path)
            check_file(f,digest)
        out[name]=len(entries)
    check_file(s/'CLIPS.tsv','adf74398b8f968d233807cd7b32bd5d90a518cf0721e99955634d2785edd66d3')
    check_file(w/'UPSTREAM.tsv','c6a087cca77ec5980a936b6877dfe50e1bd77002cba9932688341b8f5d089e52')
    check_file(w/'LEAD2-INPUTS.sha256','9bfc095b64b422e308a4a1ee362d6296111540f08da838ed591d2e9b3d561a6e')
    conf=tomllib.loads((fw/'fm1.toml').read_text())
    need(conf['ble'] is False and not any(conf.get(k) for k in ('wifi','link','gen','conf_gen','extras','resources')),'config')
    visited=set()
    pending=['app.c','app.h','engine.c']
    while pending:
        f=pending.pop()
        if f in visited:continue
        visited.add(f)
        if f!='bank.h':
            pending.extend(x for x in re.findall(r'^\s*#\s*include\s+"([^"]+)"',(fw/f).read_text(),re.M) if (fw/x).is_file())
    out['local_include_graph_files']=len(visited)
    out['outside_local_include_graph']=sorted(f.name for f in fw.iterdir() if f.suffix in ('.c','.h') and f.name not in visited)
    rows=re.findall(r'\{([^{}]+)\}',(fw/'paint.h').read_text())
    need(len(rows)==64 and all(len(r.split(','))==4 and all(0<=int(v,0)<=255 for v in r.split(',')) for r in rows),'paint')
    out['color_records']=len(rows)
    # No audio decoding. Compare only byte boundaries and SHA-256 of the encoded records.
    clips,table,encoded=[list(map(int,re.findall(r'-?\d+',v))) for v in re.findall(r'\[\]=\{(.*?)\};',(fw/'bank.h').read_text(),re.S)]
    data=bytes(encoded)
    with (s/'CLIPS.tsv').open() as file:
        records=list(csv.DictReader(file,delimiter='\t'))
    need(len(records)==108 and len(clips)==540 and len(table)==768,'bank dimensions')
    pos=0
    for i,record in enumerate(records):
        size=int(record['bytes'])
        need(i==int(record['clip_id']) and pos==int(record['offset'])==clips[i*5] and size==(clips[i*5+1]+31)//32*17,'boundary '+str(i))
        need(sha256(data[pos:pos+size]).hexdigest()==record['adpcm_sha256'],'digest '+str(i))
        pos+=size
    need(pos==len(data),'tail')
    out.update(encoded_records_checked=len(records),encoded_bytes=pos,forecast_records=len(table)//3)
    if p.base:
        base=p.base
        with (w/'UPSTREAM.tsv').open() as file:
            index=list(csv.DictReader(file,delimiter='\t'))
        count=0;missing=[]
        for r in index:
            name=r['path'].removeprefix('fm1-base/')
            f=base/name
            if not f.is_file():
                missing.append(name)
                continue
            b=f.read_bytes()
            need(len(b)==int(r['bytes']) and sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==r['git_blob_sha1'],name)
            if r['local_sha256_or_dash']!='-':check_file(f,r['local_sha256_or_dash'])
            count+=1
        out.update(upstream_inventory=len(index),upstream_blobs_verified=count)
        if p.strict:need(not missing,'incomplete upstream checkout')
        out['required_but_not_local']=[f for f in ('tools/romref.py','tests/install_test.py','bsp/tests/install_fast_test.py','bsp/tests/ldr_pipe.c') if f in missing]
        h=sha1(b'0.6.7-LEAD2')
        counts=[]
        for d in (fw,base/'device',base/'include',base/'bsp/chip'):
            n=0
            for f in sorted(d.rglob('*')):
                rel=f.relative_to(d)
                if f.suffix in ('.c','.h','.S','.toml','.ld') and 'build' not in rel.parts:
                    h.update(str(rel).encode())
                    h.update(f.read_bytes())
                    n+=1
            counts.append(n)
        out.update(id_counts=counts,id_digest=h.hexdigest(),id='%08X'%int.from_bytes(h.digest()[:4],'little'))
        need(counts==[27,55,5,41] and out['id_digest']=='50685ff9d50cea836f9d9ee7b6522321add47d21','different build inputs')
        out['platform_sha256']={name:sha256((base/name).read_bytes()).hexdigest() for name in
            ('tools/build.py','tools/fm1pkg_make.py','tools/gen_font.py','tools/gen_words.py','tools/toolchain.lock','bsp/tools/get_sdk.sh','bsp/loader/loader.c','bsp/loader/loader.ld','bsp/loader/crt0_ldr.S')}
    expected={"LICENSE":"c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4","cpu/wl82/tools/uboot.boot":"4e3b4c220dc96641cb5a723f41e68ce41d5261ae9434bb33fbd7f2c59976ded4","cpu/wl82/tools/cfg_tool.bin":"276579954f076886a6a7694f65dc71c034a63a2c204b76749065c0ac7b010d1b","cpu/wl82/tools/cfg/eq_cfg_hw.bin":"41167491bffed4651750719c973d2758adeb9021a5670d02d6a53c85ed80ea7d"}
    need(len(expected)==4,'SDK manifest')
    if p.base:
        src=(base/'tools/build.py').read_text()
        fetch=(base/'bsp/tools/get_sdk.sh').read_text()
        pack=(base/'tools/fm1pkg_make.py').read_text()
        lock=(base/'tools/toolchain.lock').read_text()
        rev='d179b4484759423312073f5fbb232501aa491047'
        need(rev in fetch and rev in lock,'SDK revision')
        for f,digest in expected.items():
            if f=='LICENSE':continue
            k=f.removeprefix('cpu/wl82/tools/')
            need('"'+k+'": "'+digest+'"' in src and 'check '+f in fetch and digest in fetch,'SDK pins '+k)
            need('sdk_file("'+k+'")' in pack,'packer input '+k)
        need('a1545cddbc451a06bac43eb5cd96d831470c42a97c5c0b1f98879a20fc7647bd' in lock,'toolchain')
        out['sdk_pins_matched_across_scripts']=3
        out['sdk_revision']=rev
        out['sdk_expected_only_unless_verified']=expected
        hits=[]
        for sub in ('device','include','bsp/chip','bsp/loader','bsp/boards/fm1'):
            for f in (base/sub).rglob('*'):
                if f.suffix in ('.h','.c','.S','.ld') and b'incompatible with secondary licenses' in f.read_bytes().lower():
                    hits.append(str(f.relative_to(base)))
        out['secondary_license_literal_hits_in_available_sources']=sorted(hits)
    out['sdk_files_verified']=0
    if p.sdk:
        for name,digest in expected.items():
            check_file(p.sdk/name,digest)
            out['sdk_files_verified']+=1
    if p.strict:need(p.sdk and p.base,'--strict requires --sdk and --base')
    return out

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    for key in ('base','sdk','wrappers','artwork'):parser.add_argument('--'+key,type=Path)
    parser.add_argument('--strict',action='store_true')
    print(json.dumps(inspect(parser.parse_args()),indent=2,sort_keys=True))

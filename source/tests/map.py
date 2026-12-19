import sys,os,hashlib,json
from pathlib import Path
sys.path.insert(0,os.environ["FM1_BASE"]+"/tools")
import fm1_install as f, fm1pkg_make as p
def sha(b):return hashlib.sha256(b).hexdigest()
def unpack(a):
 b=Path(a).read_bytes()
 print(Path(a).name, f.product_of(b), sha(b))
 i=f.logical_image(b)
 return i[1024:1024+0x93000],i[1024+0x93000:]
a,x=unpack(sys.argv[1])
b,y=unpack(sys.argv[2])
print('ota.bin identical',x==y,'head',a[:0x4000]==b[:0x4000],'sector 92',a[0x92000:]==b[0x92000:])
print('head SHA256',sha(a[:0x4000]),sha(b[:0x4000]))
assert len(a)==len(b)==0x93000 and len(x)==len(y)==13739 and a[:0x4000]==b[:0x4000] and x==y
d=[i for i in range(0,len(a),4096) if a[i:i+4096]!=b[i:i+4096]]
print('changed in package',len(d),hex(min(d)),hex(max(d)+4095),'skipped within:',[hex(i) for i in range(min(d),max(d),4096) if i not in d])
print('delta',[(hex(i),sum(x!=y for x,y in zip(a[i:i+4096],b[i:i+4096]))) for i in range(0x8d000,0x93000,4096)])
assert min(d)>=0x4000 and max(d)<0x92000
for start,end in ((a,b),(b,a)):
 dev=bytearray(start+bytes(range(256))*1744)
 assert len(dev)==1048576
 tail=dev[0x92000:]
 for i in d:dev[i:i+4096]=end[i:i+4096]
 assert dev[:0x93000]==end and dev[0x92000:]==tail
print('old ↔ new flash delta simulation, preserving entire tail OK')
print(json.dumps([f'{i:05X}-{i+4095:05X}' for i in d]))

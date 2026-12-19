from pathlib import Path
import hashlib,os,struct
old=Path(os.environ["OLD"])/"firmware"
new=Path("firmware")
for i in sorted(old.glob('*')):
 if i.is_file() and i.name not in ['fm1.toml','app.c']:
  assert i.read_bytes()==(new/i.name).read_bytes(),i
  print(i.name,hashlib.sha256(i.read_bytes()).hexdigest(),'identical')
def sections(folder):
 b=(folder/'build/o2/engine.o').read_bytes()
 off=struct.unpack_from('<I',b,32)[0]; size,n,k=struct.unpack_from('<3H',b,46)
 entries=[struct.unpack_from('<10I',b,off+i*size) for i in range(n)]
 def read(a):return b[a[4]:a[4]+a[5]]
 names=read(entries[k])
 return {names[e[0]:].split(b'\0')[0]:read(e) for e in entries if e[2]&2 and e[1]==1}
a,b=sections(old),sections(new)
assert a==b and len(a)>5
print(len(a),'ELF engine.o allocated PROGBITS sections identical before linking,',sum(map(len,a.values())),'bytes')
print('Whole object files have different symbol/string metadata.')
def panel(folder):
 t=(folder/'app.c').read_text()
 return t[t.index('static volatile int tomb'):t.index('static void draw_pl(void){')].split('#include "night.h"')[0].strip()
assert panel(old)==panel(new)
print("Input, settings, audio call path up to draw_pl identical")

"""Store two diatonic symbols per byte, retain full-width rhythms for direct indexing."""
from pathlib import Path as P
import re
root=P('fw/source/firmware')
def pack(line):
 assert len(line)<=16
 v=[15 if i=='.' else int(i,16) for i in line.ljust(16,'.')]
 b=[x+16*y for x,y in zip(v[::2],v[1::2])]
 assert [(b[i>>1]>>(4*(i&1)))&15 for i in range(16)]==v
 return '{'+','.join('0x%02x'%i for i in b)+'}'
for file,n in [('score.h',64),('meter.h',208)]:
 p=root/file
 s=p.read_text().replace('char line[16]','unsigned char line[8]')
 s,num=re.subn(r'"([.0-9ab]+)"',lambda x:pack(x[1]),s)
 assert num in (0,n,128),num
 assert s.count('{{0x')==n
 p.write_text(s)
p=root/'cuts.h'
s=p.read_text().replace('"9.76..4.7..6..4."',pack('9.76..4.7..6..4.'))
s=s.replace("int c=q->line[a];","int c=(q->line[a>>1]>>(4*(a&1)))&15;").replace("if(c=='.'||","if(c==15||").replace("int z=c<='9'?c-'0':10+c-'a';","int z=c;")
p.write_text(s)
print('273 x 8 byte lines. 15 = rest. Even step in low nibble.')

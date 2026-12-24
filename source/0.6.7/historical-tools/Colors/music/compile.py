"""Regenerate the 64 two-bar arrangements. No MIDI, recordings or external files."""
import json
from pathlib import Path as P
root=P('fw/source/firmware')
rows=P('music/parts.txt').read_text().splitlines()
sources=json.loads(P('music/sources.json').read_text())
assert len(rows)==80
data=json.loads(P('banks.json').read_text())
result=[];book=[];beats=[]
for j,p in enumerate(data):
 name=p['city'];assert rows[5*j]=='# '+name
 n=p['n'];cuts=[]
 for k in range(4):
  x=rows[5*j+k+1];a,b,touch,shade,*hits=x.split()
  assert len(hits)==4 and len(touch)==len(shade)==2
  bars=[]
  for m,lead in enumerate([a,b]):
   assert len(lead)<=n and set(lead)<=set('.0123456789ab')
   masks=[]
   for h in hits:
    nums=[int(c,16) for c in h.split('/')[m]]
    assert max(nums)<n and len(set(nums))==len(nums)
    masks.append(hex(sum(1<<i for i in nums)))
   bars.append('{"'+lead.ljust(n,'.')+'",'+','.join(masks)+','+touch[m]+',0x'+shade+'}')
  cuts.append('  {'+','.join(bars)+'}')
  book.append(name+' '+chr(65+k)+' / '+sources[j*4+k]['song']+' / '+x)
  beats.append(name+' '+chr(65+k)+' '+' '.join(hits))
 result.append(' { // '+name+'\n'+',\n'.join(cuts)+'\n }')
f=root/'meter.h';s=f.read_text().split(' { // Washington')[0]
f.write_text(s+',\n'.join(result)+'\n};\n')
P('scores.txt').write_text('\n'.join(book)+'\n')
P('rhythm.txt').write_text('\n'.join(beats)+'\n')
import runpy
runpy.run_path('music/pack.py')
paints=[]
for row in P('music/colors.txt').read_text().splitlines()[1:]:
 city,*values=row.split()
 assert len(values)==16 and int(city)==17+len(paints)
 paints.append(','.join('{%s,%s,0x%s,0x%s}'%tuple(values[j:j+4]) for j in range(0,16,4)))
assert len(paints)==16
(root/'paint.h').write_text('// Generated from music/colors.txt\nstatic const Color paints[64]={\n'+',\n'.join(paints)+'\n};\n')

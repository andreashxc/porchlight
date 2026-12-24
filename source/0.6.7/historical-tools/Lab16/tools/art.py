from artcode import *
def pal(s):
 def rgb(x):
  n=int(x,16)
  return (n>>19)<<11|((n>>10)&63)<<5|((n>>3)&31)
 return [rgb(x) for x in s.split()]
headers=[
'080b19 141323 20273a 32475d 556780 8594a5 c4c0b1 f5efe4 37171d 76292a a64426 c56433 f39455 ffc980 ffe9b9 69dace',
'101322 192451 343164 604175 9e5374 d86a61 ff945a ffc467 ffeab1 feb875 c17b6a fba571 69426d 3b335b 211f47 10102a',
'0a1527 101e47 17325b 1d517b 307594 489cba 83bec8 fdc998 fff1bc ffa264 b9ced6 3988dd 41577b 263557 111c3d 080f20',
'151024 281747 502959 823662 b34a60 d36a52 f49762 ffd579 fff0af ffaf5d ce653e a64359 864158 512c45 271d34 150f26']
themes=[
'63332d ffbb79 fbbb75 fff2de 210f17 100b10 361a1e',
'472b59 fda87f ffb888 fff2ed 180e24 0f091c 281e3d',
'153d53 83dcec f9c46c e6fcff 061525 030e1c 0c2438',
'6a263c f6a272 ffee92 fff1d7 1c0a14 11070f 36162b']
def nums(arr):return ','.join(map(str,arr))
def save():
 allart=list(parse())+[(240,pal(c),Path('cover%d.idx'%(12+i)).read_bytes()) for i,c in enumerate(headers)]
 blob=bytearray();starts=[0]
 ref=bytearray()
 for w,cols,p in allart:
  assert len(cols)==16 and max(p)<16
  blob.extend(pack(w,p));starts.append(len(blob))
  for y in range(80):
   for x in range(240):ref.extend(cols[p[(y if w==240 else y*52//80)*w+x*w//240]].to_bytes(2,'big'))
 print('art',starts)
 Path('pixel.ref').write_bytes(ref)
 s='// SPDX-License-Identifier: MIT\n// 4-bit index plane. Context = (left, above). Decoded only on a cover change.\n'
 s+='static const unsigned short porch_pal[]={\n'+''.join(nums(cols)+',\n' for w,cols,p in allart)+'};\n'
 s+='static const unsigned short cover_start[]={'+nums(starts)+'};\n'
 s+='static const unsigned char porch_art[]={\n'+''.join(nums(blob[i:i+30])+',\n' for i in range(0,len(blob),30))+'};\n'
 Path('generated/art.h').write_text(s)
 t=Path('old/firmware/night_data.h').read_text().replace('};\nstatic const uint8_t np_alpha', ''.join('{'+nums(pal(v))+'},\n' for v in themes)+'};\nstatic const uint8_t np_alpha')
 Path('generated/night_data.h').write_text(t)
save()

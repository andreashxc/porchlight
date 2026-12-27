"""Build at package root with 'python3 scripts/compact.py /path/to/room.flac'.
Preset edit data and transport are independent of the audio codec.
"""
import numpy as np,scipy.signal as sg,subprocess as sp,ctypes as ct
import hashlib,sys,json,tempfile,re
from pathlib import Path
root=Path('firmware')
room=Path(sys.argv[1])
assert hashlib.sha256(room.read_bytes()).hexdigest()=='5f97b42c561551fefdb6785b2b6075539b5dc33a0ce762b34f9d9a68f81a2488'
names=[t[2] for t in json.loads(Path('scripts/takes.json').read_text())['takes']]
off=np.array(list(map(int,(root/'room.h').read_text().split('room_offset[]={')[1].split('}')[0].split(','))))
x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(room),'-f','s16le','-']),'<i2')/32768.
assert len(x)==off[-1]
taps=[21,22,21,22,15,15,16,20,10,10,13,18,17,17,21,14,14,15,14,16,15,15,23,22]
errT=[15,11,9,14,13,9,4,3,-1,-3,-5,-7]
errB=[-8,2,15,23,0,-4,-6,-7,0,-3,2,-1,-9,-1,-4,-4,7,8,4,2,-7,-7,2,-8]
errM=[14,4,12,13,6,7,-1,-3]
groups={}
def add(label,i,hz,secs,root=0,cents=0,trim=0,gain=1):
 groups.setdefault(label,[]).append((i,hz,secs,root,cents,trim,gain))
# Two recorded attacks per pitch. The waveguide carries sustained notes.
# Preroll and residual tuning from the actual files, not the filename alone.
for k in range(12):
 n=40+4*k
 lead=[[22,4],[20,23],[8,22],[3,16],[5,9],[5,17],[7,22],[7,19],[5,22],[10,22],[4,22],[2,21]][k]
 err=[[3,2],[11,10],[7,6],[9,7],[11,10],[7,7],[4,4],[3,3],[-2,-3],[-7,-7],[-9,-8],[-10,-11]][k]
 for j in range(2):
  add('PICK',4*k+j,16200,.409,n,err[j],max(0,lead[j]-6))
for k in range(10):
 n=40+4*k
 lead=[[21,22],[21,22],[20,21],[4,2],[6,2],[6,2],[10,3],[7,21],[8,20],[6,8]][k]
 err=[[-4,6],[-6,-2],[-6,1],[7,10],[9,13],[4,6],[1,3],[1,2],[-2,-2],[-4,-3]][k]
 for j in range(2):
  # Quiet takes have less body. Preserve some of the difference.
  add('RHYTHM',81+4*k+j,14400,.459,n,err[j],max(0,lead[j]-6))
for k in range(12):
 if k==6:continue
 for j in range(2):
  i=2*k+j
  add('HAMMER',57+i,16800,.344,47+k*3,errT[k],taps[i],1.10 if k==3 else 1.)
for k in range(8):
 add('MUTE',127+k,13200,.166,40+5*k,errM[k],max(0,[22,16,2,20,19,3,5,14][k]-9))
add('REL',136,14400,.126,55)
for i in [140,142,144,146,148,150,152,156,160]:
 add('BASS',i,9000,1.27 if i in (142,148) else .99 if i<=150 else .67,int(names[i].split('-')[1]),errB[i-138])
for label,ids,hz,secs in [
 ('KICK',[162,165],14400,.38),('SNARE',[168,171,172,174],21000,.32),
 ('HAT',[183,184,186],22800,.163),('OPEN',[192],22800,.63),
 ('RIDE',[198],22800,.875),('CRASH',[201],22800,1.28),
 ('STICK',[180,181],22500,.215),('TOM_H',[207],16800,.455),
 ('TOM_L',[204],15600,.56),('PEDAL',[195],21000,.20),
 ('HALF',[189],22200,.39),('RIM',[177],22200,.375)]:
 for i in ids:add(label,i,hz,secs)
for j,(hz,secs,n) in enumerate([(10800,1.22,60),(10800,1.24,66),(18900,.33,0),(10800,1.55,74),(9600,1.99,55)]):
 add('AUX',210+j,hz,secs,n)
print('Block bank',[(g,len(ts),sum(int(t[1]*t[2]/32)*17 for t in ts)) for g,ts in groups.items()],flush=True)
# One byte picks both coefficients and the residual quantum for the next 32 samples.
mult=[(0,0),(49,0),(63,0),(107,-46),(124,-61),(119,-60),(110,-59),(94,-55)]
quant=np.unique(np.round(np.geomspace(1,4700,35)).astype(int))[-32:]
assert len(quant)==32
param=np.array([(a,b,s) for a,b in mult for s in quant],dtype=np.int32)
with tempfile.TemporaryDirectory() as tmp:
 so=Path(tmp)/'enc.so'
 sp.check_call(['cc','-shared','-fPIC','-O3','scripts/encode.c','-o',so,'-lm'])
 encode=ct.CDLL(str(so)).encode
 encode.restype=ct.c_double
 encode.argtypes=[ct.c_void_p,ct.c_int,ct.c_void_p,ct.c_void_p]
payload=bytearray();settings=[];lines=[];defs=[]
for label,takes in groups.items():
 defs.append('#define PL_CLIP_'+label+' '+str(len(settings)))
 for i,hz,dur,n,cents,trim,gain in takes:
  src=x[off[i]+24*trim:off[i+1]]
  if label=='HAMMER':
   # The previous fretted pitch can still be present in the pre-roll.
   # Keep just 3 ms of the high-frequency contact before the new note.
   part=x[off[i]:off[i+1]]
   cut=24*trim
   contact=sg.sosfilt(sg.butter(2,1750,'high',fs=24000,output='sos'),part[:cut+48])
   z=np.concatenate([.63*contact[cut-72:cut],src])
   fade=np.arange(48)/48.
   z[72:120]=.63*contact[cut:]*(1-fade)+fade*z[72:120]
   src=z
  # Keep natural transients. Release tap strings without artificial glides.
  y=sg.resample_poly(src[:int((dur+.08)*24000)],hz,24000)
  length=min(int(dur*hz),len(y))//32*32
  y=y[:length]
  u=np.arange(length)/length
  # Reduce the contact thump of the second Hofner take relative to the
  # sustained pickup. Do not compress the other takes or the tail.
  if label=='RHYTHM' and not i%2:
   gain=min(.161/max(.001,np.std(y[int(.08*hz):int(.2*hz)])),3.)
   if gain>1.14:
    sec=np.arange(length)/hz
    body=np.minimum(1,sec/(.047 if i==106 else .034))
    lift=(.31 if i>=102 else .62)
    y*=gain*(lift+(1-lift)*body)
    y=.96*np.tanh(y/.96)
    gain=1.
  y*=gain*np.minimum(1,u*length*2000/hz)*np.cos(np.maximum(0,(u-.67)/.33)*np.pi/2)**2
  y*=min(1,.955/np.max(abs(y)))
  y=np.rint(y*32767).astype('<i2')
  buf=np.zeros(length//32*17,np.uint8)
  snr=encode(y.ctypes.data,length,param.ctypes.data,buf.ctypes.data)
  assert snr>0
  settings.append((len(payload),length,hz,n,cents))
  lines.append(f'{len(settings)-1:2d} {label:7s} {i:3d} {names[i]:20s} {hz:5d} {length:5d} {n:2d} {cents:3d} {snr:5.1f}')
  payload.extend(buf.tobytes())
print('Total',len(settings),len(payload),flush=True)
print('ID group   src sample               rate frames key ct  SNRdB')
print('\n'.join(lines))
with (root/'bank.h').open('w') as f:
 print('/* Generated by scripts/compact.py. CC0 recordings, see CREDITS.md. */',file=f)
 print('\n'.join(defs),file=f)
 print('typedef struct { unsigned start; unsigned short frames,hz; signed char root,cents; } Clip;',file=f)
 def dump(typ,name,items):
  print('static const '+typ+' '+name+'[]={',file=f)
  for row in items:print('{'+','.join(map(str,row))+'},',file=f)
  print('};',file=f)
 dump('Clip','clips',settings)
 print('typedef struct { signed char p,q; short step; } Forecast;',file=f)
 dump('Forecast','table_pl',param.tolist())
 print('static const unsigned char data_pl[]={',file=f)
 for j in range(0,len(payload),64):print(','.join(map(str,payload[j:j+64]))+',',file=f)
 print('};',file=f)

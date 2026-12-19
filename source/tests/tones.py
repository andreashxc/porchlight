from pathlib import Path as P
import ctypes as c,sys,numpy as np,subprocess as sp
D=P(sys.argv[1]).resolve()
D.mkdir(exist_ok=True)
path=P.cwd()
code='''#include "engine.c"
void take(float* block,int ch,int key,int kind,int alt,int size){
 pl_init(44100);S[SPACE]=0;
 if(alt){emit(ch,key,.75f,0,kind);clear_voices();}
 emit(ch,key,.75f,0,kind);
 int id=0;while(id<VOICES&&v[id].gain<=0)id++; if(id>=VOICES)__builtin_trap(); for(int j=0;j<size;j++)block[j]=channel_sample(v+id);
}
void play(float* block,int ch,int key,int kind,int alt,int size){
 pl_init(44100);
 if(alt){emit(ch,key,.75f,0,kind);clear_voices();}
 emit(ch,key,.75f,0,kind);
 pl_render(block,size);
}
'''
(D/'host.c').write_text(code)
sp.check_call(['cc','-O3','-ffp-contract=off','-shared','-fPIC','-I',str(path/'firmware'),str(D/'host.c'),'-lm','-o',str(D/'host.so')])
e=c.CDLL(str(D/'host.so'))
r=44100
def sample(ch,n,k=0,alt=0,secs=1.5,amp=False):
 a=np.zeros((round(r*secs),2) if amp else round(r*secs),dtype='f')
 (e.play if amp else e.take)(c.c_void_p(a.ctypes.data),ch,n,k,alt,len(a))
 return a
def db(x):return 20*np.log10(1e-9+x)
def describe(x,n):
 def w(t,d):return x[round(t*r):round((t+d)*r)]
 f=440*2**((n-69)/12)
 def freq(t):
  a=w(t,.31)
  z=abs(np.fft.rfft(np.hanning(len(a))*a,n=r))
  g=np.argmax(z)
  i=max(1,round(g/f))
  if abs(g-i*f)>i*f*.07 or g<30:return -999
  p0,p1,p2=np.log(z[g-1:g+2]+1e-12)
  return round(1200*np.log2((g+.5*(p0-p2)/(p0-2*p1+p2))/(i*f)),1)
 rms=np.array([np.std(w(t,.08)) for t in (0,.1,.2,.35,.5,.75,1.,1.3)])
 ratio=max(np.abs(x[:600]))/rms[0]
 return [*np.round(db(rms),1),freq(.08),freq(.47),round(max(abs(x)),3),round(ratio,2)]
with open(D/'tones.txt','w') as f:
 print('ch n k alt rms0 r100 r200 r350 r500 r750 r1000 r1300 c80 c470 peak transient',file=f)
 for ch,k,ns in [(0,0,range(40,85)),(1,0,range(40,80)),(0,1,range(46,83))]:
  for n in ns:
   for a in range(2):print(ch,n,k,a,*describe(sample(ch,n,k,a),n),file=f)

a=np.genfromtxt(D/'tones.txt',skip_header=1)
assert a.shape==(244,16) and np.all(np.isfinite(a))
assert max(abs(a[:,13]))<5
print('244 notes and takes, max absolute partial deviation 470-780 ms, cents',max(abs(a[:,13])))
for ch,k in ((0,0),(1,0),(0,1)):
 m=a[(a[:,0]==ch)&(a[:,2]==k)]
 print('GTR',ch+1,'kind',k,'cases',len(m),'max abs cents',max(abs(m[:,13])))

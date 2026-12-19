"""Trace the latest scheduler with the after argument. The historical before option requires a source Git repository. No audio approximation is used for
listening tests. This trace jumps from tick to tick, only for event statistics.
Run `python3 tests/attacks.py OUTPUT_DIR [before|after]` from the repo root.
"""
import csv,sys,tempfile,subprocess,pathlib,shutil
import hashlib
P=pathlib.Path
out=P(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
rev='4733f74516a09d5113e458032c58e9d7f574b162'
program=r'''
#include <stdio.h>
#include <math.h>
typedef struct {int tick,offset,ch,n,kind;} Hit;
static Hit line[2400];
static int total,frame,grid;
static void mark(int ch,int n,int kind,int delay){
 if(ch<4&&kind!=7)line[total++]=(Hit){grid,frame+delay,ch,n,kind};
}
#include "engine.c"
int main(){
 int seeds[]={17,43,129,251},speeds[]={0,125,181,205};
 for(int b=0;b<12;b++)for(int p=-1;p<64;p++)for(int k=0;k<4;k++)for(int t=0;t<4;t++){
   pl_init(44100);pl_command(PL_NEW,b,0);pl_command(PL_SET,SEED,seeds[k]);
   if(t)pl_command(PL_TEMPO,speeds[t],0);
   if(p<0)pl_command(PL_RUN,1,0);else pl_command(PL_PAD,p,0);
   total=0;double pos=0;
   for(grid=0;grid<count()*8;grid++){
     frame=(int)ceil(pos);
     cursor=frame;time_s=frame;
     for(int z=0;z<VOICES;z++)v[z].gain=0;
     tick();pos+=duration(step);
   }
   printf("%d %d %d %d %d",b,p,seeds[k],t,bpm);
   for(int i=0;i<total;i++){
    Hit a=line[i];printf(" %d,%d,%d,%d,%d",a.tick,a.offset,a.ch,a.n,a.kind);
   }
   putchar(10);
 }
}
'''
def compile_and_run(label,work):
 if label=='before':
  subprocess.run(['tar','xf','-','-C',work],input=subprocess.check_output(['git','archive',rev,'firmware']),check=True)
 else:shutil.copytree('firmware',work/'firmware',ignore=shutil.ignore_patterns('web','build'))
 d=work/'firmware'
 v=d/'voices.h';data=v.read_text()
 assert 'meters[ch]=100;' in data
 v.write_text(data.replace('meters[ch]=100;','mark(ch,note,kind,w->delay);meters[ch]=100;'))
 (d/'trace.c').write_text(program)
 subprocess.run(['cc','-O3','-ffp-contract=off','trace.c','-lm','-o','trace'],cwd=d,check=True)
 return subprocess.Popen(['./trace'],cwd=d,text=True,stdout=subprocess.PIPE)
def analyze(events):
 # One stroke per string group started on the same grid point (spread ≤48 ms).
 # Delayed triplets fall outside the chord window. Finger release is not a note.
 strokes=[]
 for tick,frame,n,kind in sorted(events,key=lambda e:e[1]):
  if strokes and tick==strokes[-1][0] and frame-strokes[-1][1]<=.048*44100:
   strokes[-1][2].append(n)
  else:strokes.append((tick,frame,[n]))
 f=[e[1] for e in strokes];p=[e[2] for e in strokes]
 if not f:return [0]*12
 delta=[(b-a)/44.1 for a,b in zip(f,f[1:])]
 dup=[d for j,d in enumerate(delta) if len(p[j])==len(p[j+1])==1 and p[j]==p[j+1]]
 run=best=1;series=0
 for d in delta:
  run=run+1 if d<120 else 1
  if run==3:series+=1
  best=max(best,run)
 def density(ms):
  start=peak=0
  for j,x in enumerate(f):
   while x-f[start]>=ms*44.1:start+=1
   peak=max(peak,j-start+1)
  return peak
 return [len(f),sum(len(a)>1 for a in p),round(min(delta,default=0),1),sum(d<90 for d in delta),sum(d<120 for d in delta),best,series,density(250),density(500),len(dup),sum(d<170 for d in dup),round(min(dup,default=0),1)]
def trace(label):
 with tempfile.TemporaryDirectory() as tmp, (out/(label+'.csv')).open('w') as dest, (out/(label+'.log')).open('w') as log:
  writer=csv.writer(dest)
  writer.writerow('city pad seed speed bpm guitar strokes chords min_ms under90 under120 run120 series120 d250 d500 same same170 same_min'.split())
  proc=compile_and_run(label,P(tmp));seen=0;backing=hashlib.sha256()
  for raw in proc.stdout:
   words=raw.split();city,pad,seed,sp,bpm=map(int,words[:5])
   streams=[[],[],[],[]]
   for event in words[5:]:
    g,t,c,n,k=map(int,event.split(','));streams[c].append((g,t,n,k))
   backing.update(str([[(g,n,k) for g,t,n,k in stream] for stream in streams[2:]]).encode())
   for g in range(2):
    data=analyze(streams[g])
    if label=='after':
     assert data[3]==data[6]==data[10]==0 and data[7]<=2 and data[8]<=4,(words[:5],g,data)
    writer.writerow([city,pad,seed,sp,bpm,g,*data])
   if pad in (-1,0,6,32,34,37,38,39,41,42,46,48,52,53) or seed==17:log.write(raw)
   seen+=1
  assert proc.wait()==0 and seen==12*65*4*4
 (out/(label+'.sha')).write_text(backing.hexdigest())
 print(label,seen,'eight-bar cases per guitar',backing.hexdigest())
 if label=='after' and (out/'before.sha').exists():
  assert backing.hexdigest()==(out/'before.sha').read_text(), 'Check drum and bass grid changes'
if __name__=='__main__':
 for label in sys.argv[2:] or ['before','after']:trace(label)

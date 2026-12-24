// SPDX-License-Identifier: MIT
// 44.1 kHz input, low-passed and decimated for pitch and spectral analysis.
export const hz=44100, hop=512
const rate=hz/8, N=1024, pc=n=>(n+120)%12
const midi=f=>69+12*Math.log2(f/440)
const offset=(l,m,r)=>.5*(l-r)/(l-2*m+r||1)
const win=Float32Array.from({length:512},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/511))
const cos=Float32Array.from({length:512},(_,i)=>Math.cos(2*Math.PI*i/N))
const sin=Float32Array.from({length:512},(_,i)=>-Math.sin(2*Math.PI*i/N))
export const scales=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]]
export function degrees(key,minor){
 const s=scales[+minor]
 return s.map((v,i)=>({root:pc(key+v),third:pc(s[(i+2)%7]-v),fifth:pc(s[(i+4)%7]-v)}))
}
export class Listen{
 constructor(){
  this.x=new Float32Array(512);this.d=new Float32Array(80)
  this.re=new Float32Array(N);this.im=new Float32Array(N)
  this.chroma=new Float32Array(12);this.hist=[];this.samples=0
  this.rms=this.env=this.above=this.attack=this.filter=this.tick=0
  this.attack=-hz;this.active=false;this.clear()
 }
 clear(){this.lock=null;this.pending='';this.repeat=this.bad=0}
 push(x){
  this.x.copyWithin(0,x.length/8)
  let sum=0,acc=0
  for(let i=0;i<x.length;i++){
   const a=x[i];sum+=a*a;this.filter+=.31*(a-this.filter);acc+=this.filter
   if(i%8===7){this.x[512-(x.length>>3)+(i>>3)]=acc/8;acc=0}
  }
  this.samples+=x.length;this.tick+=x.length
  this.energy=(this.energy||0)+sum
 }
 // YIN cumulative mean normalized difference. A missing fundamental or
 // an unrelated strong peak disqualifies a single-note interpretation.
 pitch(){
  const {x,d}=this;let total=0
  for(let lag=1;lag<80;lag++){
   let dif=0
   for(let i=303;i<512;i++){const e=x[i]-x[i-lag];dif+=e*e}
   total+=dif;d[lag]=total>1e-10?dif*lag/total:1
  }
  for(let k=7;k<79;k++)if(d[k]<.115&&d[k]<=d[k-1]&&d[k]<d[k+1]){
   const f=rate/(k+offset(d[k-1],d[k],d[k+1])),m=midi(f),note=Math.round(m)
   if(note<39||note>89||Math.abs(note-m)>.39)return null
   return {note,f,confidence:1-d[k]}
  }
  return null
 }
 spectrum(){
  const {re,im,x,chroma}=this
  re.fill(0);im.fill(0);chroma.fill(0)
  for(let i=0,j=0;i<512;i++){
   re[j]=x[i]*win[i]
   let k=N>>1;while(j&k){j^=k;k>>=1}j|=k
  }
  for(let size=2;size<=N;size*=2){
   const h=size>>1,step=N/size
   for(let a=0;a<N;a+=size)for(let i=a,j=0;i<a+h;i++,j+=step){
    const u=i+h,c=cos[j],s=sin[j],r=re[u]*c-im[u]*s,v=re[u]*s+im[u]*c
    re[u]=re[i]-r;im[u]=im[i]-v;re[i]+=r;im[i]+=v
   }
  }
  let max=0
  for(let i=1;i<202;i++){re[i]=Math.sqrt(re[i]*re[i]+im[i]*im[i]);if(i>=14)max=Math.max(max,re[i])}
  const peaks=[]
  for(let i=14;i<200;i++)if(re[i]>max*.15&&re[i]>re[i-1]&&re[i]>=re[i+1]){
   const f=(i+offset(re[i-1],re[i],re[i+1]))*rate/N,m=midi(f),n=Math.round(m)
   const amp=re[i]/max
   peaks.push({f,amp})
   if(Math.abs(n-m)>.39||f>825)continue
   // Electric strings can have stronger upper partials than fundamentals.
   // Ignore non-octave partials above F4 if a lower matching string is present.
   const overtone=peaks.some(p=>{
    const k=Math.round(f/p.f)
    return k>=3&&k!==4&&k!==8&&Math.abs(f/p.f-k)<.055&&
     (p.amp>amp*1.5||(f>355&&p.amp>.18))
   })
   if(!overtone)chroma[pc(n)]=Math.max(chroma[pc(n)],amp)
  }
  return peaks
 }
 classify(){
  const p=this.pitch(),peaks=this.spectrum()
  if(p&&peaks.some(q=>Math.abs(q.f-p.f)<Math.max(5,p.f*.03)&&q.amp>.32)&&
     peaks.every(q=>q.amp<.3||Math.abs(q.f/p.f-Math.round(q.f/p.f))<.09))
   return {id:'n'+p.note,root:pc(p.note),note:p.note,third:0,fifth:7,confidence:p.confidence}
  // Require all three independent tones and a clear margin over every
  // competing major/minor triad. No scale-based completion of dyads.
  const c=this.chroma
  let best=0,next=0,chord=null,all=0
  for(const a of c)all+=a
  for(let r=0;r<12;r++)for(let t=3;t<=4;t++){
   const a=c[r],b=c[pc(r+t)],d=c[pc(r+7)],score=a+b+d
   if(score>best){
    next=best;best=score
    chord={id:'c'+r+'/'+t,root:r,third:t,fifth:7,weak:Math.min(a,b,d)}
   }else next=Math.max(next,score)
  }
  if(!chord||chord.weak<.32||best<all*.85||best-next<.32)return null
  chord.confidence=Math.min(.99,(best/all)*(.65+.35*chord.weak))
  return chord.confidence>=.76?chord:null
 }
 update(gate){
  if(this.tick<hop)return false
  const level=Math.sqrt(this.energy/this.tick),now=this.samples
  this.energy=this.tick=0;this.rms=level
  const edge=level>gate&&level>this.env*1.85&&now-this.attack>hz*.078
  if(edge){
   if(this.attack>=0){
    const dt=(now-this.attack)/hz
    if(dt>.095&&dt<1.3){this.hist.push(dt);if(this.hist.length>8)this.hist.shift()}
    else this.hist.length=0
   }
   this.attack=now;this.pending='';this.repeat=0;this.lock=null
  }
  this.env=Math.max(level,this.env*.84)
  if(level>gate*(this.active?.63:1))this.above=now
  this.active=!!this.above&&now-this.above<hz*.072
  if(!this.active){this.pending='';this.repeat=0;return true}
  if(level<gate*.63||now-this.attack<hz*.042)return true
  const v=this.classify()
  if(!v){if(++this.bad>=3)this.clear();this.repeat=0;return true}
  this.bad=0
  if(this.pending===v.id)this.repeat++
  else {this.pending=v.id;this.repeat=1}
  if(this.repeat>=(v.third?5:3))this.lock=v
  else if(this.repeat>=2&&this.lock?.id!==v.id)this.lock=null
  return true
 }
 tempo(bpm,base){
  if(this.hist.length<5||this.samples-this.attack>hz*2)return bpm
  const beats=this.hist.slice(-5).map(dt=>60/dt)
  for(let i=0;i<beats.length;i++){
   while(beats[i]>bpm*1.5)beats[i]/=2
   while(beats[i]<bpm*.75)beats[i]*=2
  }
  const avg=beats.reduce((a,b)=>a+b)/beats.length
  if(Math.abs(avg-base)>base*.08||beats.some(x=>Math.abs(avg-x)>avg*.035))return bpm
  return Math.max(55,base-4,Math.min(180,base+4,bpm+Math.sign(Math.round(avg)-bpm)))
 }
}

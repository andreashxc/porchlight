import {Listen,hz,scales,degrees} from './listen.mjs'
export const defaults={bpm:96,city:1,key:0,minor:false,gate:-45,adapt:false,manual:-1,monitor:false,band:true}
export function pluck(note,t){
 const p=2*Math.PI*440*Math.pow(2,(note-69)/12)*t
 return .18*Math.min(1,600*t)*Math.exp(-3.6*t)*(Math.sin(p)+.38*Math.sin(2.002*p)+.16*Math.sin(3*p+.31)+.08*Math.sin(4*p+.7))
}
// Reproducible, synthetic DI phrase. Its score is not available to the listener.
export function demo(n,bpm=96){
 const beat=60/bpm,beats=n/(hz*beat),t=beats%4
 const root=[48,55,57,53][Math.floor(beats/4)%4]
 if(t<.22||t>2.24)return 0
 const start=t>=1.45?1.45:t>=.94?.94:.22,age=(t-start)*beat
 const dur=(start===.22?.61:start===.94?.4:.79)*beat
 return age>dur?0:pluck(root+(start===.94?12:0),age)*Math.min(1,(dur-age)*180)
}
export class Band{
 constructor(module,settings={},source='test',event=()=>{}){
  const wasm=new WebAssembly.Instance(module,{})
  this.w=wasm.exports;this.buf=new Float32Array(this.w.memory.buffer,this.w.output(),256)
  this.opts={...defaults,...settings}
  this.w.boot(this.opts.city)
  this.listen=new Listen();this.source=source;this.event=event
  this.bpm=this.opts.bpm;this.t=0;this.next=0;this.index=0;this.response=-1;this.sounded=false;this.lastRoot=-1
  this.input=new Float32Array(128);this.gain=0;this.dry=0
  this.controls(this.opts)
 }
 controls(opts){
  Object.assign(this.opts,opts)
  const o=this.opts;this.chords=degrees(o.key,o.minor);this.gate=10**(o.gate/20)
 }
 follow(){
  const a=this.listen,o=this.opts
  if(o.manual>=0)return this.chords[o.manual]
  if(this.source==='manual'||!a.lock||a.samples-a.above>hz*60/this.bpm*2.5)return null
  const h=a.lock
  if(!scales[+o.minor].includes((h.root-o.key+12)%12))return null
  if(h.third&&!this.chords.some(q=>q.root===h.root&&q.third===h.third&&q.fifth===7))return null
  return h
 }
 beat(){
  const a=this.listen,o=this.opts,w=this.w,i=this.index++,s=i%16,bar=i>>4
  if(!s)this.bpm=o.adapt&&this.source!=='manual'?a.tempo(this.bpm,o.bpm):o.bpm
  const now=a.samples,dt=now-a.attack,busy=a.active
  const fresh=dt>=0&&dt<hz*15/this.bpm&&a.attack>=0
  const h=this.follow(),manual=o.manual>=0
  const gap=manual&&this.source==='manual'?true:!busy&&a.above>0&&now-a.above<hz*150/this.bpm
  if(busy)this.sounded=true
  if(!busy&&this.sounded){this.response=i;this.sounded=false}
  const since=this.source==='manual'?s%8:i-this.response
  const answer=gap&&(since===0||since===2||since===4||since===6)
  const fill=gap&&since<=4&&s>=12
  w.band_tick(s,bar,this.bpm,+busy,+(fresh&&s%4!==0),+fill)
  let bass=0,gtr=0
  if(h){
   const root=28+(h.root+8)%12,top=48+h.root
   if(h.root!==this.lastRoot||(busy&&(s%4===0||fresh))||answer&&since%4===0||manual&&s%4===0){
    bass=root+(answer&&since===4?h.fifth:0)
    w.hit(2,bass,busy?77:87,2,busy?2:0)
   }
   if(answer){
    gtr=top+[h.fifth,12,h.third||12,h.fifth][since/2]
    w.hit(1,gtr,64,6,0)
    if(since===0)w.hit(1,top,48,16,0)
   }
  }
  this.lastRoot=h?.root??-1
  this.event({i,t:this.t,s,bpm:this.bpm,busy,fresh,fill,gap,double:!!gtr&&since===0,bass,gtr,root:h?.root??-1})
  this.next+=hz*15/this.bpm
 }
 process(input,left,right){
  const x=this.input,a=this.listen,o=this.opts
  if(this.source==='test')for(let i=0;i<128;i++)x[i]=demo(this.t+i,o.bpm)
  else if(input)x.set(input);else x.fill(0)
  if(this.source!=='manual'){a.push(x);a.update(this.gate)}
  if(this.t>=this.next)this.beat()
  this.w.render(128)
  const dryTarget=this.source==='test'?1:o.monitor ? .24 : 0
  for(let i=0;i<128;i++){
   this.gain+=.003*((o.band ? .87 : 0)-this.gain)
   this.dry+=.003*(dryTarget-this.dry)
   left[i]=Math.tanh(this.gain*this.buf[2*i]+this.dry*x[i])
   right[i]=Math.tanh(this.gain*this.buf[2*i+1]+this.dry*x[i])
  }
  this.t+=128
 }
 state(){
  const a=this.listen,h=this.follow()
  return {bpm:this.bpm,step:(this.index-1)%16,level:a.rms,busy:a.active,hit:a.attack>=0&&a.samples-a.attack<hz*.12,
   note:a.active?a.lock?.note:null,root:h?.root,third:h?.third,confidence:h?.confidence,manual:this.opts.manual>=0,
   fifth:h?.fifth,reply:this.response>=0&&!a.active&&this.index-this.response<=7&&!!h}
 }
}

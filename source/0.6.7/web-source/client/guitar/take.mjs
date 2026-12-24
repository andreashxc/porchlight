// Stereo PCM is captured before the monitor. Only musical events go to the replay renderer.
import {wave} from '../connect/audio.mjs'
const pcm=x=>Math.round(Math.min(1,Math.max(-1,x))*32767)
export function block(b){
 const audio=new Int16Array(512)
 for(let i=0;i<128;i++){
  const x=b.input[i]
  for(let c=0;c<2;c++){
   const j=2*i+c
   audio[j]=pcm(Math.tanh(.87*b.buf[j]+.8*x))
   audio[j+256]=pcm(x)
  }
 }
 return audio
}
export async function stem(module,city,events,length,part){
 const w=new WebAssembly.Instance(module,{}).exports
 w.boot(city)
 const buf=new Float32Array(w.memory.buffer,w.output(),256),data=new Int16Array(length*2)
 let j=0
 for(let t=0;t<length;t+=128){
  if(events[j]?.t===t){
   const {s,i,bpm,busy,fresh,fill,bass,gtr,root,double}=events[j++]
   if(part==='Drums')w.band_tick(s,i>>4,bpm,+busy,+(fresh&&s%4!==0),+fill)
   if(part==='Bass'&&bass)w.hit(2,bass,busy?77:87,2,busy?2:0)
   if(part==='Gtr2'&&gtr){
    w.hit(1,gtr,64,6,0)
    if(double)w.hit(1,48+root,48,16,0)
   }
  }
  w.render(128)
  for(let k=0;k<256;k++)data[2*t+k]=pcm(Math.tanh(.87*buf[k]))
  if(t%32768===0)await new Promise(done=>setTimeout(done,0))
 }
 return wave([data],44100)
}
export async function exportTake(s,save){
 const n=s.audio.length*256
 for(const [part,offset] of [['Mix',0],['DI',256]]){
  if(part==='DI'&&s.source==='manual')continue
  const data=new Int16Array(n)
  s.audio.forEach((a,i)=>data.set(a.subarray(offset,offset+256),256*i))
  save(part,wave([data],44100))
 }
 s.audio.length=0
 for(const part of ['Bass','Gtr2','Drums'])save(part,await stem(s.module,s.city,s.events,n/2,part))
}

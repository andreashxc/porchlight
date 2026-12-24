// Local analysis only. No synthesizer, output, song edits or independent clock.
import {Listen} from '../guitar/listen.mjs'
export function detect(samples,rate){
 const count=4096,step=rate/44100
 if(!Number.isFinite(step)||step<=0||samples.length<count*step+1)return null
 const a=new Listen(),chunk=new Float32Array(512)
 let k=samples.length-count*step-1
 for(let j=0;j<8;j++){
  for(let i=0;i<512;i++,k+=step){
   const z=k|0
   chunk[i]=samples[z]+(samples[z+1]-samples[z])*(k-z)
  }
  a.push(chunk)
 }
 if(!(a.energy/count>=.000049))return null
 const v=a.classify()
 if(!v||v.confidence<(v.third?.82:.91))return null
 return 4+v.root+(v.third===3?12:v.third===4?24:0)
}
export class Stable{
 op(signal,now,bar){
  if(signal!==this.last||now-this.time>210){
   this.last=signal;this.start=now;this.used=null
  }
  this.time=now
  if(signal==null||now-this.start<(signal<16?440:245))return 3
  this.used??=bar
  return this.used===bar?signal:3
 }
}
export function good(a){return a?.length===4&&a[0]===1&&a[1]<=9&&a[2]<=127&&a[3]<8}
export function observe(p){
 const a=p.ctx.createAnalyser()
 a.fftSize=2**Math.ceil(Math.log2(p.ctx.sampleRate*.095))
 const data=new Float32Array(a.fftSize)
 p.split.connect(a,p.ch)
 return {read(){a.getFloatTimeDomainData(data);return detect(data,p.ctx.sampleRate)},close(){try{p.split.disconnect(a)}catch{}}}
}

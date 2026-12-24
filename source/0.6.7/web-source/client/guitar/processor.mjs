import {block} from './take.mjs'
import {Band} from './band.mjs'
class Live extends AudioWorkletProcessor{
 constructor({processorOptions:p}){
  super()
  if(sampleRate===48000){
   this.phase=this.prev=this.n=this.read=0;this.write=128
   this.read=-320
   this.di=new Float32Array(128)
   this.ring=[new Float32Array(512),new Float32Array(512)]
   this.tmp=[new Float32Array(128),new Float32Array(128)]
  }
  this.rec=p.record
  this.band=new Band(p.module,p.settings,p.source,event=>{
   if(this.rec||p.remote)this.port.postMessage({event,at:typeof currentTime==='number'?currentTime:0})
  });this.channel=p.channel
  this.blocks=this.missing=this.loud=0
  this.port.onmessage=e=>this.band.controls(e.data)
 }
 process(inputs,outputs){
  const x=inputs[0]?.[this.channel],out=outputs[0]
  if((sampleRate!==44100&&sampleRate!==48000)||out[0].length!==128){this.port.postMessage('api');return false}
  if(this.band.source==='interface'&&!x){
   if(++this.missing>350){this.port.postMessage('gone');return false}
   return true
  }
  this.missing=0
  if(sampleRate===44100)return this.render(x,out)
  // 48 kHz hardware clock. Two causal linear interpolators, integer time bases.
  // 130 samples of pre-roll cover both the block boundary and interpolation.
  for(let i=0;i<128;i++){
   const sample=x?x[i]:0
   if(this.phase<147){
    this.di[this.n++]=this.prev+(sample-this.prev)*this.phase/147
    this.phase+=160
   }
   this.prev=sample;this.phase-=147
   if(this.n===128){
    if(!this.render(this.di,this.tmp)){out.forEach(c=>c.fill(0));return false}
    for(let c=0;c<2;c++)this.ring[c].set(this.tmp[c],this.write&511)
    this.write+=128;this.n=0
   }
   const j=Math.floor(this.read/160),frac=this.read/160-j
   for(let c=0;c<2;c++)out[c][i]=this.ring[c][j&511]*(1-frac)+this.ring[c][(j+1)&511]*frac
   this.read+=147
  }
  return true
 }
 render(x,out){
  this.band.process(x,out[0],out[1])
  if(this.band.opts.monitor&&this.band.listen.rms>.55){
   if(++this.loud>28){out.forEach(c=>c.fill(0));this.port.postMessage('loud');return false}
  }else this.loud=0
  if(this.rec){
   const audio=block(this.band)
   this.port.postMessage({audio},[audio.buffer])
   if(this.band.t+128>44100*60){this.port.postMessage('finish');return false}
  }
  if(++this.blocks%22===1)this.port.postMessage(this.band.state())
  return true
 }
}
registerProcessor('guitar',Live)

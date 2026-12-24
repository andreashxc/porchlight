// Local, opt-in input paths. No device commands, default capture or output switching.
import {safe,openInput} from './audio.mjs?p10'
import {eligible,open} from '../guitar/input.mjs'
export const guitarInput=d=>eligible(d)&&/\bmini[ -]?fuse[ -]?[124]\b/i.test(d.label)&&!/loopback|virtual|mix|capture stream/i.test(d.label)
export function mixer(change,lost,media=navigator.mediaDevices,canUse=guitarInput){
 const paths=new Map()
 const matches=(key,d)=>key==='fm'?safe(d):canUse(d)
 const end=(key,why='')=>{
  const p=paths.get(key)
  if(!p)return
  paths.delete(key)
  clearTimeout(p.timer)
  p.track&&(p.track.onended=p.track.onmute=null)
  p.source?.disconnect();p.gain?.disconnect();p.split?.disconnect()
  p.stream?.getTracks().forEach(t=>t.stop())
  p.ctx.onstatechange=null;p.ctx.close().catch(()=>{})
  if(why)lost(key,why)
  change()
 }
 const volume=(key,v)=>{
  const p=paths.get(key)
  if(p?.gain)p.gain.gain.setTargetAtTime(Math.max(0,Math.min(.5,Number(v)/100||0)),p.ctx.currentTime,.012)
 }
 const preview=(key,on,v)=>{
  const p=paths.get(key)
  if(!p?.source)return
  if(!on){
   const g=p.gain;g?.disconnect();p.gain=null
   if(p.split&&g)p.split.disconnect(g)
   if(!p.writing&&!p.analyser&&!p.follow)end(key)
  }else if(!p.gain){
   const g=p.gain=p.ctx.createGain()
   g.gain.value=0
   if(key==='fm')p.source.connect(g)
   else{
    p.split.connect(g,p.ch)
   }
   g.connect(p.ctx.destination);volume(key,v)
  }
  change()
 }
 const untune=()=>{
  const p=paths.get('di')
  if(p?.pendingTune){end('di');return}
  if(!p?.analyser)return
  p.split.disconnect(p.analyser)
  p.analyser=null
  if(!p.gain&&!p.follow)end('di')
  else change()
 }
 async function start(key,d,ch,write,v,tune=false,follow=false){
  if(tune&&key!=='di'||key==='di'&&ch!==0&&ch!==1)throw Error('choose')
  if(!matches(key,d)||key!=='fm'&&write||document.hidden)throw Error('choose')
  let p=paths.get(key)
  if(p){
   if(key==='di'&&ch!==p.ch||!p.source||p.d.deviceId!==d.deviceId||p.d.label!==d.label||p.track.readyState!=='live'||p.track.muted||write&&p.writing)throw Error('stereo')
  }else{
   const ctx=new AudioContext({latencyHint:'interactive',...(key==='fm'?{sampleRate:44100}:{})})
   p={ctx,d,ch,pendingTune:tune};paths.set(key,p)
   const mine=()=>paths.get(key)===p
   const gone=()=>{if(mine())end(key,'routeLost')}
   p.timer=setTimeout(gone,20000)
   change()
   try{
    await ctx.resume()
    if(!mine()||document.hidden||ctx.state!=='running')throw Error('routeLost')
    const valid=(await media.enumerateDevices()).filter(x=>matches(key,x)&&x.deviceId===d.deviceId&&x.label===d.label)
    if(valid.length!==1||!mine()||document.hidden)throw Error('routeLost')
    const stream=key==='fm'?await openInput(d,media):await open(d,ch,media,mine)
    if(!mine()){stream.getTracks().forEach(t=>t.stop());return null}
    p.stream=stream
    const track=p.track=stream.getAudioTracks()[0]
    if(document.hidden||track.muted||ctx.state!=='running')throw Error('routeLost')
    track.onended=track.onmute=gone
    ctx.onstatechange=()=>{if(ctx.state!=='running')gone()}
    p.source=ctx.createMediaStreamSource(stream)
    if(key==='di'){
     p.split=ctx.createChannelSplitter(track.getSettings().channelCount)
     p.source.connect(p.split)
    }
    clearTimeout(p.timer)
   }catch(e){if(!mine())return null;end(key);throw e}
  }
  if(follow){p.follow=true}
  else if(tune){
   if(p.analyser)return p
   try{
    const a=p.ctx.createAnalyser()
    a.fftSize=Math.min(32768,2**Math.ceil(Math.log2(p.ctx.sampleRate*.08)))
    p.split.connect(a,p.ch)
    p.analyser=a;p.pendingTune=false
   }catch(e){if(!p.gain&&!p.follow)end(key);throw e}
  }else if(write)p.writing=true
  else try{preview(key,true,v)}catch(e){preview(key,false,0);throw e}
  change()
  return p
 }
 const finish=p=>{if(p&&paths.get('fm')===p){p.writing=false;if(!p.gain&&!p.follow)end('fm')}}
 const stop=()=>{for(const key of [...paths.keys()])end(key)}
 const closePending=()=>{for(const [key,p] of paths)if(!p.source)end(key)}
 media?.addEventListener?.('devicechange',async()=>{
  const snapshot=[...paths]
  if(!snapshot.length)return
  let list=[]
  try{list=await media.enumerateDevices()}catch{}
  for(const [k,p] of snapshot)if(paths.get(k)===p&&!list.some(d=>matches(k,d)&&d.deviceId===p.d.deviceId&&d.label===p.d.label))end(k,'routeLost')
 })
 const detach=p=>{if(p&&paths.get('di')===p){p.follow=false;if(!p.gain&&!p.analyser)end('di')}}
 return {start,detach,untune,end,stop,volume,preview,finish,closePending,get:k=>paths.get(k),active:()=>paths.size>0}
}

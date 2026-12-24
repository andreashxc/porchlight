import {named} from './protocol.mjs'
export const safe=d=>d.kind==='audioinput'&&!!d.deviceId&&!['default','communications'].includes(d.deviceId)&&
 /^Porchlight[\s_-]+FM[-‑ ]?1(?:$|\s*\([\da-f]{4}:[\da-f]{4}\)$)/i.test(d.label)
export async function inputs(media=navigator.mediaDevices){
 if(!media?.getUserMedia||!media.enumerateDevices||!globalThis.AudioWorkletNode)throw Error('audioAPI')
 const devices=(await media.enumerateDevices()).filter(safe)
 if(!devices.length)throw Error('allow')
 return devices
}
export async function openInput(device,media=navigator.mediaDevices){
 if(!safe(device))throw Error('allow')
 const id=device.deviceId
 const stream=await media.getUserMedia({video:false,audio:{deviceId:{exact:id},channelCount:{exact:2},
  sampleRate:{ideal:44100},autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
 try{
 const [track]=stream.getAudioTracks(),s=track?.getSettings()
 if(stream.getTracks().length!==1||!s||s.deviceId!==id||s.channelCount!==2||
    track.label!==device.label||!named(track.label)||track.readyState!=='live'||
    s.autoGainControl||s.noiseSuppression||s.echoCancellation){
  throw Error('stereo')
 }
 return stream
 }catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
}
export function wave(chunks,rate){
 const n=chunks.reduce((v,x)=>v+x.byteLength,0)
 const head=new ArrayBuffer(44),v=new DataView(head)
 const tag=(i,str)=>[...str].forEach((c,k)=>v.setUint8(i+k,c.charCodeAt(0)))
 const u16=(i,x)=>v.setUint16(i,x,true),u32=(i,x)=>v.setUint32(i,x,true)
 tag(0,'RIFF');u32(4,n+36);tag(8,'WAVE');tag(12,'fmt ');u32(16,16);u16(20,1);u16(22,2)
 u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);tag(36,'data');u32(40,n)
 return new Blob([head,...chunks],{type:'audio/wav'})
}
export async function capture(device,progress,finish,current=()=>true,shared=null,mix=null){
 const context=shared?.ctx??new AudioContext({sampleRate:44100})
 let guitar,split,fader,diGain,stereo
 let stream,node,source,closing=false,done=false,samples=0,reason='',timer
 const chunks=[]
 const release=()=>{
  clearTimeout(timer);node?.disconnect();source?.disconnect();guitar?.disconnect();split?.disconnect();fader?.disconnect();diGain?.disconnect();stereo?.disconnect()
  if(!shared){stream?.getTracks().forEach(t=>t.stop());context.close().catch(()=>{})}
 }
 const complete=()=>{
  if(done)return
  done=true;release()
  finish(samples?wave(chunks,context.sampleRate):null,reason||(!samples?'stereo':''))
  chunks.length=0
 }
 const stop=(cause='')=>{
  if(closing||done)return
  closing=true;reason=cause;node.port.postMessage('stop')
  clearTimeout(timer);timer=setTimeout(()=>{reason=reason||'partial';complete()},700)
 }
 try{
  await context.resume()
  await context.audioWorklet.addModule(new URL('./pcm.js',import.meta.url))
  if(!current())throw Error('partial')
  stream=shared?.stream??await openInput(device)
  if(!current())throw Error('partial')
  const [track]=stream.getAudioTracks()
  source=context.createMediaStreamSource(stream)
  node=new AudioWorkletNode(context,'porch-stereo',{numberOfOutputs:1,outputChannelCount:[2]})
  node.port.onmessage=({data})=>{
   if(done)return
   if(data==='mono'){reason='stereo';complete();return}
   if(data==='done'){complete();return}
   samples+=data.length/2;chunks.push(data)
   if(closing)return
   const seconds=samples/context.sampleRate
   progress(seconds)
   if(seconds>=600)stop('limit')
   else{clearTimeout(timer);timer=setTimeout(()=>stop('partial'),3000)}
  }
  node.onprocessorerror=()=>stop('partial');if(!shared)track.onended=track.onmute=node.onprocessorerror
  timer=setTimeout(()=>stop('partial'),3000)
  if(mix){
   // A single recording clock. No output from the worklet, no monitor rerouting.
   const di=mix.path, n=di.track.getSettings().channelCount
   if(!shared||!safe(device)||track!==shared.track||track.readyState!=='live'||track.muted||
      track.label!==device.label||track.getSettings().deviceId!==device.deviceId||stream.getTracks().length!==1||
      di.d.deviceId===device.deviceId||stream===di.stream||![0,1].includes(di.ch)||!Number.isInteger(n)||di.ch>=n||
      track.getSettings().channelCount!==2||di.track.readyState!=='live'||di.track.muted||
      di.stream.getAudioTracks()[0]!==di.track||di.track.getSettings().deviceId!==di.d.deviceId||
      di.stream.getTracks().length!==1||di.track.label!==di.d.label||/loopback|virtual|system audio/i.test(di.track.label))throw Error('routeLost')
   guitar=context.createMediaStreamSource(di.stream)
   split=context.createChannelSplitter(n)
   fader=context.createGain();diGain=context.createGain()
   const scale=v=>Math.max(0,Math.min(.5,Number(v)/100||0))
   fader.gain.value=scale(mix.fm);diGain.gain.value=scale(mix.di)
   stop.level=(key,v)=>{if(!closing&&!done)(key==='fm'?fader:diGain).gain.setTargetAtTime(scale(v),context.currentTime,.012)}
   // Stereo stays stereo, selected mono DI is centred by explicit duplication.
   stereo=context.createChannelMerger(2)
   guitar.connect(split);split.connect(diGain,di.ch)
   diGain.connect(stereo,0,0);diGain.connect(stereo,0,1)
   source.connect(fader);fader.connect(node);stereo.connect(node)
  }else source.connect(node)
  node.connect(context.destination)
  return stop
 }catch(e){release();throw e}
}

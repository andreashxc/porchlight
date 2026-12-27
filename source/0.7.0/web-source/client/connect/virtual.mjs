export async function virtualPorts(mine){
 let node,closed=false
 const ctx=new AudioContext({sampleRate:44100,latencyHint:'interactive'})
 const close=()=>{
  if(closed)return
  closed=true
  node?.disconnect()
  ctx.close().catch(()=>{})
 }
 mine.port={close}
 try{
  const [,,module]=await Promise.all([
   ctx.resume(),
   ctx.audioWorklet.addModule(new URL('./virtual-worklet.js?p19',import.meta.url)),
   fetch(new URL('./local.wasm?p19',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>WebAssembly.compile(b))
  ])
  if(closed||ctx.state!=='running'||ctx.sampleRate!==44100)throw Error()
  const endpoint=()=>Object.assign(new EventTarget(),{state:'connected',open(){},close})
  const input=endpoint(),output=endpoint()
  node=new AudioWorkletNode(ctx,'porch-local',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{module}})
  const loss=()=>{if(!closed){input.state='disconnected';input.dispatchEvent(new Event('statechange'));close()}}
  node.onprocessorerror=loss
  ctx.onstatechange=()=>{if(ctx.state!=='running')loss()}
  node.port.onmessage=({data})=>{if(!closed)input.dispatchEvent(Object.assign(new Event('midimessage'),{data}))}
  output.send=bytes=>{if(closed)throw Error('lost');node.port.postMessage(bytes)}
  node.connect(ctx.destination)
  return [input,output]
 }catch{close();throw Error('audioAPI')}
}

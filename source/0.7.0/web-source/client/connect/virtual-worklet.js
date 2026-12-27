// Existing FM-1 application in a temporary VM. No USB, storage or live input.
class Local extends AudioWorkletProcessor{
 constructor(opts){
  super()
  if(sampleRate!==44100)throw Error('rate')
  const app=this.app=new WebAssembly.Instance(opts.processorOptions.module,{}).exports
  this.bytes=new Uint8Array(app.memory.buffer,app.io(),320)
  app.startup()
  this.port.onmessage=({data})=>{
   if(!(data instanceof Uint8Array)||data.length>300||this.pending)throw Error('invalid')
   this.bytes.set(data)
   if(!app.request(data.length))throw Error('request')
   this.pending=true
  }
 }
 process(_,outputs){
  const d=this.app,addr=d.block(1000+Math.floor(currentTime*1000))
  if(!this.out)this.out=new Int32Array(d.memory.buffer,addr,256)
  const [l,r]=outputs[0]
  for(let i=0;i<l.length;i++){l[i]=this.out[2*i]/8388608;r[i]=this.out[2*i+1]/8388608}
  const n=d.response()
  if(n){this.pending=false;this.port.postMessage(this.bytes.slice(0,n))}
  return true
 }
}
registerProcessor('porch-local',Local)

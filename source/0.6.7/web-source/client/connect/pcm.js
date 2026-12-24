// Silent sink. Preserve the incoming channel layout so mono cannot masquerade as stereo.
class StereoPCM extends AudioWorkletProcessor {
 constructor(){
  super();this.data=new Int16Array(8192);this.at=0
  this.port.onmessage=()=>{this.flush();this.finished=true;this.port.postMessage('done')}
 }
 flush(){
  if(!this.at)return
  const part=this.data.slice(0,this.at)
  this.port.postMessage(part,[part.buffer]);this.at=0
 }
 process([input]){
  if(this.finished)return false
  if(!input.length)return true
  if(input.length!==2){this.flush();this.port.postMessage('mono');return false}
  for(let i=0;i<input[0].length;i++){
   for(let j=0;j<2;j++){
    const s=Math.min(1,Math.max(-1,input[j][i]))
    this.data[this.at++]=Math.round(s*(s<0?32768:32767))
   }
   if(this.at===this.data.length)this.flush()
  }
  return true
 }
}
registerProcessor('porch-stereo',StereoPCM)

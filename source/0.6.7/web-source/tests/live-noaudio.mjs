// SPDX-License-Identifier: GPL-3.0-only
// Exercise the actual UI control functions with inert doubles only.
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const source=read(new URL('../client/guitar/ui.mjs',import.meta.url),'utf8')
const take=read(new URL('../client/guitar/take.mjs',import.meta.url),'utf8')
const u='https://example.invalid/guitar/ui.mjs'
const marker=Object.freeze({test:true})
const part=(a,b)=>{const p=source.indexOf(a),q=source.indexOf(b,p+1);assert.ok(p>=0&&q>p);return source.slice(p,q)}
const code=[part('const $=id=>','const update='),part('function stop(reason=', 'function show(st)'),part('async function start()', "$('send').onchange")].join('\n').replaceAll('import.meta.url','url')
let count=0
function setup(sourceMode,{power=false,remote=false,fail=false,loss=false,delay=false,band=true}={}){
 const elements={},calls=[],log=[],cable={},track={readyState:'live',muted:false,stop(){log.push('track stopped')}}
 const stub=()=>({children:[],checked:false,value:'0',closest(){return this},reportValidity:()=>true,getAttribute:()=>String(power)})
 const el=id=>elements[id]??=stub()
 const stream={getAudioTracks:()=>[track],getTracks:()=>[track]}
 let resume
 const m={
  url:u,URL,document:{body:{classList:{contains:()=>false}},getElementById:el,querySelector:el},
  panel:{hidden:false},fold:{open:true},revealing:false,rendering:false,
  draw(){},resetDevices(){},finish(){throw Error('unexpected recording')},show(){},t:k=>k,
  navigator:{mediaDevices:{getUserMedia:async()=>stream}},open:async()=>stream,
  confirm:()=>true,available:()=>true,livePort:()=>cable,LiveSend:class{end(){log.push('end')}},
  AudioContext:class {
   resume(){if(delay)return new Promise(resolve=>{resume=resolve})}
   audioWorklet={addModule:async url=>log.push(url.pathname)}
   createMediaStreamSource(){return {connect(){},disconnect(){}}}
   async close(){log.push('closed')}
  },
  AudioWorkletNode:class{
   constructor(c,name,params){calls.push([name,params]);this.port={}}
   connect(){} disconnect(){log.push('detached')}
  },
  fetch:async url=>{log.push(url.pathname);if(fail)throw Error('offline');return {arrayBuffer:async()=>marker}},
  WebAssembly:{compile:async value=>{assert.equal(value,marker);return marker}},
  setInterval:()=>0,clearInterval(){},performance:{now:()=>0}
 }
 const api=vm.runInNewContext(code+'\ndevices=[{}];({start,stop,state:()=>session,err:()=>error,$})',m)
 const $=api.$
 $('source').value=sourceMode;$('device').value='1';$('bpm').value='96';$('city').value='3'
 $('phones').checked=$('safe').checked=$('rec').checked=true
 $('band').checked=band;$('send').checked=remote
 return {api,calls,log,cable,track,el,resume:()=>resume()}
}
for(const mode of ['test','manual','interface','system'])for(const band of [false,true]){
 const {api,calls,log,track,el}=setup(mode,{band})
 for(let i=0;i<2;i++){
  api.$('safe').checked=api.$('phones').checked=true
  await api.start()
  assert.equal(api.err(),'');assert.equal(api.state().module,marker)
  assert.equal(calls.length,i+1);const [name,p]=calls[i]
  assert.equal(name,'guitar');assert.equal(p.processorOptions.module,marker)
  assert.equal(p.processorOptions.source,mode==='system'?'interface':mode)
  assert.equal(p.processorOptions.settings.band,band)
  assert.equal(p.processorOptions.record,true)
  assert.equal(p.numberOfInputs,Number(['system','interface'].includes(mode)))
  assert.equal(el('instrument').inert,true)
  await api.start();assert.equal(calls.length,i+1)
  if(i&&p.numberOfInputs){track.onended();assert.equal(api.err(),'gone')}
  else api.stop()
  assert.equal(api.state(),null);assert.equal(el('instrument').inert,false)
  count++
 }
 assert.equal(log.filter(x=>x==='/guitar/live.wasm').length,2)
 assert.equal(log.filter(x=>x==='/guitar/processor.mjs').length,2)
 assert.equal(log.filter(x=>x==='closed').length,2)
}
for(const key of ['power','fail','delay','remote']){
 const {api,calls,log,cable,resume,el}=setup('test',{[key]:true})
 const p=api.start()
 if(key==='delay'){api.stop();resume()}
 await p
 if(key==='remote'){
  assert.equal(cable.busyLive,true);assert.equal(calls[0][1].processorOptions.record,false)
  assert.equal(calls[0][1].processorOptions.settings.band,false)
  api.stop();assert.equal(cable.busyLive,false);assert.ok(log.includes('end'))
 }else assert.equal(calls.length,0)
 if(key==='fail')assert.equal(api.err(),'api')
 if(key==='power')assert.equal(api.err(),'power')
 assert.equal(api.state(),null);assert.ok(!el('instrument').inert)
 count++
}
// Check only export routing. Supply no frames or events. Do not run the stem engine or wave encoder.
const exportTake=vm.runInNewContext('('+take.slice(take.indexOf('export async function exportTake')).replace(/^export /,'')+')',{
 wave:()=>null,stem:async (module,city,events,length,part)=>{assert.equal(module,marker);assert.equal(length,0);return null}
})
for(const mode of ['interface','manual']){
 const names=[]
 await exportTake({source:mode,module:marker,audio:[],events:[],city:3},name=>names.push(name))
 assert.deepEqual(names,mode==='manual'?['Mix','Bass','Gtr2','Drums']:['Mix','DI','Bass','Gtr2','Drums'])
 count++
}
console.log(count,'Live Guitar control and export checks passed with inert doubles. No audio processing.')

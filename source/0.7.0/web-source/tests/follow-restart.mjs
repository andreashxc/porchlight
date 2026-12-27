// SPDX-License-Identifier: GPL-3.0-only
// Run with Node 22+ and a host C compiler. No binary assets, USB or audio device.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createInterface} from 'node:readline'
import {runInNewContext} from 'node:vm'
import {Link} from '../client/connect/protocol.mjs'
import {Stable,good,observe} from '../client/connect/follow.mjs'
import {mixer} from '../client/connect/monitor.mjs'

const dir=fileURLToPath(new URL('.',import.meta.url))
const temp=mkdtempSync(join(tmpdir(),'porch-follow-')),exe=join(temp,'host')
after(()=>rmSync(temp,{recursive:true,force:true}))
execFileSync(process.env.CC||'cc',['-std=gnu11','-O1','-Wno-attributes','-fno-builtin',
 '-I../../firmware','follow-host.c','../../firmware/engine.c','-o',exe],{cwd:dir,stdio:'inherit'})

async function device(t){
 const proc=spawn(exe,[],{stdio:['pipe','pipe','inherit']})
 const replies=createInterface({input:proc.stdout})[Symbol.asyncIterator]()
 t.after(()=>proc.stdin.end())
 async function line(q){
  proc.stdin.write(q+'\n')
  const r=await replies.next()
  assert(!r.done,'native endpoint exited')
  return r.value
 }
 async function host(q='S0'){
  const [on,mute,saved,level,storedLevel,rev,run,epoch,now,stamp,meter]=(await line(q)).split(' ').map(Number)
  return {on,mute,saved,level,storedLevel,rev,run,epoch,now,stamp,meter}
 }
 const port=()=>Object.assign(new EventTarget(),{open(){},close(){}})
 const input=port(),output=port(),ops=[]
 const c=new Link(input,output)
 t.after(()=>c.close())
 output.send=async bytes=>{
  try{
   if(bytes[6]===17)ops.push(bytes[14])
   await c.before?.(bytes)
   const data=Uint8Array.from(Buffer.from(await line('P'+bytes.length+' '+Buffer.from(bytes).toString('hex')),'hex'))
   await c.deliver?.(bytes,data)
   input.dispatchEvent(Object.assign(new Event('midimessage'),{data}))
  }catch(e){c.close();throw e}
 }
 await c.hello()
 await c.verifyPanel()
 await c.send(3,[1])
 c.follows=true
 const lead=(op,epoch=0)=>c.send(17,[1,op,epoch])
 const start=async()=>lead(1,(await lead(0))[2])
 return {c,host,lead,start,ops}
}
function mix(s,active){
 assert.equal(!!s.on,active)
 assert.equal(s.mute,s.saved|Number(active))
 assert.equal(s.level,s.storedLevel)
}

test('285/286 drop just the cue, 900/901 release Follow despite status polling',async t=>{
 const {host,lead,start}=await device(t)
 await host('M4')
 const initial=await host()
 await start()
 let cue
 for(let i=4;i<16;i++){cue=(await lead(i))[1];if(cue>1)break}
 assert.ok(cue>1)
 assert.equal((await host('T285')).on,cue)
 assert.equal((await host('T1')).on,1)
 await lead(0)
 mix(await host('T614'),true)
 const s=await host('T1')
 mix(s,false)
 assert.equal(s.rev,initial.rev)
 assert.equal(s.saved,4)
 await assert.rejects(lead(3),/stop/)
 await start()
 mix(await host(),true)
})

test('renewal at exactly 900 ms, stale heartbeat at 901 ms, explicit restart',async t=>{
 const {host,lead,start}=await device(t)
 await start()
 await host('T900')
 await lead(3)
 mix(await host('T900'),true)
 await host('T1')
 await assert.rejects(lead(3),/stop/)
 mix(await host(),false)
 await start()
 mix(await host(),true)
})

test('repeated END, pre-muted Gtr 1 and a level edit survive restart',async t=>{
 const {host,lead,start}=await device(t)
 await host('M5')
 for(let n=0;n<4;n++){
  await start()
  mix(await host('L'+(30+n)),true)
  await lead(2)
  await lead(2)
  const s=await host()
  mix(s,false)
  assert.equal(s.mute,5)
  assert.equal(s.level,30+n)
 }
})

test('current section supplies the mute mask and level on exit',async t=>{
 const {host,lead,start}=await device(t)
 await host('M6')
 await host('L41')
 await start()
 let s
 for(let i=0;i<8;i++){s=await host('B1');if(s.saved!==6)break}
 assert.notEqual(s.saved,6)
 mix(s,true)
 await lead(2)
 mix(await host(),false)
})

test('PLAY while running keeps Follow, STOP restores the mix',async t=>{
 const {c,start,host}=await device(t)
 await start()
 await c.send(3,[1])
 mix(await host(),true)
 await c.send(3,[0])
 mix(await host(),false)
 await assert.rejects(start(),/stop/)
 await c.send(3,[1])
 await start()
 mix(await host(),true)
})

test('pad, release, HOME, tempo and cut preserve Follow',async t=>{
 const {c,start,host,lead}=await device(t)
 await start()
 await c.press(await c.snapshot(),64+14)
 const s=await c.snapshot()
 assert.ok(s.panel.keys)
 await lead(3)
 await c.lift()
 await host('T5')
 await c.press(await c.snapshot(),6)
 await host('T5')
 await c.turn(await c.snapshot(),0,1)
 await c.gesture(3)
 mix(await host(),true)
})

test('solo, recording, gate, shape, edit, keyboard and abort release Gtr 1',async t=>{
 const {c,start,host,lead}=await device(t)
 await start()
 await c.send(8,[2])
 mix(await host(),false)
 await assert.rejects(start(),/stop/)
 await c.send(8,[0])
 for(const flag of 'RGHEKA'){
  await start()
  await host(flag+'1')
  mix(await host('T1'),false)
  if(flag!=='A')await assert.rejects(start(),/stop/)
  await host(flag+'0')
  await host('T1')
 }
 await start()
 await lead(2)
 mix(await host(),false)
})

test('stale epoch and duplicate START are rejected without extending the lease',async t=>{
 const {start,lead,host}=await device(t)
 const status=await lead(0)
 await host('B1')
 await assert.rejects(lead(1,status[2]),/stop/)
 mix(await host(),false)
 await start()
 await host('T400')
 await assert.rejects(start(),/stop/)
 mix(await host('T501'),false)
})

// Exercise the actual Follow handlers in isolation. Replace the DOM, media devices
// and timer scheduler, keeping Link, the mixer, analyser and firmware code intact.
const src=readFileSync(join(dir,'../client/connect/ui.mjs'),'utf8')
const from=src.indexOf('function leadHome()'),to=src.indexOf(' let label=',from)
assert.ok(from>=0&&to>from&&src.slice(from,to).includes('function monitorControls()'))
const d={kind:'audioinput',deviceId:'test',label:'MiniFuse 2'}
globalThis.document={hidden:false}
globalThis.AudioContext=class{
 state='running'
 sampleRate=44100
 async resume(){}
 async close(){this.state='closed'}
 createAnalyser(){return {getFloatTimeDomainData(a){a.fill(0)}}}
 createChannelSplitter(){return {connect(){},disconnect(){}}}
 createMediaStreamSource(){return this.createChannelSplitter()}
}
const media={
 async enumerateDevices(){return [d]},
 async getUserMedia(){
  const track={readyState:'live',label:d.label,getSettings:()=>({...d,channelCount:2}),stop(){}}
  return {getAudioTracks:()=>[track],getTracks:()=>[track]}
 }
}
async function browser(t){
 const endpoint=await device(t)
 const {c,host}=endpoint
 const elements={},timers=new Map()
 const $=k=>elements[k]??={value:'0',dataset:{},classList:{toggle(){}},setAttribute(k,v){this[k]=v}}
 let id=0,now=0
 const env={link:c,state:await c.snapshot(),root:{hidden:false},devicesDI:[d],document,$,
  job:false,arming:false,probe:null,follow:null,Stable,good,observe,t:x=>x,remember(){},
  message(k,msg){$(k).dataset.notice=msg},performance:{now:()=>now},
  setTimeout(fn){timers.set(++id,fn);return id},clearTimeout(i){timers.delete(i)}}
 // Route loss clears the selected DI in the real UI. Require a new selection.
 env.bus=mixer(()=>env.controls(),key=>{if(key==='di')$('di').value=''},media)
 env.controls=()=>env.monitorControls()
 runInNewContext(src.slice(from,to)+'\n}',env)
 env.controls()
 const click=()=>$('follow').onclick()
 async function refresh(){env.state=await c.snapshot();env.controls()}
 async function tick(ms=95){
  now+=ms
  await host('T'+ms)
  assert.equal(timers.size,1)
  const [n,fn]=timers.entries().next().value
  timers.delete(n)
  await fn()
  await c.tail
 }
 function active(x){
  assert.equal($('follow')['aria-pressed'],String(x))
  assert.equal(timers.size,Number(x))
  assert.equal(!!env.bus.get('di')?.follow,x)
 }
 t.after(()=>env.bus.stop())
 return {...endpoint,click,refresh,tick,active,env,$,delay:ms=>{now+=ms}}
}

test('second click to start across a bar boundary uses one fresh epoch',async t=>{
 const {c,click,host,ops,active}=await browser(t)
 await click()
 active(true)
 await click()
 await c.tail
 active(false)
 ops.length=0
 c.before=async b=>{if(b[6]===17&&b[14]===1){c.before=null;await host('B1')}}
 await click()
 await c.tail
 active(true)
 assert.deepEqual(ops,[0,1,0,1])
 mix(await host(),true)
})

test('refused START with unchanged epoch never sends END or loops',async t=>{
 const {c,click,host,ops,active}=await browser(t)
 c.before=async b=>{if(b[6]===17&&b[14]===1)await host('E1')}
 await click()
 await c.tail
 active(false)
 assert.deepEqual(ops,[0,1,0])
 mix(await host(),false)
})

test('busy status is not permission to take over another active Follow',async t=>{
 const {start,click,ops,active,host,c}=await browser(t)
 await start()
 ops.length=0
 await click()
 await c.tail
 active(false)
 assert.deepEqual(ops,[0])
 mix(await host(),true)
})

test('late sample queued for 180 ms is dropped without terminating Follow',async t=>{
 const {click,active,c,tick,ops,delay,host}=await browser(t)
 await click()
 const original=c.send.bind(c)
 c.send=(cmd,a,valid)=>{
  if(cmd===17&&a[1]===3){delay(180);c.send=original}
  return original(cmd,a,valid)
 }
 await tick()
 active(true)
 await host('T180')
 await tick()
 active(true)
 assert.deepEqual(ops,[0,1,3])
})

test('expired heartbeat releases Gtr 1 and waits for one manual restart',async t=>{
 const {click,active,tick,host,ops}=await browser(t)
 await click()
 await tick(901)
 active(false)
 mix(await host(),false)
 assert.equal(ops.filter(x=>x===1).length,1)
 await click()
 active(true)
 await tick()
 mix(await host(),true)
})

test('cancel while START is in flight and immediately restart',async t=>{
 const {c,click,active,host,ops}=await browser(t)
 let release,entered
 const waiting=new Promise(r=>{entered=r})
 c.deliver=async b=>{
  if(b[6]===17&&b[14]===1){
   c.deliver=null
   await new Promise(r=>{release=r;entered()})
  }
 }
 const pending=click()
 await waiting
 await click()
 const again=click()
 release()
 await Promise.all([pending,again])
 await c.tail
 assert.deepEqual(ops,[0,1,2,0,1])
 active(true)
 mix(await host(),true)
})

test('held key, release, and loss of the input do not lock out restart',async t=>{
 const {c,click,active,host,tick,env,refresh,$}=await browser(t)
 await click()
 await c.press(await c.snapshot(),64+14)
 await refresh()
 await tick()
 active(true)
 await c.lift()
 await host('T5')
 await refresh()
 env.bus.get('di').track.onended()
 await c.tail
 active(false)
 mix(await host(),false)
 assert.equal($('follow').disabled,true)
 $('di').value='0'
 env.controls()
 assert.equal($('follow').disabled,false)
 await click()
 active(true)
})

test('two consecutive bar changes reject START without a third attempt',async t=>{
 const {c,host,click,ops,active}=await browser(t)
 c.before=async b=>{if(b[6]===17&&b[14]===1)await host('B1')}
 await click()
 await c.tail
 active(false)
 assert.deepEqual(ops,[0,1,0,1])
 mix(await host(),false)
})

test('control job does not latch UI past 900 ms or rearm on completion',async t=>{
 const {env,host,click,tick,active,ops,$}=await browser(t)
 await click()
 env.job=true
 await tick(900)
 active(true)
 const token=await env.link.snapshot()
 await tick(1)
 active(false)
 mix(await host(),false)
 await env.link.press(token,14)
 env.job=false
 env.controls()
 assert.equal($('follow').disabled,false)
 assert.deepEqual(ops,[0,1])
 await click()
 active(true)
})

test('Follow never steals a fresh key grant while a control job is pending',async t=>{
 const {c,env,click,tick,active,ops}=await browser(t)
 await click()
 env.job=true
 const snapshot=await c.snapshot()
 await tick()
 await c.press(snapshot,14)
 env.job=false
 await tick()
 active(true)
 assert.deepEqual(ops,[0,1,3])
})

test('status and idle END leave the shared watchdog clock unchanged',async t=>{
 const {lead,host,start}=await device(t)
 await start()
 const {stamp}=await host()
 await host('T250')
 await lead(0)
 assert.equal((await host()).stamp,stamp)
 await lead(2)
 await host('T250')
 await lead(2)
 assert.equal((await host()).stamp,stamp)
})

test('user cancels the retry during a fresh status, no delayed START',async t=>{
 const {c,click,host,active,ops}=await browser(t)
 c.before=async b=>{if(b[6]===17&&b[14]===1)await host('B1')}
 c.deliver=async b=>{if(b[6]===17&&b[14]===0&&ops.length===3)await click()}
 await click()
 await c.tail
 active(false)
 assert.deepEqual(ops,[0,1,0])
 mix(await host(),false)
})

for(const mute of [0,1]){
 test('Gtr 1 attacks after timeout respect original mute='+mute,async t=>{
  const {host,start}=await device(t)
  await host('M'+mute)
  await start()
  await host()
  assert.equal((await host('B1')).meter,0)
  mix(await host('T901'),false)
  const restored=await host('B1')
  assert.equal(restored.saved,mute)
  assert.equal(restored.meter,mute?0:100)
 })
}

test('START rejected while a key is held succeeds after release',async t=>{
 const {c,host,start}=await device(t)
 await c.press(await c.snapshot(),64+14)
 await assert.rejects(start(),/stop/)
 mix(await host(),false)
 await c.lift()
 await host('T5')
 await start()
 mix(await host(),true)
})

test('unsent START older than 175 ms gets one fresh handshake',async t=>{
 const {c,click,ops,delay,active}=await browser(t)
 const original=c.send.bind(c)
 c.send=(cmd,a,valid)=>{
  if(cmd===17&&a[1]===1){delay(180);c.send=original}
  return original(cmd,a,valid)
 }
 await click()
 active(true)
 assert.deepEqual(ops,[0,0,1])
})

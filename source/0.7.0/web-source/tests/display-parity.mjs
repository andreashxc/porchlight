// SPDX-License-Identifier: GPL-3.0-only
// Use only trusted local trees. Executes the two display modules and their view code.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const [base,stage]=process.argv.slice(2)
if (!base||!stage) throw Error('Supply trusted reference and replacement site directories')
const read=(where,path)=>fs.readFileSync(resolve(where,path),'utf8')
globalThis.fetch=async url=>{
 assert.match(url.pathname,/\/connect\/(status.wasm|display.wasm|scenes.bin)$/)
 return new Response(fs.readFileSync(url))
}
const loads=async dir=>{
 const m=await import(pathToFileURL(resolve(dir,'connect/winter.mjs')))
 const display=await m.displayReady;await m.visualReady;assert.ok(display)
 const file=read(dir,'connect/mirror.mjs')
 const code=file.slice(file.indexOf('function renderLCD(s)'),file.indexOf(' const sdk=['))
 const divider=file.match(/const isDivider=.*/)[0]
 const nativePanel={memory:{buffer:new ArrayBuffer(200000)},buffer:()=>0,render:n=>n===2?256:0}
 let px
 const view={lcd:buf=>px=Buffer.from(buf.buffer,buf.byteOffset,buf.byteLength)}
 const render=Function('display','paintMirror','nativePanel','view','screen','ctx',divider+'\n'+code+'\nreturn renderLCD')(display,m.paintMirror,nativePanel,view,()=>{throw Error('unexpected canvas fallback')},{})
 return s=>{px=null;const result=render(s);assert.equal(px?.length,115200);return [px,result]}
}
const [a,b]=await Promise.all([base,stage].map(loads))
let frames=0
for(let city=0;city<32;city++)for(let bank=0;bank<4;bank++)for(const grid of [12,14,16])for(let i=0;i<8;i++){
 const s={city,bank,grid,bpm:55+i*21,bar:i,step:i===0?-1:(i*5)%grid,run:+!!i,record:+(i===2),mute:1<<i,solo:i%4,levels:[0,12,33,45,71,90,100,i],grant:i>=4?1:undefined,panel:i?{next:i===6?(city+1)%32:-1,cut:i===3?bank:-1,gate:i===7}:undefined}
 const [x,p]=a(s),[y,q]=b(s)
 assert.ok(x.equals(y),JSON.stringify(s))
 assert.equal(p,q)
 frames++
}
assert.equal(b({lcd:[5,5]})[1],true)
console.log('LCD parity',frames,'frames, 240x240 RGB565, including grant, gate, queue and meters. Native routing stub OK.')

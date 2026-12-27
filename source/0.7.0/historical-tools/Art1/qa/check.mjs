import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {artwork} from './app/web/dist/connect/scenes.mjs'
const load=f=>fs.readFileSync('./app/web/dist/connect/'+f)
const d=new WebAssembly.Instance(new WebAssembly.Module(load('display.wasm')),{}).exports
const a=artwork(load('scenes.bin').buffer),proc=spawn('./matrix')
let input=Buffer.alloc(0), b=0,step=-1,bank=0,num=0
for await(const buf of proc.stdout){
 input=Buffer.concat([input,buf])
 while(input.length>=38400){
  const grid=b===23?14:b===27?12:16,bpm=55+((b*31+bank*51+step+1)%151)
  const ptr=d.panel(b,bpm,0,step,grid,bank,0,0,0,0,1,0,-1,-1)
  const px=new Uint16Array(d.memory.buffer,ptr,57600)
  a(px,{city:b,bpm,step,grid,bank,grant:0,panel:{gate:0}})
  const screen=Buffer.from(px.buffer,ptr,38400)
  if(!screen.equals(input.subarray(0,38400)))throw Error(JSON.stringify({b,bpm,step,grid,bank,first:screen.findIndex((v,i)=>v!==input[i])}))
  num++;input=input.subarray(38400)
  if(++step===grid){step=-1;if(++bank===4){bank=0;b++}}
 }
}
if(b!==32||input.length)throw Error('partial')
console.log('PASS',num,'C and web header comparisons')

const fs=require('fs'),assert=require('node:assert/strict');
let P,frame,lcd,starve=0;
global.sampleRate=44100;global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{if(m.type==='error')throw Error(m.message);if(m.type==='frame'){frame=m;starve+=m.starved;if(m.lcd)lcd=m.lcd;assert(!m.halted)}}}}}
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
(async()=>{
const p=new P(),post=data=>p.port.onmessage({data}),mhz=+process.argv[3],chip='uc25hq80';
await post({type:'boot',chip,seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz});
assert.equal(typeof p.x.fm1_flash_part,'function');
const output=[[new Float32Array(128),new Float32Array(128)]],buf=[],keep=process.env.CAPTURE;
let started=false;
function run(ms,tag){
 let ss=0,n=0,pk=0,t=0;
 for(let j=0;j<ms*44.1/128;j++){
  p.process([],output);
  const b=new Float32Array(256);
  for(let i=0;i<256;i++){let s=b[i]=output[0][i%2][i>>1];ss+=s*s;n++;pk=Math.max(pk,Math.abs(s));t+=Math.abs(s)>.9999}
  if(keep&&started)buf.push(Buffer.from(b.buffer));
 }
 if(tag){console.log(tag,frame.ms,'RMS',Math.sqrt(ss/n).toFixed(5),'peak',pk.toFixed(4),'clip',t,'miss',frame.short,'starved',starve,'halt',frame.halted);
 if(started)assert(ss>0&&Number.isFinite(ss));
 if(keep&&lcd)fs.writeFileSync(tag+'.raw',Buffer.from(lcd.buffer))}
}
function tap(id){post({type:'key',id,down:1});run(105);post({type:'key',id,down:0});run(95)}
run(1700,'boot');let boot=frame.short;starve=0;started=true;
tap(14);run(3200,'Urbana');
post({type:'enc',enc:6,clicks:3});run(120);tap(14);run(3890,'OakPark');
tap(14+15);tap(14+9);run(2300,'band');
post({type:'enc',enc:0,clicks:24});run(440);tap(14+9);tap(14+25);run(2800,'fast');
tap(2);post({type:'enc',enc:2,clicks:42});run(800);tap(5);post({type:'enc',enc:3,clicks:38});run(2400,'fx');
if(keep)fs.writeFileSync('mix.f32',Buffer.concat(buf));
assert(starve===0&&frame.short===boot);
})().catch(e=>{console.error(e);process.exitCode=1})

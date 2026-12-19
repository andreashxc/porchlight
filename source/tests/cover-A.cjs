// Variant A reserves rows 64..79 for the moving beat.
const fs=require('fs'),assert=require('node:assert/strict');
let P,frame,lcd,starve=0;
global.sampleRate=44100;global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{if(m.type==='error')throw Error(m.message);if(m.type==='frame'){frame=m;starve+=m.starved;if(m.lcd)lcd=m.lcd;assert(!m.halted)}}}}}
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
(async()=>{
const p=new P(),post=data=>p.port.onmessage({data}),mhz=+process.argv[3],chip='uc25hq80';
await post({type:'boot',chip,seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz});
assert.equal(typeof p.x.fm1_flash_part,'function');
const output=[[new Float32Array(128),new Float32Array(128)]],buf=[],keep=process.env.CAPTURE;
let started=false,arm=false,checks=0,changes=0,full=0,last,reference,distinct=new Set;
const hash=x=>require('crypto').createHash('sha256').update(x).digest('hex');
function watch(){
 if(!arm||!lcd)return;
 let x=Buffer.from(lcd.buffer);
 assert.equal(x.length,240*240*2);
 const h=hash(x.subarray(240*52*2,240*64*2));
 checks++;distinct.add(h);
 if(last!==h)changes++;
 if(reference!==h)full++;
 last=h;
}
function shot(name){if(keep)fs.writeFileSync(name+'.raw',Buffer.from(lcd.buffer))}

function run(ms,tag){
 let ss=0,n=0,pk=0,t=0;
 for(let j=0;j<ms*44.1/128;j++){
  p.process([],output);watch();
  const b=new Float32Array(256);
  for(let i=0;i<256;i++){let s=b[i]=output[0][i%2][i>>1];ss+=s*s;n++;pk=Math.max(pk,Math.abs(s));t+=Math.abs(s)>.9999}
  if(keep&&started)buf.push(Buffer.from(b.buffer));
 }
 if(tag){console.log(tag,frame.ms,'RMS',Math.sqrt(ss/n).toFixed(5),'peak',pk.toFixed(4),'clip',t,'miss',frame.short,'starved',starve,'halt',frame.halted);
 if(started)assert(ss>0&&Number.isFinite(ss));
 if(keep&&lcd)fs.writeFileSync(tag+'.raw',Buffer.from(lcd.buffer))}
}
function tap(id){post({type:'key',id,down:1});run(105);post({type:'key',id,down:0});run(95)}

run(1800);const boot=frame.short;starve=0;
post({type:'pot',value:205});run(2500);shot("plain");
reference=last=hash(Buffer.from(lcd.buffer).subarray(240*52*2,240*64*2));arm=true;
const mid=()=>hash(Buffer.from(lcd.buffer).subarray(240*80*2,240*160*2));
const idle=mid(),fullCover=hash(Buffer.from(lcd.buffer).subarray(0,240*64*2));
for(let i=0;i<36;i++){
 post({type:'pot',value:205+(i%2?2:-2)});run(56);
}
assert.equal(fullCover,hash(Buffer.from(lcd.buffer).subarray(0,240*64*2)));let middle=idle===mid();shot("idle");
tap(14);
for(let i=0;i<32;i++){
 post({type:'pot',value:205+(i%2?1:-1)});run(49);
 if(i==14)tap(18);
}
shot("play");
post({type:'pot',value:563});run(480);shot("master");
post({type:'enc',enc:0,clicks:2});run(244);shot("tempo");
tap(14);run(290);shot('after');
console.log('same style: mid stable at rest with jitter',middle,'render blocks',checks,'states',distinct.size,'top transitions',changes,'blocks without cover',full);
if(!process.env.BEFORE){assert(middle);assert.equal(changes,0);assert.equal(full,0);}
post({type:'enc',enc:6,clicks:3});run(120);shot("pending");tap(14);run(3300);shot("oak");
console.log('after style switch: distinct states',distinct.size,'transitions',changes,'new cover',last!==reference,'extra misses',frame.short-boot,'starved',starve);
if(!process.env.BEFORE){assert.equal(distinct.size,2);assert.equal(changes,1);assert.notEqual(last,reference);assert.equal(frame.short,boot);assert.equal(starve,0);}
})().catch(e=>{console.error(e);process.exitCode=1})

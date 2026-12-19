// Private 240 MHz CPU test. Route all input through the standard worklet.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
let plate, P,frame,lcd,seq=[],snap=false,t0=0,raw,frames=0;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const top=()=>hash(lcd.subarray(0,240*64*2));
global.sampleRate=44100;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{
 if(m.type==='error')throw Error(m.message);
 if(m.type!=='frame')return;
 frame=m;assert(!m.halted);if(!m.lcd)return;
 lcd=Buffer.from(m.lcd.buffer);assert.equal(lcd.length,115200);
 if(snap){
  const t=top();if(t!==seq[0][0]){const left=hash(Buffer.concat(Array.from({length:60},(_,j)=>lcd.subarray(480*j,480*j+118)))); plate??=left;assert.equal(left,plate,'unstable label area during turn')}if(!seq.length||seq.at(-1)[0]!==t)seq.push([t,m.ms-t0]);
  assert(!lcd.every(b=>b===0));frames++;
 }
}}}};
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
(async()=>{
 const p=new P(),post=data=>p.port.onmessage({data}),out=[[new Float32Array(128),new Float32Array(128)]];
 await post({type:'boot',chip:'uc25hq80',seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz:240});
 const wait=ms=>{for(let j=0;j<ms*44.1/128;j++)p.process([],out)};
 const enc=(enc,clicks)=>post({type:'enc',enc,clicks}),key=(id,down)=>post({type:'key',id,down}),tap=id=>{key(id,1);wait(90);key(id,0);wait(140)};
 wait(3000);const boot=frame.short,starve=p.x.fm1_starved();
 const shot=id=>{assert.equal(frame.short,boot);assert.equal(p.x.fm1_starved(),starve);fs.writeFileSync(id+'.raw',lcd);};
 tap(4);
 for(let n=0;n<12;n++){
  if(n){enc(6,1);wait(360)}
  enc(3,13);wait(1650);shot('idle'+n);
  enc(3,43);wait(820);shot('focus'+n);
  for(let j=0;j<3;j++){enc(3,-20);wait(295)}wait(1340);shot('reset'+n);
 }
 console.log('PASS 12 ENV screens through encoder at rest and during focus. Extra shorts',frame.short-boot,'starved',p.x.fm1_starved()-starve)
})().catch(e=>{console.error(e);process.exitCode=1})

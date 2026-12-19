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
 const seen=new Set();tap(4);
 const record=process.env.MOVIE?fs.openSync('motion.rgb565','w'):null;
 function run(ms){for(let j=0;j<Math.round(ms/40);j++){wait(40);if(record!==null)fs.writeSync(record,lcd)}}
 for(let n=0;n<12;n++){
  if(n){enc(6,1);wait(360)}
  const h=top();assert(!seen.has(h));seen.add(h);
  shot('cover'+n);
  
  tap(14);run(720);assert.equal(top(),h);
  plate=null;seq=[[h,0]];t0=frame.ms;snap=true;
  enc(3,13);run(240);shot('turn'+n);
  assert.notEqual(top(),h);run(1280);shot('return'+n);assert.equal(top(),h);
  snap=false;
  console.log(n,'changes incl initial',seq.map(x=>x[1]),'cover restored',h.slice(0,12));
  assert(seq.length>=3);assert.equal(seq.at(-1)[0],h);
  assert(seq.slice(1,-1).every(([x,t])=>x!==h && t<=300));
  assert.equal(new Set(seq.slice(1,-1).map(([x])=>x)).size,seq.length-2);
  const delay=seq.at(-1)[1]-seq.at(-2)[1];assert(delay>=1100&&delay<=1350);
  run(400);tap(12);enc(3,-13);wait(1600);assert.equal(top(),h);
 }
 if(record!==null)fs.closeSync(record);
 tap(8);for(let i=1;i<=7;i++){tap(i===7?9:6);shot('page'+i)}
 tap(8);tap(4);tap(14);
 for(let i=0;i<4;i++){enc(2+i,i===3?1:6);wait(200);shot('k'+i)}
 wait(2500);shot('commit');
 console.log('PASS',seen.size,'unique covers',frames,'LCD frames checked. Shorts after boot',frame.short-boot,'starved',p.x.fm1_starved()-starve);
})().catch(e=>{console.error(e);process.exitCode=1})


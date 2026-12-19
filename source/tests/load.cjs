// FM-1 CPU emulator. Exercise a burst of keys over the live sequencer.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.sampleRate=44100;
let P,frame,halt=false,invalid=0,peak=0,lc,note;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{
 if(m.type==='error')throw Error(m.message);
 if(m.type==='frame'){frame=m;halt||=!!m.halted;if(m.lcd)lc=m.lcd}
}}}}
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
(async()=>{
 const p=new P(),post=data=>p.port.onmessage({data}),mhz=+process.argv[3],chip=process.argv[4]||'uc25hq80';
 await post({type:'boot',chip,seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz});
 const out=[[new Float32Array(128),new Float32Array(128)]];
 // Read only our running firmware's DEBUG telemetry record (fm1-base,
// device/main_fm1.c: struct fm1b_dbg). No change to the image under test.
 let at=-1,last=0,times=[],dropped=0,skipped=0;
 function counters(){
   if(at<0)return;
   const v=new Uint32Array(p.x.memory.buffer,at,12);
   assert.equal(v[0],0x44424731);
   if(v[1]!==last){
    if(last)skipped+=v[1]-last-1;
    times.push(v[8]);last=v[1];
   }
 }
 const run=ms=>{for(let j=0;j<ms*44.1/128;j++){
  p.process([],out);counters();
  for(let y of out[0])for(let x of y){
   if(!Number.isFinite(x)||Math.abs(x)>=1)invalid++;
   peak=Math.max(peak,Math.abs(x));
  }
 }};
 function chord(keys,down){for(let id of keys)post({type:'key',id,down});}
 const tap=id=>{chord([id],1);run(93);chord([id],0);run(95)};
 const turn=(enc,clicks)=>{post({type:'enc',enc,clicks});run(130)};
 run(1850);
 const x=p.x,boot=frame.short,initial=x.fm1_starved();
 if(process.env.TIMING){
  const z=Buffer.from(x.memory.buffer);
  const sig=Buffer.from([49,71,66,68]); // little-endian DBG1
  let a=-1;
  while((a=z.indexOf(sig,a+1))>=0){
   if((a&3)||a+48>=z.length)continue;
   const v=new Uint32Array(x.memory.buffer,a,12);
   if(v[1]>80 && v[1]<480 && v[8]<30000 && v[10]==1){
    assert.equal(at,-1);at=a;
    console.log('Porchlight boot telemetry:',Array.from(v));
    last=v[1];dropped=v[5];
   }
  }
  assert(at>=0,'no unambiguous running fm1b_dbg telemetry');
 }
 let ms=x.fm1_ms(),idle=x.fm1_idle_ms();
 function stats(label){
  const t=x.fm1_ms(),s=x.fm1_idle_ms();
  console.log(label,t-ms,'ms','idle-skip',((s-idle)*100/Math.max(1,t-ms)).toFixed(1),'%','peak',peak.toFixed(4),'starved',x.fm1_starved()-initial,'extra shorts',frame.short-boot,'invalid',invalid,'halt',halt);
  if(at>=0){
   const v=new Uint32Array(x.memory.buffer,at,12);
   const b=256e6/44100;
   const pct=x=>(100*x/b).toFixed(1);
   times.sort((a,b)=>a-b);
   console.log(label,'blocks',times.length,'unobserved',skipped,'last half',v[1],
    'median us',times[times.length>>1],'p99 us',times[Math.floor(.99*times.length)],
    'max us',times.at(-1),'max %',pct(times.at(-1)),'peak since boot us',v[2],'additional late',v[5]-dropped);
   assert.equal(v[5],dropped);
   times=[];skipped=0;
  }
  ms=t;idle=s;peak=0;
  if(process.env.CAPTURE&&lc)fs.writeFileSync('stress-'+label+'.raw',Buffer.from(lc.buffer));
 }
 console.log(chip,mhz,'MHz',boot,'shorts on startup',initial,'starved on startup');
 tap(14);run(1850);stats('Urbana');
 turn(6,3);tap(14);run(2100);stats('OakPark');
 turn(0,24);tap(10);run(580);stats('keys');
 const A=[14,18,21,25,28,32],B=[16,20,23,27,30,34];
 for(let k=0;k<6;k++){
  let notes=k%2?B:A;chord(notes,1);run(240);chord(notes,0);run(29);
 }
 stats('six');
 chord(A.concat(B),1);run(860);chord(A.concat(B),0);run(300);stats('twelve');
 tap(2);turn(2,38);tap(2);tap(5);turn(3,36);tap(5);
 // Three pushes of EDIT and FX select POWER (one step back from CLEAN)
 tap(6);tap(6);tap(6);tap(2);stats('power');
 for(let k=0;k<6;k++){
  let notes=k%2?A.slice(0,4):B.slice(0,4);
  chord(notes,1);run(215);chord(notes,0);run(63);
 }
 stats('power4');tap(8);tap(12);run(2400);stats('stop');
 assert(!halt);assert.equal(frame.short,boot);assert.equal(x.fm1_starved(),initial);assert.equal(invalid,0);
})().catch(e=>{console.error(e);process.exitCode=1})

// Variant A reserves rows 64..79 for the moving beat.
// FM-1 CPU emulator. Exercise a burst of keys over the live sequencer.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.sampleRate=44100;
let changes=0,inPlay=false,top,prev;let P,frame,halt=false,invalid=0,peak=0,lc,note;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{
 if(m.type==='error')throw Error(m.message);
 if(m.type==='frame'){frame=m;halt||=!!m.halted;if(m.lcd){lc=m.lcd;let f=Buffer.from(lc.buffer);if(inPlay){assert(f.length===115200 && !f.subarray(0,30720).every(v=>v===0));if(!prev||!prev.equals(f))changes++;prev=Buffer.from(f)}}}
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
 if(true){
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
   assert.equal(v[5],dropped);assert.equal(skipped,0);assert(times.at(-1)<256e6/44100);
   times=[];skipped=0;
  }
  ms=t;idle=s;peak=0;
  if(process.env.CAPTURE&&lc)fs.writeFileSync('stress-'+label+'.raw',Buffer.from(lc.buffer));
 }
 console.log(chip,mhz,'MHz',boot,'shorts on startup',initial,'starved on startup');

 // Dense live chord, FX drive/dark/level and K4 queued track changes while
 // the Oak Park sequencer, LCD and variable master potentiometer are active.
 assert.equal(mhz,240);
 turn(6,3);run(300);tap(14);tap(10);tap(6);tap(6);tap(6);tap(2);
 if(process.env.CAPTURE)fs.writeFileSync('power.raw',Buffer.from(lc.buffer));
 for(let j=0;j<4;j++)tap(6);
 const offset=Number(process.env.OFFSET||0);console.log("offset ms",offset);tap(2);run(250+offset);stats('prepare');
 top=Buffer.from(lc.buffer.slice(0,38400));inPlay=true;
 const start=x.fm1_ms();
 
 for(let k=0;k<16;k++){
  const keys=(k%2?[14,18,21,25,28,32]:[16,20,23,27,30,34]).slice(0,k<8?4:6);
  chord(keys,1);
  const sign=k%4<2?1:-1;
  for(let z=0;z<4;z++){
   post({type:'pot',value:2100+(k%5)*184+z*68});
   for(let enc=2;enc<=5;enc++)post({type:'enc',enc,clicks:enc===5?(z===0?(k%5===4?-1:1):0):enc===4?-2*sign:4*sign});
   run(62);if(z===2&&process.env.CAPTURE)fs.writeFileSync('burst'+k+'.raw',Buffer.from(lc.buffer));
  }
  chord(keys,0);run(42);
  if(k===7||k===15){stats(k===7?'power4+all':'power6+all');}
 }
 console.log('LCD changes',changes,'nonblank dynamic header, ms',x.fm1_ms()-start,'POWER chord rows 16, encoder sets 64, K4 requests 16');
 assert(changes>=15);inPlay=false;run(400);stats('recover');
 assert(!halt);assert.equal(frame.short,boot);assert.equal(x.fm1_starved(),initial);assert.equal(invalid,0);
})().catch(e=>{console.error(e);process.exitCode=1})

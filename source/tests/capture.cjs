const fs=require('node:fs'),assert=require('node:assert/strict');
let P,frame,lcd;global.sampleRate=44100;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{
 if(m.type==='error')throw Error(m.message);
 if(m.type==='frame'){frame=m;if(m.lcd)lcd=m.lcd;assert(!m.halted)}
}}}};
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
(async()=>{
 const p=new P(),post=data=>p.port.onmessage({data}),out=[[new Float32Array(128),new Float32Array(128)]];
 await post({type:'boot',chip:'uc25hq80',seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz:240});
 const wait=ms=>{for(let j=0;j<ms*44.1/128;j++)p.process([],out)};
 const id=+process.argv[3],original=({0:94,3:181,11:161})[id],tempo=+process.argv[4]||original;
 const file=id+'-'+tempo;
 wait(1850);
 if(id){post({type:'enc',enc:6,clicks:id==11?-1:id});wait(390)}
 for(let d=tempo-original;d;){let clicks=Math.min(7,Math.max(-7,d));post({type:'enc',enc:0,clicks});wait(290);d-=clicks;}
 wait(1540);
 const boot=frame.short,starve=p.x.fm1_starved();
 const x=new Float32Array(44100*6*2);
 const fd=fs.openSync(file+'.rgb565','w');let frameIndex=0;post({type:'key',id:14,down:1});let peak=0,q=0;
 for(let i=0;i<x.length;i+=256){
  if(i==256*39)post({type:'key',id:14,down:0});
  p.process([],out);
  if(i+256>=(frameIndex+1)*2940){fs.writeSync(fd,Buffer.from(lcd.buffer));frameIndex++;}
  for(let j=0;j<128&&i+2*j<x.length;j++)for(let c=0;c<2;c++){
   let v=x[i+2*j+c]=out[0][c][j];peak=Math.max(peak,Math.abs(v));q+=v*v;
  }
 }
 console.log(file, 'peak',peak,'rms',Math.sqrt(q/x.length),'shorts',frame.short-boot,'starved',p.x.fm1_starved()-starve);
 assert.equal(frame.short,boot);assert.equal(p.x.fm1_starved(),starve);assert(peak<1&&q>10);
 fs.closeSync(fd);assert.equal(frameIndex,180);fs.writeFileSync(file+'.clip',Buffer.from(x.buffer));
})().catch(e=>{console.error(e);process.exitCode=1})

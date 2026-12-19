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
 wait(1980);const boot=frame.short,starve=p.x.fm1_starved();
 const enc=(enc,clicks)=>{post({type:'enc',enc,clicks});wait(260)},key=(id,down)=>post({type:'key',id,down}),tap=id=>{key(id,1);wait(100);key(id,0);wait(150)};
 const shot=id=>{assert.equal(frame.short,boot);assert.equal(p.x.fm1_starved(),starve);fs.writeFileSync(id+'.raw',Buffer.from(lcd.buffer));};
 shot('easy');tap(14);wait(280);shot('play');tap(3);wait(1310);shot('sel');tap(19);shot('swap');tap(2);enc(5,1);shot('next');wait(2660);shot('applied');tap(2);
 tap(34);shot('solo');tap(34);tap(36);shot('undo');wait(1280);shot('back');tap(39);wait(1240);shot('redo');
 for(const [btn,n] of [[2,'fx'],[4,'env'],[5,'lfo']]){tap(btn);shot(n);enc(2,7);shot(n+'2');tap(btn)}
 tap(7);shot('mix2');tap(7);tap(12);tap(6);shot('studio');tap(8);
 enc(6,3);tap(14);shot('oak');tap(12);enc(6,-4);tap(14);shot('brooklyn');tap(12);enc(6,3);tap(14);shot('champaign');
 console.log('PASS no short blocks after startup or starved audio. See captured LCD frames for labels.');
})().catch(e=>{console.error(e);process.exitCode=1})

// Capture real output from two FM-1 firmware images in separate invocations.
const fs=require('node:fs'),assert=require('node:assert/strict');
let P,frame,lcd,starve=0;
global.sampleRate=44100;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>{
 if(m.type==='error')throw Error(m.message);
 if(m.type==='frame'){frame=m;starve+=m.starved;if(m.lcd)lcd=m.lcd;assert(!m.halted)}
}}}};
global.registerProcessor=(_,p)=>P=p;require(process.env.EMU+'/worklet.js');
const chip='uc25hq80',wasm=fs.readFileSync(process.env.EMU+'/fm1_web.wasm');
const pkg=fs.readFileSync(process.argv[2]);
async function record(name){
 const p=new P(),post=data=>p.port.onmessage({data}),out=[[new Float32Array(128),new Float32Array(128)]];
 frame=lcd=null;
 await post({type:'boot',chip,seq:1,wasm,package:pkg,mhz:240});
 function wait(ms){for(let j=0;j<ms*44.1/128;j++)p.process([],out);}
 wait(1790);
 if(name==='OakPark'){post({type:'enc',enc:6,clicks:3});wait(320);}
 if(name==='Twins'){post({type:'key',id:34,down:1});wait(118);post({type:'key',id:34,down:0});wait(155);}
 if(name==='Lead'){
  const page=()=>{post({type:'key',id:7,down:1});wait(107);post({type:'key',id:7,down:0});wait(114);};
  page();
  for(let k=0;k<4;k++){
   for(let enc=2;enc<=5;enc++)post({type:'enc',enc,clicks:-10});
   wait(91);
  }
  page();
  for(let k=0;k<6;k++){
   for(let enc=3;enc<=5;enc++)post({type:'enc',enc,clicks:-10});
   wait(91);
  }
 }
 if(name==='Twins'){
  post({type:'key',id:10,down:1});wait(110);post({type:'key',id:10,down:0});wait(180);
 }
 wait(1980);
 const boot=frame.short;starve=0;
 const file=fs.openSync(name+'.rgb565','w');
 const seconds=name==="Queue"?8:6;
 const sample=new Float32Array(seconds*44100*2);
 let at=0;
 for(let j=0;j<seconds*30;j++){
  if(name==='Twins'){
   for(const [id,on,off] of [[16,6,15],[16,17,26],[16,28,37],[16,39,48],[19,55,64],[23,66,75],[23,77,86],[23,88,97],[23,99,108],[26,116,125],[23,127,136],[19,138,147],[16,149,158]]){
    if(j===on||j===off)post({type:'key',id,down:j===on});
   }
  }else if(name==='Queue'){
   for(const [id,start] of [[14,6],[3,26],[19,48],[2,71],[2,191],[12,219]]){
    if(j===start||j===start+4)post({type:'key',id,down:j===start});
   }
   if(j===103)post({type:'enc',enc:5,clicks:1});
  }else{
  if(j===6||j===10)post({type:'key',id:14,down:j===6});
  const stop=name==='OakPark'?164:158;
  if(j===stop||j===stop+4)post({type:'key',id:12,down:j===stop});
  }
  while(at<(j+1)*1470){
   p.process([],out);
   for(let z=0;z<128&&at<seconds*44100;z++,at++){
    sample[at*2]=out[0][0][z];sample[at*2+1]=out[0][1][z];
   }
  }
  fs.writeSync(file,Buffer.from(lcd.buffer));
 }
 fs.closeSync(file);
 assert.equal(starve,0);assert.equal(frame.short,boot);
 let power=0,pk=0;
 for(let n of sample){power+=n*n;pk=Math.max(pk,Math.abs(n));}
 assert(pk<1&&power>0);
 console.log(name,'rms',Math.sqrt(power/sample.length).toFixed(4),'peak',pk.toFixed(4),'boot',boot,'dropouts',frame.short-boot,'starved',starve);
 fs.writeFileSync(name+'.f32',Buffer.from(sample.buffer));
}
(async()=>{for(const name of (process.argv[3]?[process.argv[3]]:['Urbana','Twins','OakPark']))await record(name);})().catch(e=>{console.error(e);process.exitCode=1})

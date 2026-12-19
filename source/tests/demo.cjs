// Capture real output from two FM-1 firmware images in separate invocations.
// With no physical inputs attached, emulate light contact noise around 20%.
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
 await post({type:'boot',chip,seq:1,wasm,package:pkg,mhz:360});
 function wait(ms){for(let j=0;j<ms*44.1/128;j++)p.process([],out);}
 wait(1790);
 if(name==='OakPark'){post({type:'enc',enc:6,clicks:3});wait(320);}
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
 if(name==='Held'){
  post({type:'key',id:10,down:1});wait(110);post({type:'key',id:10,down:0});wait(180);
 }
 post({type:'pot',value:205});wait(1980);
 const boot=frame.short;starve=0;
 const file=fs.openSync(name+'.rgb565','w');
 const sample=new Float32Array(6*44100*2);
 let at=0;
 for(let j=0;j<180;j++){
  if(j%4===0)post({type:'pot',value:205+(j%8?1:-1)});
  if(name==='Held'){
   for(const [id,on,off] of [[16,6,54],[23,60,106],[16,112,164],[23,115,164],[30,119,164]]){
    if(j===on||j===off)post({type:'key',id,down:j===on});
   }
  }else{
  if(j===6||j===10)post({type:'key',id:14,down:j===6});
  const stop=name==='OakPark'?164:158;
  if(j===stop||j===stop+4)post({type:'key',id:12,down:j===stop});
  }
  while(at<(j+1)*1470){
   p.process([],out);
   for(let z=0;z<128&&at<6*44100;z++,at++){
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
(async()=>{for(const name of (process.argv[3]?[process.argv[3]]:['Urbana','Lead','OakPark','Held']))await record(name);})().catch(e=>{console.error(e);process.exitCode=1})

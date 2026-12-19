// Variant A reserves rows 64..79 for the moving beat.
// Twelve cold selections without resetting the machine. Same first phrase.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const names=['Urbana','Kansas City','Champaign','Oak Park','Seattle','Austin','Milwaukee','Denver','Westport','Madison','Chicago','Brooklyn'];
global.sampleRate=44100;
let Worklet,lcd,frame;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage(m){
 if(m.type==='error')throw Error(m.message);
 if(m.type==='frame'){assert(!m.halted);frame=m;if(m.lcd)lcd=m.lcd;}
}}}};
global.registerProcessor=(_,p)=>Worklet=p;require(process.env.EMU+'/worklet.js');
(async()=>{
 const p=new Worklet(),post=data=>p.port.onmessage({data});
 await post({type:'boot',chip:'uc25hq80',seq:1,wasm:fs.readFileSync(process.env.EMU+'/fm1_web.wasm'),package:fs.readFileSync(process.argv[2]),mhz:360});
 const out=[[new Float32Array(128),new Float32Array(128)]];
 let power=0,n=0,peak=0,cover,seen=new Set(),audio=[];
 const hash=()=>crypto.createHash('sha256').update(Buffer.from(lcd.buffer,0,240*64*2)).digest('hex');
 function run(ms,check=false){
  for(let j=0;j<ms*44.1/128;j++){
   p.process([],out);
   if(!check)continue;
   if(j%10===0)assert.equal(hash(),cover);
   for(let k=0;k<128;k++)for(let ch of out[0]){
    let s=ch[k];assert(Number.isFinite(s)&&Math.abs(s)<1);
    power+=s*s;n++;peak=Math.max(peak,Math.abs(s));
    if(process.env.CAPTURE)audio.push(s);
   }
  }
 }
 function tap(id){post({type:'key',id,down:1});run(95);post({type:'key',id,down:0});run(100)}
 run(1850);
 const boot=frame.short,initial=p.x.fm1_starved();
 for(let i=0;i<names.length;i++){
  if(i){tap(12);run(100);post({type:'enc',enc:6,clicks:1});run(380)}
  cover=hash();assert(!seen.has(cover));seen.add(cover);
  power=n=peak=0;
  post({type:'key',id:14,down:1});run(103,true);
  post({type:'key',id:14,down:0});run(1640,true);
  const rms=Math.sqrt(power/n);
  assert(rms>.0001);assert.equal(frame.short,boot);assert.equal(p.x.fm1_starved(),initial);
  console.log(names[i],cover.slice(0,10),'RMS',rms.toFixed(4),'peak',peak.toFixed(4),'miss delta',frame.short-boot,'starved',p.x.fm1_starved()-initial);
 }
 if(process.env.CAPTURE)fs.writeFileSync('styles.f32',Buffer.from(new Float32Array(audio).buffer));
 console.log('PASS',seen.size,'unique and stable covers, audio present in all scenes');
})().catch(e=>{console.error(e);process.exitCode=1})

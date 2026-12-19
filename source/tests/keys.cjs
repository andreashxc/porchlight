const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=process.env.EMU,chip="uc25hq80";
const wasm=fs.readFileSync(dir+'/fm1_web.wasm');
let P,frame,lastLCD,starve,miss;global.sampleRate=44100;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage(m){if(m.type==='error')throw Error(m.message);if(m.type==='frame'){frame=m;if(m.lcd)lastLCD=m.lcd;starve+=m.starved;assert(!m.halted)}}}}}
global.registerProcessor=(n,p)=>P=p;require(dir+'/worklet.js');
const newer=fs.readFileSync(process.argv[2]);
function song(raw,slot,copy=0){
 const i=0xc8000+slot*8192+copy*4096;
 assert.equal(raw.readUInt32LE(i),0x30583058);
 const n=raw.readUInt32LE(i+12);assert([2176,2224].includes(n));
 const buf=raw.subarray(i+256,i+256+n);assert.equal(buf[0],80);
 console.log('slot',slot+1,copy?'B':'A','bytes',n,'v',buf[1],'style',buf[2],'bpm',buf[3],'seed',buf[27],'fx',buf[2208]);
 return buf;
}
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function boot(pkg,saved,tag){
 const {packSectors,changedSectors}=await import(dir+'/persistence.js');
 const p=new P(),post=data=>p.port.onmessage({data}),output=[[new Float32Array(128),new Float32Array(128)]];
 starve=miss=0;frame=lastLCD=null;
 await post({type:'boot',seq:1,chip,wasm,package:pkg,mhz:240,sectors:saved});
 const x=p.x;assert.equal(typeof x.fm1_flash_part,'function');assert.equal(x.fm1_flash_len(),1048576);
 const dump=fn=>Buffer.from(new Uint8Array(x.memory.buffer,x[fn](),1048576));
 const base=dump('fm1_flash_base');
 const run=ms=>{let sum=0;for(let i=0;i<ms*44.1/128;i++){p.process([],output);for(let y of output[0][0])sum+=y*y}return sum};
 run(1780);miss=frame.short;starve=0;
 const key=id=>{post({type:'key',id,down:1});run(115);post({type:'key',id,down:0});run(160)};
 const turn=(enc,clicks)=>{post({type:'enc',enc,clicks});run(275)};
 const snap=()=>{run(500);assert(!x.fm1_flash_busy());const raw=dump('fm1_flash'),delta=changedSectors(base,raw);
 console.log(tag,chip,delta.map(s=>s.at.toString(16)), 'miss',miss,'->',frame.short,'starve',starve);
 assert(delta.every(s=>s.at>=0xc8000&&s.at<0xd8000));assert(!frame.halted);assert.equal(frame.short,miss);assert.equal(starve,0);
 return {raw,packed:packSectors(delta)}};
 const save=i=>{key(9);key(14+[0,2,4,6,7,9,11,12][i]);key(9)};
 const load=i=>{key(9);key(14+[0,2,4,6,7,9,11,12][i]);key(12)};
 return {save,load,turn,key,snap,run,base};
}
(async()=>{
 const a=await boot(newer,null,'EASY hardware keys');
 let k=a.key;
 const top=[15,17,19,22,24,27,29,31,34,36,39];
 a.save(0);
 k(3); // SEL -> GTR2
 for(const id of top.slice(0,8))k(id);
 k(top[8]);k(top[8]);a.save(1);
 k(top[9]);a.save(2);
 k(top[10]);a.save(3);
 k(3);k(3);k(top[4]);a.save(4);
 for(const button of [2,4,5]){k(button);a.turn(2,9);k(button);}
 a.save(5);
 const flash=a.snap(),prior=song(flash.raw,0);
 const slots=Array.from({length:6},(_,i)=>song(flash.raw,i));
 const check=(idx,patch)=>{
  const expected=Buffer.from(prior);
  for(const [off,value] of patch)expected[off]=value;
  console.log(idx,'delta',Array.from(slots[idx].keys()).filter(n=>slots[idx][n]!=prior[n]).map(n=>[n,slots[idx][n]]));
  assert(slots[idx].equals(expected),'unexpected bytes in slot '+idx);
 };
 check(1,[[57,7]]);check(2,[[57,6]]);check(3,[[57,7]]);check(4,[[57,7],[59,4]]);
 check(5,[[57,7],[59,4],[2208+3,9],[2176+3,9],[2192+3,35+9]]);
 console.log('PASS: all upper keys, SEL, undo, redo, isolated GTR2 and drums, FX ENV LFO. Unrelated song bytes unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1});

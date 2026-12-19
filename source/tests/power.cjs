const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=process.env.EMU,chip="uc25hq80";
const wasm=fs.readFileSync(dir+'/fm1_web.wasm');
let P,frame,lastLCD,starve,miss;global.sampleRate=44100;
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage(m){if(m.type==='error')throw Error(m.message);if(m.type==='frame'){frame=m;if(m.lcd)lastLCD=m.lcd;starve+=m.starved;assert(!m.halted)}}}}}
global.registerProcessor=(n,p)=>P=p;require(dir+'/worklet.js');
const [old,newer]=process.argv.slice(2).map(p=>fs.readFileSync(p));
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
 await post({type:'boot',seq:1,chip,wasm,package:pkg,mhz:360,sectors:saved});
 const x=p.x;assert.equal(typeof x.fm1_flash_part,'function');assert.equal(x.fm1_flash_len(),1048576);
 const dump=fn=>Buffer.from(new Uint8Array(x.memory.buffer,x[fn](),1048576));
 const base=dump('fm1_flash_base');
 const run=ms=>{let sum=0;for(let i=0;i<ms*44.1/128;i++){p.process([],output);for(let y of output[0][0])sum+=y*y}return sum};
 run(1780);miss=frame.short;starve=0;
 const key=id=>{post({type:'key',id,down:1});run(115);post({type:'key',id,down:0});run(160)};
 const turn=(enc,clicks)=>{post({type:'enc',enc,clicks});run(275)};
 const snap=()=>{run(500);assert(!x.fm1_flash_busy());const raw=dump('fm1_flash'),delta=changedSectors(base,raw);
 console.log(tag,chip,delta.map(s=>s.at.toString(16)), 'miss',miss,'->',frame.short,'starve',starve);
 assert(delta.every(s=>s.at>=0xc8000&&s.at<0xd8000));assert(!frame.halted);
 return {raw,packed:packSectors(delta)}};
 const save=i=>{key(9);key(14+[0,2,4,6,7,9,11,12][i]);key(9)};
 const load=i=>{key(9);key(14+[0,2,4,6,7,9,11,12][i]);key(12)};
 return {save,load,turn,key,snap,run,base};
}
(async()=>{
console.log('emu SHA256',hash(wasm),'old',hash(old),'new',hash(newer));
let a=await boot(old,null,'old save');a.turn(0,7);a.turn(1,9);a.save(0);
const first=a.snap(),original=song(first.raw,0);assert([3,4,5].includes(original[1]));assert.notEqual(original[3],94);a=null;
let b=await boot(newer,first.packed,'upgrade + save');b.load(0);b.key(2);b.turn(2,11);b.key(2);b.save(1);
const second=b.snap(),v5=song(second.raw,1);assert.equal(v5[1],5);assert.equal(v5[3],original[3]);assert.equal(v5[27],original[27]);assert(v5[2208]>0);assert.deepEqual(song(second.raw,0),original);b=null;
let c=await boot(newer,second.packed,'cold reload -> save copy');c.load(1);c.save(2);
const third=c.snap();assert.deepEqual(song(third.raw,2),v5);c.key(12);assert(c.run(1000)>0);c=null;
let d=await boot(old,third.packed,'rollback old slot');d.load(0);d.save(3);
const fourth=d.snap();assert.deepEqual(song(fourth.raw,3),original);assert.deepEqual(song(fourth.raw,1),v5);
console.log('PASS: independent CPU instances, flash deltas only. Format v5, timbre, playback and rollback with retained original slot.');
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})

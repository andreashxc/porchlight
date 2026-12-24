import {outline} from './outline.js?v=067p27';
import {status,initLocale,announcePreset,demoLabel} from './locale.js?v=067s1';
const $=id=>document.getElementById(id);
const view=outline($('stage'));
const power=$('power-switch');
initLocale();
const down=new Uint8Array(41), turns=new Int32Array(8), held=new Map(), startedAt=new Map();
const encId=[0,6,1,2,3,4,5];
let deviceMs=0,serial=0;
let ctx,node,assets,live=false,powered=false,attempt=0,leds=null,pot=280;
let transport=false, wakeTaps=0;
const wakeTimers=new WeakMap();
const stage=$('stage'), hero=stage.parentElement;
const rows=[...document.querySelectorAll('[data-preset]')];
let bank=0, bankQueued=null, requested=null, startBank=null, memory=false, returningHome=false;
let observed=-1;
let paintedPreset=-2, paintedPending=null;
const normalizeBank=n=>((n%25)+25)%25;
const bankDelta=target=>target-((bankQueued??bank)<0?0:(bankQueued??bank));
let divider=0,route=null;
function readDivider(lcd){
 {const d=1;
  const x=d>0?231:5;
  let i=29*240+x;
  if(lcd[i]===65535&&lcd[i+3]===65535&&lcd[i+720]===65535&&lcd[i+723]===65535&&lcd[i-1]!==65535&&lcd[i+4]!==65535)return d;
 }
 return 0;
}
// A named table choice is deliberate. Keep driving the same encoder, including
// a visible pause at the divider. Manual controls always cancel this route.
function navigate(target){
 route={target,after:deviceMs,until:deviceMs+15000};
 paintPresets();continueRoute();
}
function continueRoute(){
 if(!route||deviceMs<route.after||memory)return;
 const {target}=route;
 if(hasLed(13)||deviceMs>route.until){route=startBank=bankQueued=null;return;}
 if(divider){
  // A named selection cancels the divider, then approaches directly.
  turn(1,-1,true);route.after=deviceMs+300;
 }else if(bankQueued!==null){
  route.after=deviceMs+180;
 }else if(bank===target)route=null;
 else{
  const d=bank<0?1:bankDelta(target);
  turn(1,d,true);
  route.after=deviceMs+Math.abs(d)*48+350;
 }
}

// Lab 4 draws these solid RGB565 colours on the sides of the four mixer tiles.
// Read a majority of tiles, including focused tiles, to follow the hardware's
// actual preset after a manual PRESETS turn, an undo, or a saved song load.
const tilePairs=[[10735,42463],[33188,64816],[4777,34583],[27140,62992],[20912,50463],[31209,64916],[31148,62810],[4720,36447],[25156,65101],[31171,64845],[2700,28412],[26983,62709],[24965,64975],[16715,64847],[4586,34557],[26919,62734]];
tilePairs.push(...[[27139, 62991], [2699, 28411], [33187, 64815], [25155, 65100], [26918, 62733], [31147, 62809], [16714, 64846], [20911, 50462], [26982, 62708], [4776, 34582], [31170, 64844], [10734, 42462], [4719, 36446], [4585, 34556], [31208, 64915], [24964, 64974]]);
// DOM order follows the panel. data-preset and artwork stay canonical.
const tileToBank=new Map(rows.flatMap((button,i)=>tilePairs[+button.dataset.preset].map(v=>[v,i])));
function readBank(lcd){
 const ids=[[8,127],[124,127],[8,180],[124,180]].map(([x,y])=>tileToBank.get(lcd[y*240+x]));
 return ids.find(id=>id!==undefined&&ids.filter(x=>x===id).length>=3)??null;
}
const archived={16:'Washington',17:'Annapolis',18:'Arlington',19:'El Paso',21:'Omaha',30:'Kingston',31:'Baltimore'};
for(const [id,name] of Object.entries(archived))for(const v of tilePairs[id])tileToBank.set(v,-2-Number(id));
function paintPresets(){
 if(observed!==(powered?bank:-1)){
  observed=powered?bank:-1;
  $('now-bank').textContent=!powered?'':bank<0?'Archive · '+archived[-2-bank]:(bank+1)+'/25 · '+rows[bank].textContent;
 }
 const shown=powered?(requested??route?.target??bankQueued??bank):-1;
 const waiting=powered&&(requested!==null||route!==null||bankQueued!==null);
 if(shown===paintedPreset&&waiting===paintedPending)return;
 paintedPreset=shown;paintedPending=waiting;
 rows.forEach((button,i)=>{
  button.setAttribute('aria-pressed',String(shown===i));
  button.closest('tr').dataset.preview=shown!==i?'':waiting?'queued':'selected';
 });
}
const deck=view.canvas, reduceDockMotion=matchMedia('(prefers-reduced-motion: reduce)');
let docked=false, dockFrame=0, dockReady=false, dockMotion=null;
function setDock(next){
 // Measure the same live device before and after pinning. Animate only its
 // transform so the LCD, controls and audio instance stay in place.
 const animate=dockReady&&!reduceDockMotion.matches&&typeof deck.animate==='function';
 const before=animate?deck.getBoundingClientRect():null;
 dockMotion?.cancel();dockMotion=null;
 docked=next;stage.classList.toggle('is-docked',next);
 if(!before?.width||!before.height)return;
 const after=deck.getBoundingClientRect();
 if(!after.width||!after.height)return;
 const x=before.left-after.left, y=before.top-after.top;
 dockMotion=deck.animate([
  {transform:`translate(${x}px,${y}px) scale(${before.width/after.width},${before.height/after.height})`},
  {transform:'translate(0,0) scale(1)'}
 ],{duration:190,easing:'cubic-bezier(.2,.72,.25,1)'});
}
reduceDockMotion.addEventListener('change',()=>{if(reduceDockMotion.matches){dockMotion?.cancel();dockMotion=null;}});
function refreshDock(){
 dockFrame=0;
 const bottom=hero.getBoundingClientRect().bottom;
 const trigger=Math.min(235,window.innerHeight*.28);
 const next=docked?bottom<trigger+22:bottom<trigger;
 if(docked!==next)setDock(next);
 dockReady=true;
}
function invalidateDock(){if(!dockFrame)dockFrame=requestAnimationFrame(refreshDock);}
window.addEventListener('scroll',invalidateDock,{passive:true});
window.addEventListener('resize',invalidateDock,{passive:true});
new ResizeObserver(invalidateDock).observe(hero);
invalidateDock();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const send=m=>node?.port.postMessage(m);
const hasLed=i=>(leds?.[i]??0)>.045;
const pointers=new Map();
function render(){view.draw({down,leds,encClicks:turns,pot});}
function setKey(id,on){if(on&&route){route=startBank=null;}if(!live||down[id]===+on)return;down[id]=+on;send({type:'key',id,down:on});render();}
function downKey(id,tag){
 if(!held.has(id)){held.set(id,new Set());startedAt.set(id,performance.now());}
 held.get(id).add(tag);setKey(id,true);
}
function upKey(id,tag){
 const tags=held.get(id);if(!tags?.delete(tag)||tags.size)return;
 held.delete(id);const s=startedAt.get(id);
 const off=()=>{if(startedAt.get(id)===s&&!held.has(id))setKey(id,false);};
 const gap=84-(performance.now()-s);gap>0?setTimeout(off,gap):off();
}
async function tap(id){const tag=Symbol();downKey(id,tag);await wait(105);upKey(id,tag);}
function turn(i,d,automatic=false){
 if(!automatic){route=null;startBank=null;}
 if(!live||!d)return;
 if(i===1&&!memory&&!hasLed(13)){
  const target=divider?(d>0?0:bank):bank<0?(d>0?0:24):normalizeBank((bankQueued??bank)+d);
  const enteringCue=!divider&&d>0&&bank>=0&&(bankQueued??bank)+d>=25;
  bankQueued=enteringCue||target===bank?null:target;
  paintPresets();
 }
 turns[i]+=d;
 send({type:'enc',enc:encId[i],clicks:d});render();
}
function volume(v){
 pot=Math.max(0,Math.min(1023,Math.round(v)));send({type:'pot',value:pot});render();
}
function load(name){return fetch(new URL(name,import.meta.url)).then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer();});}
const loadAssets=()=>assets??=Promise.all([load('fm1_web.wasm'),load('porchlight-0.6.7-lead2.fwsc')]).catch(e=>{assets=null;throw e;});
function deadline(p,ms,name){
 return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error(name)),ms);Promise.resolve(p).then(x=>{clearTimeout(t);resolve(x);},e=>{clearTimeout(t);reject(e);});});
}
function shut(error){
 const parked=demoRun?.session;
 if(parked)demoRun.session=null;
 stopDemo(false);attempt=++serial;powered=false;live=false;transport=false;wakeTaps=0;view.booting(false);held.clear();startedAt.clear();pointers.clear();
 if(node){node.port.onmessage=null;node.onprocessorerror=null;send({type:'cancel-boot'});node.disconnect();node=null;}
 if(ctx&&ctx.state!=='closed'){ctx.onstatechange=null;ctx.close().catch(()=>{});}ctx=null;
 leds=null;down.fill(0);turns.fill(0);view.power(false);view.off();view.fit();render();
 divider=0;route=null;bank=0;bankQueued=requested=startBank=null;memory=returningHome=false;paintPresets();announcePreset();
 $('audio-feedback').hidden=!error;status(error?'blocked':'off');if(error)console.error(error);
 if(parked){if(error)restore(parked);else parked.ctx.close().catch(()=>{});}
}
function boot(){
 window.dispatchEvent(new Event('porch-demo-start'));
 const seq=++serial;attempt=seq;powered=true;wakeTaps=0;view.booting(true);status('starting');$('audio-feedback').hidden=true;
 view.power(true);paintPresets();
 let audio,resumed;
 // This runs synchronously inside a trusted click or keyboard gesture. In a touch
 // WebView pointerdown does not grant user activation for playing audio.
 try {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error('Web Audio not supported');
  audio=ctx=new AC({sampleRate:44100,latencyHint:'interactive'});
  resumed=audio.resume();
  const primer=audio.createBufferSource();
  primer.buffer=audio.createBuffer(1,1,audio.sampleRate);
  primer.connect(audio.destination);primer.start();
  if(!audio.audioWorklet){resumed.catch(()=>{});throw Error('AudioWorklet not supported');}
 }catch(e){shut(e);return;}
 view.play();
 (async()=>{
 try{
  const [bytes]=await Promise.all([deadline(loadAssets(),11000,'Firmware download timed out'),deadline(audio.audioWorklet.addModule(new URL('worklet.js?v=067p8',import.meta.url)),9000,'Audio module unavailable'),deadline(resumed,6500,'Audio activation timed out')]);
  if(seq!==attempt||!powered)return;
  if(audio.state!=='running')throw Error('Audio context not running: '+audio.state);
  node=new AudioWorkletNode(audio,'fm1',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-9;limiter.ratio.value=10;node.connect(limiter).connect(audio.destination);
  await new Promise((resolve,reject)=>{
   let ready=false,bootLCD=null;
   const timer=setTimeout(()=>reject(Error('FM-1 boot timed out')),12000);
   const fail=e=>{clearTimeout(timer);if(seq===attempt)(ready?shut(e):reject(e));};
   const source=node;
   node.onprocessorerror=()=>fail(Error('Audio processor stopped'));
   node.port.onmessage=({data:m})=>{
    if(m.seq!==seq||seq!==attempt||node!==source)return;
    if(m.type==='error'||m.halted){fail(Error(m.message||'FM‑1 halted'));return;}
    if(m.type!=='frame')return;
    deviceMs=m.ms;leds=m.leds;
    if(!ready&&m.lcd&&readBank(m.lcd)!==null){
     bootLCD=m.lcd;
     // Replace the local splash with the first nonblank firmware frame.
     let nonblank=false;for(let i=0;i<m.lcd.length;i+=127)if(m.lcd[i]){nonblank=true;break;}
     if(nonblank){view.lcd(m.lcd);view.booting(false);}
    }
    if(!ready&&m.ms>900&&bootLCD){ready=true;clearTimeout(timer);view.lcd(bootLCD);view.booting(false);resolve();}
    else if(ready&&m.lcd)view.lcd(m.lcd);
    if(ready){
     if(m.lcd){
      // The blue divider shares Urbana's mixer colours. Neither the divider
      // nor a partial LCD transfer on cancellation is a preset change.
      const cue=readDivider(m.lcd);
      const seen=readBank(m.lcd);
      const cancelling=divider&&!cue&&seen===0&&m.lcd[0]===4194;
      const actual=cue||cancelling?bank:seen;
      divider=cue;if(divider)bankQueued=null;
      // In Memory the four mixer tiles disappear.
      memory=actual===null;
      if(actual!==null){bank=actual;if(bankQueued===bank)bankQueued=null;}
     }
     if(transport!==hasLed(12)){
      transport=hasLed(12);
      if(!transport)bankQueued=null;
      status(transport?'playing':'ready');
     }
     if(hasLed(13))bankQueued=null;
     if(live&&requested!==null&&returningHome&&!memory&&!hasLed(6)&&hasLed(10)){
      returningHome=false;
      applyPreset();
     }
     continueRoute();launchIfReady();
     paintPresets();render();
    }
   };
   send({type:'boot',seq,chip:'uc25hq80',mhz:360,uiHz:matchMedia('(pointer:coarse)').matches?15:24,wasm:bytes[0],package:bytes[1]});
  });
  if(seq!==attempt||!powered)return;
  live=true;volume(pot);status('ready');applyPreset();
  audio.onstatechange=()=>{if(seq===attempt&&live&&audio.state!=='running')status('resume');};
 }catch(e){if(seq===attempt)shut(e);}
 })();
}
power.onclick=()=>demoRun?stopDemo(true):powered?shut():boot();
function resumeThen(action){
 if(!live||!ctx)return;
 if(ctx.state==='running'){action();return;}
 const seq=attempt;
 deadline(ctx.resume(),4500,'Audio resume timed out').then(()=>{if(seq!==attempt||!live)return;status(transport?'playing':'ready');action();}).catch(e=>{if(seq===attempt)shut(e);});
}
function launchIfReady(){
 if(route||divider||!live||$('instrument').inert||ctx?.state!=='running'||transport||startBank===null||
    startBank!==bank||bankQueued!==null||memory)return;
 startBank=null;
 tap(12); // Start the arrangement with PLAY. A lower key would replace its lead.
}
function applyPreset(){
 if($('instrument').inert){requested=startBank=null;paintPresets();return;}
 if(requested===null||!live||ctx?.state!=='running')return;
 if(hasLed(13)||(memory&&transport)){
  requested=startBank=null;returningHome=false;announcePreset(true);paintPresets();return;
 }
 if(!transport&&(memory||hasLed(6)||!hasLed(10))){
  // Return to the score controls before starting from the preset table.
  if(!returningHome){returningHome=true;tap(8);}
  return;
 }
 const target=requested;
 requested=null;returningHome=false;
 startBank=transport?null:target;
 navigate(target);
 launchIfReady();paintPresets();
}
for(const button of rows)button.addEventListener('click',()=>{
 stopDemo(false);announcePreset();
 requested=rows.indexOf(button);
 startBank=null;paintPresets();
 if(!powered)boot(); // Web Audio resumes inside this trusted click (iOS).
 else if(live)resumeThen(applyPreset);
});
function wakeFromKey(el){
 if(powered||!el||Number(el.dataset.hit)<100)return;
 el.classList.add('wake');
 clearTimeout(wakeTimers.get(el));
 wakeTimers.set(el,setTimeout(()=>el.classList.remove('wake'),145));
 if(++wakeTaps>=2)boot();
}
deck.addEventListener('click',e=>{
 if(!e.isTrusted||e.button!==0||powered||e.target.closest('button'))return;
 wakeFromKey(e.target.closest('[data-hit]'));
});
deck.addEventListener('pointerdown',e=>{
 if(e.button!==0||!live||e.target.closest('button'))return;
 const hit=view.hit(e.clientX,e.clientY);if(hit<0)return;
 // Pointer capture alone does not suppress native text selection in SVG.
 if(e.pointerType==='mouse')e.preventDefault();
 stopDemo(false);deck.setPointerCapture(e.pointerId);const d={hit,y:e.clientY,tag:Symbol()};pointers.set(e.pointerId,d);
 if(hit>=100&&ctx?.state==='running')downKey(hit-100,d.tag);
});
deck.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 if(p.hit>=100){
  const next=view.hit(e.clientX,e.clientY);
  if(live&&p.hit>=114&&next>=114&&next!==p.hit){upKey(p.hit-100,p.tag);p.hit=next;downKey(p.hit-100,p.tag);}
 }else if(p.hit===7){volume(pot+(p.y-e.clientY)*6);p.y=e.clientY;}
 else{const n=Math.trunc((p.y-e.clientY)/8);if(n&&live){turn(p.hit,n);p.y-=n*8;}}
});
const end=e=>{const d=pointers.get(e.pointerId);if(d?.hit>=100){if(e.type==='pointerup'&&ctx?.state!=='running')resumeThen(()=>tap(d.hit-100));else upKey(d.hit-100,d.tag);}pointers.delete(e.pointerId);};
for(const ev of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(ev,end);
deck.addEventListener('wheel',e=>{
 const hit=view.hit(e.clientX,e.clientY);if(hit<0||hit>7||!live)return;e.preventDefault();stopDemo(false);
 hit===7?volume(pot-28*Math.sign(e.deltaY)):turn(hit,-Math.sign(e.deltaY));
},{passive:false});
deck.addEventListener('keydown',e=>{
 const id=+e.target.closest('[data-hit]')?.dataset.hit;
 if(id>=100&&['Enter',' '].includes(e.key)&&!e.repeat){
  e.preventDefault();stopDemo(false);if(!powered)wakeFromKey(e.target.closest('[data-hit]'));else resumeThen(()=>tap(id-100));
 }else if(id>=0&&id<8&&['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Enter',' '].includes(e.key)){
  e.preventDefault();stopDemo(false);const n=['ArrowDown','ArrowLeft'].includes(e.key)?-1:1;
  resumeThen(()=>id===7?volume(pot+n*35):turn(id,n));
 }
});
window.addEventListener('blur',()=>{pointers.clear();for(const id of held.keys())setKey(id,false);held.clear();startedAt.clear();});
deck.addEventListener('dblclick',e=>{if(!e.target.closest('button')&&view.hit(e.clientX,e.clientY)<0)(powered?view.play():view.fit());});
// Drive the same controls as a player. The LCD and every note come from FM1-EMU.
const demoButton=$('play-demo');
let demoRun=null;
// Keep the manual session suspended while the guided tour runs separately.
function park(run){
 const canvas=deck.querySelector('canvas.screen').getContext('2d');
 const frame=canvas.getImageData(0,0,240,240);
 const session={ctx,node,attempt,deviceMs,transport,leds,pot,bank,divider,memory,turns:turns.slice(),frame,canvas};
 run.session=session;
 ctx.onstatechange=null;ctx.suspend().catch(()=>{if(demoRun===run)stopDemo(true);});
 ctx=node=null;live=powered=transport=memory=false;deviceMs=bank=divider=0;
 leds=null;turns.fill(0);view.off();render();
}
function restore(session){
 // Do not resume audio automatically. A manual gesture resumes this exact
 // context, including changes which were never saved to a browser slot.
 ({ctx,node,attempt,deviceMs,transport,leds,pot,bank,divider,memory}=session);
 powered=live=true;turns.set(session.turns);
 session.canvas.putImageData(session.frame,0,0);
 ctx.onstatechange=()=>{if(ctx===session.ctx&&live&&ctx.state!=='running')status('resume');};
 view.power(true);view.play();paintPresets();render();status('resume');
}

function stopDemo(silence){
 const run=demoRun;if(!run)return;
 demoRun=null;run.abort();
 view.point(null);demoButton.dataset.active='false';demoLabel();
 if(silence||run.session){
  shut();
  if(run.session)restore(run.session);
 }
}
function demoAlive(run){if(demoRun!==run||run.signal.aborted)throw new DOMException('Stopped','AbortError');}
async function rest(run,ms){
 demoAlive(run);
 await new Promise(resolve=>{
  const done=()=>{clearTimeout(t);run.signal.removeEventListener('abort',done);resolve();};
  const t=setTimeout(done,ms);run.signal.addEventListener('abort',done,{once:true});
 });
 demoAlive(run);
}
async function until(run,predicate,ms){
 const deadline=performance.now()+ms;
 while(!predicate()){if(performance.now()>deadline)throw Error('FM-1 demo timed out');await rest(run,45);}
 demoAlive(run);
}
async function gesture(run,hit,act){
 demoAlive(run);view.point(hit);await rest(run,255);view.point(hit,true);act();
 await rest(run,285);view.point(null);
}
async function key(run,id){await gesture(run,100+id,()=>void tap(id));}
async function dial(run,i,delta){await gesture(run,i,()=>turn(i,delta));}
async function cue(run,target){
 if(bank!==target){
  await gesture(run,1,()=>navigate(target));
  await until(run,()=>bank===target&&bankQueued===null,20000);
 }
}
async function perform(run){
 const knownStopped=()=>live&&ctx?.state==='running'&&!transport;
 try{
  await until(run,()=>live&&ctx?.state==='running',24000);
  if(hasLed(13)){announcePreset(true);stopDemo(false);return;}
  if(transport){await key(run,12);await until(run,knownStopped,7000);}
  if(memory||hasLed(6)||!hasLed(10)){
   await key(run,8);await until(run,()=>!memory&&!hasLed(6)&&hasLed(10),7000);
  }
  await cue(run,0);
  await key(run,12);
  await until(run,()=>transport,7000);
  // Follow the emulated clock so throttling cannot compress the next few scenes.
  const t=deviceMs;
  const at=ms=>until(run,()=>((deviceMs-t)>>>0)>=ms,45000);
  await at(6600);await key(run,1); // Urbana B, trumpet on the following bar.
  await at(13700);await cue(run,1); // Kansas City A
  await at(19600);await key(run,3);await key(run,2);await dial(run,2,1);await key(run,2);
  await at(25900);await cue(run,12); // Berwyn, 3/4
  await at(34200);await cue(run,14); // Wicker Park, 7/8
  await at(42100);await cue(run,3); // Oak Park
  await at(48100);await key(run,0); // D, trumpet reply.
  await at(55500);stopDemo(true);
 }catch(e){if(demoRun===run){console.warn(e);stopDemo(true);}}
}
$('play-manual').addEventListener('click',()=>{
 stopDemo(false);
 if(!powered)boot();else if(live)resumeThen(()=>{});
 if(hero.getBoundingClientRect().top < 0)hero.scrollIntoView({block:'start',behavior:'instant'});
});
demoButton.addEventListener('click',()=>{
 if(demoRun){stopDemo(true);return;}
 if(hasLed(13)){announcePreset(true);return;}
 if(pointers.size||held.size||down.some(Boolean)||!canTour()||document.body.classList.contains('mirroring')||
    $('instrument').inert||power.disabled||document.hidden||powered&&(!live||route||bankQueued!==null||requested!==null||startBank!==null))return;
 announcePreset();requested=startBank=null;returningHome=false;
 const run=new AbortController();
 demoRun=run;demoButton.dataset.active='true';demoLabel();
 if(powered)park(run);
 boot();
 if(hero.getBoundingClientRect().top < 0)hero.scrollIntoView({block:'start',behavior:'instant'});
 if(demoRun===run)void perform(run);
});
$('pc-toggle').addEventListener('click',()=>stopDemo(true),true);
window.addEventListener('porch-connect-start',()=>stopDemo(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDemo(true);});
status('off');view.power(false);render();

import {canTour} from './connect/ui.mjs?p26'
import {mount} from './connect/mirror.mjs?src067a'
mount({view,deck,rows,shut})

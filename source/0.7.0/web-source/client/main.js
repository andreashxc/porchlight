import {outline} from './outline.js?v=067p27';
import {status,initLocale,announcePreset,demoLabel} from './locale.js?v=070-067s1';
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
let currentMode=0,meta=0,detail=0,scope=0,viewSignature='',pendingUntil=0;
const ru=()=>$('locale').value==='ru';
const lo=[0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26],hi=[1,3,5,8,10,13,15,17,20,22,25];
let intent=null,guardUntil=0,hover=null,info=0,storeSlot=0;
const tr5=(a,b)=>ru()?a:b;
function watchPlay(){
 const pending=intent;
 setTimeout(()=>{if(pending===intent){intent=null;showPanel()}},4000);
}
function feedback(){
 if(!intent&&startBank===null&&requested===null)return '';
 if(!live)return tr5('Запуск…','Booting…')+' · PLAY';
 if(intent?.want===false)return tr5('Остановка…','Stopping…');
 if(!transport&&(route||startBank!==null||requested!==null))return tr5('Выбор…','Selecting…');
 return intent?tr5('Старт…','Starting…'):'';
}
function pulsePlay(){
 if(intent.sent)return;
 intent.sent=true;guardUntil=performance.now()+330;watchPlay();showPanel();tap(12);
}
function askPlay(){
 if($('instrument').inert||power.disabled)return;
 stopDemo(false);
 if(intent||performance.now()<guardUntil)return;
 if(live&&(memory||armed)){resumeThen(()=>tap(12));return}
 intent={want:!transport};
 if(!powered)boot();
 else if(live)resumeThen(launchIfReady);
 showPanel();
}
const sideName=()=>['','Verse','Chorus','Both'][detail>>10&3];
function mixTarget(){
 const e=currentMode&15,s=currentMode>>4&3;
 return (e===8||e===1||s)&&sideName()?(s?['','FX','ENV','LFO'][s]+' · K3 Level':e===1?'EDIT · K4 Pan':'GLO')+' · '+sideName():'';
}
function homeTarget(){
 const i=meta>>6&7;
 return i>=4&&scope&2048?['Swell','Rim','Keys','LowStr'][i-4]:['Gtr 1','Gtr 2','Bass','Drums','Tpt','Brush','Vibes','Strings'][i];
}
function handHint(){
 const e=currentMode&15,s=currentMode>>4&3,k=currentMode&64,b=currentMode&128;
 const hit=+(hover?.dataset.hit??-1),u=hi.indexOf(hit-114)+1,l=lo.indexOf(hit-114)+1;
 const id=u?'U'+u:l?'L'+l:'';
 const group='ABCD'[scope&3],next=scope>>2&7;
 let a=mixTarget();
 if(memory)a='L1–8 Slot   ·   SAVE   /   PLAY Load   ·   HOME Cancel';
 else if(reviewing())a='PLAY Review   ·   HOME Keep   ·   SAVE   ·   U10 Undo';
 else if(armed||currentMode&512)a=armed?'REC / PLAY · Cancel':'REC · Finish   /   PLAY · Stop';
 else if(a)a+='   ·   '+tr5('повторное нажатие','press again')+'   Verse / Chorus / Both';
 else if(e)a=['','','L1–4 Bar   ·   L9 Verse   ·   L10 Chorus   ·   U1–11 Chord','U1–6 Art   ·   U7 Length   ·   U10 Undo   ·   U11 Redo','L1–16 Step   ·   U1–11 Note','L9 Verse   ·   L10 Chorus   ·   L11 Auto','U1 Pin   ·   U2 Unpin   ·   U3 Seed   ·   U10 Undo   ·   U11 Redo','','','L1–16 Gtr 1 · Riffs   ·   U11 Chords   ·   OCT A–D','K1 Shift   ·   K2 Smart'][e]||'';
 else if(k)a='Keys / '+homeTarget()+'   ·   OCT ± Octave   ·   ARP → Riffs';
 else{
  const act= u?(b?'Band':u<=8?homeTarget()+' · Pattern':[homeTarget()+' · Solo / Unsolo','Undo','Redo'][u-9]):l?'Gtr 1 · Riff · '+tr5('на шаге','on step'):'';
  a=(act|| (b?'U1–11 Band':'U1–8 '+homeTarget()+' · Part   ·   U9 Solo   ·   U10 Undo   ·   U11 Redo')+'   ·   L1–16 Gtr 1 · Riffs')+'   ·   OCT A–D   '+group+(next?' → '+'ABCD'[next-1]+' · Next bar':'')+'   ·   ARP → Keys';
 }
 const tip=(id?id+'   /   ':'')+a;
 if($('hand').textContent!==tip)$('hand').textContent=tip;
}
function jamInfo(show){
 const notes='C C# D D# E F F# G G# A A# B'.split(' '),r=info&15,c=(info>>4)-1,d=c%7;
 const chord=c<0?'':notes[(r+[0,2,4,5,7,9,11][d])%12]+(c>=21?'sus4':c>=14?'add9':c>=7?'7':d===6?'dim':[1,2,5].includes(d)?'m':'');
 const ready=live&&!divider&&(detail&255)>0;
 const queued=scope>>2&7;
 const oct='OCT '+'ABCD'[scope&3]+(queued?' → '+'ABCD'[queued-1]+tr5(' на такте',' next bar'):'');
 show('stored',storeSlot&&live?tr5('Слот '+storeSlot+' сохранён до выключения или перезагрузки страницы','Saved to slot '+storeSlot+' until power off or page reload'):'');
 show('song',ready?[$('current').textContent,(detail&255)+' BPM','Key '+notes[r],chord&&tr5('Аккорд ','Chord ')+chord,oct].filter(Boolean).join('   ·   '):tr5('Выберите песню на FM-1','Choose a song on the FM-1'));
 $('jam-play').disabled=memory||!!armed||!!(currentMode&512)||!!divider;
 show('how-jam',tr5('Играйте третьей гитарой под текущую песню. Подключите гитару к Hi-Z, выберите интерфейс для звука браузера, включите Direct Monitor и подключите наушники. Громкость сначала убавьте. Браузер не записывает гитару.','Play a third guitar over the current song. Plug into Hi-Z, route browser output to the same interface, enable Direct Monitor and use headphones. Start at low volume. No browser capture.'));
 show('how-follow',tr5('PLAY использует текущие партии, темп и аккорды. Для отдельного Follow с тремя грувами откройте Connect → Live Guitar.','PLAY keeps the current parts, tempo and chords. For independent Follow with three grooves open Connect → Live Guitar.'));
}

function context(){
 const edit=currentMode&15,shape=(currentMode>>4)&3,keys=!!(currentMode&64),band=!!(currentMode&128);
 const title=['HOME · '+(keys?'Keys':band?'Band':'Part'),'EDIT · Track','EDIT · Chords','EDIT · Amp','SEQ · Steps','SEQ · Song','SEQ · Gen','SAVE','GLO','SEQ · Riffs','SEL'][edit];
 const name=reviewing()?'Take':armed||currentMode&512?'REC':shape?['','FX','ENV','LFO'][shape]:title;
 const bankName='ABCD'[scope&3],next=(scope>>2)&7;
 const sig=[name,edit,shape,keys,band,meta,scope,detail,transport,armed,powered,live,ru(),divider].join('/');
 if(sig===viewSignature)return;viewSignature=sig;
 const tr=(a,b)=>ru()?a:b,sec=meta&512?'Chorus':'Verse';
 const target=meta&1024?'Chorus':'Verse';
 const map=[];
 const row=(k,a,b)=>map.push([k,tr(a,b)]);
 if(!powered)row('ON','Включите тумблер или нажмите «Играть самому». Затем PLAY запускает песню.','Turn on the switch or choose Play it yourself. Then press PLAY to start the song.');
 const locked=reviewing()||armed||currentMode&512;
 if(reviewing()){
  row('PLAY / STOP · HOME','Прослушать или остановить песню. HOME оставляет запись в песне. REC временно заблокирована.','Listen to the song or stop it. HOME keeps the take in the song. REC is locked during review.');
  row('SAVE · U10','После остановки SAVE открывает слоты. При наличии событий U10 отменяет правку, указанную на экране. Число событий учитывает нажатия до объединения на одном шаге.','When stopped, SAVE opens slots. U10 restores the previous edit shown on the LCD. Events count captured presses before same-step merging.');
 }else if(locked){
  row('REC · PLAY / STOP','В отсчёте любая из этих кнопок отменяет вход. Во время записи REC завершает дубль, PLAY также останавливает воспроизведение.','While armed, either button cancels. While recording, REC ends the take and PLAY also stops the song.');
 }else if(edit===7){
  row('SELECT · L1–8','Выберите слот. Used — занят, Lock — запись запрещена. PLAY загружает сохранённую песню вместо текущих правок.','Choose a slot. Used means occupied. Lock prevents writing. PLAY loads an occupied slot over the current edits.');
  row('SAVE · HOME','SAVE сохраняет песню до выключения или обновления страницы. Проверьте номер слота. Для замены занятого слота подтвердите второй раз. HOME отменяет.','SAVE stores the song in this session. Check the slot number after saving. Press again to replace an occupied slot. HOME cancels.');
  row('U11 × 2','Вернуть заводское состояние текущего пресета. Слоты сохраняются. U10 в Part отменяет возврат.','Revert this preset to its factory state. Slots stay intact. U10 in Part undoes the revert.');
 }else if(divider){
  row('PRESETS','Пауза между последним и первым городом. Поверните снова после паузы или назад.','Pause between the last and first city. Turn again after a pause or go back.');
 }else{
  if(mixTarget())row(mixTarget(), 'Повторите нажатие кнопки раздела для Verse / Chorus / Both. Both меняет обе величины на один и тот же шаг. В паре значений первым идёт Verse.', 'Press the section button again for Verse / Chorus / Both. Both moves both values by the same step. Verse comes first in each pair.');
  if(edit===2){
   row('L9 Verse · L10 Chorus',target+' · '+(1+(scope>>9&3))+' такт. Цель не следует за транспортом.',target+' · Bar '+(1+(scope>>9&3))+'. Playback does not move this target.');
   row('L1–4 · U1–11 · K1–4','Нижний ряд выбирает и озвучивает такт. Верхний назначает аккорд. Ручка меняет свой такт.','Lower keys select and preview a bar. Upper keys assign a chord. Each knob edits its own bar.');
  }else if(edit===1)row('K1–4 · U1 · U2','Дорожка, паттерн, скорость и панорама. U1 меняет доступный тембр, U2 включает и снимает Mute в текущей секции.','Track, pattern, rate and pan. U1 switches supported timbres. U2 toggles mute in the playing section.');
  else if(edit===3)row('K1–4 · U1–6 · U7','Gain, Tone, Palm, Room. Верхние клавиши меняют артикуляцию, U7 — длину петли записи.','Gain, Tone, Palm, Room. Upper keys set articulation and U7 changes the recording loop length.');
  else if(edit===8)row(['Level 1–4','Level 5–8','Pan 1–4','Pan 5–8'][detail>>8&3]+' · '+sideName(),'K1–4 управляют подсвеченной четвёркой. SELECT сохраняет фокус дорожки и Solo.','K1–4 control the highlighted group. SELECT keeps track focus and Solo intact.');
  else if(edit===9)row('K1–4 · L1–16','Режим риффов, свинг, отсчёт и клик. OCT меняет банк.','Riff mode, swing, count-in and click. OCT changes banks.');
  else if(edit===5)row('K1–4 · L9–11','Длина цепочки, позиция, секция и темп. L9 Verse, L10 Chorus, L11 Auto управляют воспроизведением. Аккорды меняются в EDIT → Chords.','Chain length, position, section and tempo. L9 Verse, L10 Chorus and L11 Auto affect playback. Edit harmony in EDIT → Chords.');
  else if(edit===4)row('L1–16 · U1–11','Выберите шаг и назначьте ноту. Для смены дорожки вернитесь в HOME и поверните SELECT.','Choose a step and assign a note. Return HOME and turn SELECT to change the track.');
  else if(edit===6)row('U1 / U2 / U3 · U10 / U11','Закрепить рифф, открепить, сменить зерно. U10 сначала снимает очередь паттернов, иначе отменяет последнюю правку. U11 повторяет её.','Pin, unpin or change seed. U10 cancels queued patterns first, otherwise it undoes the last edit. U11 redoes it.');
  else if(edit===10)row('K1 · K2','Транспонирование и Smart для клавиш.','Transpose and Smart for Keys.');
  else if(shape)row('K3 Level · '+sideName()+' / K4 · '+sec,'Два параметра графика, уровень и паттерн дорожки. Для выбора инструмента поверните SELECT.','Two graph parameters, track level and pattern. Turn SELECT to choose the instrument.');
  else if(keys)row('Keys · '+homeTarget()+' / ARP · OCT ±','Оба ряда играют выбранным инструментом. OCT меняет октаву. Нажмите ARP для возврата к риффам. ALGORITHM транспонирует.','Both rows play the selected instrument. OCT changes octave. ARP returns to riffs. ALGORITHM transposes.');
  else{
   row('HOME · '+(band?'Band':'Part · '+homeTarget()),band?'U1–11 меняют сочетание партий. HOME возвращает Part.':'U1–8 выбирают паттерн дорожки, U9 включает или снимает Solo, U10 и U11 отменяют и повторяют. HOME включает Band.',band?'U1–11 choose an ensemble scene. HOME returns to Part.':'U1–8 set the track pattern. U9 toggles Solo. U10 and U11 undo and redo. HOME switches to Band.');
   row('OCT ± · '+bankName+(next?' → '+'ABCD'[next-1]:''),'L1–16 управляют риффами Gtr 1 независимо от SELECT. OCT меняет банк A–D. Во время игры банк вступает на такте, рифф L1–16 на шаге. ARP открывает Keys.','L1–16 trigger Gtr 1 riffs regardless of SELECT. OCT changes banks A–D. During playback the bank changes at a bar and L1–16 riffs at a step. ARP opens Keys.');
   row('K1–4 · '+sec,'Уровни текущей секции. EDIT → Track → U2 включает или снимает Mute. GLO показывает все восемь дорожек.','Levels affect the playing section. EDIT → Track → U2 toggles mute. GLO shows all eight tracks.');
  }
  if(edit!==10)row('SELECT · '+(edit?'Page':'Track '+(1+(meta>>6&7))),edit?'Листает страницы раздела. HOME возвращает к игре.':'Выбирает инструмент. В FX, ENV и LFO график обновляется вместе с дорожкой.',edit?'Switch section pages. HOME returns to play.':'Choose an instrument. FX, ENV and LFO update with the track.');
  row('REC · SAVE','REC из покоя учитывает отсчёт в SEQ → Riffs (Off — сразу), на ходу ждёт следующего такта. Для сохранения остановите PLAY, затем нажмите SAVE.','REC uses the SEQ → Riffs count-in when stopped (Off starts immediately) or waits for the next bar when running. Stop with PLAY, then press SAVE.');
 }
 $('context').textContent=tr('Управление','Controls')+'  /  '+name;
 $('keymap').replaceChildren(...map.map(([k,v])=>{const d=document.createElement('div'),b=document.createElement('b');b.textContent=k;d.append(b,v);return d}));
 for(const b of document.querySelectorAll('[data-step]'))b.disabled=!live||!!locked||(+b.dataset.rot===1&&memory)||(+b.dataset.rot===0&&edit===10);
}
function reviewing(){return !!(currentMode&1024)}
function showPanel(){
 const tr=(a,b)=>ru()?a:b;
 const show=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 const ack=feedback();
 show('ack',ack||(!powered?'OFF':!live?tr('Запуск…','Starting…'):armed?'REC · Count':currentMode&512?'REC':transport?tr('Играет','Playing'):tr('Остановлено','Stopped')));
 show('machine',ack||(!powered?'OFF':!live?tr('Запуск…','Starting…'):armed?tr('Ожидание REC','Armed'):currentMode&512?'REC · ON':transport?tr('ON · Играет','ON · Playing'):tr('ON · Стоп','ON · Stopped')));
 show('current',!live?'':divider?'— crying —':bank<0?archived[-2-bank]:rows[bank]?.textContent||'');
 const q=requested??route?.target??bankQueued;
 show('queued',powered&&q!=null&&q!==bank?(transport?tr('В очереди · ','Queued · '):tr('Выбор · ','Selecting · '))+(rows[q]?.textContent||''):'');
 context();handHint();jamInfo(show);
}

let paintedPreset=-2, paintedPending=null;
const normalizeBank=n=>((n%25)+25)%25;
const bankDelta=target=>target-((bankQueued??bank)<0?0:(bankQueued??bank));
let armed=false,divider=0,route=null;
function frameState(lcd){
 const i=239*240
 return lcd[i]===0x821&&lcd[i+2]===0x822&&(lcd[i+1]&0xfe00)===4096?lcd[i+1]&511:null
}
function readDivider(lcd){return +(!!(frameState(lcd)&32))}
// A named table choice is deliberate. Keep driving the same encoder, including
// a visible pause at the divider. Manual controls always cancel this route.
function navigate(target){
 route={target,after:deviceMs,until:deviceMs+15000};
 paintPresets();continueRoute();
}
function continueRoute(){
 if(!route||deviceMs<route.after||memory)return;
 const {target}=route;
 if(armed||reviewing()||currentMode&512||deviceMs>route.until){route=startBank=bankQueued=null;return;}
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

function readBank(lcd){
 const m=frameState(lcd)
 if(m===null)return null
 const id=m&31,i=rows.findIndex(button=>+button.dataset.preset===id)
 return i>=0?i:-2-id
}
const archived={16:'Washington',17:'Annapolis',18:'Arlington',19:'El Paso',21:'Omaha',30:'Kingston',31:'Baltimore'};
function paintPresets(){
 showPanel();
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
 const next=window.innerWidth>=1120&&(docked?bottom<trigger+22:bottom<trigger);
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
 if(!transport&&!intent&&live&&!armed&&!reviewing()&&!(currentMode&624)&&[0,9].includes(currentMode&15)&&lo.includes(id-14)){
  intent={want:true,sent:true};watchPlay();showPanel();
 }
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
 if(i<2&&(armed||reviewing()||currentMode&512||i===1&&memory))return;
 if(i===1){
  pendingUntil=deviceMs+Math.abs(d)*50+180;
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
const loadAssets=()=>assets??=Promise.all([load('fm1_web.wasm'),load('porchlight-0.7.0.fwsc')]).catch(e=>{assets=null;throw e;});
function deadline(p,ms,name){
 return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error(name)),ms);Promise.resolve(p).then(x=>{clearTimeout(t);resolve(x);},e=>{clearTimeout(t);reject(e);});});
}
function shut(error){
 intent=null;info=storeSlot=0;guardUntil=0;
 const parked=demoRun?.session;
 if(parked)demoRun.session=null;
 stopDemo(false);attempt=++serial;powered=false;live=false;transport=false;wakeTaps=0;view.booting(false);held.clear();startedAt.clear();pointers.clear();
 if(node){node.port.onmessage=null;node.onprocessorerror=null;send({type:'cancel-boot'});node.disconnect();node=null;}
 if(ctx&&ctx.state!=='closed'){ctx.onstatechange=null;ctx.close().catch(()=>{});}ctx=null;
 leds=null;down.fill(0);turns.fill(0);view.power(false);view.off();view.fit();render();
 currentMode=meta=detail=scope=pendingUntil=0;armed=false;divider=0;route=null;bank=0;bankQueued=requested=startBank=null;memory=returningHome=false;paintPresets();announcePreset();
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
      if(seen!==null){memory=!!(frameState(m.lcd)&64);armed=!!(frameState(m.lcd)&128)}
      if(actual!==null){
       bank=actual;
       const i=239*240;
       if((m.lcd[i+3]&0xf800)===0x1000){
        currentMode=m.lcd[i+3]&2047;meta=m.lcd[i+4]&2047;detail=m.lcd[i+5]&4095;info=m.lcd[i+7]&511;storeSlot=m.lcd[i+4]&2048?1+(m.lcd[i+7]>>9&7):0;scope=m.lcd[i+6]&4095;
        const dest=(meta&63)-1;
        const q=dest<0?-1:rows.findIndex(b=>+b.dataset.preset===dest);
        if(deviceMs>=pendingUntil||bankQueued===bank||bankQueued===q)bankQueued=q>=0?q:null;
       }
      }
     }
     if(transport!==!!(currentMode&256)){
      transport=!!(currentMode&256);
      status(transport?'playing':'ready');
     }
     if(armed||reviewing()||currentMode&512)bankQueued=null;
     if(live&&requested!==null&&returningHome&&!memory){
      returningHome=false;
      applyPreset();
     }
     if(intent&&intent.want===transport)intent=null;
     continueRoute();launchIfReady();
     paintPresets();render();
    }
   };
   send({type:'boot',seq,chip:'uc25hq80',mhz:360,uiHz:matchMedia('(pointer:coarse)').matches?15:24,wasm:bytes[0],package:bytes[1]});
  });
  if(seq!==attempt||!powered)return;
  live=true;volume(pot);status('ready');applyPreset();launchIfReady();showPanel();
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
 if(intent&&!intent.sent&&live&&!route&&requested===null&&startBank===null&&ctx?.state==='running'){
  if(intent.want===transport||memory||armed){intent=null;return}
  pulsePlay();return;
 }
 if(route||divider||!live||$('instrument').inert||ctx?.state!=='running'||transport||startBank===null||
    startBank!==bank||bankQueued!==null||memory)return;
 startBank=null;
 if(!intent)intent={want:true};
 pulsePlay();
}
function applyPreset(){
 if($('instrument').inert){requested=startBank=null;paintPresets();return;}
 if(requested===null||!live||ctx?.state!=='running')return;
 if(armed||reviewing()||currentMode&512||(memory&&transport)){
  requested=startBank=null;returningHome=false;announcePreset(true);paintPresets();return;
 }
 if(!transport&&(memory)){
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
 if(e.button!==0||e.target.closest('button'))return;
 if(+e.target.closest('[data-hit]')?.dataset.hit===112){
  deck.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{hit:112});return;
 }
 if(!live)return;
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
 }else if(p.hit<2){
  if(!p.stepped&&Math.abs(p.y-e.clientY)>=14){p.stepped=true;turn(p.hit,Math.sign(p.y-e.clientY));}
 }else if(p.hit===7){volume(pot+(p.y-e.clientY)*6);p.y=e.clientY;}
 else{const n=Math.trunc((p.y-e.clientY)/8);if(n&&live){turn(p.hit,n);p.y-=n*8;}}
});
const end=e=>{const d=pointers.get(e.pointerId);
 if(d?.hit===112){pointers.delete(e.pointerId);if(e.type==='pointerup')askPlay();return;}
 if(d&&d.hit<2&&!d.stepped&&e.type==='pointerup'&&Math.abs(d.y-e.clientY)<5)resumeThen(()=>turn(d.hit,1));if(d?.hit>=100){if(e.type==='pointerup'&&ctx?.state!=='running')resumeThen(()=>tap(d.hit-100));else upKey(d.hit-100,d.tag);}pointers.delete(e.pointerId);};
for(const ev of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(ev,end);
let wheelAt=-Infinity;
deck.addEventListener('wheel',e=>{
 const hit=view.hit(e.clientX,e.clientY);if(hit<0||hit>7||!live)return;e.preventDefault();stopDemo(false);
 if(hit<2){const last=wheelAt;wheelAt=e.timeStamp;if(wheelAt-last<125)return;}
 hit===7?volume(pot-28*Math.sign(e.deltaY)):turn(hit,-Math.sign(e.deltaY));
},{passive:false});
// Keep native Space on interactive controls. The map and its return
// link may leave focus on a section, a navigation anchor or the body.
document.addEventListener('keydown',e=>{
 if(e.key!==' '||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.isComposing||e.defaultPrevented)return;
 const t=e.target;
 if(t.isContentEditable||!t.matches('body,#instrument,#quick,#github,a.back,#jam-play'))return;
 if(!powered||demoRun||document.hidden||$('instrument').inert||power.disabled||document.body.classList.contains('mirroring'))return;
 if(t.id!=='jam-play'&&(memory||armed||document.querySelector('dialog[open],#pc:not([hidden])')?.getClientRects().length))return;
 if(t===document.body&&(!['','#quick','#instrument'].includes(location.hash)||$('quick').getBoundingClientRect().bottom<0))return;
 e.preventDefault();if(!e.repeat)askPlay();
});
deck.addEventListener('keydown',e=>{
 const id=+e.target.closest('[data-hit]')?.dataset.hit;
 if(id>=100&&['Enter',' '].includes(e.key)){
  e.preventDefault();if(e.repeat)return;if(id===112){askPlay();return}stopDemo(false);if(!powered)wakeFromKey(e.target.closest('[data-hit]'));else resumeThen(()=>tap(id-100));
 }else if(id>=0&&id<8&&['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Enter',' '].includes(e.key)){
  e.preventDefault();if(e.repeat&&(id<2||e.key===' '))return;stopDemo(false);const n=['ArrowDown','ArrowLeft'].includes(e.key)?-1:1;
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
 const session={ctx,node,attempt,deviceMs,transport,leds,pot,bank,divider,memory,currentMode,meta,detail,scope,info,storeSlot,armed,pendingUntil,turns:turns.slice(),frame,canvas};
 run.session=session;
 ctx.onstatechange=null;ctx.suspend().catch(()=>{if(demoRun===run)stopDemo(true);});
 ctx=node=null;live=powered=transport=memory=false;deviceMs=bank=divider=0;
 leds=null;turns.fill(0);view.off();render();
}
function restore(session){
 // Do not resume audio automatically. A manual gesture resumes this exact
 // context, including changes which were never saved to a browser slot.
 ({ctx,node,attempt,deviceMs,transport,leds,pot,bank,divider,memory,currentMode,meta,detail,scope,info,storeSlot,armed,pendingUntil}=session);
 powered=live=true;viewSignature='';turns.set(session.turns);
 session.canvas.putImageData(session.frame,0,0);
 ctx.onstatechange=()=>{if(ctx===session.ctx&&live&&ctx.state!=='running')status('resume');};
 view.power(true);view.play();paintPresets();render();status('resume');
}

function stopDemo(silence){
 const run=demoRun;if(!run)return;
 demoRun=null;run.abort();
 if(run.wiring){
  delete $('jam').dataset.route;
  if(run.openedJam&&!$('jam').hidden)$('join').click();
 }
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
  if(armed||reviewing()||currentMode&512){announcePreset(true);stopDemo(false);return;}
  if(transport){await key(run,12);await until(run,knownStopped,7000);}
  if(memory){
   await key(run,8);await until(run,()=>!memory,7000);
  }
  await cue(run,0);
  await key(run,12);
  await until(run,()=>transport,7000);
  // Follow the emulated clock so throttling cannot compress the next few scenes.
  const t=deviceMs;
  const at=ms=>until(run,()=>((deviceMs-t)>>>0)>=ms,45000);
  // Let's Play. Buttons and knobs in this isolated session go through the same
  // controls as manual input. Never load, record or write a memory slot.
  await at(4700);await key(run,1);                 // Urbana A → B
  await at(8800);await key(run,1);                 // C
  await at(11700);await dial(run,0,1);             // SELECT, Gtr 2
  await at(13600);await key(run,14+lo[2]);         // L3 still targets Gtr 1
  await at(15700);await key(run,14+hi[2]);         // U3, selected track
  await at(17900);await key(run,8);                // HOME, Band
  await at(19400);await key(run,14+hi[2]);         // U3, whole band
  await at(21500);await key(run,10);               // ARP, Keys
  await at(23900);await key(run,10);               // ARP, Riffs
  await at(25800);await key(run,8);                // HOME, Part
  await at(27300);await cue(run,1);                // Kansas City
  await at(31800);await key(run,4);                // ENV
  await at(33200);await dial(run,3,12);            // Rise
  await at(35500);await key(run,8);
  await at(37100);await cue(run,12);               // Berwyn
  await at(42700);await cue(run,14);               // Wicker Park
  await at(48600);await cue(run,3);                // Oak Park
  await at(54400);await key(run,12);
  await until(run,knownStopped,7000);
  await rest(run,900);
  // Show the two signal paths without opening USB or requesting audio input.
  run.wiring=true;run.openedJam=$('jam').hidden;
  if(run.openedJam)$('join').click();
  $('jam').dataset.route='jam';
  if(!$('instrument').inert&&$('jam').getBoundingClientRect().top<0)
   $('join').scrollIntoView({block:'start',behavior:'instant'});
  await rest(run,1300);
  await key(run,12);await until(run,()=>transport,7000);
  await rest(run,6900);
  $('jam').dataset.route='connect';
  await rest(run,3950);
  await key(run,12);await until(run,knownStopped,7000);
  await rest(run,900);stopDemo(true);
 }catch(e){if(demoRun===run){console.warn(e);stopDemo(true);}}
}
$('play-manual').addEventListener('click',()=>{
 stopDemo(false);
 if(!powered)boot();else if(live)resumeThen(()=>{});
 if(hero.getBoundingClientRect().top < 0)hero.scrollIntoView({block:'start',behavior:'instant'});
});
demoButton.addEventListener('click',()=>{
 if(demoRun){stopDemo(true);return;}
 if(armed||reviewing()||currentMode&512){announcePreset(true);return;}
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
document.addEventListener('porchlight:locale',()=>{viewSignature='';showPanel()});
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>resumeThen(()=>turn(+b.dataset.rot,+b.dataset.step));
deck.addEventListener('pointerdown',e=>{if(docked||e.target.closest('.screen'))e.stopImmediatePropagation()},true);
deck.addEventListener('click',e=>{
 if(docked){e.stopImmediatePropagation();$('instrument').scrollIntoView({block:'start'});return;}
 if(e.target.closest('.screen')){e.stopImmediatePropagation();$('quick').focus({preventScroll:true});$('quick').scrollIntoView({block:'start'});}
},true);
for(const ev of ['pointerover','focusin','pointerdown'])deck.addEventListener(ev,e=>{hover=e.target.closest('[data-hit]');handHint()});
for(const ev of ['pointerleave','focusout'])deck.addEventListener(ev,()=>{hover=null;handHint()});
$('join').onclick=()=>{$('jam').hidden=!$('jam').hidden;$('join').setAttribute('aria-expanded',String(!$('jam').hidden));showPanel()};
$('jam-play').onclick=askPlay;
status('off');view.power(false);render();showPanel();

import {canTour} from './connect/ui.mjs?p26'
import {mount} from './connect/mirror.mjs?src067a'
mount({view,deck,rows,shut})

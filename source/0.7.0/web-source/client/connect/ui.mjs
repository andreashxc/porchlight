import {virtualPorts} from './virtual.mjs?p19'
import {eligible} from '../guitar/input.mjs'
import {Stable,good,observe} from './follow.mjs'
let follow=null
import {lease} from './split-client.mjs?p13'
import {keyContext,Link,pair,pack,unpack,equal} from './protocol.mjs?p19'
import {capture,safe} from './audio.mjs?p22'
import {tracker} from './pitch.mjs?p11'
import {mixer,guitarInput} from './monitor.mjs?p19'
import {Editor,voices,voiceMask,names,cities,cityOrder,opt,factory} from './editor.mjs?p26'
import {translate as t} from './lang.mjs?p26'
const $=id=>document.getElementById('pc-'+id)
const root=document.getElementById('pc')
const button=(id,primary=false)=>`<button id="pc-${id}" data-text="${id}" class="${primary?'primary':''}"></button>`
root.innerHTML=`<div id="pc-head" class="pc-row"></div><details id="pc-usb"><summary></summary>
<div class="pc-band"><h2>USB / MIDI</h2><div>
 <div class="pc-row">${button('link',true)}<strong id="pc-info"></strong>
 <div class="pc-row" id="pc-live" hidden>
 <label>Solo <select id="pc-solo"><option value="0" data-text="mix"></option>${opt(names,-1,1)}</select></label></div></div>
 <p id="pc-intro" data-text="intro"></p><p id="pc-detail"></p><output role="status" id="pc-msg"></output>
</div></div>
<div class="pc-band"><h2>USB / Audio</h2><div>
 <div class="pc-row" id="pc-scanRow">${button('scan')}<select id="pc-device" hidden aria-label="FM-1 USB"><option value="" data-text="choose"></option></select></div>
 <p data-text="onPhones"></p>
 <div class="pc-row pc-listen"><button id="pc-fmListen"></button><input type="range" id="pc-fmLevel" min="0" max="50" value="10" aria-label="FM-1"></div>
 <div class="pc-row"><button id="pc-split" hidden></button></div>
 <section id="pc-diBox" hidden><div class="g-title" data-text="gtr"></div>
 <div class="pc-row"><select id="pc-di" aria-label="MiniFuse"><option value="" data-text="choose"></option></select><select id="pc-diCh" aria-label="MiniFuse CH"><option value="0">IN 1</option><option value="1">IN 2</option></select></div>
 <p data-text="noDouble"></p>
 <div class="pc-row pc-listen"><button id="pc-diListen"></button><input type="range" id="pc-diLevel" min="0" max="50" value="10" aria-label="MiniFuse"></div>
 <div class="pc-row" id="pc-follower" hidden><button id="pc-follow" aria-describedby="pc-match" aria-pressed="false"></button><output id="pc-match" role="status" aria-atomic="true"></output></div>
 <div id="pc-tuning" hidden><button id="pc-tune" type="button" aria-pressed="false" aria-controls="pc-reading"></button>
 <div id="pc-reading" hidden><strong id="pc-note" aria-live="polite"></strong><span id="pc-scale" aria-hidden="true"><i id="pc-needle" hidden></i></span><span id="pc-cents"></span></div></div>
 </section>
 <output role="status" id="pc-audio-msg"></output>
 <section id="pc-take"><div class="pc-row">${button('record')}<label id="pc-rawChoice" hidden><input id="pc-raw" type="checkbox"><span data-text="rawOnly"></span></label><output id="pc-clock"></output><span id="pc-splitHint" hidden data-text="pauseSplit"></span></div><div id="pc-waves"></div></section><div class="pc-row" style="margin-top:10px"><button id="pc-meter"></button><meter id="pc-level" hidden min="-60" max="0" value="-60" aria-label="dBFS"></meter><output id="pc-db"></output></div>
 <output id="pc-which" role="status"></output><div id="pc-route" style="overflow-wrap:anywhere"></div><p data-text="tip" hidden id="pc-tip"></p>
</div></div>
</details><details id="pc-project"><summary data-text="project"></summary><div class="pc-band"><h2 data-text="project"></h2><div>
 <div class="pc-row">${button('read',true)}${button('open')}<input type="file" hidden id="pc-file" accept=".plc,.json">
 ${button('save')}${button('write')}</div>
 <div id="pc-history" class="pc-row" hidden style="margin-top:10px">
  <select id="pc-copies" aria-label="Backups"></select>${button('backup')}
 </div>
 <div class="pc-row" style="margin-top:12px"><select id="pc-city" aria-label="Preset">${cityOrder.map((id,i)=>`<option value="${id}">${i+1} · ${cities[id]}</option>`).join('')}</select>${button('new')}</div>
 <output id="pc-work" role="status"></output>
 <div id="pc-review" hidden><p data-text="confirm"></p><div class="pc-row"><strong id="pc-summary"></strong>
 <button id="pc-yes" class="primary" data-text="write"></button><button id="pc-no">×</button></div></div>
 <details id="pc-score" hidden><summary data-text="sequence"></summary><div id="pc-edit" hidden></div></details>
</div></div></details>`
$('scan').dataset.text='findBoth'

const head=$('head')
const dock=document.getElementById('mirror-top')
const trigger=document.createElement('button')
trigger.id='pc-tools';trigger.type='button';trigger.setAttribute('aria-controls','pc')
trigger.innerHTML='<span id="mirror-label"></span>'
const hint=document.createElement('span');hint.id='pc-hint'
const action=document.createElement('button');action.id='pc-finish';action.type='button'
head.append(trigger,hint,action,$('link'),$('intro'),$('msg'))
dock.append(head)
const anchor=dock.parentElement
anchor.after(root)
function align(){
 const deck=document.querySelector('.deck')
 if(!deck||!anchor.isConnected)return
 const bounds=root.parentElement.getBoundingClientRect()
 const r=anchor.getBoundingClientRect()
 if(!r.height)return
 const parking=document.getElementById('connect-parking')
 if(parking&&!parking.contains(anchor))parking.style.setProperty('--tools-y',(r.top-bounds.top)+'px')
 const right=Math.max(0,Math.min(bounds.width-root.offsetWidth,bounds.right-r.right))
 root.style.right=right+'px'
 root.style.top=Math.round(r.bottom-bounds.top+2)+'px'
}
anchor.addEventListener('planechange',position)
document.addEventListener('transitionend',e=>{if(e.target.matches('.model'))position()})
let scheduled=false
function position(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;align()})}}
window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true})
window.addEventListener('load',position);document.fonts.ready.then(position)
queueMicrotask(()=>{
 const model=document.querySelector('.model')
 if(model)new MutationObserver(position).observe(model,{attributes:true,attributeFilter:['style']})
 const observer=new ResizeObserver(position);for(const n of [anchor,document.querySelector('.deck'),document.querySelector('.play-choices'),document.querySelector('header')])if(n)observer.observe(n);position()})
const midiBox=$('live').closest('.pc-band')
root.prepend(midiBox);midiBox.hidden=true
const help=document.getElementById('reset-help')
help.querySelector('summary').dataset.text='helpReset'
root.append(help)
root.tabIndex=-1
const portRow=document.createElement('div')
portRow.id='pc-port'
portRow.className='pc-row'
root.prepend(portRow)
const localBtn=document.createElement('button')
localBtn.id='pc-local';localBtn.type='button'
portRow.append(localBtn)
const named=d=>eligible(d)&&/interface|instrument|guitar|fuse|focusrite|scarlett|irig|audient|volt\s*[124]|steinberg|behringer|motu|evo\s*[48]/i.test(d.label)

function exclusive(d){
 for(const other of root.querySelectorAll(':scope>details'))if(other!==d)other.open=false
 root.scrollTop=0
}
root.addEventListener('toggle',e=>{
 const d=e.target
 if(d.parentElement!==root||d.tagName!=='DETAILS')return
 if(d.open)exclusive(d)
 else if(d===$('project')){cancel();$('score').open=false}
},true)
root.addEventListener('click',e=>{
 const d=e.target.closest('details')
 if(d?.parentElement===root&&e.target.closest('summary')&&!d.open)exclusive(d)
})
$('score').addEventListener('toggle',()=>{
 if($('score').open)root.scrollTop+=$('score').getBoundingClientRect().top-root.getBoundingClientRect().top-8
})

let attempt=null,retry=false
function abortAttempt(reason=''){
 const old=attempt
 if(!old)return
 attempt=null;clearTimeout(old.timer);connectPending=false
 old.port?.close()
 retry=!!reason;message('msg',reason);controls()
}
function drawer(open,focus=false){
 if(!open){
  bus.untune()
  $('score').open=false
  abortAttempt()
  if(!recording)endCapture(false)
  cancel()
 }
 root.hidden=!open
 if(open)root.scrollTop=0
 controls()
 if(focus)(open?(state?root:!$('link').hidden?$('link'):root):state?trigger:$('toggle')).focus({preventScroll:true})
}
trigger.onclick=()=>drawer(root.hidden,true)
action.onclick=()=>recording?recording():stopListening()
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!root.hidden&&!e.defaultPrevented){
  e.preventDefault()
  drawer(false,true)
 }
})
document.addEventListener('pointerdown',e=>{
 if(!root.hidden&&!root.contains(e.target)&&!dock.contains(e.target)&&!$('toggle').contains(e.target)&&!e.target.closest('.locale-control, label[for=locale]'))drawer(false)
},true)
document.addEventListener('focusin',e=>{
 if(!root.hidden&&!root.contains(e.target)&&!dock.contains(e.target)&&e.target!==$('toggle')&&!e.target.closest('.locale-control, label[for=locale]'))drawer(false)
})
const editor=new Editor($('edit'),()=>{if(editor.dirty)message('work','');cancel();controls()})
let link,state,base,job=false,polling=false,connectPending=false,review
let audioEpoch=0
let mixTake=null
function mixInputs(){
 const fm=bus.get('fm'),di=bus.get('di')
 const live=p=>p?.source&&p.track.readyState==='live'&&!p.track.muted&&p.ctx.state==='running'
 return !link?.local&&live(fm)&&fm.gain&&live(di)&&guitarInput(di.d)&&safe(fm.d)&&di.d.deviceId!==fm.d.deviceId&&di.ch===+$('diCh').value?di:null
}
let selected=[],recording,arming=false,started='',unsaved=0
let probe=null
let devicesDI=[],scanNumber=0
const bus=mixer(controls,(key,why)=>{
 if(key==='fm'){recording?.('partial');$('device').value=''}
 else {if(mixTake)recording?.('partial');$('di').value=''}
 message('audio-msg',why)
},navigator.mediaDevices,d=>link?.local?named(d):guitarInput(d))
const split=lease(()=>controls())
$('split').onclick=()=>{
 if(split.active){split.close();return}
 const c=link,path=bus.get('fm')
 const valid=()=>!!(c?.ready&&c===link&&!c.closed&&c.splitCap&&c.supportsKeys&&state?.extra&&!c.busyLive&&!state.record&&path?.gain&&bus.get('fm')===path&&!recording&&!arming&&!document.hidden&&state?.motion?.master===0)
 if(!valid()){message('audio-msg',state?.motion?.master?'zeroFirst':'fullFail');return}
 if(!confirm(t('fullAsk')))return
 if(!valid())return
 const level=$('fmLevel')
 level.value=Math.min(5,+level.value);bus.volume('fm',level.value)
 message('audio-msg','')
 split.start(c,valid,()=>message('audio-msg','fullFail'))
}
let watching=null,raf=0
function readout(value){
 const cents=value?.cents
 const name=value?.note||'—'
 if($('note').textContent!==name)$('note').textContent=name
 $('cents').textContent=value?(cents>0?'+':'')+cents+' ¢':'—'
 $('needle').hidden=!value
 if(value)$('needle').style.left=(50+cents)+'%'
}
function watch(p){
 if(watching===p)return
 watching=p;cancelAnimationFrame(raf);readout(null)
 if(!p)return
 const samples=new Float32Array(p.fftSize),track=tracker(p.fftSize,p.context.sampleRate)
 let last=-100
 function frame(now){
  if(watching!==p)return
  if(now-last>=55){
   last=now;p.getFloatTimeDomainData(samples);readout(track(samples))
  }
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
function tuneControls(blocked){
 const p=bus.get('di'),active=!!p?.analyser,wait=!!p?.pendingTune
 $('tuning').hidden=!$('di').value
 $('tune').disabled=!active&&!wait&&(blocked||!!p&&!p.source)
 $('tune').setAttribute('aria-pressed',String(active))
 $('tune').textContent=t(wait?'cancelListen':active?'tuneStop':'tune')
 $('reading').hidden=!active
 if(wait){$('diListen').disabled=true;$('diListen').textContent=t('listenDI')}
 watch(p?.analyser||null)
}
$('tune').onclick=async()=>{
 const p=bus.get('di')
 if(p?.analyser||p?.pendingTune){bus.untune();return}
 if(!$('di').value||probe||arming||document.hidden||$('usb').inert||root.hidden||$('diBox').hidden||!$('usb').open)return
 if(playingDemo()){message('audio-msg','demoOff');return}
 message('audio-msg','')
 try{await bus.start('di',devicesDI[+$('di').value],+$('diCh').value,false,0,true)}
 catch(e){audioError(e)}
 controls()
}
for(const id of ['usb'])$(id).addEventListener('toggle',()=>{if(!$(id).open)bus.untune()})
const monitors=()=>!!(follow||bus.get('fm')?.gain||bus.get('di')?.gain)
const playingDemo=()=>!document.body.classList.contains('mirroring')&&document.getElementById('power-switch')?.getAttribute('aria-checked')==='true'

const midi=!!navigator.requestMIDIAccess&&isSecureContext
for(const k of ['link','intro','read','write'])$(k).hidden=!midi
const backupKey='porchlight.connect.backup.'+location.pathname+'.'
function backups(){
 const list=$('copies')
 list.replaceChildren()
 try{
  for(const k of Object.keys(localStorage).filter(k=>k.startsWith(backupKey)).sort().reverse()){
   const at=k.slice(backupKey.length,backupKey.length+19).replace('T',' ')
   list.add(new Option(at.slice(0,11)+at.slice(11).replaceAll('-',':')+' UTC',k))
  }
 }catch{}
 $('history').hidden=!list.length
}
backups()
function cancel(){review=null;$('review').hidden=true}
export const available=()=>!bus.active()&&!probe&&!job&&!recording&&!arming&&!connectPending
export const canTour=()=>!link&&available()
export const livePort=()=>link?.ready&&link.liveCap&&available()&&state&&!state.run&&!state.record&&!state.solo?link:null
function controls(){
 root.dispatchEvent(new Event('usbStatus'))
 const ready=!!link?.ready&&!!state
 document.body.classList.toggle('with-connect',!root.hidden||ready)
 $('toggle').dataset.live=!!(ready||recording)
 $('toggle').hidden=ready
 $('toggle').querySelector('.connect-icons').toggleAttribute('hidden',ready||!!recording||!!monitors())
 $('toggle-label').textContent=recording?'FM-1 · REC':t('connectMine')
 for(const el of [trigger,$('toggle')])el.setAttribute('aria-expanded',String(!root.hidden))
 trigger.hidden=!ready
 trigger.title=t('tools');if(ready)trigger.setAttribute('aria-label',t(link.local?'virtual':state.panel?'full':'mode')+' · '+t('tools'))
 action.hidden=!recording||!root.hidden&&$('usb').open;action.textContent=t('end')
 midiBox.hidden=!ready
 dock.hidden=!ready&&!recording;position()
 const parent=portRow
 if($('link').parentNode!==parent){parent.prepend($('link'));parent.append($('intro'),$('msg'))}
 root.classList.toggle('local-only',!!link?.local)
 localBtn.textContent=t('gtr')
 localBtn.hidden=ready||connectPending||!!recording||arming||!!probe||bus.active()||!window.AudioWorkletNode
 localBtn.disabled=job||$('usb').inert
 $('project').hidden=!!link?.local
 portRow.hidden=false
 $('score').hidden=!editor.song
 $('intro').hidden=true
 $('live').hidden=!ready
 $('link').hidden=!ready&&!midi||(!ready&&root.hidden)
 $('link').disabled=!connectPending&&(job||!!recording||arming||!midi&&!ready)
 $('link').textContent=link?.local?t('localExit'):!ready&&!connectPending&&!retry?'FM-1':t(connectPending?'cancelMidi':ready?'unlink':'retry')
 if(!ready)hint.hidden=true
 $('read').disabled=!ready||job||!!state?.run||!!state?.record||![9,10,11].includes(state?.schema)
 $('solo').disabled=job||!!state?.record||!!recording||arming
 $('open').disabled=job;$('new').disabled=job||$('city').selectedIndex<0
 $('save').disabled=!editor.song||job
 $('backup').disabled=job
 const mismatch=ready&&editor.song?.[1]===11&&!link.pins
 if(mismatch)message('work','pinMismatch')
 else if($('work').dataset.notice==='pinMismatch')message('work','')
 $('write').disabled=mismatch||$('read').disabled||!base||!editor.song||!!recording||arming||equal(base,editor.song)
 $('edit').inert=job
 $('record').disabled=arming||(!recording&&(!$('device').value||job||connectPending))
 const pair=mixInputs()
 if(mixTake&&pair!==mixTake)recording?.('partial')
 $('rawChoice').hidden=!pair||!!recording||arming||split.active
 $('raw').disabled=$('rawChoice').hidden
 $('record').textContent=t(recording?'end':pair&&!$('raw').checked&&!split.active?'mixWav':'fmOnly')
 $('record').classList.toggle('primary',!!recording)
 $('device').disabled=$('scan').disabled=arming||!!recording||!!probe
 if(!probe?.tick)$('meter').textContent=t(probe?'meterStop':'meter')
 $('meter').disabled=arming||!!recording||job||connectPending
 if(probe)$('record').disabled=true
 monitorControls()
 $('toggle').setAttribute('aria-label',$('toggle-label').textContent)
 $('tip').hidden=!probe?.stream
 $('route').textContent=probe?.stream?[t('route'),probe.input||t('anonymous'),...probe.format].join(' · '):''
}
function message(id,key){if(id==='msg'&&state&&root.hidden&&key&&key!=='…'){root.hidden=false;position()}$(id).dataset.notice=key||'';$(id).textContent=key?t(key):''}
function error(id,e){message(id,e.name==='NotAllowedError'||e.name==='SecurityError'?'denied':e.name==='Error'?e.message:'ports')}
function translate(){
 for(const e of document.querySelectorAll('#mirror-top [data-text],#pc [data-text],#reset-help [data-text]'))e.textContent=t(e.dataset.text)
 for(const el of document.querySelectorAll('#mirror-top [data-notice], #pc [data-notice]'))el.textContent=el.dataset.notice?t(el.dataset.notice):''
 if(!midi&&!link?.local)message('msg','api')
 $('city').setAttribute('aria-label',t('presetLabel'))
 $('copies').setAttribute('aria-label',t('backupLabel'))
 $('no').setAttribute('aria-label',t('cancelMidi'))
 editor.draw();controls()
}
translate()
$('toggle').onclick=()=>{
 const opening=root.hidden
 drawer(opening,true)
 if(opening&&!link&&!attempt&&available())scan(true)
}
document.addEventListener('porchlight:locale',translate)
let onPanel=()=>{}
export function subscribe(fn){onPanel=fn}
function reset(why){
 endFollow()
 onPanel(null,why)
 endCapture()
 if($('work').dataset.notice==='ok')message('work','')
 const local=link?.local;link=null;state=null;base=null;cancel();if(local)populate([])
 if(why&&!local)retry=true
 $('info').textContent=$('detail').textContent=''
 message('msg',why||(!midi?'api':''));controls()
}
async function refresh(c){
 const s=await c.snapshot()
 if(c!==link)return
 if(s.extra&&c.supportsKeys&&c.splitCap===undefined){
  // Status only, once per verified extended session. Older panels return format.
  await c.checkSplit()
  if(c.splitCap&&c===link){
   try{const a=await c.send(17,[1,0,0]);c.follows=good(a);if(c.follows)c.lcd5=true}
   catch(e){if(e.message!=='format')throw e}
  }
  if(c!==link)return
 }
 show(s)
}
function show(s){
 if(link.local)s.local=true
 state=s
 onPanel(s)
 const names=voices(s.tones)
 names.forEach((x,i)=>{$('solo').options[i+1].textContent=x})
 $('info').textContent=link.version.match(/^\d+\.\d+\.\d+/)?.[0]||''
 $('detail').textContent=s.levels.map((v,i)=>names[i]+' '+(s.mute&(1<<i)?'×':v)).join('   /   ')
 if(document.activeElement!==$('solo'))$('solo').value=s.solo?Math.log2(s.solo)+1:0
 if(s.run||s.record)cancel()
 if(![9,10,11].includes(s.schema))message('msg','schema')
 else if($('msg').dataset.notice==='schema')message('msg','')
 controls()
}
$('link').onclick=()=>connect(false)
localBtn.onclick=()=>connect(true)
async function connect(local){
 if(local&&(!available()||link||document.hidden||root.hidden||$('usb').inert))return
 if(attempt){abortAttempt();return}
 if(job||$('usb').inert)return
 if(link){split.close();link.close();drawer(false,true);return}
 const demoOn=()=>document.getElementById('power-switch')?.getAttribute('aria-checked')==='true'
 const consent=demoOn()
 if(consent&&!confirm(t('endDemo')))return
 if(consent)window.dispatchEvent(new Event('porch-connect-start'))
 const mine=attempt={}
 const phase=(key,ms)=>{
  if(attempt!==mine)return
  clearTimeout(mine.timer)
  mine.timer=setTimeout(()=>{if(attempt===mine)abortAttempt('midiLate')},ms)
  message('msg',key);controls()
 }
 connectPending=true;retry=false;phase(local?'gtr':'midiWait',20000)
 try{
  const access=local?null:await navigator.requestMIDIAccess({sysex:true})
  if(attempt!==mine)return
  if(root.hidden||document.hidden){abortAttempt();return}
  if(!local&&!access.sysexEnabled)throw Error('denied')
  phase(local?'virtual':'portWait',local?16000:6000)
  const ports=local?await virtualPorts(mine):pair(access)
  if(attempt!==mine||document.hidden||root.hidden){if(local)ports[0].close();return}
  const c=mine.port=new Link(...ports,why=>{
   if(link===c)reset(why)
   else if(attempt===mine&&why)abortAttempt(why)
  })
  c.local=local; c.requireLCD=!local
  let s=await c.hello(()=>phase(local?'virtual':'checkWait',6500))
  if(!local||c.rc8)s=await c.verifyPanel()
  else if(c.pins)s=await c.detectPanel()
  c.extended=true
  if(attempt!==mine||c.closed)return
  if(!consent&&demoOn()&&!confirm(t('endDemo'))){abortAttempt();return}
  clearTimeout(mine.timer);attempt=null;connectPending=false
  link=c;message('msg','');show(s)
  $('usb').open=true
  drawer(true,true)
  if(!bus.active()&&!probe)scan(true)
 }catch(e){
  if(attempt===mine){mine.port?.close();retry=!local;error('msg',e)}
 }finally{
  if(attempt===mine){clearTimeout(mine.timer);attempt=null;connectPending=false;controls()}
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)abortAttempt()})
window.addEventListener('pagehide',()=>abortAttempt())
let prevPoll=0
setInterval(async()=>{
 if(polling||job||!link?.ready||connectPending)return
 if(link.busyLive)return
 if(performance.now()-prevPoll<(link.panel&&state?.run?115:270))return
 prevPoll=performance.now()
 polling=true
 const active=link
 try{await refresh(active)}catch(e){if(link===active)active.close('lost')}finally{polling=false}
},65)
async function run(fn,id='work'){
 if(job)return
 job=true;controls();message(id,'…')
 try{const msg=await fn();message(id,msg)}
 catch(e){error(id,e)}
 finally{job=false;controls()}
}
// The screen supplies the initial context. A new snapshot must agree before sending.
// Do not queue gestures, replay timeouts or locally predict a successful edit.
export function turnContext(s){
 if(!s?.grant)return ''
 return [s.run,s.city,s.bank,s.schema,s.revision,s.bar>=4,s.motion.mode,s.motion.alg,s.bpm,
  ...s.levels,s.panel.next,s.panel.cut,s.panel.gate].join('/')
}
function matches(s,r,i,d){
 if(!r.grant||!r.motion||s.run!==r.run||r.panel.busy||s.motion.mode!==r.motion.mode||r.moved)return false
 if(i===2){
  const index=cityOrder.indexOf(s.panel.next<0?s.city:s.panel.next)
  if(s.panel.gate&&d<0)return !r.panel.gate&&s.city===r.city
  if(!s.panel.gate&&d>0&&index===24)
   return r.panel.next===-1&&r.city===s.city&&r.panel.gate===+(s.city!==0||s.panel.next<0)
  const target=cityOrder[s.panel.gate?0:index<0?(d>0?0:24):(index+d+25)%25]
  return !r.panel.gate&&(r.panel.next>=0?r.panel.next:r.city)===target
 }
 if(s.city!==r.city||s.bank!==r.bank||r.panel.gate||r.panel.next>=0||r.panel.cut>=0)return false
 const expected=changed=>r.revision===((s.revision+Number(changed))&16383)
 if(i===0)return r.bpm===Math.max(55,Math.min(205,s.bpm+d))&&expected(r.bpm!==s.bpm)
 if(i===1)return expected(true)&&r.motion.alg===1+((s.motion.alg-1+d+256)%256)
 const ch=4*s.motion.mode+i-3
 return expected(r.levels[ch]!==s.levels[ch])&&(r.bar>=4)===(s.bar>=4)&&r.levels[ch]===Math.max(0,Math.min(100,s.levels[ch]+2*d))
}

export async function turn(i,d,context){
 if(!context||job||!link?.ready||!link.remote||connectPending||document.hidden||$('usb').inert||link.busyLive)return
 const c=link
 job=true;controls();message('msg','')
 try{
  const s=await c.snapshot()
  if(link!==c)return
  show(s)
  if(s.moved||context!==turnContext(s)||document.hidden||c.busyLive||$('usb').inert)throw Error('staleTurn')
  await c.turn(s,i,d)
  const r=await c.snapshot()
  if(link!==c)return
  const ok=matches(s,r,i,d)
  if(ok)r.confirmed={i,d}
  show(r)
  if(!ok)message('msg','verifyTurn')
 }catch(e){
  if(link===c){
   if(['format','version'].includes(e.message)){c.close('version');return}
   message('msg','staleTurn')
   try{await refresh(c)}catch{c.close('lost')}
  }
 }finally{job=false;controls()}
}
export function gesture(action){
 if(!state||job||!link?.ready||connectPending||document.hidden||$('usb').inert||state.record)return
 if(action===-1){control(3,state.run?0:1);return}
 if(!state.panel||state.panel.busy||(state.panel.gate&&action>1))return
 const c=link
 run(async()=>{await c.gesture(action);await refresh(c)},'msg')
}
function control(cmd,arg){
 run(async()=>{const c=link;await c.send(cmd,[arg]);await refresh(c)},'msg')
}
$('solo').onchange=()=>control(8,+$('solo').value)
$('city').onchange=controls
function replace(){return !editor.dirty||confirm(t('discard'))}
$('read').onclick=()=>{
 if(!replace())return
 run(async()=>{
  const c=link,b=await c.read()
  if(c!==link)throw Error('lost')
  base=b;editor.load(b);$('city').value=b[2]
 })
}
$('new').onclick=()=>{
 if($('city').selectedIndex>=0&&replace())run(async()=>{editor.load(await factory(+$('city').value),true)})
}
$('open').onclick=()=>$('file').click()
$('file').onchange=()=>{
 const f=$('file').files[0];$('file').value=''
 if(f&&replace())run(async()=>{
  if(f.size>24000)throw Error('format')
  const song=unpack(await f.text());editor.load(song,true);$('city').value=song[2]
 })
}
function stamp(){return new Date().toISOString().replace(/[:.]/g,'-')}
function download(blob,name,container){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.textContent=name
 if(container){
  unsaved++
  a.onclick=()=>{if(!a.dataset.saved){a.dataset.saved='1';unsaved--}}
  container.prepend(a)
 }else{
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
}
function file(b,prefix){
 download(new Blob([pack(b)],{type:'application/json'}),prefix+'-'+cities[b[2]]+'-'+stamp()+'.plc')
}
$('save').onclick=()=>{file(editor.song,'Porchlight');editor.dirty=false;editor.draw()}
$('backup').onclick=()=>{try{file(unpack(localStorage.getItem($('copies').value)),'Backup')}catch{message('work','storage')}}
$('write').onclick=()=>{
 review=editor.song.slice();$('review').hidden=false
 $('summary').textContent=[base,review].map(b=>cities[b[2]]+' '+('ABCD'[b[29]])+' · '+b[3]+' BPM · v'+b[1]).join(' → ')
 if(review.slice(120,128).some((v,j)=>v!==base[120+j]))$('summary').textContent+=' · Δ '+t('pin')
 const oldNames=voices(voiceMask(base))
 const timbres=voices(voiceMask(review)).flatMap((v,i)=>v===oldNames[i]?[]:[oldNames[i]+' → '+v])
 if(timbres.length)$('summary').textContent+=' · '+timbres.join(', ')
 const tracks=voices(voiceMask(review)).filter((_,i)=>review.some((x,j)=>j>=128&&j<2176&&(((j-128)>>5)%8===i)&&x!==base[j]))
 $('summary').textContent+=' · Δ '+review.reduce((n,x,j)=>n+(x!==base[j]),0)+' B'+(tracks.length?' · '+tracks.join(', '):'')
 $('no').focus()
}
$('no').onclick=cancel
$('yes').onclick=()=>{
 if(!review||$('write').disabled||!equal(review,editor.song))return cancel()
 const c=link,before=base,draft=review
 cancel()
 run(async()=>{
  await c.write(before,draft,()=>{
   const k=backupKey+stamp()
   try{
    localStorage.setItem(k,pack(before))
    if(!equal(unpack(localStorage.getItem(k)),before))throw Error()
    backups()
   }catch{throw Error('storage')}
  })
  if(c!==link)throw Error('verify')
  base=draft;editor.load(draft);await refresh(c)
  return 'ok'
 })
}
function stopListening(){
 endFollow()
 bus.untune()
 for(const k of ['fm','di'])if(bus.get(k)?.gain)bus.preview(k,false)
 bus.closePending()
}
function leadHome(){
 const s=state,x=s?.extra
 return link?.follows&&s?.panel&&s.run&&!s.solo&&!s.record&&!s.panel.gate&&(!s.panel.busy||follow?.on&&(s.panel.keys||s.panel.buttons))&&s.panel.next<0&&(follow?.on||s.panel.cut<0)&&x&&!x.edit&&!x.shape&&!x.keys&&!link.busyLive&&!document.hidden
}
function endFollow(reason){
 const f=follow
 if(!f)return
 follow=null;clearTimeout(f.timer);f.audio?.close()
 if(!f.c.closed&&f.sent)f.c.send(17,[1,2,0]).catch(()=>{})
 if(f.path)bus.detach(f.path)
 else if(bus.get("di")&&!bus.get("di").source)bus.end("di")
 if(reason)message('audio-msg',reason==='followEnd'&&state?.run&&!leadHome()?'leadHome':reason)
 controls()
}
$('follow').onclick=async()=>{
 if(follow)return endFollow()
 if(!link?.follows||!$('di').value||job||arming||probe||root.hidden)return
 if(!leadHome())return
 const c=link,f=follow={c,stable:new Stable()}
 const valid=()=>follow===f&&link===c&&leadHome()&&(!f.path||bus.get('di')===f.path&&f.path.ctx.state==='running')
 message('audio-msg','')
 controls()
 try{
  const d=devicesDI[+$('di').value],path=await bus.start('di',d,+$('diCh').value,false,0,false,true)
  if(!path||!valid()){if(path)bus.detach(path);throw Error()}
  f.path=path;f.audio=observe(path)
  remember('di',d)
  // Allow one fresh handshake for an unsent timeout or a bar change.
  // A device refusal requires a new epoch, never replay a blind START.
  const begin=async()=>{
   let rejectedEpoch
   for(let attempt=0;attempt<2;attempt++){
    const status=await c.send(17,[1,0,0],()=>valid()&&!job)
    if(!valid()||!good(status))throw Error()
    if(status[1]){endFollow('leadBusy');return}
    if(status[2]===rejectedEpoch)throw Error()
    f.bar=status[2]
    const at=performance.now()
    try{
     return await c.send(17,[1,1,f.bar],()=>{
      if(!valid()||job||performance.now()-at>=175)return false
      // Cancellation during the round trip must queue END before a new START.
      f.sent=true
      return true
     })
    }catch(e){
     if(e.message==='stop'){
      f.sent=false // Explicit rejection, no overlay to release.
      rejectedEpoch=f.bar
     }else if(e.message!=='staleTurn')throw e
     if(attempt||!valid()||job)throw e
    }
   }
  }
  const tick=async()=>{
   if(!valid()){if(follow===f)endFollow();return}
   // A long control job must not leave the button latched after the
   // firmware lease expires. Never infer ownership from the mute bit.
   if(f.on&&performance.now()-f.ack>900){
    // During a panel transaction, even END would revoke its grant. Let
    // the device watchdog release the overlay without another packet.
    if(job)f.sent=false
    return endFollow('followEnd')
   }
   if(f.on&&job){f.timer=setTimeout(tick,12);return}
   try{
    const at=performance.now()
    const op=f.on?f.stable.op(f.audio.read(),at,f.bar):1
    const r=f.on?await c.send(17,[1,op,f.bar],()=>valid()&&!job&&performance.now()-at<175):await begin()
    if(!valid()||!good(r)||!r[1])throw Error()
    f.ack=performance.now()
    f.on=true;f.bar=r[2];f.next=r[1]-1;f.signal=f.stable.last!=null;f.tried=op>=4
    controls()
    if(follow===f)f.timer=setTimeout(tick,95)
   }catch(e){
    if(follow!==f)return
    // Link rejected the sample before transmission. Read a new one, never
    // replay an old cue or send START after the device watchdog has fired.
    if(f.on&&e.message==='staleTurn'&&valid())f.timer=setTimeout(tick,12)
    else endFollow('followEnd')
   }
  }
  await tick()
 }catch(e){if(follow===f){endFollow();if(e.name==='NotAllowedError')audioError(e);else message('audio-msg','followEnd')}}
}
function monitorControls(){
 if(['leadHome','leadBusy','followEnd'].includes($('audio-msg').dataset.notice)&&!state?.run)message('audio-msg','')
 if(follow&&(!leadHome()||follow.path&&bus.get('di')!==follow.path))endFollow()
 const available=!!link?.follows, chosen=!!$('di').value
 $('diBox').hidden=!devicesDI.length&&!available
 $('diBox').classList.toggle('no-input',!devicesDI.length)
 $('follower').hidden=!available
 $('follow').disabled=!follow&&(!chosen||!leadHome()||job||arming||!!probe||!!bus.get('di')&&!bus.get('di').source)
 $('follow').setAttribute('aria-pressed',String(!!follow?.on))
 const followLabel=t(follow?.on?'endFollow':follow?'cancelListen':'follow')
 if($('follow').textContent!==followLabel)$('follow').textContent=followLabel
 let label=''
 if(available){
  if(follow?.on){
   const cue=follow.next?t('nextMeasure')+' '+follow.next:t(follow.tried?'noMatch':follow.signal?'keepTime':'waitingTone')
   label=t('substitute')+'\n'+cue
  }else if(follow)label=t('followWait')
  else if(!devicesDI.length)label=t(link.local?'localMissing':'plugGuitar')
  else if(!chosen)label=t('pickGuitar')
  else if(!state.run)label=t('leadBrief')+' '+t(link.local?'localPlay':'leadPlay')
  else if(!leadHome())label=t('leadHome')
  else label=t('leadBrief')
 }
 if($('match').textContent!==label)$('match').textContent=label

 if(split.active&&(!link?.ready||!bus.get('fm')?.gain||document.hidden||state?.motion?.master!==0||state?.record||!state?.extra||link.busyLive))split.close()
 $('split').hidden=!bus.get('fm')?.gain||!link?.supportsKeys||!link.splitCap||!state?.extra
 $('split').textContent=t(split.active?'normalUSB':'separate')
 if(state?.motion?.master===0&&$('audio-msg').dataset.notice==='zeroFirst')message('audio-msg','')
 $('split').disabled=!split.active&&(!!recording||arming||job)
 if(split.active)$('record').disabled=true
 $('splitHint').hidden=!split.active
 $('split').setAttribute('aria-pressed',String(split.ready))
 const busy=bus.active()
 const blocked=job||arming||connectPending||!!probe
 for(const k of ['fm','di']){
  const sel=$(k==='fm'?'device':'di'),b=$(k+'Listen'),p=bus.get(k)
  const active=!!p?.gain,pending=!!p&&!p.source
  sel.disabled=!!p||blocked||k==='fm'&&!!recording
  b.textContent=t(active?'offMon':pending?'cancelListen':k==='fm'?'listenFM':'listenDI')
  b.disabled=!active&&!pending&&(blocked||!sel.value)
  b.setAttribute('aria-pressed',String(active))
  $(k+'Level').disabled=!active&&!(k==='di'&&!!mixInputs()&&!!(mixTake||!$('raw').checked))
 }
 tuneControls(blocked)
 $('diCh').disabled=!!bus.get('di')
 $('meter').hidden=(link?.local?!!devicesDI.length:!!selected.length)&&!probe
 $('di').setAttribute('aria-label',t('gtr'))
 $('diCh').setAttribute('aria-label',t('gtr')+' · IN')
 $('diLevel').setAttribute('aria-label',t('gtr'))
 $('fmListen').parentElement.hidden=!selected.length
 $('take').hidden=!selected.length&&!$('waves').childElementCount&&!recording
 $('split').parentElement.hidden=$('split').hidden
 $('scan').hidden=!!link||!!selected.length&&!!devicesDI.length
 $('scan').disabled=busy||blocked||!!recording
 if(busy)$('meter').disabled=true
 if(bus.get('fm')&&!bus.get('fm').source)$('record').disabled=true
 const title=t('audioTitle')+(monitors()?'  ●':'')
 const summary=$('usb').querySelector('summary')
 if(summary.textContent!==title)summary.textContent=title
 if(monitors()&&!recording){
  $('toggle-label').textContent='FM-1 · USB'
  dock.hidden=false;action.hidden=!root.hidden&&$('usb').open;action.textContent=t('offMon')
 }
}
// Local endpoint choice only. Never persist consent, gain or listening.
function remember(k,d){
 try{
  const key='porch.audio.'+k
  if(d)localStorage.setItem(key,JSON.stringify([d.deviceId,k==='di'?$('diCh').value:'0']))
  else localStorage.removeItem(key)
 }catch{}
}
$('diCh').onchange=()=>{if($('di').value)remember('di',devicesDI[+$('di').value])}
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if(link?.ready&&!probe&&!bus.active())scan(true)})
function populate(list){
 selected=link?.local?[]:list.filter(safe)
 devicesDI=list.filter(link?.local?named:guitarInput)
 for(const [id,items] of [['device',selected],['di',devicesDI]]){
  const sel=$(id);sel.length=1
  items.forEach((d,i)=>sel.add(new Option(d.label+(items.length>1?' · '+(i+1):''),String(i))))
 }
 $('diBox').hidden=!devicesDI.length

 $('device').hidden=!selected.length
 for(const [id,k,items] of [['device','fm',selected],['di','di',devicesDI]]){
  if(k==='di')$('diCh').value='0'
  if(items.length===1)$(id).value='0'
  try{
   const [dev,channel]=JSON.parse(localStorage.getItem('porch.audio.'+k)||'[]')
   const n=items.findIndex(d=>d.deviceId===dev)
   if(n>=0&&items.filter(d=>d.deviceId===dev).length===1){
    $(id).value=String(n)
    if(k==='di'&&channel==='1')$('diCh').value='1'
   }
  }catch{}
 }
}
function audioError(e){message('audio-msg',['SecurityError','NotAllowedError'].includes(e.name)?'denied':['routeLost','stereo','choose','allow'].includes(e.message)?e.message:'audioAPI')}
$('scan').onclick=()=>scan(false)
async function scan(quiet){
 if(probe||bus.active())return
 const n=++scanNumber
 populate([]);controls();message('audio-msg','')
 try{
  const list=await navigator.mediaDevices.enumerateDevices()
  if(n!==scanNumber||probe||bus.active())return
  populate(list)
  message('audio-msg',link?.local||!link&&quiet?'':selected.length?'':quiet?'permission':'allow')
 }catch(e){audioError(e)}
 controls()
}
for(const k of ['fm','di']){
 const sel=$(k==='fm'?'device':'di')
 sel.onchange=()=>{if(bus.get(k))bus.end(k,'routeLost');remember(k,sel.value?(k==='fm'?selected:devicesDI)[+sel.value]:null);controls()}
 const level=$(k+'Level')
 level.oninput=()=>{bus.volume(k,level.value);if(mixTake)recording?.level?.(k,level.value)}
 $(k+'Listen').onclick=async()=>{
  const p=bus.get(k)
  if(p?.gain){bus.preview(k,false);return}
  if(p&&!p.source){bus.end(k);return}
  if(!sel.value||probe||arming||document.hidden||$('usb').inert)return
  if(playingDemo()){message('audio-msg','demoOff');return}
  message('audio-msg','')
  level.value=String(Math.min(5,+level.value))
  if(mixTake)recording?.level?.(k,level.value)
  try{await bus.start(k,(k==='fm'?selected:devicesDI)[+sel.value],+$('diCh').value,false,level.value);if(bus.get(k)?.source)remember(k,bus.get(k).d)}
  catch(e){audioError(e)}
  controls()
 }
}
window.addEventListener('porch-demo-start',stopListening)
function finishProbe(){
 const p=probe;if(!p)return
 probe=null;clearTimeout(p.timer);clearInterval(p.tick);cancelAnimationFrame(p.frame)
 p.stream?.getTracks().forEach(tr=>tr.stop());p.source?.disconnect()
 p.ctx?.close().catch(()=>{})
 $('level').hidden=true;$('db').textContent='';message('which','');controls()
}
function endCapture(stop=true){if(stop)endFollow();finishProbe();audioEpoch++;scanNumber++;if(stop){recording?.('partial');bus.stop()}else bus.closePending();controls()}
$('meter').onclick=async()=>{
 if(probe)return finishProbe()
 if(recording||arming||job||connectPending||$('usb').inert||!confirm(t('meterAsk')))return
 if(bus.active())return
 scanNumber++;populate([]);const p=probe={}
 $('device').length=1;selected=[];controls();message('audio-msg','');message('which','meterInfo')
 try{
  const ctx=p.ctx=new AudioContext();await ctx.resume()
  if(p!==probe)return
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
  if(p!==probe){stream.getTracks().forEach(tr=>tr.stop());return}
  p.stream=stream
  if(document.hidden)return finishProbe()
  const track=stream.getAudioTracks()[0]
  p.input=track.label
  const settings=track.getSettings?.()||{}
  p.format=[settings.channelCount&&settings.channelCount+' ch', settings.sampleRate&&settings.sampleRate+' Hz'].filter(Boolean)
  controls()
  p.timer=setTimeout(()=>{if(p===probe)finishProbe()},30000)
  const start=performance.now()
  const remain=()=>{$('meter').textContent=t('meterStop')+' · '+Math.max(0,30-Math.floor((performance.now()-start)/1000))}
  p.tick=setInterval(remain,250);remain()
  const stop=()=>{if(probe===p)finishProbe()}
  for(const tr of stream.getAudioTracks()){tr.onended=stop;tr.onmute=stop}
  const meter=ctx.createAnalyser();meter.fftSize=1024
  p.source=ctx.createMediaStreamSource(stream)
  p.source.connect(meter) // no connection to destination
  const samples=new Float32Array(1024)
  $('level').hidden=false
  function tick(){
   if(probe!==p)return
   meter.getFloatTimeDomainData(samples)
   let peak=0;for(const v of samples)peak=Math.max(peak,Math.abs(v))
   const db=Math.round(20*Math.log10(Math.max(.001,peak)))
   $('level').value=db;$('db').textContent=db+' dBFS'
   p.frame=requestAnimationFrame(tick)
  }
  tick()
  const devices=await navigator.mediaDevices.enumerateDevices()
  if(p!==probe)return
  populate(devices);if(selected.length||link?.local&&devicesDI.length)finishProbe();controls();message('audio-msg',selected.length||link?.local?'':'permission')
 }catch(e){
  if(probe!==p)return
  if(!p.stream||!['allow','audioAPI'].includes(e.message))finishProbe()
  message('audio-msg',e.name==='NotAllowedError'?'denied':e.message==='allow'?'allow':'audioAPI')
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishProbe()})
window.addEventListener('pagehide',finishProbe)
$('usb').addEventListener('toggle',()=>{if(!$('usb').open&&!recording)endCapture(false);controls()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){endCapture();if(link?.local)link.close()}})
$('raw').onchange=controls
$('record').onclick=async()=>{
 if(recording){recording();return}
 if(split.active||arming||job||connectPending||probe||document.hidden||$('usb').inert)return
 const mix=$('rawChoice').hidden||$('raw').checked?null:mixInputs()
 if(!mix&&$('record').textContent===t('mixWav')){message('audio-msg','routeLost');controls();return}
 const device=selected[+$('device').value]
 if(!device||!$('device').value)return
 mixTake=mix;arming=true;controls();cancel();message('audio-msg','');$('clock').textContent='…'
 const epoch=++audioEpoch
 let shared
 const current=()=>epoch===audioEpoch&&(!mix||mix===mixInputs())&&!!shared&&bus.get('fm')===shared&&!document.hidden&&(!!recording||!root.hidden&&$('usb').open)
 const solo=state?.solo
 started=stamp()
 try{
  if(mix&&(!bus.get('fm')||mix!==mixInputs()))throw Error('routeLost')
  shared=await bus.start('fm',device,0,true,0)
  if(!current()){bus.finish(shared);return}
  recording=await capture(device,sec=>{
   $('clock').textContent=[Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':')
  },(blob,why)=>{
   recording=null;mixTake=null;bus.finish(shared);message('audio-msg',why);$('clock').textContent=''
   if(blob)download(blob,'FM1-'+(mix?'Mix':solo?'Solo'+(Math.log2(solo)+1):'USB')+'-'+started+'.wav',$('waves'))
   if(why==='partial'&&!mix)$('device').value=''
   controls()
  },current,shared,mix&&{path:mix,fm:$('fmLevel').value,di:$('diLevel').value})
  if(!current())recording?.('partial')
 }catch(e){bus.finish(shared);audioError(e);$('clock').textContent=''}
 finally{arming=false;if(!recording){mixTake=null;$('clock').textContent=''}controls()}
}
window.addEventListener('beforeunload',e=>{
 if(editor.dirty||recording||unsaved||job){e.preventDefault();e.returnValue=true}
})
window.addEventListener('pagehide',()=>{endCapture();link?.close()})

let currentPress
export function releaseKey(cancel=false){
 const p=currentPress
 if(!p)return
 p.up=true;p.cancel=cancel
 if(!p.sent||p.releasing)return
 p.releasing=true
 currentPress=null
 p.c.lift().catch(()=>p.c.close('lost'))
}
export async function pressKey(a,origin){
 if(!origin||job||!link?.ready||!link.supportsKeys||connectPending||document.hidden||$('usb').inert||link.busyLive)return
 const c=link,p={c}
 if(a>=64)currentPress=p
 job=true;controls();message('msg','')
 try{
  const s=await c.snapshot()
  if(link!==c)return
  show(s)
  if(p.cancel)return
  if(s.moved||origin!==keyContext(s)||document.hidden||c.busyLive||$('usb').inert)throw Error('staleTurn')
  // A short click can finish before the fresh grant arrives. Collapse it to one tap.
  const hold=a>=64&&!p.up
  const accepted=c.press(s,hold?a:a&63)
  p.sent=hold
  await accepted
  if(hold&&p.up&&currentPress===p)releaseKey()
  await refresh(c)
 }catch(e){
  if(link===c){message('msg','staleTurn');try{await refresh(c)}catch{c.close('lost')}}
 }finally{job=false;controls();if(currentPress===p&&!p.sent)currentPress=null}
}

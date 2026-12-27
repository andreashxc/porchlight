let nativePanel
fetch(new URL('./panel.wasm?p19',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(m=>nativePanel=m.instance.exports).catch(()=>{})
import {paintMirror,visualReady,displayReady} from './winter.mjs?src067a'
import {keyContext,validAction} from './protocol.mjs?p19'
import {pressKey,releaseKey,subscribe,gesture,turn,turnContext} from './ui.mjs?p26'
import {cities,cityOrder} from './editor.mjs?p26'
import {translate as t} from './lang.mjs?p26'

const lower=[0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26]
const byId=id=>document.getElementById(id)
const hit=e=>Number(e.target.closest('[data-hit]')?.dataset.hit)
const desc=s=>cities[s.city]+' '+ 'ABCD'[s.bank]+' · '+s.bpm+' BPM'
const isDivider=s=>!!(s.panel?.gate||(s.extra&&s.city===24&&s.panel?.next===0))
function screen(ctx,s){
 const p=s.panel,idx=cityOrder.indexOf(s.city),hue=['#22364a','#332f44','#314339','#483135'][s.bank]
 const text=(str,x,y,size,color='#fff9ea')=>{
  ctx.fillStyle=color;ctx.font='600 '+size+'px Inter, sans-serif';ctx.fillText(str,x,y,212)
 }
 ctx.fillStyle=isDivider(s)?"#101c42":hue;ctx.fillRect(0,0,240,240)
 const accent='#ffbe80'
 if(isDivider(s)){text('OK, BACK TO',16,41,25,accent);text('CRYING.',16,85,42)}
 else{
  text(cities[s.city],12,37,31)
  text(s.bpm+' bpm',12,68,22,accent)
  text(idx<0?'Archive':p?(idx+1)+'/25':'USB',149,68,19)
  text('ABCD'[s.bank]+'   '+(s.record?'REC':s.run?'PLAY':'STOP'),12,96,19)
  text(({12:s.city===12?'3/4':'6/8',14:'7/8',16:'4/4'})[s.grid],165,96,20)
 }
 const w=214/s.grid
 for(let i=0;i<s.grid;i++){ctx.fillStyle=i===s.step&&s.run?accent:'#ffffff4a';ctx.fillRect(13+w*i,108,w-3,7)}
 ctx.fillStyle='#151918';ctx.fillRect(0,125,240,115)
 text(s.bar<4?'Verse':'Chorus',12,148,17);text((s.bar+1)+'/8',184,148,16,accent)
 for(let i=0;i<8;i++){
  const x=13+i*27,h=Math.min(46,Math.round(s.levels[i]*.46))
  ctx.fillStyle=(s.mute&(1<<i))||(s.solo&&!(s.solo&(1<<i)))?'#474c4b':(i<4?accent:'#b4dacc')
  ctx.fillRect(x,202-h,22,h);text(i+1,x+6,225,14)
 }
 if(p&&(p.cut>=0||p.next>=0)){
  ctx.fillStyle='#151918';ctx.fillRect(0,125,240,30)
  text('→ '+(p.next>=0?cities[p.next]:'OCT  '+'ABCD'[p.cut]),12,148,18,accent)
 }
}
export function mount({view,deck,rows,shut}){
 const top=byId('pc-head'),pc=byId('pc'),lcd=deck.querySelector('canvas.screen')
 const label=byId('mirror-label')
 const strip=document.createElement('div');strip.id='mirror-strip';strip.hidden=true
 strip.innerHTML='<span id="mirror-status"></span><span id="mirror-nav"><button aria-label="PRESETS −">−</button> PRESETS <button aria-label="PRESETS +">+</button></span>'
 byId('pc-live').before(strip)
 const resetHelp=byId('reset-help')
 const ctx=lcd.getContext('2d'),buttons=Array.from(deck.querySelectorAll('[data-hit]'))
 let state=null,drag=null,display=null
 // SDK order is SELECT, ALGO, PRESET, KNOB1…4. Never synthesize a knob action.
 let lastMaster,seenMotion
 const motionNodes=[0,2,1,3,4,5,6,7].map(id=>{
  const knob=deck.querySelector('[data-hit="'+id+'"]'),{x,y}=knob.querySelector('.notch').dataset
  const g=document.createElementNS('http://www.w3.org/2000/svg','g')
  g.setAttribute('class','motion')
  g.setAttribute('aria-hidden','true')
  g.setAttribute('transform','translate('+x+' '+y+')')
  g.innerHTML='<path d="M-25 0a25 25 0 1 1 50 0l4-6m-4 6-5-6"/><text y="1"/><text y="34"/>'
  knob.append(g)
  return {knob,g,label:knob.getAttribute("aria-label")}
 })
 function clearMotion(n){
  clearTimeout(n.timer);n.knob.classList.remove('turning')
  delete n.knob.dataset.delta
 }
 function motion(s){
  if(!s){lastMaster=seenMotion=undefined;motionNodes.forEach(clearMotion);return}
  const m=s.motion
  if(!m||seenMotion===m)return
  seenMotion=m
  const {delta,master,mode,alg}=m,save=mode>=3,city=s.panel.next>=0?s.panel.next:s.city
  const values=[save?'S'+(mode-2):s.bpm+' BPM',save?'':alg>256?'♯ '+(alg-320):'#'+alg,
    save||s.panel.gate||s.record?'':cityOrder.includes(city)?'#'+(1+cityOrder.indexOf(city)):'–',
    ...(s.extra?Array.from({length:4},(_,i)=>displayed(s.extra,i)):Array.from({length:4},(_,i)=>mode<2?s.levels[4*mode+i]:'')),master+'%']
  const movement=[...delta,master-(lastMaster??master)]
  if(s.confirmed)movement[s.confirmed.i]=s.confirmed.d
  lastMaster=master
  movement.forEach((d,i)=>{
   const node=motionNodes[i]
   node.value=values[i]
   node.knob.setAttribute('aria-label',node.label+' '+node.value)
   if(!d&&!(s.moved&(1<<i)))return
   const n=motionNodes[i],{g,knob}=n
   clearMotion(n)
   knob.dataset.delta=d
   g.children[0].setAttribute('transform','scale('+Math.sign(d)+' 1)')
   g.children[0].style.visibility=d?'visible':'hidden'
   g.children[1].textContent=!d?'±':(d<0?'−':'+')+Math.abs(d)+(i!==7&&Math.abs(d)===63?'+':'')
   g.children[2].textContent=values[i]
   knob.classList.add('turning')
   n.timer=setTimeout(()=>clearMotion(n),760)
  })
 }
 function loadDisplay(){
  if(display)return
  display=Promise.all([displayReady,visualReady]).then(([panel])=>{
   display=panel
   if(state)draw(state)
  }).catch(()=>{display=null})
 }
 loadDisplay()
 const pages=['Mix','Track','Chords','Amp','Steps','Song','Generator','Memory','GLO','Riffs','Key']
 const pageFields=[[],['Track','Pattern','Rate','Pan'],['Bar 1','Bar 2','Bar 3','Bar 4'],['Gain','Tone','Palm','Room'],['Bar','Note','Vel','Art'],['Len','Pos','A/B','BPM'],['Var','Morph','Turn','Bars'],[],['K1','K2','K3','K4'],['Mode','Swing','Count','Click'],['Shift','Smart']]
 const shapeFields=[[],['Drive','Dark','Level','Part'],['Rise','Damp','Level','Part'],['Rate','Depth','Level','Part']]
 function displayed(x,i){
  const v=x.values[i]
  if(x.edit===5&&i===2)return v?'B':'A'
  if(x.edit===2)return '#'+v
  return v+Number((x.edit===1&&i===1)||(!x.edit&&x.shape&&i===3))
 }
 function renderLCD(s){
  if(s.lcd&&nativePanel){
   const d=nativePanel
   new Uint8Array(d.memory.buffer,d.buffer(),s.lcd.length).set(s.lcd)
   const at=d.render(s.lcd.length)
   if(at){view.lcd(new Uint16Array(d.memory.buffer,at,57600));return true}
  }
  if(!display?.panel){screen(ctx,s);return}
  const p=s.panel
  new Uint8Array(display.memory.buffer,display.levels(),8).set(s.levels)
  const at=display.panel(isDivider(s)?0:s.city,s.bpm,s.bar,s.step,s.grid,s.bank,s.run,s.record,s.mute,s.solo,+!!p,+isDivider(s),p?.next??-1,p?.cut??-1)
  if(at){const pixels=new Uint16Array(display.memory.buffer,at,57600);if(!isDivider(s))paintMirror(pixels,s);view.lcd(pixels)}
  else screen(ctx,s)
 }
 const sdk=[0,2,1,3,4,5,6]
 const enabled=id=>id===0&&state?.lcd?.[98]===6?validAction(state,50):state?.grant!==undefined?
   !!state.grant&&id>=0&&id<7&&(id===1||!state.panel.gate&&state.panel.next<0)
   :id===1&&state?.legacy
 const code=id=>id>=114?id-100:id>=100?(id-100+12)%14:-1
 const extraDial=id=>id>=3&&id<=6&&validAction(state,42+2*(id-3))
 function context(){if(state?.extra?.ticket)return keyContext(state);return state?.legacy?'legacy':turnContext(state)}
 function dial(id,d,origin){
  if(!allow(id)||!origin||origin!==context())return
  if(origin==='legacy'){if(id===1)gesture(d>0?1:0);return}
  if(id===0&&state?.lcd?.[98]===6){pressKey(50+(d>0),origin);return}
  if(extraDial(id)){pressKey(42+2*(id-3)+(d>0),origin);return}
  turn(sdk[id],d,turnContext(state))
 }
 // The v5 armed cue deliberately has no key ticket. Only its transport
 // button may send an explicit STOP (command 3), never a synthetic key.
 const armedStop=()=>state.run&&!state.record&&state.panel.busy&&state.lcd&&
   /^> (IN [1-8] |NEXT BAR )/.test(String.fromCharCode(...state.lcd.slice(state.lcd[98]===6?183:147)))
 const allow=id=>state?.extra&&!state.extra.ticket&&!state.panel.gate&&state.panel.next<0&&state.panel.cut<0?
   id===112&&!!armedStop():state?.extra&&state.extra.ticket?(id<7?enabled(id)||extraDial(id):validAction(state,code(id))):!!state&&!state.record&&(id===112||!!state.panel&&!state.panel.busy&&
   (enabled(id)||!state.panel.gate&&(id===100||id===101||lower.includes(id-114))))
 function action(id){
  if(!allow(id))return
  if(state.extra?.ticket)pressKey(code(id),keyContext(state))
  else if(id===112)gesture(-1)
  else if(id===100||id===101)gesture(id-98)
  else if(id>=114)gesture(4+lower.indexOf(id-114))
 }
 function draw(s){
  const title=s?t(s.panel?'full':'mode'):''
  const x=s?.extra
  const mode=x?x.edit?pages[x.edit]:x.shape?['','FX','ENV','LFO'][x.shape]:x.keys?'Keys':['Chords','Band','Part'][x.band]:''
  const nameplate=s?.local?t('virtual'):x?'FM-1 · '+mode+' · '+(x.track+1):title
  if(label.textContent!==nameplate)label.textContent=nameplate
  if(!s)return
  const p=s.panel
  const caption=isDivider(s)?'OK, BACK TO CRYING.':desc(s)+' · '+(s.record?'REC':s.run?'▶':'■')
  if(byId('mirror-status').textContent!==caption)byId('mirror-status').textContent=caption
  byId('mirror-nav').hidden=!p
  strip.querySelectorAll('button').forEach(el=>el.disabled=!allow(1))
  const down=new Uint8Array(41),leds=new Float32Array(41)
  if(p){
   // SDK button order FX..REC, OCT−/+ differs from the web panel.
   for(let i=0;i<14;i++){const j=(i+2)%14;down[j]=(p.buttons>>i)&1;leds[j]=(p.lights>>i)&1}
   for(let i=0;i<27;i++){down[i+14]=((p.keys|p.taps)>>i)&1;leds[i+14]=(p.lit>>i)&1}
  }else{leds[12]=s.run;leds[13]=s.record}
  if(s.extra?.shades){
   const [low,med,glow,mid]=s.extra.shades
   for(let i=0;i<14;i++)leds[(i+2)%14]||=(med>>i)&1 ? .014:(low>>i)&1 ? .003:0
   for(let i=0;i<27;i++)leds[i+14]||=(mid>>i)&1 ? .014:(glow>>i)&1 ? .003:0
  }
  view.draw({down,leds,encClicks:new Int32Array(8),pot:0})
  const accurate=renderLCD(s)
  if(!accurate&&x&&(x.edit||x.shape||x.keys)){
   ctx.save()
   ctx.fillStyle='#131821';ctx.fillRect(0,80,240,160)
   ctx.fillStyle='#fff7e8';ctx.textAlign='left';ctx.font='600 18px Inter, sans-serif'
   ctx.fillText(mode+'   '+(x.track+1)+(x.keys?'    OCT '+(x.oct-1):''),9,105,222)
   const fields=x.edit?pageFields[x.edit]:x.shape?shapeFields[x.shape]:['1','2','3','4'].map(v=>'CH '+(Number(v)+4*x.page))
   if(x.edit===7){ctx.fillText('FM-1',10,166)}
   else fields.forEach((k,i)=>{
    const l=6+116*(i%2),y=112+58*Math.floor(i/2)
    ctx.fillStyle='#28374b';ctx.fillRect(l,y,111,53)
    ctx.fillStyle='#fdf5e7';ctx.font='500 16px Inter, sans-serif';ctx.fillText(k,l+8,y+19)
    ctx.font='600 21px Inter, sans-serif';ctx.fillText(displayed(x,i),l+8,y+44)
   })
   ctx.restore()
  }
  lcd.setAttribute('aria-label',isDivider(s)?'OK, BACK TO CRYING.':desc(s))
  for(const b of buttons){
   const usable=allow(+b.dataset.hit)
   let title=b.querySelector('title')
   if(!title){title=document.createElementNS(b.namespaceURI,'title');b.append(title)}
   title.textContent=usable?'':[7,109,113].includes(+b.dataset.hit)?t('protect'):t('physical')
   if(!usable)b.setAttribute('aria-description',title.textContent);else b.removeAttribute('aria-description')
   b.setAttribute('aria-disabled',String(!usable));b.setAttribute('tabindex',usable?'0':'-1')
  }
  const name=byId('mirror-status').textContent
  if(byId('now-bank').textContent!==name)byId('now-bank').textContent=name
  for(const row of rows){
   const id=+row.dataset.preset
   row.setAttribute('aria-pressed',String(id===s.city))
   row.closest('tr').dataset.preview=id===s.city?'selected':id===p?.next?'queued':''
  }
 }
 let original=lcd.getAttribute('aria-label')
 function show(s,why){
  const entering=s&&!state,leaving=!s&&state
  if(entering||leaving){
   cancelPress();shut()
   document.body.classList.toggle('mirroring',!!s)
   strip.hidden=!s;resetHelp.hidden=!!s;if(s)resetHelp.open=false
   for(const row of rows)row.disabled=!!s
   byId('power-switch').disabled=!!s
   if(entering){loadDisplay();view.power(true);view.play()}
   else{
    byId('now-bank').textContent=''
    lcd.setAttribute('aria-label',original)
    for(const n of motionNodes)n.knob.setAttribute('aria-label',n.label)
    for(const b of buttons){b.querySelector('title')?.remove();b.removeAttribute('aria-description');b.removeAttribute('aria-disabled');b.setAttribute('tabindex','0')}
    for(const row of rows){row.setAttribute('aria-pressed','false');row.closest('tr').dataset.preview=''}
    if(why){pc.hidden=false;byId('pc-toggle').setAttribute('aria-expanded','true')}
   }
  }
  if(drag&&(!s||s.moved||turnContext(s)!==turnContext(state)||keyContext(s)!==keyContext(state)))drag=null
  state=s;draw(s);motion(s)
 }

 subscribe(show)
 document.addEventListener('porchlight:locale',()=>{
  original=lcd.getAttribute('aria-label')
  for(const n of motionNodes){
   n.label=n.knob.getAttribute('aria-label')
   if(state?.motion&&n.value!=null)n.knob.setAttribute('aria-label',n.label+' '+n.value)
  }
  draw(state)
 })
 strip.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{if(allow(1))dial(1,i?1:-1,context())})
 // Intercept emulator controls before boot, including on touch and keyboard.
 let heldPointer=null,heldCode=null
 function cancelPress(cancel=true){heldPointer=heldCode=drag=null;releaseKey(cancel)}
 window.addEventListener('blur',cancelPress)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPress()})
 window.addEventListener('keyup',e=>{if(heldCode&&e.code===heldCode)cancelPress(false)},true)
 window.addEventListener('pointerup',e=>{if(heldPointer===e.pointerId)cancelPress(false)},true)
 window.addEventListener('pointercancel',e=>{if(heldPointer===e.pointerId)cancelPress()},true)
 let lastWheel=-Infinity
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','dblclick','wheel','keydown']){
  deck.addEventListener(type,e=>{
   if(!state)return
   const id=hit(e)
   if(e.target.closest('#connect-anchor')||!Number.isInteger(id)&&!drag&&type!=='dblclick')return
   e.stopImmediatePropagation()
   if(type==='wheel'&&(!allow(id)||id>6||e.ctrlKey))return
   if(type==='keydown'&&!['Enter',' ','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
   if(e.cancelable)e.preventDefault()
   if(type==='pointerdown'&&e.button===0&&!allow(id)&&Number.isInteger(id)){
    const note=byId('pc-hint')
    note.dataset.text=[7,109,113].includes(id)?'protect':'physical'
    note.textContent=t(note.dataset.text)
    note.hidden=false;clearTimeout(note.expiry);note.expiry=setTimeout(()=>{note.hidden=true},3300)
    return
   }
   if(type==='lostpointercapture'&&heldPointer===e.pointerId)cancelPress()
   if(state.extra?.ticket&&allow(id)){
    const pointer=type==='pointerdown'&&e.button===0
    const kb=type==='keydown'&&!e.repeat&&(e.key==='Enter'||e.key===' ')
    if((pointer||kb)&&id===108&&(e.shiftKey||drag?.id===107)&&validAction(state,41)){
     drag=null;pressKey(41,keyContext(state));return
    }
    if((pointer||kb)&&code(id)>=0&&validAction(state,64+code(id))){
     if(heldPointer!==null||heldCode!==null||drag)return
     if(pointer){heldPointer=e.pointerId;deck.setPointerCapture(e.pointerId)}else heldCode=e.code
     pressKey(64+code(id),keyContext(state));return
    }
   }
   if(type==='pointerdown'&&e.button===0&&allow(id)){
    if(drag){drag=null;return}
    drag={id,y:e.clientY,x:e.clientX,ptr:e.pointerId,context:context(),at:performance.now()};deck.setPointerCapture(e.pointerId)
   }else if(type==='pointerup'&&drag?.ptr===e.pointerId){
    const d=drag;drag=null
    const under=document.elementFromPoint(e.clientX,e.clientY)
    if(state.extra&&context()!==d.context||!allow(d.id)||!deck.contains(under)||(d.id>6&&Number(under.closest('[data-hit]')?.dataset.hit)!==d.id))return
    if(d.id<7){
     if(performance.now()-d.at>1400)return
     const dx=e.clientX-d.x,dy=d.y-e.clientY,dist=Math.abs(dx)>Math.abs(dy)?dx:dy
     if(Math.abs(dist)>=6||d.id===1)dial(d.id,dist<=-6?-1:1,d.context)
    }
    else if(Math.hypot(e.clientY-d.y,e.clientX-d.x)<16)action(d.id)
   }else if((type==='pointercancel'||type==='lostpointercapture')&&drag?.ptr===e.pointerId)drag=null
   else if(type==='wheel'&&e.deltaY){
    const now=performance.now(),idle=now-lastWheel;lastWheel=now
    if(idle>=155)dial(id,e.deltaY<0?1:-1,context())
   }
   else if(type==='keydown'&&!e.repeat&&allow(id)){
    if(id<7&&(!e.altKey&&!e.metaKey&&!e.ctrlKey))dial(id,['ArrowLeft','ArrowDown'].includes(e.key)?-1:1,context())
    else if(e.key==='Enter'||e.key===' ')action(id)
   }else if(type==='click'&&e.detail===0&&id!==1)action(id)
  },{capture:true,passive:false})
 }
}

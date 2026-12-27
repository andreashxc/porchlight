import {available,livePort} from '../connect/ui.mjs?p26'
import {LiveSend} from './send.mjs'
import {exportTake} from './take.mjs'
import {list,open} from './input.mjs'
import {degrees} from './listen.mjs'
import {t} from './lang.mjs?p23'
const panel=document.getElementById('pc')
const box=document.createElement('div')
box.className='pc-band'
const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']
const label=k=>'<span data-lg="'+k+'"></span>'
const check=k=>'<label><input type="checkbox" id="lg-'+k+'">'+label(k)+'</label>'
const button=k=>'<button type="button" id="lg-'+k+'">'+label(k)+'</button>'
const option=k=>'<option value="'+k+'" data-lg="'+k+'"></option>'
box.innerHTML=`<h2>Follow · 3 grooves</h2><p id="lg-guide" style="max-width:68ch;margin:4px 0 12px;line-height:1.4"></p><div class="lg-box">
 <div class="pc-row"><select id="lg-source" aria-label="Live Guitar">${['test','system','interface','manual'].map(option).join('')}</select>
 <label>${label('feel')}<select id="lg-city"><option value="1">Kansas City</option><option value="3">Oak Park</option><option value="7">Denver</option></select></label></div>
 <div id="lg-system" hidden><label><input type="checkbox" id="lg-phones">${label('phones')}</label><p data-lg="sysHelp"></p></div>
 <div id="lg-interface" hidden>
  <div class="pc-row">${button('scan')}${button('reveal')}<select id="lg-device" aria-label="Hi-Z"></select>
  <select id="lg-channel" aria-label="Channel"><option value="0">1 / L</option><option value="1">2 / R</option></select>
</div>
  <div class="pc-row">${check('safe')}</div>

 </div>
 <div class="lg-play"><button id="lg-go" class="primary"></button>${check('rec')}${check('send')}
 <div class="lg-readout"><meter aria-label="dBFS" min="-60" max="0" value="-60" id="lg-meter"></meter><output id="lg-status"></output></div></div>
 <div id="lg-chords"  class="pc-row lg-chords"></div>
 <div id="lg-bars" class="lg-bars" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
 <output role="alert" class="lg-error" id="lg-msg"></output>
 <details><summary data-lg="settings"></summary><div class="pc-row"> <label>BPM <input id="lg-bpm" type="number" min="55" max="180" value="96"></label>
 <label>${label('key')}<select id="lg-key" aria-label="Key">${names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></label>
 <select id="lg-mode" aria-label="Scale">${option('major')+option('minor')}</select>
${check('band')}</div>
 <p data-lg="intro"></p><div id="lg-sound">  <label>${label('gate')}<input type="range" id="lg-gate" min="-60" max="-24" value="-45"><span id="lg-db">−45 dB</span></label>  <div class="pc-row">${check('monitor')}${check('adapt')}</div></div><p data-lg="tip"></p></details>
 <section id="lg-files" hidden><p data-lg="takes"></p></section>
 <p data-lg="local" id="lg-local"></p><p data-lg="help" id="lg-help" hidden></p>
</div>`
const fold=document.createElement('details')
fold.id='lg-fold';fold.innerHTML='<summary>Live Guitar · Follow / 3 grooves</summary>';fold.append(box);panel.insertBefore(fold,document.getElementById('pc-project'))
const endLive=document.createElement('button')
endLive.type='button';endLive.id='lg-finish';endLive.hidden=true
endLive.onclick=()=>stop()
panel.prepend(endLive)
function liveStatus(){
 endLive.textContent='Live Guitar · '+t('stop')
 endLive.hidden=!session||fold.open
}
fold.addEventListener('toggle',()=>{
 if(!fold.open&&session&&!session.node)stop()
 liveStatus()
})
const $=id=>document.getElementById('lg-'+id)
let devices=[],session=null,override=-1,error='',pending=0
const system=()=>$("source").value==="system"
const real=()=>$('source').value==='interface',manual=()=>$('source').value==='manual'
const busy=()=>!!session
const chord=h=>names[h.root]+(h.fifth===6?'°':h.third===3?'m':'')
const options=()=>({bpm:Math.round(+$('bpm').value),key:+$('key').value,minor:$('mode').value==='minor',city:+$('city').value,
 manual:override,gate:+$('gate').value,monitor:real()&&$('safe').checked&&$('monitor').checked,
 adapt:real()&&$('adapt').checked,band:!session?.remote&&$('band').checked})
const update=()=>session?.node?.port.postMessage(options())
function draw(){
 const connected=document.body.classList.contains('mirroring')
 fold.hidden=connected
 if(connected){fold.open=false;return}
 liveStatus()
 const o=options()
 for(const id of ['source','mode','city','key','bpm','channel','scan','device','safe','rec','send','reveal'])$(id).disabled=busy()
 const port=livePort()
 if(!busy()&&!port)$('send').checked=false
 $('send').parentNode.hidden=!(busy()?session.remote:port)
 $('local').hidden=!!port||!!session?.remote
 $('rec').parentNode.hidden=$('band').parentNode.hidden=$('send').checked
 $('sound').hidden=!real()
 $('bars').hidden=$('meter').parentNode.hidden=!busy()
 $('chords').hidden=!busy()&&!manual()
 $('system').hidden=!system();$('phones').disabled=busy()
 $('interface').hidden=$('help').hidden=!real()
 $('monitor').disabled=!$('safe').checked
 $('go').textContent=t(session?'stop':'play')
 $('go').disabled=!busy()&&(!available()||rendering||revealing||system()&&!$('phones').checked||real()&&(!$('device').value||!$('safe').checked))
 $('msg').textContent=error?t(error):''
 $('chords').replaceChildren()
 const chords=degrees(o.key,o.minor)
 for(let i=manual()?0:-1;i<7;i++){
  const b=document.createElement('button');b.type='button'
  b.textContent=i<0?t('auto'):chord(chords[i])
  b.setAttribute('aria-pressed',override===i)
  b.onclick=()=>{override=i;update();draw()}
  $('chords').append(b)
 }
}
function localize(){
 box.querySelectorAll('[data-lg]').forEach(e=>e.textContent=t(e.dataset.lg))
 if($('device').options.length)$('device').options[0].text=t('choose')
 draw()
}
function resetDevices(){
 $('reveal').hidden=true;devices=[];$('device').replaceChildren(new Option(t('choose'),''))
 $('safe').checked=$('monitor').checked=false
}
$('scan').onclick=async()=>{
 const id=++pending;resetDevices();error='';draw()
 try{
  const inputs=await list()
  if(id!==pending||session)return
  devices=inputs
  for(const [i,d] of devices.entries())$('device').add(new Option(d.label,String(i+1)))
  $('reveal').hidden=!!devices.length;if(!devices.length)error='choose'
 }catch{error='api'}
 draw()
}
let revealing=false,rendering=false,unsaved=0
$('reveal').onclick=async()=>{
 if(revealing||session||!available()||!real()||!confirm(t('ask')))return
 revealing=true;draw()
 const id=++pending
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
  try{if(id===pending&&real()&&!panel.hidden)await $('scan').onclick()}
  finally{stream.getTracks().forEach(tr=>tr.stop())}
 }catch{error='api'}finally{revealing=false;draw()}
}
async function finish(s){
 rendering=true
 const stamp=new Date().toISOString().replace(/[:.]/g,'-')
 const row=document.createElement('div');row.className='pc-row'
 $('files').hidden=false;$('files').append(row)
 try{
  await exportTake(s,(name,blob)=>{
   const a=document.createElement('a')
   a.textContent=name+'.wav';a.download='Porchlight-'+stamp+'-'+a.textContent
   a.href=URL.createObjectURL(blob);unsaved++
   a.onclick=()=>{if(!a.dataset.saved){a.dataset.saved='1';unsaved--}}
   row.append(a)
  })
  if(!error)error='finish'
 }catch{error='api'}finally{rendering=false;draw()}
}
window.addEventListener('beforeunload',e=>{if(session?.record||unsaved||rendering){e.preventDefault();e.returnValue=true}})
function stop(reason=''){
 const s=session;session=null;pending++
 if(s){
  if(s.remote)s.remote.busyLive=false
  document.getElementById('pc-link').inert=false
  document.getElementById('pc-project').inert=false
  document.getElementById('pc-live').closest('.pc-band').inert=false
  s.sender?.end();$('send').checked=false
  clearInterval(s.watch)
  if(s.audio.length)finish(s)
  s.node?.disconnect();s.src?.disconnect()
  s.stream?.getTracks().forEach(tr=>tr.stop())
  s.ctx?.close().catch(()=>{})
  for(const section of s.blocked)section.inert=false
  
 }
 $('monitor').checked=$('safe').checked=false
 $('phones').checked=false; $('status').textContent='';$('meter').value=-60
 for(const el of $('bars').children)el.classList.remove('on')
 if(reason==='gone')resetDevices()
 error=reason;draw()
}
function show(st){
 const text=st.root==null?(st.busy?t('low'):t('rest')):st.manual?chord(st):
   (st.third?chord(st):t('note')+' '+names[st.root])+' · '+Math.min(99,Math.round(100*st.confidence))+'%'
 $('status').textContent=text+'  /  '+st.bpm+' BPM'+(st.reply?'  /  '+t('reply'):'')+(st.hit?' •':'')
 if(session?.record)$('status').textContent+=' · REC '+Math.floor(session.audio.length*128/44100)+' s'
 $('meter').value=20*Math.log10(Math.max(.001,st.level))
 Array.from($('bars').children).forEach((el,i)=>el.classList.toggle('on',i===st.step))
}
async function start(){
 if(session)return
 if(!document.body.classList.contains('mirroring')&&document.getElementById('power-switch')?.getAttribute('aria-checked')!=='false'){error='power';draw();return}
 if(!$('bpm').reportValidity()||!$('bpm').value)return
 const sys=system(),source=sys?'interface':$('source').value,channel=sys?0:+$('channel').value,device=devices[+$('device').value-1]
 if(real()&&(!device||!$('safe').checked))return
 error='';pending++
 if(!available()||revealing||rendering)return
 if(sys&&(!$('phones').checked||!confirm(t('systemAsk'))))return
 const remote=$('send').checked?livePort():null
 if($('send').checked&&!remote){error='failed';draw();return}
 const s=session={remote,source,city:+$('city').value,record:!remote&&$('rec').checked,audio:[],events:[],blocked:[document.getElementById('pc-usb'),document.getElementById('instrument'),document.querySelector('#presets table')].filter(x=>x&&!x.inert)}
 const usb=document.getElementById('pc-usb')
 if(remote)remote.busyLive=true
 document.getElementById('pc-link').inert=true
 document.getElementById('pc-project').inert=true
 document.getElementById('pc-live').closest('.pc-band').inert=true
 usb.open=false
 for(const el of s.blocked)el.inert=true
 draw()
 try{
  const ctx=s.ctx=new AudioContext({latencyHint:'interactive'})
  await ctx.resume()
  if(s!==session)return
  const [module]=await Promise.all([fetch(new URL('./live.wasm',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>WebAssembly.compile(b)),
   ctx.audioWorklet.addModule(new URL('./processor.mjs',import.meta.url))])
  if(s!==session)return
  if(sys||real()){
   if(document.hidden||panel.hidden||!fold.open)return stop()
   const stream=sys?await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,autoGainControl:false,noiseSuppression:false},video:false}):await open(device,channel,navigator.mediaDevices,()=>session===s&&!document.hidden&&!panel.hidden)
   if(s!==session){stream.getTracks().forEach(tr=>tr.stop());return}
   s.stream=stream
   const tr=stream.getAudioTracks()[0]
   const lost=()=>{if(s===session)stop('gone')}
   tr.onended=tr.onmute=lost
   if(tr.muted||tr.readyState!=='live'){lost();return}
   s.src=ctx.createMediaStreamSource(stream)
  }
  s.module=module
  if(remote)s.sender=new LiveSend(remote,s.city,()=>{if(session===s)stop('failed')})
  const node=s.node=new AudioWorkletNode(ctx,'guitar',{numberOfInputs:s.src?1:0,numberOfOutputs:1,
    outputChannelCount:[2],channelInterpretation:'discrete',processorOptions:{remote:!!remote,record:s.record,source,module,settings:options(),channel}})
  let last=performance.now()
  s.watch=setInterval(()=>{if(session===s&&performance.now()-last>1400)stop('gone')},400)
  node.port.onmessage=({data})=>{
   if(session!==s)return
   last=performance.now()
   if(typeof data==='string')return stop(data)
   if(data.audio)s.audio.push(data.audio)
   else if(data.event){
    if(s.record)s.events.push(data.event)
    s.sender?.push(data.event,ctx.currentTime-data.at)
   }else show(data)
  }
  node.onprocessorerror=()=>{if(session===s)stop('api')}
  s.src?.connect(node);node.connect(ctx.destination)
 }catch(e){if(session===s)stop(e.message==='gone'?'gone':'api')}
}
$('send').onchange=draw
panel.addEventListener('usbStatus',()=>{
 if(session?.remote?.closed)return stop('failed')
 if(!session)draw()
})
$('go').onclick=()=>session?stop():!fold.hidden&&start()
$('phones').onchange=draw
$('source').onchange=()=>{$('phones').checked=false;$('rec').checked=false;pending++;error='';resetDevices();override=manual()?0:-1;draw();if(real())$('scan').onclick()}
$('device').onchange=$('channel').onchange=()=>{$('safe').checked=$('monitor').checked=false;draw()}
$('safe').onchange=()=>{if(!$('safe').checked)$('monitor').checked=false;draw()}
$('mode').onchange=$('key').onchange=draw
$('band').checked=true
for(const id of ['gate','monitor','band','adapt'])$(id).oninput=()=>{$('db').textContent=$('gate').value+' dB';update()}
document.addEventListener('porchlight:locale',localize)
new MutationObserver(()=>{if(panel.hidden&&session)stop()}).observe(panel,{attributes:true,attributeFilter:['hidden']})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)stop()})
window.addEventListener('pagehide',()=>stop())
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if((real()&&!revealing)||(system()&&session?.stream)){stop('gone')}})
// Bring the existing controls to the first group without duplicating input IDs.
const firstGroup=$('source').closest('.pc-row')
firstGroup.after($('bpm').closest('.pc-row'))
$('safe').parentElement.after($('monitor').parentElement)
resetDevices();localize()

function grooveHelp(){
 const z=document.getElementById('locale').value==='ru';
 $('guide').textContent=z?'Отдельный Follow. Выберите грув, темп и тональность. Для своей гитары выберите интерфейс и вход Hi-Z. Мониторинг только в наушниках. Для игры поверх текущей песни закройте Connect и выберите Jam над FM-1.':'Independent Follow. Pick a groove, tempo and key. For guitar choose an interface and Hi-Z input. Monitor only with headphones. To play with the current arrangement, close Connect and choose Jam above the FM-1.'

}
document.addEventListener('porchlight:locale',grooveHelp);grooveHelp();

const mains=['FX','SEL','ENV','LFO','EDIT','GLO','HOME','SAVE','ARP','SEQ','PLAY','REC'];
const names=['SELECT','PRESETS','ALGORITHM','KNOB1','KNOB2','KNOB3','KNOB4','MASTER'];
const lower=[0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26];
const upper=[1,3,5,8,10,13,15,17,20,22,25];
const W=900,H=538;
const knob=(id,x,y)=>`<g class="ctl knob" data-hit="${id}" aria-label="${names[id]} knob" role="button" tabindex="0"><circle cx="${x}" cy="${y}" r="20" class="cap"/><path class="notch" d="M${x} ${y-13}v5" data-x="${x}" data-y="${y}"/><text x="${x}" y="${y-36}">${names[id]}</text><circle class="hit" cx="${x}" cy="${y}" r="25"/></g>`;
const btn=(id,x,y,w,h,label,kind='')=>`<g class="ctl push ${kind}" data-hit="${100+id}" aria-label="${label==='PLAY'?'PLAY / STOP':label}" role="button" tabindex="0"><rect class="cap" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${label==='PLAY'?`<text x="${x+w/2}" y="${y+h/2-1}">PLAY</text><path class="led" d="M${x+10} ${y+h/2+3}h${w-20}"/><text x="${x+w/2}" y="${y+h/2+13}">STOP</text>`:`<text x="${x+w/2}" y="${y+h/2+4}">${label}</text>`}</g>`;
const pad=(id,x,y,w,h,num,legend)=>`<g class="ctl pad ${legend!==undefined?'upper-pad':''}" data-hit="${100+id}" aria-label="${legend!==undefined?'Upper':'Lower'} key ${num}" role="button" tabindex="0"><rect class="cap" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w/2}"/><path class="led" d="M${x+w/2} ${y+(legend?22:20)}v${legend?22:41}"/>${legend?`<text class="op" x="${x+w/2}" y="${y+60}">${legend}</text>`:''}</g>`;
export function outline(stage){
 const deck=document.createElement('div');deck.className='deck';
 deck.innerHTML=`<div class="model">
 <svg class="case-diagram" viewBox="0 0 900 538" aria-hidden="true">
 <path class="case-depth"/>
 <g class="diagram-ports"><path d="M38 0h290" class="port-divider"/><circle cx="49" cy="-17" r="2.7"/><rect class="diagram-power" x="74" y="-23" width="35" height="12" rx="6"/><path d="M99 -20v6" class="diagram-toggle"/><rect x="142" y="-22" width="28" height="10" rx="4"/><circle cx="197" cy="-17" r="5"/><circle cx="230" cy="-17" r="6"/></g>
 </svg>
 <button id="power-switch" class="physical-power" type="button" role="switch" aria-checked="false" aria-label="Turn on FM‑1">
 <svg class="power-hand" viewBox="0 0 30 38" aria-hidden="true">
 <g transform="rotate(180 15 19)"><path d="M11 32c-3.7-2.3-6.6-6.3-8-10-1.5-3.6 1.1-5.6 3.5-3.6L11 23V5.4a2.55 2.55 0 0 1 5.1 0v10.1c.6-2.2 4.1-2.3 4.7.5 1-1.6 4-1.2 4.4 1.3 1.5-.8 3.1.3 3.1 2.3v5.2c0 3.4-1.5 5.8-3.4 7.5v3H11z"/><path class="finger-detail" d="M16 16v4.5M21 17v4.1M25 18v3.7"/></g>
 </svg></button>
 <div class="play-choices">
 <button id="play-manual" class="play-choice" type="button"><span id="play-manual-label">Play it yourself</span></button>
 <span class="choice-divider" aria-hidden="true"></span>
 <button id="play-demo" class="play-choice" type="button"><span id="play-demo-label">Hear it play</span>
 <svg class="choice-play" viewBox="0 0 10 12" aria-hidden="true"><path d="M2 1.6 9 6 2 10.4Z"/></svg>
 <svg class="choice-stop" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3h6v6H3z"/></svg>
 </button>
 </div>
 <div class="face">
 <svg viewBox="0 0 ${W} ${H}" aria-label="FM-1 control panel" class="hardware">
 <rect x="1.5" y="1.5" width="897" height="535" rx="30" class="shell-base"/>
 <rect x="232" y="39" width="215" height="215" rx="28" class="bezel"/>
 ${knob(7,74,85)}${knob(0,170,85)}${knob(1,74,179)}${knob(2,170,179)}
 <rect x="51" y="229" width="142" height="46" rx="11" class="key-bed"/>
 ${btn(0,61,237,51,31,'OCT−')}${btn(1,131,237,51,31,'OCT+')}
 ${[508,609,711,813].map((x,i)=>knob(i+3,x,85)).join('')}
 <rect x="480" y="148" width="361" height="127" rx="18" class="key-bed"/>
 ${mains.map((label,i)=>btn(i+2,496+(i%6)*57,161+Math.floor(i/6)*56,46,44,label,i===10?'transport':'')).join('')}
 <circle cx="661" cy="211" r="2" class="panel-pin"/>
 <rect x="31" y="306" width="839" height="197" rx="31" class="key-bed"/>
 ${[248,400,602,756].map(x=>`<circle cx="${x}" cy="404" r="2.4" class="panel-pin"/>`).join('')}
 ${upper.map((n,i)=>pad(14+n,[73,124,175,277,328,429,480,531,633,684,785][i],320,43,81,i+1,['OP1','OP2','OP3','OP4','OP5','OP6','PIT','GLO','MONO','POLY',''][i])).join('')}
 ${lower.map((n,i)=>pad(14+n,47+i*51,407,43,81,i+1)).join('')}
 <g class="demo-hand-anchor" aria-hidden="true" visibility="hidden">
 <circle class="demo-target" r="15"/>
 <g class="demo-finger"><path d="M9 19l-6-8a2.5 2.5 0 0 0-4 3l7 11 4 3v6h16v-5c4-5 6-8 6-13v-4a2.5 2.5 0 0 0-5-1 2.7 2.7 0 0 0-5-1 2.7 2.7 0 0 0-5-1V1a3 3 0 1 0-6 0v19z"/><path class="demo-finger-detail" d="M17 10v5m5-4v4m5-3v4"/></g>
 </g>
 </svg>
 <canvas aria-label="Porchlight color display" width="240" height="240" class="screen"></canvas>
 <div class="boot-display" aria-hidden="true"><img src="./winter.png" width="240" height="240" alt="" decoding="async"></div>
 <svg class="idle-display" viewBox="0 0 240 240" aria-hidden="true">
  <defs>
   <!-- Keep a trace of the lit windows and lettering. Local contrast brings back the roof and branches. -->
   <filter id="off-imprint" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feColorMatrix type="luminanceToAlpha" result="tone"/>
    <feGaussianBlur in="tone" stdDeviation="5.2" edgeMode="duplicate" result="local"/>
    <feComposite in="tone" in2="local" operator="arithmetic" k2="2.35" k3="-1.64" k4="-.046" result="light"/>
    <feComposite in="local" in2="tone" operator="arithmetic" k2="1.65" k3="-1.65" k4="-.052" result="dark"/>
    <feComposite in="light" in2="dark" operator="over" result="trace"/>
    <feFlood flood-color="var(--ink)"/>
    <feComposite in2="trace" operator="in"/>
   </filter>
  </defs>
  <image href="./winter.png" width="240" height="240" filter="url(#off-imprint)"/>
 </svg>
 </div></div>`;
 stage.prepend(deck);
 // The same flex row and the same physical affine plane as the play controls.
 const row=deck.querySelector('.play-choices'),anchor=document.getElementById('connect-anchor')
 const parking=document.createElement('div');parking.id='connect-parking';anchor.before(parking)
 const studio=stage.closest('#instrument')
 function placeTools(){
  const host=studio.inert||stage.classList.contains('is-docked')?parking:row
  if(anchor.parentNode!==host){host.append(anchor);anchor.dispatchEvent(new Event('planechange'))}
 }
 const observer=new MutationObserver(placeTools)
 observer.observe(studio,{attributes:true,attributeFilter:['inert']})
 observer.observe(stage,{attributes:true,attributeFilter:['class']})
 placeTools()
 deck.addEventListener('selectstart',e=>{if(e.target.closest?.('.hardware,.idle-display'))e.preventDefault();});
 const model=deck.firstElementChild, canvas=deck.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const img=ctx.createImageData(240,240),out=new Uint32Array(img.data.buffer), colours=new Uint32Array(65536);
 for(let n=0;n<65536;n++) colours[n]=0xff000000|Math.round((n&31)*255/31)<<16|Math.round(((n>>5)&63)*255/63)<<8|Math.round((n>>11)*255/31);
 ctx.fillStyle='#f6f5ef';ctx.fillRect(0,0,240,240);
 const controls=new Map([...deck.querySelectorAll('[data-hit]')].map(el=>[Number(el.dataset.hit),el]));const held=new Map();
 const depth=model.querySelector('.case-depth'),ports=model.querySelector('.diagram-ports');
 const start=[.17,-.08],playing=[.085,-.025];let [pitch,yaw]=start;
 let pending=0;
 function set(){
  const dx=Math.round(yaw*108),dy=-Math.round(28+pitch*86);
  const a=[31.5,31.5], b=[868.5,31.5], c=[868.5,506.5], d=[31.5,506.5];
  const tip=([x,y])=>[x+dx,y+dy];
  const ring=dx<0?[tip(a),tip(b),b,c,d,tip(d)]:dx>0?[tip(a),tip(b),tip(c),c,d,a]:[tip(a),tip(b),c,d];
  const norm=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],k=30/Math.hypot(x,y);return [y*k,-x*k];};
  const add=(p,q)=>[p[0]+q[0],p[1]+q[1]].map(n=>n.toFixed(2)).join(' ');
  depth.setAttribute('d',ring.map((p,i)=>{
    const prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
    return `${i?'L':'M'}${add(p,norm(prev,p))}A30 30 0 0 1 ${add(p,norm(p,next))}`;
  }).join('')+'Z');
  // All outlines and the live panel share one plane; there are no detached faces.
  ports.setAttribute('transform',`translate(${dx/2} ${dy/2+17})`);
  model.style.setProperty('--power-x',(91.5+dx/2)/9+'%');
  model.style.setProperty('--power-y',(dy/2)/5.38+'%');
  model.style.transform=`matrix(${1-Math.abs(yaw)*.18},${yaw*.19},${yaw*-.24},${1-pitch*.45},0,${-dy*model.clientWidth/1800})`;
 }
 function schedule(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;set();});}
 const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
 function hit(x,y){const e=document.elementFromPoint(x,y)?.closest('[data-hit]');return e&&deck.contains(e)?Number(e.dataset.hit):-1;}
 function moveCamera(a,b){model.classList.add('settling');pitch=a;yaw=b;schedule();}
 model.addEventListener('transitionend',()=>model.classList.remove('settling'));
 deck.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button')||hit(e.clientX,e.clientY)>=0)return;
  if(e.pointerType==='touch'&&!e.target.closest('.hardware,.case-diagram'))return;
  if(e.pointerType==='mouse')e.preventDefault();
  model.classList.remove('settling');
  deck.setPointerCapture(e.pointerId);held.set(e.pointerId,[e.clientX,e.clientY]);deck.classList.add('dragging');
 });
 deck.addEventListener('pointermove',e=>{
  const p=held.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p[0],dy=e.clientY-p[1];
  const horizontal=e.pointerType==='touch'?-dx:dx;
  pitch=clamp(pitch+dy*.002,.035,.29);
  yaw=clamp(yaw+horizontal*.004,-.38,.38);
  schedule();
  held.set(e.pointerId,[e.clientX,e.clientY]);
 });
 const end=e=>{held.delete(e.pointerId);if(!held.size)deck.classList.remove('dragging');};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(ev,end);
 new ResizeObserver(schedule).observe(model);set();
 const painted=new Map(), hand=model.querySelector('.demo-hand-anchor');
 const finger=hand.querySelector('.demo-finger');
 function point(id,pressed=false){
   const el=controls.get(id)?.querySelector('.cap');
   if(!el){hand.setAttribute('visibility','hidden');finger.getAnimations?.().forEach(a=>a.cancel());return;}
   const b=el.getBBox();const x=b.x+b.width/2,y=b.y+b.height/2;
   hand.style.transform=`translate(${x}px,${y}px)`;
   hand.setAttribute('visibility','visible');
   if(pressed&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     finger.animate([{transform:'translate(7px,7px)'},{transform:'translate(0,0)',offset:.5},{transform:'translate(7px,7px)'}],{duration:250});
 }
 return {canvas:deck,hit,point,play:()=>moveCamera(...playing),fit:()=>moveCamera(...start),
 booting(on){deck.dataset.boot=on?'loading':'done';},
 off(){ctx.fillStyle='#f6f5ef';ctx.fillRect(0,0,240,240);},
 power(on){deck.dataset.power=on?'on':'off';document.getElementById('power-switch').setAttribute('aria-checked',String(on));},
 lcd(px){for(let i=0;i<out.length;i++)out[i]=colours[px[i]];ctx.putImageData(img,0,0);},
 draw({down,leds,encClicks,pot}){
   for(const [id,el] of controls){
    if(id<8){
     const path=el.querySelector('.notch'),angle=id===7?(-135+270*pot/1023):encClicks[id]*18;
     const tr=`rotate(${angle} ${path.dataset.x} ${path.dataset.y})`;if(path.getAttribute('transform')!==tr)path.setAttribute('transform',tr);
    }else{
     const v=leds?.[id-100]??0;
     const bits=(down[id-100]?1:0)|(v>.045?2:v>.008?4:v>.001?8:0);
     if(painted.get(id)!==bits){painted.set(id,bits);el.classList.toggle('held',Boolean(bits&1));el.classList.toggle('lit',Boolean(bits&2));el.classList.toggle('mid',Boolean(bits&4));el.classList.toggle('glow',Boolean(bits&8));}
    }
   }
 }};
}

import {cutChanges} from './voices.mjs'
import {translate as t} from './lang.mjs?p26'
import {validate,size} from './protocol.mjs'
export const names=['GTR 1','GTR 2','Bass','Drums','Trumpet','Brush','Vibes','Strings']
const extra=['Swell','Rim','Keys','LowStr']
export const voices=mask=>names.map((v,i)=>i>=4&&(mask&(1<<(i-4)))?extra[i-4]:v)
export const voiceMask=b=>b.slice(116,120).reduce((m,x,i)=>m^((x>>7)<<i),({30:1,31:2,22:4,28:4,21:8})[b[2]]||0)
const buttons=[...document.querySelectorAll('[data-preset]')]
export const cityOrder=buttons.map(el=>+el.dataset.preset)
export const cities=Object.assign([],{16:'Washington',17:'Annapolis',18:'Arlington',19:'El Paso',21:'Omaha',30:'Kingston',31:'Baltimore'})
for(const el of buttons)cities[+el.dataset.preset]=el.textContent.trim()
export const opt=(list,sel=0,start=0)=>list.map((x,i)=>`<option value="${i+start}" ${i+start===sel?'selected':''}>${x}</option>`).join('')
const arr=n=>Array.from({length:n},(_,i)=>i)
const pitch=n=>n===0?'·':n===1?'–':['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1)
const hits=['Kick','Snare','Hat','Open','Ride','Crash','Stick']
const gridLen=city=>[12,16,14,16,16,12,16,16,16,16,14,16,12,16,14,16,16,16,16,16,16,16,16,14,16,16,16,12,16,16,16,16][city]
export async function factory(city){
 if(!cityOrder.includes(city))throw Error("format")
 const r=await fetch(new URL('./factory.bin',import.meta.url))
 if(!r.ok)throw Error('format')
 return validate(new Uint8Array(await r.arrayBuffer(),city*size,size))
}
export class Editor{
 constructor(el,onchange){this.el=el;this.onchange=onchange}
 load(b,dirty=false){
  this.song=validate(b.slice());this.bar=this.track=this.step=0;this.history=[]
  this.dirty=dirty;this.draw()
 }
 change(...pairs){
  this.history.push(this.song.slice())
  if(this.history.length>80)this.history.shift()
  for(const [i,v] of pairs)this.song[i]=v
  this.dirty=true;this.draw()
 }
 draw(){
  const b=this.song
  if(!b)return
  const mask=voiceMask(b),names=voices(mask)
  const root=this.el,bar=this.bar,tr=this.track,st=this.step,n=b[112]&128?16:gridLen(b[2])
  const at=128+((bar*8+tr)*16+st)*2,code=b[at],flag=b[at+1],level=40+8*(bar>>2)+tr
  const label=(key,content)=>`<label>${t(key)} ${content}</label>`
  const sel=(id,list,v,start=0)=>`<select id="pc-${id}">${opt(list,v,start)}</select>`
  const num=(id,v,min,max)=>`<input type="number" id="pc-${id}" value="${v}" min="${min}" max="${max}">`
  const bank=['A','B','C','D'],bars=arr(8).map(i=>(i<4?'A':'B')+(1+i%4))
  const hook=b[120+bar],id=(hook&127)-1
  const badge=hook?'<span id="pc-pin">'+t(hook&128?'pin':'oldPin')+' '+bank[id>>4]+String(1+id%16).padStart(2,'0')+'</span>':''
  const notes=[t('auto'),t('rest'),...arr(77).map(i=>pitch(i+24))]
  const value=code<2?code:code-22
  let cells='<span></span>'+arr(n).map(i=>`<span>${i+1}</span>`).join('')
  for(let c=0;c<8;c++){
   cells+=`<strong>${names[c]}</strong>`
   for(let j=0;j<n;j++){
    const x=b[128+((bar*8+c)*16+j)*2]
    const text=c===3&&x>1?(x&127).toString(2).replace(/0/g,'').length+'×':pitch(x)
    cells+=`<button data-cell="${c*16+j}" aria-label="${names[c]} · ${j+1} · ${text}" aria-pressed="${c===tr&&j===st}" data-hit="${x>1}">${text}</button>`
   }
  }
  const pos=root.querySelector('.pc-scroll')?.scrollLeft||0
  root.hidden=false
  root.innerHTML=`<div class="pc-row"><strong>${cities[b[2]]}${this.dirty?' *':''}</strong>
  ${label('OCT',sel('bank',bank,b[29]))}${label('BPM',num('bpm',b[3],55,205))}
  ${label('Swing',num('swing',b[22],0,100))}${label('bar',sel('bar',bars,bar))}
  ${badge}<button id="pc-undo" ${this.history.length?'':'disabled'}>${t('undo')}</button></div>
  <div class="pc-scroll"><div id="pc-grid" style="grid-template-columns:65px repeat(${n},minmax(38px,1fr))">${cells}</div></div>
  <div class="pc-row"><strong>${names[tr]} · ${t('step')} ${st+1}</strong>
  ${tr===3?`<div id="pc-drums" class="pc-row">${[t('auto'),t('rest'),...hits].map((h,i)=>`<button data-hitid="${i}" aria-pressed="${i<2?code===i:code>1&&!!(code&(1<<(i-2)))}">${h}</button>`).join('')}</div>`:label('note',sel('note',notes,value))}
  ${code>1?label('vel',num('vel',(flag>>3)&15,1,15)):''}${label('level',num('level',b[level],0,100))}
  ${tr>=4?label('tone','<select id="pc-tone">'+opt([voices(0)[tr],extra[tr-4]],(mask>>(tr-4))&1)+'</select>'):''}</div>
  <div class="pc-row" id="pc-chain" style="margin-top:12px">${label('chain',sel('length',arr(8).map(i=>i+1),b[9],1))}
  ${arr(b[9]).map(i=>label(String(i+1),sel('part'+i,['A','B'],b[10+i]))).join('')}
  ${label('Loop',sel('loop',['Auto','A','B'],b[6]))}</div><p>${t('edit')}</p>`
  root.querySelector('.pc-scroll').scrollLeft=pos
  const find=id=>root.querySelector('#pc-'+id)
  const bind=(id,fn)=>{const el=find(id);if(el)el.onchange=()=>{
   if(el.value===''||!el.checkValidity()){this.draw();return}
   fn(+el.value)
  }}
  find('undo').onclick=()=>{this.song=this.history.pop();this.dirty=true;this.draw()}
  bind('tone',v=>{
   if(v===((mask>>(tr-4))&1))return
   const k=112+tr, alt=b.slice(116,120).some((x,i)=>(x^(116+i===k?128:0))&128)
   this.change([k,b[k]^128],[1,b[1]===11?11:alt?10:9])
  })
  bind('bank',v=>this.change(...cutChanges(b,v)))
  bind('bar',v=>{this.bar=v;this.draw()})
  for(const [id,idx] of [['bpm',3],['swing',22],['level',level],['length',9],['loop',6]])
   bind(id,v=>this.change([idx,v]))
  for(let i=0;i<b[9];i++)bind('part'+i,v=>this.change([10+i,v]))
  const set=v=>this.change([at,v],[at+1,v>1?(code>1?flag:96):0])
  bind('note',v=>set(v<2?v:v+22))
  bind('vel',v=>this.change([at+1,(flag&135)|(v<<3)]))
  for(const el of root.querySelectorAll('[data-hitid]'))el.onclick=()=>{
   const i=+el.dataset.hitid,mask=(code>1?code&127:0)^(1<<(i-2))
   set(i<2?i:mask?128+mask:1)
  }
  for(const el of root.querySelectorAll('[data-cell]'))el.onclick=()=>{
   const v=+el.dataset.cell
   this.track=v>>4;this.step=v&15;this.draw()
   root.querySelector('[data-cell="'+v+'"]').focus({preventScroll:true})
  }
  this.onchange()
 }
}

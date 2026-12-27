// SPDX-License-Identifier: MIT
export const size=2224, block=139, id=[125,80,76,67,1]
export function crc(bytes){
 let v=65535
 for(const b of bytes){
  v^=b<<8
  for(let i=0;i<8;i++)v=((v<<1)^((v&32768)?4129:0))&65535
 }
 return v
}
export const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>b[i]===x)
export const sum=v=>[v&127,(v>>7)&127,v>>14]
export function encode(cmd,seq,key,args=[]){
 const a=[...id,cmd,seq&127,seq>>7,...key,...args]
 if(a.some(x=>!Number.isInteger(x)||x<0||x>127))throw Error('format')
 return Uint8Array.of(240,...a,...sum(crc(a)),247)
}
export function decode(data,cmd,seq,key){
 const a=Array.from(data)
 if(a.length<18||a[0]!==240||a.at(-1)!==247||!equal(a.slice(1,5),id.slice(0,4))||
    a[6]!==cmd+64||a[7]+128*a[8]!==seq||!equal(a.slice(9,13),key))return
 if(a.slice(1,-1).some(b=>b>127)||!equal(a.slice(-4,-1),sum(crc(a.slice(1,-4)))))return
 if(a[5]!==1)throw Error('version')
 if(a[13])throw Error(['','version','stop','changed','lost','format'][a[13]]||'format')
 return a.slice(14,-4)
}
export const named=s=>/\bPorchlight[\s_-]+FM[-‑ ]?1\b/i.test(s||'')
export function pair(access){
 const select=ports=>[...ports.values()].filter(p=>p.state==='connected'&&named(p.name)&&
   (!p.manufacturer||/^Porchlight$/i.test(p.manufacturer.trim())))
 const i=select(access.inputs),o=select(access.outputs)
 if(!i.length&&!o.length)throw Error('noFM')
 if(i.length!==1||o.length!==1)throw Error('ports')
 return [i[0],o[0]]
}
export class Link{
 constructor(input,output,onLoss=()=>{}){
  this.key=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x&127)
  this.input=input;this.output=output;this.seq=0;this.onLoss=onLoss
  this.listener=e=>this.receive?.(e.data)
  this.watch=()=>{if([input,output].some(x=>x.state==='disconnected'))this.close('lost')}
  input.addEventListener('midimessage',this.listener)
  for(const p of [input,output])p.addEventListener('statechange',this.watch)
  this.tail=Promise.resolve()
 }
 close(why){
  if(this.closed)return
  this.closed=true
  this.input.removeEventListener('midimessage',this.listener)
  for(const p of [this.input,this.output])p.removeEventListener('statechange',this.watch)
  this.abort?.()
  try{this.output.clear?.()}catch{}
  for(const p of [this.input,this.output])p.close()?.catch(()=>{})
  this.onLoss(why)
 }
 send(cmd,args=[],stillCurrent=null){
  const task=this.tail.then(()=>new Promise((resolve,reject)=>{
   if(this.closed||(!this.ready&&cmd!==1))return reject(Error('lost'))
   if(this.requireLCD&&!this.confirmed&&![1,2,12].includes(cmd))return reject(Error('panelRequired'))
   if(stillCurrent&&!stillCurrent())return reject(Error('staleTurn'))
   const seq=this.seq++
   if(seq>16383){this.close('lost');return reject(Error('lost'))}
   const finish=(err,r)=>{
    clearTimeout(timer);this.abort=this.receive=null
    if(err)reject(err);else resolve(r)
   }
   const timer=setTimeout(()=>{finish(Error(cmd===1?'version':'lost'));this.close(cmd===1?'version':'lost')},1600)
   this.abort=()=>finish(Error('lost'))
   this.receive=data=>{
    try{const r=decode(data,cmd,seq,this.key);if(r)finish(null,r)}
    catch(e){finish(e);if(['lost','version'].includes(e.message))this.close(e.message)}
   }
   try{this.output.send(encode(cmd,seq,this.key,args))}
   catch(e){finish(Error('lost'));this.close('lost')}
  }))
  this.tail=task.catch(()=>{})
  return task
 }
 async hello(onOpen=()=>{}){
  await Promise.all([this.input.open(),this.output.open()])
  if(this.closed)throw Error("lost")
  onOpen()
  const a=await this.send(1)
  const v070=equal(a,[0,7,0,1,8,11,127])
  this.rc8=v070||equal(a,[0,6,8,1,8,11,127])
  this.pins=this.rc8||equal(a,[0,6,7,1,8,11,127])
  this.banks=this.pins||equal(a,[0,6,7,1,8,10,127])
  this.liveCap=this.banks||equal(a,[0,6,6,1,8,9,63])
  this.version=v070?'0.7.0':this.rc8?'0.6.8':this.pins?'0.6.7 · v11':this.banks?'0.6.7':this.liveCap?'0.6.6-live1':'0.6.5-r1'
  if(!this.liveCap&&!equal(a,[0,6,5,1,8,9,31])){this.close('version');throw Error('version')}
  if(this.requireLCD&&!this.pins)throw Error('panelRequired')
  this.ready=true
  return this.state()
 }
 async verifyPanel(){
  this.requireLCD=true
  if(!this.ready||!this.pins||this.closed)throw Error('panelRequired')
  const base=await this.detectPanel()
  if(!base.panel)throw Error('panelRequired')
  // Only a read-only snapshot distinguishes two devices with the same v11 hello.
  this.turns=this.remote=this.extended=this.lcd5=true
  const state=await this.snapshot()
  if(!state?.lcd||!state.extra)throw Error('panelRequired')
  this.confirmed=true
  return state
 }
 async detectPanel(){
  this.panel=false;this.lcd5=false;this.turns=this.remote=this.granted=undefined
  if(!this.pins)return this.state()
  let data
  try{data=await this.send(12)}catch(e){
   if(e.message==='format')return this.state() // original v11 rejects unknown opcode with status 5
   throw e
  }
  const s=this.panelSnapshot(data)
  this.panel=true
  return s
 }
 panelSnapshot(data){
  const a=data.slice(39)
  if(data.length!==64||a[0]!==1||a[21]>1||a[22]>32||a[23]>4||a[24]>1)throw Error('version')
  const masks=Array.from({length:5},(_,i)=>a.slice(1+4*i,5+4*i).reduceRight((v,x)=>v*128+x,0))
  if(masks.some((x,i)=>x>=(i===0||i===2?16384:134217728)))throw Error('format')
  const [buttons,keys,lights,lit,taps]=masks
  return {...this.unpackState(data.slice(0,39)),panel:{buttons,keys,lights,lit,taps,gate:a[21],next:a[22]-1,cut:a[23]-1,busy:a[24]}}
 }
 async snapshot(){
  if(!this.panel)return this.state()
  if(this.turns!==false){
   let data
   // Legacy devices reject 12 outright. Only probe v2 after a valid v1 turn frame.
   const v2=this.turns===true&&this.remote!==false
   const more=v2&&this.remote===true&&this.extended===true
   const at=performance.now()
   const detail=more&&this.lcd5
   try{data=await this.send(12,[detail?(this.rc8?6:5):more?4:v2?2:1])}
   catch(e){
    if(e.message!=='format')throw e
    if(detail&&this.requireLCD)throw Error('panelRequired')
    if(detail){this.lcd5=false;return this.snapshot()}
    if(more&&!this.supportsKeys){this.extended=false;return this.snapshot()}
    if(v2&&this.remote===undefined){this.remote=false;return this.snapshot()}
    if(this.turns!==undefined)throw e
    this.turns=false
   }
   if(data){
    const delta=data.slice(64,71).map(x=>x>63?x-128:x)
    const master=data[71],mode=data[72],alg=data[73]+128*data[74]
    const offset=this.rc8?183:147
    if(detail&&(data.length<offset||data.length>offset+25||data[98]!==(this.rc8?6:5)||data[130]>(this.rc8?17:16)||data[131]>5||data[134]>64||data[135]>1||data.slice(offset).some(c=>c<32)))throw Error('version')
    if(!detail&&data.length!==(more?98:v2?79:75)||v2&&data[75]!==2||master>100||mode>10||delta.includes(-64)||!(alg>=1&&alg<=256||alg>=308&&alg<=332))throw Error('version')
    const state=this.panelSnapshot(data.slice(0,64))
    this.turns=true
    const s={...state,motion:{delta,master,mode,alg}}
    if(v2){
     this.remote=true
     s.grant=data[76]+128*data[77];s.moved=data[78]
     if(s.levels.some(x=>x>100)||s.grant&&(mode>1||alg>256||s.panel.busy||s.panel.cut>=0||s.record||![9,10,11].includes(s.schema)))throw Error('version')
     if(more){
      const [tag,lo,hi,edit,shape,keys,band,track,oct,page,held]=data.slice(79)
      const values=Array.from({length:4},(_,n)=>data[90+n*2]+128*data[91+n*2])
      const ticket=lo+128*hi
      if(tag!==4||edit>(this.rc8?10:7)||shape>3||keys>1||band>2||track>7||oct>2||page>1||
        values.some(x=>x>256)||held&&held!==4&&(held<14||held>40)||
        ticket&&(held||s.record||edit===7||state.panel.gate||state.panel.cut>=0||state.panel.next>=0||state.panel.buttons||state.panel.keys))throw Error('version')
      if(detail)s.lcd=Uint8Array.from(data)
      this.supportsKeys=true
      s.extra={ticket,edit,shape,keys,band,track,oct,page,held,values}
      if(detail&&this.rc8){s.extra.mixer=data[150];s.extra.shades=Array.from({length:4},(_,j)=>data.slice(167+j*4,171+j*4).reduceRight((n,v)=>128*n+v,0))}
     }
     this.granted=s;this.deadline=at+405;this.after=this.seq
    }
    if(this.remote===false)s.legacy=true
    return s
   }
  }
  return {...this.panelSnapshot(await this.send(12)),legacy:true}
 }
 async checkSplit(){
  if(!this.supportsKeys||!this.extended||this.splitCap!==undefined)return
  this.splitCap=false
  try{
   const info=await this.send(16,[1,3])
   this.splitCap=equal(info,[1,0])
  }catch(e){if(e.message!=='format')throw e}
 }
 async press(s,a){
  if(!this.supportsKeys||!s?.extra?.ticket||s!==this.granted||this.after!==this.seq||
     performance.now()>=this.deadline||!validAction(s,a))throw Error('staleTurn')
  this.granted=null
  const n=s.extra.ticket
  if((await this.send(15,[4,n&127,n>>7,a])).length)throw Error('format')
 }
 async lift(){
  if(this.supportsKeys&&!this.closed&&(await this.send(15,[0])).length)throw Error('format')
 }
 async turn(s,encoder,dir){
  if(!this.remote||!s?.grant||s!==this.granted||this.after!==this.seq||
     performance.now()>=this.deadline||!Number.isInteger(encoder)||encoder<0||encoder>=7||
     (dir!==1&&dir!==-1)||encoder!==2&&(s.panel.gate||s.panel.next>=0))throw Error('staleTurn')
  this.granted=null
  if((await this.send(14,[2,s.grant&127,s.grant>>7,encoder*2+(dir>0)])).length)throw Error('format')
 }
 async gesture(action){
  if(!this.panel||!Number.isInteger(action)||action<0||action>=20)throw Error('version')
  if((await this.send(13,[action])).length)throw Error('format')
 }
 async state(){return this.unpackState(await this.send(2))}
 unpackState(a){
  if(a.length!==(this.banks?39:38)||a[38]>15)throw Error('format')
  const fields=Array.from({length:18},(_,i)=>a[2*i]+128*a[2*i+1])
  const [run,record,city,bpm,bar,step,mute,solo,grid,revision,...levels]=fields
  if(run>1||record>1||city>=(this.banks?32:16)||bpm<55||bpm>205||bar>7||![12,14,16].includes(grid)||a[36]>3)throw Error('format')
  return {run,record,city,bpm,bar,step,mute,solo,grid,revision,levels,bank:a[36],schema:a[37],tones:a[38]||0}
 }
 async read(){
  await this.send(4)
  const bytes=new Uint8Array(size)
  for(let i=0;i<16;i++){
   const [index,...n]=await this.send(5,[i])
   if(index!==i||n.length!==2*block||n.some(x=>x>15))throw Error('format')
   for(let j=0;j<block;j++)bytes[i*block+j]=n[j*2]+16*n[j*2+1]
  }
  if(bytes[1]===11&&!this.pins)throw Error('pinMismatch')
  return validate(bytes)
 }
 async write(before,draft,backup=()=>{}){
  const data=validate(draft.slice())
  if(data[1]===11&&!this.pins)throw Error('pinMismatch')
  if(!this.banks&&(data[2]>=16||data[1]!==9))throw Error('version')
  if(!equal(before,await this.read()))throw Error('changed')
  backup(before)
  for(let i=0;i<16;i++){
   const chunk=Array.from(data.slice(i*block,(i+1)*block))
   await this.send(6,[i,...chunk.flatMap(b=>[b&15,b>>4])])
  }
  try{
   await this.send(7,sum(crc(data)))

  }catch(e){
   if(['stop','changed','format'].includes(e.message))throw e
   throw Error('verify')
  }
  try{if(equal(data,await this.read()))return}catch{}
  throw Error('verify')
 }
}
export function validate(b){
 if(!(b instanceof Uint8Array)||b.length!==size||b[0]!==80||![9,10,11].includes(b[1]))throw Error('schema')
 if(b[1]===10&&!b.slice(116,120).some(x=>x&128))throw Error('format')
 const pin=b[1]===11
 if(pin&&!b.slice(120,128).some(v=>v&128)&&!(b[112]&128))throw Error('format')
 const limits=[80,11,31,205,11,2,2,1,2,8,...Array(8).fill(1),100,100,100,100,100,5,1,255,255,255,100,3,8,15]
 if(b[3]<55||!b[9])throw Error('format')
 for(let i=2;i<128;i++){
  if(pin&&i===112&&b[2]===0)continue
  if(pin&&i>=120&&b[i]>=129&&b[i]<=192)continue
  const max=limits[i]??(i<40?27:i<56?100:i<72?7:i<104?100:i<120?(i>=116&&b[1]>=10?255:127):64)
  if(b[i]>max)throw Error('format')
 }
 for(let i=128;i<2176;i+=2){
  const v=b[i]
  if((v>1&&(((i-128)>>5)%8===3?v<129:v<24||v>100))||(b[i+1]&7)>5)throw Error('format')
 }
 if(b.slice(2176).some(x=>x>100))throw Error('format')
 return b
}
export function pack(b){
 return JSON.stringify({type:'Porchlight/FM1',version:1,song:Array.from(validate(b)),crc16:crc(b)})
}
export function unpack(text){
 let p
 try{p=JSON.parse(text)}catch{throw Error('format')}
 if(p?.type!=='Porchlight/FM1'||p.version!==1||!Array.isArray(p.song)||p.song.length!==size||
    p.song.some(x=>!Number.isInteger(x)||x<0||x>255)||crc(p.song)!==p.crc16)throw Error('format')
 return validate(Uint8Array.from(p.song))
}

export function validAction(s,a){
 const x=s?.extra
 if(!x?.ticket||!Number.isInteger(a)||a<0||a>127||s.record)return false
 const b=a&63
 if(s.lcd?.[98]===6&&(a===50||a===51))return true
 if(s.lcd?.[98]===6&&(b===41||x.edit===3&&b>=14&&b<=40))return false
 if(b===7||b===11||b>=50||x.edit>=4&&(b<4||b>=14&&b<=40))return false
 if(b===41&&(x.edit||x.keys)||b>=42&&(x.edit>=4||!(x.edit||x.shape||x.keys)))return false
 return a<64||b===4&&!x.edit&&!x.shape||b>=14&&b<=40
}
export function keyContext(s){
 if(!s?.extra?.ticket)return ''
 const x=s.extra
 return [s.city,s.run,s.bank,s.revision,s.bar>=4,x.edit,x.shape,x.keys,x.band,x.track,x.oct,x.page,x.mixer,...x.values].join('/')
}

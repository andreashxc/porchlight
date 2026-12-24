// One frame in flight. Device clock owns the grid. No retry, backlog or implicit restart.
export function payload(e){
 return [e.i&127,(e.i>>7)&127,e.bass,e.gtr,e.root+1,+e.busy|(+e.fresh<<1)|(+e.fill<<2)|(+e.gap<<3),e.bpm-55]
}
export class LiveSend{
 constructor(link,city,fail){
  if(!link?.ready||!link.liveCap)throw Error('version')
  this.link=link;this.city=city;this.fail=fail;this.next=0
 }
 async push(e,age){
  if(this.closed)return
  if(this.sending||age>.065||e.i!==this.next++||this.link.seq>16380)return this.abort()
  this.sending=true
  try{
   if(e.i===0){
    this.armed=true
    await this.link.send(9,[1,this.city,e.bpm-55])
   }
   if(!this.closed)await this.link.send(10,payload(e))
  }catch{if(!this.closed)this.abort()}
  finally{this.sending=false}
 }
 abort(){this.end();this.fail()}
 end(){
  if(this.closed)return
  this.closed=true
  if(this.armed)this.link.send(11).catch(()=>{})
 }
}

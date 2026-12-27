// Prototype, local pair only. Explicit start, no reconnect/replay. A renewed
// lease cannot enable the route once the FM-1 has left it.
export function lease(change){
 let active=null
 const close=()=>{
  const p=active;if(!p)return
  active=null;clearTimeout(p.timer)
  if(!p.link.closed&&p.sent)p.link.send(16,[1,0]).catch(()=>{})
  change(false)
 }
 async function start(link,valid,fail){
  if(active||!link.splitCap||!link.supportsKeys||!valid())return
  const p=active={link}
  change(false)
  async function step(n){
   if(active!==p)return
   try{
    if(!valid())return close()
    if(n===1){
     const info=await link.send(16,[1,3])
     if(active!==p)return
     if(info.length!==2||info[0]!==1||info[1]||!valid())throw Error('precondition')
    }
    p.sent=true
    const reply=await link.send(16,[1,n],()=>active===p&&valid())
    if(active!==p)return
    if(reply.length!==1||reply[0]!==1||!valid())throw Error('expired')
    p.ready=true
    change(true)
    p.timer=setTimeout(()=>step(2),600)
   }catch(e){if(active===p){close();fail(e)}}
  }
  return step(1)
 }
 return {start,close,get active(){return !!active},get ready(){return !!active?.ready}}
}

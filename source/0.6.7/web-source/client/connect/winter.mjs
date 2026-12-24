// Display only. No changes to the emulated package, MIDI or song memory.
import {artwork} from './scenes.mjs?p14'
const read=async f=>{const r=await fetch(new URL(f,import.meta.url));if(!r.ok)throw Error('LCD');return r.arrayBuffer()}
let paint,decoder
export const displayReady=read('./display.wasm').then(b=>WebAssembly.instantiate(b)).then(a=>a.instance.exports).catch(()=>null)
export const visualReady=Promise.all([read('./scenes.bin?p14'),displayReady]).then(([b,d])=>{
 if(b.byteLength===345600&&d){paint=artwork(b);decoder=d}
}).catch(()=>{})
export function paintMirror(px,s){if(paint&&s.grant!==undefined)paint(px,s)}
const knownTempo=new Map([891818237,750792509,550602362,-735896902,1428151272,141949181,-1721005369,523771348,-473216584,209987417,-411190533,-33002929,1425858892,-1518802028,-277267742,5804898,1134740068,1705519064,1017744808,1135648670,167713743,1444594808,714132803,1782113337,1016464147,-517081917,-888215363,-2014598542,-1904631878,214262351,1460577045,-982456379,331992070,907760638,137713020,-849802040,1745540990,1590698033,861885393,564891652,-1622223318,205149566,1309084389,1210645813,1942081983,-1279606146,-411456074,1748278472,-1896995219,-1348318120,415470346,1280297933,1526204376,1621718067,-2016998527,856820666,991415091,2016940547,655299862,257606428,1996778896,1784466438,1420303621,802255323,-515538035,1224588274,-808732756,-634453078,1878654583,835225978,-1116532425,-1614419957,1272608998,-628178796,-587682842,1856673601,-414602949,430900393,953761136,-1579177255,-569578264,1223806000,-1587407687,-965154961,-645048311,475659262,326917302,-1311095730,-1627120938,175300494,450900671,1737422793,1748664586,1199919575,1109383169,-1492161607,2076354221,1436118205,-36856987,-1116192019,1006232728,-1018894686,1668351773,2134232660,1369122810,725187641,-1665165179,-1896855727,-2067077979,1072487557,767945476,1074076690,1395944033,-974681432,-1835340410,-278019658,-1970151920,-1443723094,1899625823,1930465638,-1801294417,-1080386905,929360138,-1345017304,-610704938,1477765333,1820210917,493868237,1905661665,-1750927723,76911636,-865846178,2064145509,1386384608,-1449981586,-1613112532,-1254960604,453357860,-1797683240,1580263120,1149597625,-1295724257,1930222004,-1893891479,1746635771,-983777384,-506922613,-634274464,1001638429,859005165,-1545299652].map((h,i)=>[h,55+i]))
const cities=[20,22,23,25,26,27,28,29,24], tables=new Map()
const hash=(px,start,end,w)=>{
 let h=0
 for(let y=start;y<end;y++)for(let x=0;x<w;x++)h=Math.imul(h^px[y*240+x],16777619)
 return h
}
// Decode only the old emulator's exact, known HOME header. Other pages pass through.
function original(city,bpm,bank,step,grid){
 const ptr=decoder.panel(city,bpm,0,step,grid,bank,0,0,0,0,1,0,-1,-1)
 return new Uint16Array(decoder.memory.buffer,ptr,19200)
}
function table(city){
 const grid=city===23?14:city===27?12:16
 const ref=original(city,70,0,-1,grid),name=hash(ref,0,32,240)
 return {grid,name,tempos:knownTempo,banks:new Map(),steps:new Map()}
}
export function winterFrame(px,pos){
 if(!paint||pos<16||pos>24||!Number.isInteger(pos))return
 const city=cities[pos-16]
 if(!tables.has(city))tables.set(city,table(city))
 const {grid,name,tempos,banks,steps}=tables.get(city)
 if(hash(px,0,32,240)!==name)return
 const find=(map,y,end,w,lo,hi,render)=>{
  const h=hash(px,y,end,w)
  if(!map.has(h))for(let i=lo;i<=hi;i++){
   const key=hash(render(i),y,end,w)
   map.set(key,i);if(key===h)break
  }
  return map.get(h)
 }
 const bpm=find(tempos,34,49,80,55,205,n=>original(city,n,0,-1,grid))
 const bank=find(banks,50,64,92,0,3,n=>original(city,70,n,-1,grid))
 const step=find(steps,67,78,240,-1,grid-1,n=>original(city,70,0,n,grid))
 if(bpm===undefined||bank===undefined||step===undefined)return
 const before=original(city,bpm,bank,step,grid)
 for(let i=0;i<19200;i++)if(before[i]!==px[i])return
 paint(px,{city,bpm,bank,step,grid,grant:0})
}

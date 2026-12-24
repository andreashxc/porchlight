// Keep scene defaults in sync with engine.c brass_level and PL_CUT.
// User levels are independent in verse and chorus.
function partFive(city,cut,chorus){
 if(city===30&&cut>=2)return chorus?48:38
 if(city===27&&(cut===1||cut===3))return chorus?43:34
 if(city===0&&cut===1)return chorus?50:45
 if(city===3&&cut===3)return chorus?54:48
 return 0
}
export function cutChanges(b,cut){
 const pairs=[[29,cut]]
 for(const k of [44,52])
  if(b[k]===partFive(b[2],b[29],k===52))pairs.push([k,partFive(b[2],cut,k===52)])
 return pairs
}

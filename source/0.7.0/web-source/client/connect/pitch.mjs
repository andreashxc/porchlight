// Monophonic normalized autocorrelation. Read-only time-domain data. Equal temperament, A4 = 440 Hz.
const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
export function detector(size,rate){
 const step=Math.max(1,Math.round(rate/24000)),fs=rate/step,n=Math.floor(size/step)
 const x=new Float32Array(n),max=Math.min(Math.floor(n/3),Math.ceil(fs/42)+1),corr=new Float32Array(max+1)
 return input=>{
  let mean=0
  for(let i=0,j=0;i<n;i++){
   let sum=0
   for(let k=0;k<step;k++)sum+=input[j++]
   mean+=(x[i]=sum/step)
  }
  mean/=n
  let power=0
  for(let i=0;i<n;i++){const a=x[i]-=mean;power+=a*a}
  if(!(power>n*.0025**2))return null
  let left=power,right=power,peak=0,first=0
  for(let lag=1;lag<=max;lag++){
   left-=x[n-lag]**2;right-=x[lag-1]**2
   let cross=0
   for(let i=0;i<n-lag;i++)cross+=x[i]*x[i+lag]
   const v=corr[lag]=cross/Math.sqrt(left*right)
   if(!first&&v<=0)first=lag
   if(first&&v>peak)peak=v
  }
  // Prefer the first strong peak, rejecting subperiods of a bright string.
  const threshold=Math.max(.86,peak*.96)
  for(let k=first+1;k<max;k++){
   const a=corr[k-1],b=corr[k],c=corr[k+1]
   if(b<threshold||b<=a||b<c)continue
   let period=k+.5*(a-c)/(a-2*b+c)
   const cycles=Math.floor((max-2)/period)
   if(cycles>1){
    const j=Math.round(cycles*period),u=corr[j-1],v=corr[j],w=corr[j+1]
    if(v>threshold&&v>=u&&v>w)period=(j+.5*(u-w)/(u-2*v+w))/cycles
   }
   const hz=fs/period
   return hz>=42&&hz<=1350?69+12*Math.log2(hz/440):null
  }
  return null
 }
}
export function tracker(size,rate){
 const detect=detector(size,rate),history=[]
 return input=>{
  const pitch=detect(input)
  if(pitch===null){history.length=0;return null}
  history.push(pitch)
  if(history.length>3)history.shift()
  if(history.length<2)return null
  const sorted=history.slice().sort((a,b)=>a-b)
  if(sorted[1]-sorted[0]>.45&&(sorted.length===2||sorted[2]-sorted[1]>.45))return null
  const m=sorted[1],key=Math.round(m)
  return {note:names[key%12]+(Math.floor(key/12)-1),cents:Math.round(100*(m-key))||0}
 }
}

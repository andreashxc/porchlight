// No generic permission probe. The user must pick a named, non-default endpoint.
export function eligible(d){
 return !!(d?.kind==='audioinput'&&d.deviceId&&d.label?.trim()&&!['default','communications'].includes(d.deviceId)&&
  !/microphone|built.in|macbook|airpods|webcam|facetime|микрофон|マイク|마이크|麦克风|麥克風|porchlight|fm[ -]?1\b|loopback|blackhole|stereo mix|soundflower|virtual|aggregate|\bmic\b/i.test(d.label))
}
export async function list(media=navigator.mediaDevices){
 if(!media?.getUserMedia||!media.enumerateDevices)throw Error('api')
 return (await media.enumerateDevices()).filter(eligible)
}
export async function open(d,ch,media=navigator.mediaDevices,current=()=>true){
 if(!eligible(d)||![0,1].includes(ch))throw Error('choose')
 const match=(await list(media)).filter(x=>x.deviceId===d.deviceId&&x.label===d.label)
 if(!current()||match.length!==1)throw Error('gone')
 const stream=await media.getUserMedia({video:false,audio:{deviceId:{exact:d.deviceId},channelCount:{ideal:2},
   echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
 try{
  const [track]=stream.getAudioTracks(),s=track.getSettings()
  if(stream.getTracks().length!==1||track.readyState!=='live'||track.label!==d.label||
     s.deviceId!==d.deviceId||!Number.isInteger(s.channelCount)||s.channelCount<=ch||
     s.autoGainControl||s.noiseSuppression||s.echoCancellation)throw Error('gone')
  return stream
 }catch(e){stream.getTracks().forEach(t=>t.stop());throw Error('gone')}
}

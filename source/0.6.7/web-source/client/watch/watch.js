const copy = {
 en:['Porchlight on the FM‑1','40-second Porchlight performance on the FM‑1','Watch the MP4','Recorded with Porchlight 0.6.3 in FM1-EMU.','Play it yourself'],
 ru:['Porchlight на FM‑1','40 секунд игры на FM‑1 с Porchlight','Открыть MP4','Записано в эмуляторе FM1-EMU с прошивкой Porchlight 0.6.3.','Попробовать в браузере'],
 'zh-cn':['在 FM‑1 上演奏 Porchlight','Porchlight 演奏示范，时长 40 秒','播放 MP4','使用 FM1-EMU 模拟器和 Porchlight 0.6.3 固件录制。','在线演奏'],
 ko:['FM‑1으로 연주하는 Porchlight','40초간의 Porchlight 연주 영상','MP4 재생','Porchlight 0.6.3을 실행한 FM1-EMU에서 녹음했습니다.','직접 연주하기'],
 ja:['FM‑1で演奏するPorchlight','Porchlightの演奏デモ（40秒）','MP4を再生','Porchlight 0.6.3を使ってFM1-EMUで収録しました。','ブラウザで演奏する']
};
let saved;
try{saved=localStorage.getItem('porchlight.language');}catch{}
const query=new URLSearchParams(location.search).get('lang');
const code=query||saved||navigator.language.toLowerCase().split('-')[0].replace(/^zh$/,'zh-cn');
const lang=Object.hasOwn(copy,code)?code:'en';
const [title,label,mp4,caption,back]=copy[lang];
document.documentElement.lang=lang==='zh-cn'?'zh-CN':lang;
document.title=label;
document.querySelector('h1').textContent=title;
document.querySelector('video').setAttribute('aria-label',label);
document.querySelector('video a').textContent=mp4;
document.querySelector('p').textContent='Urbana · Kansas City · Berwyn · Wicker Park · Oak Park. '+caption;
const link=document.querySelector('nav a');
link.textContent=back;
if(query)link.href='../?lang='+lang;

import {presetRows} from './preset-locale.js?v=067p8';
const dict={
 en:['Site language','An emo band in your hand','Preset','Inspiration','Rhythm','Sound','Player’s guide','Firmware on GitHub','Created by manuilov.com','Credits','Power off','Starting audio…','Ready','Playing','Sound didn’t start. On iPhone, open the share menu and choose Open in Safari, then flip the switch again.','FM‑1 power','Tap a control to resume audio.'],
 ru:['Язык сайта','Эмо-группа на ладони','Пресет','Вдохновение','Ритм','Звучание','Инструкция','Прошивка на GitHub','Автор — manuilov.com','Авторы и лицензии','Выключено','Запуск звука…','Готово','Воспроизведение','Звук не запустился. На iPhone открой меню «Поделиться», выбери «Открыть в Safari» и включи FM‑1 снова.','Питание FM‑1','Нажми на клавишу, чтобы вернуть звук.'],
 'zh-cn':['网站语言','掌中的 Emo 乐队','预设','灵感','节奏','音色特点','使用指南','在 GitHub 获取固件','由 manuilov.com 制作','致谢与许可','电源已关闭','正在启动音频…','就绪','播放中','声音未启动。在 iPhone 上，请打开分享菜单，选择“在 Safari 中打开”，然后重新打开电源。','FM‑1 电源','轻触琴键以恢复声音。'],
 ko:['사이트 언어','손안의 이모 밴드','프리셋','영감','리듬','사운드 특징','사용 안내서','GitHub 펌웨어','제작 manuilov.com','크레딧 및 라이선스','전원 꺼짐','오디오 시작 중…','준비 완료','재생 중','소리가 나지 않습니다. iPhone에서 공유 메뉴의 Safari에서 열기를 선택한 다음 전원을 다시 켜세요.','FM‑1 전원','건반을 눌러 소리를 다시 켜세요.'],
 ja:['サイトの言語','手のひらのエモバンド','プリセット','ルーツ','リズム','サウンドの特徴','プレイヤーガイド','GitHub のファームウェア','制作：manuilov.com','クレジットとライセンス','電源オフ','オーディオ起動中…','準備完了','再生中','音が出ない場合は、iPhone の共有メニューで「Safari で開く」を選び、電源を入れ直してください。','FM‑1 の電源','キーを押すと音が再開します。']
};
const productShort={"en": "Web 0.7.0", "ru": "Веб-версия 0.7.0", "zh-cn": "网页版 0.7.0", "ko": "웹 버전 0.7.0", "ja": "ウェブ版 0.7.0"};
const product={"en": "FM‑1 · Web", "ru": "FM‑1 · Веб-версия", "zh-cn": "FM‑1 · 网页版", "ko": "FM‑1 · 웹 버전", "ja": "FM‑1 · ウェブ版"};

const download={en:'Download',ru:'Скачать','zh-cn':'下载',ko:'다운로드',ja:'ダウンロード'};
const summary={"en": "25 presets · 100 arrangements · 256 variation settings for the whole band or individual tracks", "ru": "25 пресетов · 100 аранжировок · 256 вариантов исполнения для всей группы или отдельных дорожек", "zh-cn": "25 个预设 · 100 种编曲 · 256 种变化设置，可用于整个乐队或单独的音轨", "ko": "프리셋 25개 · 편곡 100개 · 밴드 전체 또는 개별 트랙에 적용할 수 있는 변주 설정 256가지", "ja": "25のプリセット · 100のアレンジ · バンド全体にも個別のトラックにも使える256通りのバリエーション設定"};
const presetLocked={en:'Exit Memory or stop recording before choosing a preset.',ru:'Закрой меню Memory или останови запись, чтобы выбрать пресет.','zh-cn':'请先退出存储菜单或停止录音，再选择预设。',ko:'메모리 화면을 닫거나 녹음을 멈춘 뒤 프리셋을 선택하세요.',ja:'メモリー画面を閉じるか録音を停止してから、プリセットを選んでください。'};
export function announcePreset(locked=false){document.getElementById('preset-status').textContent=locked?presetLocked[lang]:'';}
const feedback={en:'Feedback',ru:'Обратная связь','zh-cn':'反馈',ko:'피드백',ja:'フィードバック'};
const keys=['lang','presets','preset','inspiration','meter','sound','guide','firmware','demo','credits','off','starting','ready','playing','blocked','power','resume'];
const powerCopy={en:['Turn on FM‑1','Turn off FM‑1'],ru:['Включить FM‑1','Выключить FM‑1'],'zh-cn':['开启 FM‑1','关闭 FM‑1'],ko:['FM‑1 켜기','FM‑1 끄기'],ja:['FM‑1 をオンにする','FM‑1 をオフにする']};
let state='off',lang='en';
const $=id=>document.getElementById(id);
export function status(key){state=key;const e=$('state');const value=dict[lang][keys.indexOf(state)];if(e.textContent!==value)e.textContent=value;const button=$('power-switch');const copy=powerCopy[lang][['off','blocked'].includes(state)?0:1];const txt=state==='starting'?value:copy;button.setAttribute('aria-label',txt);}
const accessibility={
 en:['Site','Play Porchlight on the FM‑1','FM‑1 control panel','Porchlight display','% knob','Upper key %','Lower key %'],
 ru:['Навигация','Игра на FM‑1','Панель управления FM‑1','Экран Porchlight','Ручка %','Верхняя клавиша %','Нижняя клавиша %'],
 'zh-cn':['网站导航','在 FM‑1 上演奏','FM‑1 控制面板','Porchlight 显示屏','% 旋钮','上排第 % 个键','下排第 % 个键'],
 ko:['사이트 메뉴','FM‑1 연주','FM‑1 조작 패널','Porchlight 화면','% 노브','윗줄 %번 건반','아랫줄 %번 건반'],
 ja:['サイトメニュー','FM‑1で演奏','FM‑1の操作パネル','Porchlightの画面','%ノブ','上段の%番キー','下段の%番キー']
};
const playWords={
 en:['Play it yourself','Hear it play','Take over','Stop demo'],
 ru:['Попробуй сыграть','Послушай демо','Играть дальше','Остановить демо'],
 'zh-cn':['开始演奏','试听演示','接着演奏','停止演示'],
 ko:['직접 연주','데모 듣기','직접 이어서 연주','데모 정지'],
 ja:['演奏する','デモを聴く','演奏を引き継ぐ','デモを停止']
};
export function demoLabel(){
 const active=$('play-demo').dataset.active==='true';
 const [manual,demo,takeOver,stop]=typeof matchMedia==='function'&&matchMedia('(max-width:520px), (orientation:landscape) and (max-height:390px)').matches?({ru:['Играть','Демо','Играть','Стоп'],en:['Play','Listen','Take over','Stop'],ko:['직접 연주','데모 듣기','연주','정지'],ja:['演奏','デモを聴く','演奏','停止']}[lang]||playWords[lang]):playWords[lang];
 $('play-manual-label').textContent=active?takeOver:manual;
 $('play-demo-label').textContent=active?stop:demo;
}
export function initLocale(){
 if(typeof matchMedia==='function')matchMedia('(max-width:520px), (orientation:landscape) and (max-height:390px)').addEventListener?.('change',demoLabel);
 const select=$('locale'), control=select.closest('.locale-control');
 select.addEventListener('pointerdown',()=>{control.dataset.pointer='';});
 document.addEventListener('keydown',e=>{
  if(e.key==='Tab'||e.target===select)delete control.dataset.pointer;
 },true);
 function apply(x,save=false){
  lang=Object.hasOwn(dict,x)?x:'en';select.value=lang;$('locale-value').textContent=select.selectedOptions[0].textContent;
  document.documentElement.lang=lang==='zh-cn'?'zh-CN':lang;
  if(save){
   try{localStorage.setItem('porchlight.language',lang);}catch{}
   const url=new URL(location.href);
   if(url.searchParams.has('lang')){url.searchParams.set('lang',lang);history.replaceState(history.state,'',url);}
  }
  for(const e of document.querySelectorAll('[data-i18n]'))e.textContent=e.dataset.i18n==='product'?product[lang]:e.dataset.i18n==='productShort'?productShort[lang]:e.dataset.i18n==='download'?download[lang]:e.dataset.i18n==='feedback'?feedback[lang]:dict[lang][keys.indexOf(e.dataset.i18n)];
  $('firmware-note').textContent='0.7.0';
  $('catalog').textContent=lang==='ru'?'Каталог':'Catalog';
  $('quick-start').textContent=lang==='ru'?'Кнопки находятся на корпусе. L — нижний ряд, U — верхний. Клик по LCD открывает карту. SELECT и PRESETS меняются на один шаг за клик или движение вверх и вниз. Для точного выбора используйте − и +.':'Use the physical buttons. L means lower keys and U means upper keys. Click the LCD for this map. Click or drag SELECT and PRESETS for one step, or use − and +.';
  $('quick-note').textContent=lang==='ru'?'FM‑1 хранит песню в выбранном слоте после выключения. В эмуляторе слоты живут только до выключения или перезагрузки. SAVE хранит данные песни и шаги записи. Аудио и Solo не сохраняются.':'FM‑1 song slots persist after power off. Browser slots last only until power off or reload. SAVE stores song data and recorded steps. It excludes audio and Solo.';
  $('preset-summary').textContent=summary[lang];
  document.querySelector('footer [data-i18n=credits]').href='./credits/index.html?lang='+lang;
  const github=$('github');github.href='#quick';github.textContent=lang==='ru'?'Управление':'Controls';
  select.setAttribute('aria-label',dict[lang][0]);
  $('audio-feedback').textContent=dict[lang][14];
  [...document.querySelectorAll('#presets tbody tr')].forEach(row=>{
   const i=+row.querySelector('[data-preset]').dataset.preset;
   const [ref,sound]=presetRows[lang][i];row.querySelector('.reference').textContent=ref;row.querySelector('.sound').textContent=sound;
  });
  const [nav,studio,panel,screen,knob,upper,lower]=accessibility[lang];
  document.querySelector('.masthead nav').setAttribute('aria-label',nav);
  $('instrument').setAttribute('aria-label',studio);
  document.querySelector('.hardware').setAttribute('aria-label',panel);
  document.querySelector('.screen').setAttribute('aria-label',screen);
  document.querySelectorAll('.knob').forEach(el=>{
   const name=el.querySelector('text').textContent;
   el.setAttribute('aria-label',name.startsWith('KNOB')?name:knob.replace('%',name));
  });
  for(const [selector,pattern] of [['.pad.upper-pad',upper],['.pad:not(.upper-pad)',lower]]){
   document.querySelectorAll(selector).forEach((el,i)=>el.setAttribute('aria-label',pattern.replace('%',i+1)));
  }
  if($('preset-status').textContent)announcePreset(true);
  demoLabel();status(state);
  // A native select can flush microtasks between its change listeners.
  // Let dependent panels read the new language only after this pass.
  document.dispatchEvent(new Event('porchlight:locale'));
 }
 let stored='';try{stored=localStorage.getItem('porchlight.language');}catch{}
 apply(new URLSearchParams(location.search).get('lang')||stored||navigator.language.toLowerCase().split('-')[0].replace(/^zh$/,'zh-cn'));
 select.addEventListener('change',()=>{
  apply(select.value,true);
  if(control.hasAttribute('data-pointer'))select.blur();
 });
}

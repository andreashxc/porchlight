const words={
 en:['Guide','Player’s guide','Drag the guide or move it with the arrow keys. Page Up and Page Down turn pages.','Zoom in','Zoom out','Close guide','Previous page','Next page','Download PDF (A5)','Download PDF (A4, two pages per sheet)'],
 ru:['Инструкция','Инструкция','Перетаскивай инструкцию или перемещай стрелками. Листай клавишами Page Up и Page Down.','Увеличить','Уменьшить','Закрыть инструкцию','Предыдущая страница','Следующая страница','Скачать PDF (A5)','Скачать PDF (A4, две страницы на листе)'],
 'zh-cn':['指南','演奏指南','拖动页面或按方向键移动指南。按 Page Up 或 Page Down 翻页。','放大','缩小','关闭指南','上一页','下一页','下载 A5 版 PDF','下载 A4 版 PDF（每张纸两页）'],
 ko:['안내서','연주 안내서','안내서를 드래그하거나 방향키로 옮기세요. Page Up과 Page Down으로 페이지를 넘기세요.','확대','축소','안내서 닫기','이전 페이지','다음 페이지','A5 PDF 다운로드','A4 PDF 다운로드(한 장에 두 페이지)'],
 ja:['ガイド','プレイヤーガイド','ドラッグまたは矢印キーでガイドを移動できます。Page UpとPage Downでページをめくれます。','拡大','縮小','ガイドを閉じる','前のページ','次のページ','A5 版 PDF をダウンロード','A4 版 PDF をダウンロード（1 枚に 2 ページ）'],
};
const $=id=>document.getElementById('guide-'+id);
const launch=$('launch'), book=$('book'), grip=$('grip'), frame=$('page');
const front=$('front');
const facing=$('facing'), leaves=[frame.parentElement,facing.parentElement];
const prev=$('prev'), next=$('next'), zoom=$('zoom'), shut=$('close'), pdf=$('pdf'), printPdf=$('print');
const formats=$('formats'), formatList=$('formats-list'), downloadBox=formats.parentElement;
const formatNames={en:'Choose PDF format',ru:'Выбрать формат PDF','zh-cn':'选择 PDF 纸张尺寸',ko:'PDF 용지 크기 선택',ja:'PDF の用紙サイズを選択'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const wideLayouts=[[1],[2,3],[4,5],[6,7],[8,9],[10,11],[12,13],[14]];
const pages=wideLayouts.flat().length;
const narrow=matchMedia('(max-width:720px)');
const narrowLayouts=wideLayouts.flat().map(n=>[n]);
let layouts=narrow.matches?narrowLayouts:wideLayouts;
const root=new URL('./guide/0.7.0/pages/',import.meta.url);
const src=(l,n,ext='webp')=>new URL(l+'-'+n+'.'+ext+'?v=070g14',root).href;
let lang, layout=0, ticket=0, expanded=false, pos=null, drag=null;
let flight, folds=[], turnMotions=[], closing=false, coverMode=true, coverDragged=false;
const openWords={en:'Open the guide',ru:'Открыть инструкцию','zh-cn':'打开指南',ko:'안내서 열기',ja:'ガイドを開く'};
const clamp=(x,lo,hi)=>Math.min(Math.max(x,lo),Math.max(lo,hi));
const local=()=>words[lang];
function labelButton(e,t){e.setAttribute('aria-label',t);e.title=t;}
function syncText(){
 const [mini,title,move,more,less,close,back,forward,pdfName,printName]=local();
 $('launch-label').textContent=mini;$('book-title').textContent=title;labelButton(front,openWords[lang]);$('move').textContent=move;
 labelButton(zoom,expanded?less:more);labelButton(shut,close);labelButton(prev,back);labelButton(next,forward);
 labelButton(formats,formatNames[lang]);
 for(const [link,suffix,name] of [[pdf,'',pdfName],[printPdf,'-2up',printName]]){
  labelButton(link,name);
  link.download='Porchlight-'+lang+suffix+'.pdf';
  link.href=new URL('./guide/0.7.0/'+link.download+'?v=070g14',import.meta.url);
 }
}
function syncLocale(){
 const l=document.documentElement.lang.toLowerCase();
 const wanted=Object.hasOwn(words,l)?l:'en';
 if(lang===wanted)return;
 lang=wanted;$('cover').src=src(lang,'cover');syncText();
 if(!book.hidden){if(coverMode){syncCoverNav();loadFront();}else{cancelUnfold();cancelTurn();show(true);}}
}
function cancelUnfold(){for(const f of folds)f.cancel();folds=[];}
function unfold(closing=false){
 cancelUnfold();
 if(reduce.matches)return;
 for(const [i,leaf] of leaves.entries()){
  if(leaf.hidden)continue;
  const bent=`rotateY(${i===0?86:-86}deg)`;
  folds.push(leaf.animate(
   [{transform:closing?'none':bent},{transform:closing?bent:'none'}],
   {duration:closing?220:520,easing:closing?'ease-in':'cubic-bezier(.18,.8,.22,1)',fill:'both'}
  ));
 }
}
function show(swapLanguage=false){
 const shown=layouts[layout];
 const single=shown.length===1;
 book.classList.toggle('is-single',single);
 facing.parentElement.hidden=single;
 if(pos)place(pos.x,pos.y,true);
 [frame,facing].forEach((img,i)=>{
  const n=shown[i];img.hidden=n==null;
  if(img.hidden){img.removeAttribute('src');return;}
  const url=src(lang,n);
  img.style.visibility=swapLanguage?'hidden':'';
  img.onload=img.onerror=()=>{if(img.src===url)img.style.visibility='';};
  img.src=url;
 });
 loadText(shown);
 updateCount(shown);
 prev.disabled=layout===0;next.disabled=layout===layouts.length-1;
 for(const n of layouts[layout+1]??[]){const warm=new Image();warm.src=src(lang,n);}
}
function cancelTurn(){for(const motion of turnMotions)motion.cancel();turnMotions=[];}
function step(d){
 const n=clamp(layout+d,0,layouts.length-1);if(n===layout||closing)return;
 if(coverMode){if(d>0)openCover();return;}
 cancelUnfold();cancelTurn();
 if(n===0){
  const cx=pos.x+book.offsetWidth/2,cy=pos.y+book.offsetHeight/2;
  layout=0;++ticket;setCover(true);loadFront();
  place(cx-book.offsetWidth/2,cy-book.offsetHeight/2,true);
  focusCover();
  return;
 }
 layout=n;show();
 if(!reduce.matches){
  for(const img of [frame,facing]){
   if(img.hidden)continue;
   turnMotions.push(img.animate(
    [{transform:`translateX(${d*14}px)`,opacity:.72},{transform:'none',opacity:1}],
    {duration:175,easing:'cubic-bezier(.22,.74,.32,1)'}
   ));
  }
 }
}
function limits(){
 const v=window.visualViewport;
 return {left:Math.max(0,v?.offsetLeft||0)+12,top:Math.max(0,v?.offsetTop||0)+50,width:v?.width||innerWidth,height:(v?.height||innerHeight)-38};
}
function place(x,y,overhang=false){
 const b=limits(), w=book.offsetWidth,h=book.offsetHeight;
 // Keep the controls reachable, even after dragging, zooming or resizing.
 const visible=book.querySelector(".paper-tabs").offsetWidth+6;
 const minX=overhang?b.left+visible-w:b.left;
 const maxX=b.left+b.width-(overhang?visible+24:w+24);
 const minY=b.top+(expanded?0:Math.ceil(w*.028));
 // While moving, keep the top grab area and both PDF choices reachable.
 const reveal=overhang?Math.min(h,84):h;
 const maxY=Math.max(minY,b.top+b.height-reveal-24);
 pos={x:clamp(x,minX,maxX),y:clamp(y,minY,maxY)};
 const adjust=expanded?0:Math.ceil(h*.028);
 book.style.setProperty('--keep-right',Math.max(0,pos.x+w+adjust-(b.left+b.width-24))+'px');
 book.style.setProperty('--keep-left',Math.max(0,b.left-pos.x)+'px');
 book.style.left=pos.x+'px';book.style.top=pos.y+'px';
}
function syncCoverNav(){
 const narrowCover=coverMode&&narrow.matches;
 prev.inert=coverMode;
 next.inert=coverMode&&!narrowCover;
 if(coverMode){prev.disabled=true;next.disabled=!narrowCover;}
 if(narrowCover){
  front.tabIndex=-1;
  front.setAttribute('role','group');
  front.removeAttribute('aria-expanded');
  front.removeAttribute('aria-controls');
  front.setAttribute('aria-describedby','guide-move');
  labelButton(front,local()[1]);
 }else{
  front.tabIndex=0;
  front.removeAttribute('role');
  front.removeAttribute('aria-describedby');
  front.setAttribute('aria-expanded',String(!coverMode));
  front.setAttribute('aria-controls','guide-viewport');
  labelButton(front,openWords[lang]);
 }
}
function focusCover(){(narrow.matches?next:front).focus({preventScroll:true,focusVisible:false});}
function setCover(on){
 coverMode=on;book.classList.toggle('is-cover',on);book.classList.remove('is-single');
 front.setAttribute('aria-expanded',String(!on));
 front.inert=!on;
 $('viewport').setAttribute('aria-hidden',String(on));
 $('grip').inert=on;
 syncCoverNav();
}
function updateCount(shown){
 const current=shown.join('–');
 const label={
  en:(shown.length>1?'Pages ':'Page ')+current+' of '+pages,ru:(shown.length>1?'Страницы ':'Страница ')+current+' из '+pages,
  'zh-cn':'第'+current+'页，共'+pages+'页',ko:'전체 '+pages+'페이지 중 '+current+'페이지',
  ja:'全'+pages+'ページ中'+current+'ページ'
 };
 $('count').textContent=current+' / '+pages;
 $('count').setAttribute('aria-label',label[lang]);
}
function loadText(shown){
 const current=++ticket;
 $('transcript').textContent='';
 Promise.all(shown.map(n=>fetch(src(lang,n,'txt')).then(r=>r.ok?r.text():'').catch(()=>''))).then(parts=>{
  if(current===ticket&&!book.hidden)$('transcript').textContent=parts.map(x=>x.trim()).join('\n\n');
 });
}
function loadFront(){
 loadText([1]);
 updateCount([1]);
 const img=$('front-page'), url=src(lang,1);
 if(img.src===url)return;
 img.style.visibility='hidden';
 img.onload=img.onerror=()=>{if(img.src===url)img.style.visibility='';};
 img.src=url;
}
function open(){
 const pin=launch.querySelector('.guide-mini').getBoundingClientRect();
 coverDragged=false;layout=0;setCover(true);loadFront();
 book.hidden=false;launch.inert=true;launch.setAttribute('aria-expanded','true');
 const b=limits();
 if(narrow.matches)place(b.left+(b.width-book.offsetWidth)/2-12,b.top+(b.height-book.offsetHeight)/2-12);
 else if(pos)place(pos.x,pos.y);
 else place(b.left+b.width-book.offsetWidth-32,b.top+b.height-book.offsetHeight-(innerWidth<721?88:36));
 const r=book.getBoundingClientRect();
 if(!reduce.matches)flight=book.animate([
  {transform:`translate(${pin.left-r.left}px,${pin.top-r.top}px) scale(${pin.width/r.width},${pin.height/r.height}) rotate(7deg)`,opacity:.75},
  {transform:'none',opacity:1}
 ],{duration:320,easing:'cubic-bezier(.2,.8,.22,1)'});
 focusCover();
}
function openCover(){
 if(!coverMode||closing||coverDragged)return;
 flight?.cancel();
 const cx=pos.x+book.offsetWidth/2,cy=pos.y+book.offsetHeight/2;
 layout=1;setCover(false);show();
 place(cx-book.offsetWidth/2,cy-book.offsetHeight/2,expanded&&narrow.matches);unfold();
 grip.focus({preventScroll:true,focusVisible:false});
}
front.addEventListener('click',()=>{if(!narrow.matches)openCover();});
function setFormats(open){
 formatList.hidden=!open;
 formats.setAttribute('aria-expanded',String(open));
}
formats.addEventListener('click',()=>{
 formats.focus({preventScroll:true});
 setFormats(formatList.hidden);
});
downloadBox.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!formatList.hidden){
  e.preventDefault();e.stopPropagation();
  setFormats(false);formats.focus({preventScroll:true});
 }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();
  setFormats(true);
  const first=e.target===formats?e.key==='ArrowDown':e.target===pdf;
  (first?printPdf:pdf).focus({preventScroll:true});
 }
});
formatList.addEventListener('click',e=>{
 if(!e.target.closest('a'))return;
 setFormats(false);formats.focus({preventScroll:true});
});
function dismissFormats(e){
 if(!formatList.hidden&&!downloadBox.contains(e.target))setFormats(false);
}
document.addEventListener('pointerdown',dismissFormats,true);
document.addEventListener('click',dismissFormats,true);
document.addEventListener('focusin',dismissFormats,true);
function close(){
 setFormats(false);
 if(book.hidden||closing)return;
 closing=true;flight?.cancel();cancelUnfold();cancelTurn();++ticket;drag=null;book.classList.remove('dragging');
 const finish=()=>{cancelUnfold();book.hidden=true;closing=false;launch.inert=false;launch.setAttribute('aria-expanded','false');launch.focus({preventScroll:true});};
 if(reduce.matches){finish();return;}
 if(!coverMode)unfold(true);
 const pin=launch.querySelector('.guide-mini').getBoundingClientRect(),r=book.getBoundingClientRect();
 flight=book.animate([{transform:'none',opacity:1},
  {transform:`translate(${pin.left-r.left}px,${pin.top-r.top}px) scale(${pin.width/r.width},${pin.height/r.height}) rotate(7deg)`,opacity:.65}
 ],{duration:235,easing:'cubic-bezier(.48,.04,.85,.49)',fill:'both'});
 flight.onfinish=()=>{finish();flight.cancel();};
}
launch.addEventListener('click',()=>book.hidden?open():close());
shut.addEventListener('click',close);
for(const [corner,d] of [[prev,-1],[next,1]]){
 let pinch, suppressClick=false;
 corner.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return;}step(d);});
 corner.addEventListener('pointerdown',e=>{
  if(e.button!==0||closing)return;
  suppressClick=false;
  pinch={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
  corner.setPointerCapture(e.pointerId);corner.classList.add('peeling');
 });
 corner.addEventListener('pointermove',e=>{
  if(pinch?.id!==e.pointerId)return;
  pinch.travel=Math.max(0,(pinch.x-e.clientX)*d,(pinch.y-e.clientY)*.8);
  corner.style.setProperty('--curl',Math.min(56,pinch.travel*.6)+'px');
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])corner.addEventListener(event,e=>{
  if(pinch?.id!==e.pointerId)return;
  const peel=pinch.travel>24;
  pinch=null;corner.classList.remove('peeling');corner.style.removeProperty('--curl');
  if(event==='pointerup'&&peel){suppressClick=true;step(d);setTimeout(()=>{suppressClick=false;},0);}
 });
}
zoom.addEventListener('click',()=>{
 if(closing)return;
 flight?.cancel();cancelUnfold();cancelTurn();
 const old=book.getBoundingClientRect();
 const center={x:pos.x+book.offsetWidth/2,y:pos.y+book.offsetHeight/2};
 expanded=!expanded;zoom.setAttribute('aria-pressed',String(expanded));book.classList.toggle('magnified',expanded);
 place(center.x-book.offsetWidth/2,center.y-book.offsetHeight/2,expanded);syncText();
 if(!reduce.matches){
  const next=book.getBoundingClientRect();
  flight=book.animate([
   {transform:`translate(${old.left-next.left}px,${old.top-next.top}px) scale(${old.width/next.width},${old.height/next.height})`},
   {transform:'none'}
  ],{duration:245,easing:'cubic-bezier(.2,.75,.25,1)'});
 }
});
for(const handle of [grip,front]){
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||closing)return;
  if(handle!==front)e.preventDefault();
  flight?.cancel();handle.focus({preventScroll:true,focusVisible:false});
  coverDragged=false;
  drag={id:e.pointerId,x:e.clientX-pos.x,y:e.clientY-pos.y,sx:e.clientX,sy:e.clientY};
  handle.setPointerCapture(e.pointerId);
 });
 handle.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const moved=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>4;
  if(moved||coverDragged||book.classList.contains('dragging')){
   if(handle===front)coverDragged=true;
   book.classList.add('dragging');place(e.clientX-drag.x,e.clientY-drag.y,true);
  }
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(event,e=>{
  if(drag?.id===e.pointerId){
   drag=null;book.classList.remove('dragging');
   if(handle===front&&coverDragged)setTimeout(()=>{coverDragged=false;},0);
  }
 });
}
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
book.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();close();return;}
 if((e.target===grip||e.target===front)&&arrows[e.key]){
  e.preventDefault();const [x,y]=arrows[e.key];place(pos.x+24*x,pos.y+24*y,true);
 }else if(e.key==='PageDown'||e.key==='PageUp'){
  e.preventDefault();step(e.key==='PageDown'?1:-1);
 }
});
const keepVisible=()=>{if(!book.hidden&&pos)place(pos.x,pos.y,true);};
narrow.addEventListener('change',()=>{
 const shown=layouts[layout][0];
 layouts=narrow.matches?narrowLayouts:wideLayouts;
 layout=layouts.findIndex(group=>group.includes(shown));
 if(book.hidden)return;
 flight?.cancel();cancelUnfold();cancelTurn();
 if(!coverMode)show();
 else syncCoverNav();
 const b=limits();
 place(b.left+(b.width-book.offsetWidth)/2-12,b.top+(b.height-book.offsetHeight)/2-12);
});
window.addEventListener('resize',keepVisible);
window.visualViewport?.addEventListener('resize',keepVisible);
window.visualViewport?.addEventListener('scroll',keepVisible);
new MutationObserver(syncLocale).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
syncLocale();

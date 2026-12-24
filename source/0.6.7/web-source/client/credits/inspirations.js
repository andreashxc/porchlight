import {songs} from '../song-list.js';
import {presetRows} from '../preset-locale.js?v=067p8';
const texts={en:'Musical inspiration · 17–25',ru:'Вдохновение · 17–25','zh-cn':'音乐灵感 · 17–25',ko:'음악적 영감 · 17–25',ja:'音楽的なルーツ · 17–25'};
const locale=new URL(location.href).searchParams.get('lang');
const lang=Object.hasOwn(texts,locale)?locale:'en';
const list=document.getElementById('inspirations');
list.lang=lang;
const heading=document.createElement('h2');
heading.textContent=texts[lang];list.append(heading);
const cities=[[20, "Lawrence"], [22, "Mesa"], [23, "Yardley"], [25, "Lehigh Valley"], [26, "Worcester"], [27, "St Louis"], [28, "Scranton"], [29, "Torrance"], [24, "Philadelphia"]];
for(const [id,city] of cities){
 const item=document.createElement('p'), title=document.createElement('strong');
 title.textContent=city+' / '+presetRows[lang][id][0];
 item.append(title,document.createElement('br'));
 for(const [letter,name,url] of songs.slice((id-16)*4,(id-15)*4)){
  const link=document.createElement('a');link.href=url;link.rel='noopener noreferrer';link.target='_blank';
  link.textContent=letter+' · '+name;
  item.append(link,document.createElement('br'));
 }
 list.append(item,document.createElement('br'));
}

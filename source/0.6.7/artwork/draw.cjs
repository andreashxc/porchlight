const fs=require('fs');let params;
let seed=1,rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0,Math.floor(seed/4294967296*n))
let raw,pal
const put=(x,y,k)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<240&&y>=0&&y<80)raw[240*y+x]=k}
function box(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)put(x+i,y+j,c)}
function line(x,y,u,v,c,w=1){let n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)}
function poly(q,c){for(let j=0;j<80;j++){let a=[];for(let i=0;i<q.length;i+=2){let [x,y]=q.slice(i,i+2),u=q[(i+2)%q.length],v=q[(i+3)%q.length];if((y<=j)!=(v<=j))a.push(x+(u-x)*(j-y)/(v-y))}a.sort((a,b)=>a-b);for(let k=0;k<a.length-1;k+=2)box(Math.round(a[k]),j,Math.round(a[k+1])-Math.round(a[k]),1,c)}}
function disc(x,y,r,c){for(let i=-r;i<=r;i++){let t=Math.floor(Math.sqrt(r*r-i*i));box(x-t,y+i,t*2+1,1,c)}}
function set(str){pal=str.split(' ').map(h=>parseInt(h,16)).map(v=>((v>>8)&0xf800)|((v>>5)&0x7e0)|((v>>3)&31));if(pal.length!==16)throw Error(pal.length)}
function sky(cols,h=64){params=[cols,h];for(let y=0;y<80;y++)for(let x=0;x<240;x++){let t=Math.max(0,y*cols.length/h+rand(13)*.04-.26+(220-x)*-.001);put(x,y,cols[Math.min(cols.length-1,Math.floor(t))])}}
function clouds(c,n=18){for(let i=0;i<n;i++){let x=rand(240),y=rand(30)+5;for(let j=0;j<12;j++)box(x+rand(28),y+rand(3),rand(16)+1,1,c)}}
function stars(c){for(let i=0;i<40;i++)put(rand(240),rand(28),c)}
function water(y,c,t){box(0,y,240,80-y,c);for(let i=0;i<225;i++)box(rand(240),y+rand(80-y),rand(13)+1,1,t[rand(t.length)])}
function hill(y,dy,c){let q=[0,80];for(let i=0;i<260;i+=7)q.push(i,y+rand(dy));poly(q.concat([260,80]),c)}
function tree(x,y,r,c,t){line(x,y,x-1,y-r,c,2);for(let i=0;i<33;i++){let a=rand(r)-r/2,b=rand(r)-r/2;disc(x+a,y-r+b,rand(4)+2,c);if(i%3===0)box(x+a-2,y-r+b-3,3,1,t)}}
function wire(x,y,c){box(x,y,3,80-y,c);box(x-6,y+4,15,2,c);for(let d of [-4,6]){box(x+d,y+2,1,4,c);for(let i=0;i<240;i++){let a=(i-x-d)/72%1;put(i,y+3+Math.round(Math.abs(a)*(1-Math.abs(a))*26)+d/4,c)}}}
function bird(x,y,r,c){poly([x-r,y-4,x-4,y-3,x,y,x+5,y-3,x+r,y-5,x+5,y,x,y+4,x-5,y],c)}
function house(x,y,w,c,b,l){box(x,y,w,80-y,c);poly([x-4,y,x+w/2,y-w*.28,x+w+4,y+1],b);line(x,y+2,x+w,y+2,b);for(let j=0;j<3;j++)for(let k=0;k<3;k++){let a=x+3+k*(w-4)/3,z=y+6+j*12;box(a,z,5,7,b);if(rand(4))box(a+1,z+1,3,4,l)}}
function paint(i){
 seed=i*782;raw=Buffer.alloc(19200)
 switch(i){
 case 17:
 set('090e21 151d39 21325a 344679 526698 667da4 91acb4 ccd6c2 fff1ba ffb664 d96645 79445c 30334d 4b554e 131629 090e16')
 sky([1,2,3,4,5,6,9,10]);clouds(2);stars(7);disc(183,27,20,8)
 hill(42,6,12);water(50,2,[4,3,1,6]);for(let j=0;j<31;j++)box(164+rand(36),51+rand(22),rand(11)+2,1,9)
 for(let j=0;j<8;j++){let x=j*34;box(x,46,4,15,0);line(x,46,x+16,40,1);line(x+16,40,x+34,46,1);box(x+7,43,1,4,1);put(x,43,8)}
 box(0,47,240,3,0);poly([145,19,157,17,175,23,182,20,190,23,203,13,219,12,209,17,198,26,191,27,186,32,180,32,174,28,161,25],0);disc(182,24,6,0);box(179,23,2,2,9);box(184,23,2,2,9);line(177,23,176,17,0,2);line(186,23,187,17,0,2)
 tree(238,53,28,0,1);tree(123,51,14,1,2);break
 case 18:
 set('171439 2d2350 413269 635087 875d92 a36387 c96375 f17866 ff9964 ffc976 ffe5ad fff3cf 7a3e66 4a294c 211831 110f23')
 sky([2,3,4,5,6,7,8,9,10]);clouds(5);disc(185,35,14,10)
 poly([0,55,105,40,120,39,138,29,141,33,145,23,149,22,149,30,153,24,156,29,164,31,175,46,199,45,217,37,220,34,238,39,240,33,240,80,0,80],12)
 hill(49,5,13);hill(55,7,14);for(let a=0;a<150;a++)box(rand(240),51+rand(10),rand(3)+1,1,rand(3)?8:10)
 if(i===18){
 line(114,33,177,16,10);line(112,35,177,17,8)
 poly([167,18,186,12,171,6,179,5,194,10,210,5,216,6,207,11,194,15,185,26,178,27,186,16,169,21,160,16,163,15],15)
 }
 for(let x of [137,221,234]){let y=x===221?25:41;box(x,y,3,80-y,15);box(x-5,y+7,2,10,15);box(x-5,y+15,7,2,15);box(x+6,y+3,2,8,15);box(x+2,y+10,6,2,15)}break
 case 19:
 set('091e26 13343a 1b4a49 326154 58805c 8ca563 c0cd71 e8dc8c fff5c1 90d3b1 6da9a3 407e86 275967 183748 102733 08131a')
 sky([12,11,10,9,7]);clouds(9);hill(23,6,4);for(let x=90;x<=240;x+=12)tree(x,45,9+rand(10),2,4)
 house(122,28,28,7,1,3);box(140,24,3,4,0)
 water(45,12,[11,10,3,13]);for(let j=0;j<60;j++)box(162+rand(43),46+rand(18),rand(9)+1,1,rand(3)?9:8)
 for(let x=-24;x<25;x+=3){for(let j=0;j<36;j++){let v=j/35;put(184+v*x,45-4*v*(1-v)*(32-Math.abs(x)*.64),rand(2)?8:9)}}box(176,44,16,2,8)
 tree(233,54,31,0,4);tree(218,49,20,1,3);for(let x=0;x<6;x++)line(207+x*5,80,210+x*5,54-rand(8),0,2);break
 case 20:
 set('100e23 24203a 3e3654 655476 8a7695 b399a3 cc9d8c ed8a62 ffbb6b ffe2a6 e4eaf1 8193ac 4d5778 292a41 171626 090c16')
 sky([1,2,3,4,6,7]);clouds(3);hill(44,10,2);box(0,55,240,25,13)
 for(let [x,y] of [[140,36],[155,29],[174,9],[193,18],[219,7]]){
 box(x-3,y,7,55-y,14);box(x-2,y+2,2,39-y,4);box(x-4,y,9,2,0)
 for(let a=y+7;a<42;a+=9)box(x-5,a,11,2,0)
 box(x-7,38,15,25,0);box(x-5,40,4,13,2);box(x-11,36,23,2,15);box(x-9,47,21,2,5)
 for(let r=0;r<4;r++)box(x-7+r*4,51,2,4,rand(2)?9:7)
 line(x,20+y/2,x+10,30+y/2,0,2);line(x+10,30+y/2,x+10,49,0,2)
 }
 line(112,58,175,31,0,4);line(112,58,175,31,7);line(219,28,239,44,14,3)
 for(let j=0;j<110;j++){let x=rand(240),y=rand(66);if(j%9===0)line(x,y,x+1,y+2,10);else put(x,y,10)}
 break
 case 21:
 set('171226 28213b 393258 5d5274 887394 b58590 df987c ffbc7c ffe3a1 fff2cd 915054 6f434f 3e3848 2c3747 191e2b 0b131a')
 sky([2,3,4,5,6,7]);clouds(3);house(106,31,42,11,1,7);house(202,24,38,10,0,7)
 house(147,16,60,12,0,8);poly([142,16,175,2,212,16],0);poly([150,15,175,5,203,15],4);box(174,9,5,6,0)
 for(let y of [18,32,46]){box(173,y,32,2,6);for(let x of [173,188,202])box(x,y,2,14,4);for(let x=174;x<=202;x+=4)box(x,y+9,1,5,6);box(173,y+8,30,1,6);box(176,y+3,7,6,7);box(177,y+4,4,4,9)}
 tree(227,61,34,14,4);tree(125,53,26,14,2);wire(106,12,0)
 for(let j=0;j<100;j++){let x=118+rand(122),y=51+rand(26);line(x,y+9,x-2,y,13);disc(x,y,rand(2)+1,[5,6,8,9][rand(4)])}
 break
case 22:
 set('0b1c32 123353 194e70 326e88 5194a0 7fb3b1 b4dbca e3e5bc fff2d4 f9b692 e6806f 9a576c 534764 2d3956 122435 071322')
 sky([1,2,3,4,5,6,9]);clouds(3);stars(7);disc(202,29,11,7)
 for(let j=0;j<40;j++){let x=rand(240),y=32+rand(14);box(x,y,rand(11)+5,50-y,13);for(let k=0;k<8;k++)put(x+rand(6),y+rand(8)+2,rand(3)?4:9)}
 for(let j=-30;j<=30;j++){let y=4+(Math.cosh(j/17)-1)*19;box(172+j,y,j===0?1:2,2+Math.abs(j)*.12,14);box(172+j,y-1,1,1,7)}
 water(48,1,[3,4,5,11]);for(let j=0;j<45;j++)box(187+rand(25),49+rand(21),rand(11)+2,1,9)
 poly([125,22,151,18,173,24,183,21,192,22,219,9,235,12,218,14,195,26,184,28,180,32,171,30,164,33,166,28,151,22],8)
 line(125,22,148,18,0);line(216,9,233,11,1);line(183,21,189,21,10);put(184,22,1)
 break
 case 23:
 set('130e21 20142d 332044 4b2c50 744064 a34a58 c65855 ec7654 ffac5a ffd570 ffebaa fff6ce 618d97 31576d 1a2a41 111424')
 sky([1,2,3,4,5,6]);disc(193,24,18,9);clouds(4,8);hill(34,8,13)
 for(let x=108;x<240;x+=16){let y=35+rand(10);box(x,y,15,37,2);box(x,y,15,2,5);for(let j=0;j<6;j++)box(x+3+j%3*4,y+5+Math.floor(j/3)*7,2,3,rand(2)?8:3)}
 box(130,33,93,3,0);for(let j=0;j<4;j++){line(130+j*23,33,153+j*23,14,0);line(130+j*23,14,153+j*23,33,0)}
 box(128,14,100,19,0);box(129,15,98,17,4);box(130,16,96,15,1)
 const abc={E:'111100110100111',L:'100100100100111',C:'111100100100111',T:'111010010010010',R:'110101110101101',I:'111010010010111',Y:'101101010010010'}
 ;[...'ELECTRIC CITY'].forEach((v,j)=>{if(v===' ')return;[...abc[v]].forEach((on,k)=>{if(+on)box(133+j*7+k%3*2,19+Math.floor(k/3)*2,2,2,10)})})
 if(i===23){poly([143,40,211,38,225,47,177,68],15);poly([151,41,211,40,217,45,177,62],9);line(152,41,209,39,7,4);line(151,43,210,41,8,2);for(let [x,y] of [[170,47],[182,53],[193,46],[180,46]])disc(x,y,3,6);box(176,60,2,6,9);box(185,56,2,7,9)}
 break
 case 24:
 set('111631 25274a 3a3c64 585486 856a9a bb7f9e e78384 ff9f72 ffd18d fff1b5 83c7cb 478ca7 396783 264063 151f40 090d24')
 sky([2,3,4,5,6,7,8],42);clouds(5,8);disc(169,27,14,9)
 poly([0,44,99,40,133,39,156,36,168,38,188,32,206,37,212,36,233,41,240,42,240,51,0,51],4)
 water(42,12,[10,11,13]);for(let j=0;j<34;j++)box(151+rand(26),43+rand(23),rand(10)+1,1,8)
 if(i===24){box(187,32,30,13,10);box(189,33,25,8,13);box(190,34,8,6,2);box(199,34,5,6,11);box(205,34,8,6,2);box(182,44,44,3,14);box(185,29,35,3,15);line(189,31,205,25,15);line(205,25,219,31,15)
 for(let x of [188,200,213])line(x,47,x-3,65,14,2)
 for(let j=0;j<5;j++)line(171+2*j,58-2*j,177+2*j,58-2*j,14)
 line(171,52,188,40,15);box(171,52,1,9,15);line(216,37,226,37,15);box(224,37,1,9,15)}
 for(let [x,y] of [[228,13],[123,19]]){line(x-3,75,x,y,15,3);for(let j=0;j<9;j++){let a=j*6.28/9;for(let k=0;k<19;k++)box(x+k*Math.cos(a),y+k*Math.sin(a)*.52+k*k*.025,3,k>12?2:4,15)}}break
 case 25:
 set('131625 272a44 49475d 776378 b27b73 e49972 ffca7e ffe9b0 924c42 69373a 48263a 312135 2f4c53 567168 1b2831 0c131e')
 sky([1,2,3,4,5,6]);clouds(2,10)
 for(let j=0;j<6;j++){let x=78+j*28,y=8+(5-j)*5;box(x,y,29,73,[8,9,10][j%3]);box(x-1,y,31,3,0);box(x,y+3,28,2,5);box(x+20,y-5,5,6,11)
 for(let k=0;k<2;k++){box(x+4+k*13,y+8,8,12,1);box(x+5+k*13,y+9,5,8,rand(2)?6:3);box(x+4+k*13,y+12,7,1,1)}
 box(x+4,y+28,9,21,0);box(x+15,y+28,11,13,6);box(x+16,y+28,8,11,7);box(x-1,y+23,31,4,13);box(x,y+27,2,28,0);box(x+26,y+27,2,30,0)
 for(let k=0;k<5;k++)box(x-1-k,y+47+k*3,15,2,2)}
 tree(121,51,31,14,12);tree(232,40,24,14,13)
 if(i===25){poly([133,11,184,8,233,21,234,28,133,28],5);poly([157,18,181,11,204,17,181,24],15);box(172,21,18,7,0);disc(181,30,7,10);line(199,19,199,32,7);box(198,31,3,4,6);poly([162,73,165,41,176,36,186,36,197,42,200,73],15);line(167,41,180,52,4,2);line(194,41,181,52,4,2);line(170,46,171,65,11,2)}
 break
 }
}
for(let ord=17;ord<=25;ord++){
paint(ord)

let tail=seed
  let tone=+ord===20?1:+ord===19?0:0
  let limit=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,110,98,114,145,122,110,115,105,146][+ord]
  for(let y=0;y<58;y++)for(let x=0;x<limit;x++)if(rand(100)<(x<limit-18?66:(limit-x)*3.6))raw[y*240+x]=tone
let file=Buffer.alloc(38400)
for(let j=0;j<19200;j++)file.writeUInt16LE(pal[raw[j]],j*2)
if(!file.equals(fs.readFileSync('raw/'+fs.readdirSync('raw').find(n=>n.startsWith(ord+'-')))))throw Error(ord)
fs.writeFileSync('input/'+ord+'.idx',raw)
fs.writeFileSync('input/'+ord+'.json',JSON.stringify({pal,params,tail,tone,limit}))
}

static const char *pad_name(int p){
 if(ps[3]<0&&p!=ps[12]){
  static char name[]="PIN A16";
  name[0]=song_pl[HOOK+ps[2]]&128?'P':'O';
  name[1]=name[0]=='P'?'I':'L';name[2]=name[0]=='P'?'N':'D';
  name[4]='A'+p/16;name[5]='0'+(1+p%16)/10;name[6]='0'+(1+p%16)%10;
  return name;
 }
 int b=ps[6];
 if((b==16||b==17||b==18||b==24||b==30||b==31)&&
    (p%16==0||p%16==2||p%16==5)){
  int v=song_pl[VAR+8*(ps[2]>=4)];
  if(v==7)return "LEGATO";
  if(!v)return p>=48?"MIRROR":p>=32?"PHASE":p>=16?"EUCLID":p%16?"RIFF":"RIFF 1";
 }
 return pl_pads[p%16];
}
/* SPDX-License-Identifier: MIT
 * Porchlight A. Display-only code included by app.c after the input path.
 * Every strip is composed offscreen before its single transfer.
 */
typedef struct { uint16_t tile,focus,mark,text,ink,bg,deep; } NightStyle;
#include "night_data.h"
static const NightStyle *ns;
static const char *const night_names[]={"Urbana","Kansas City","Champaign","Oak Park","Seattle","Austin","Milwaukee","Denver","Westport","Madison","Chicago","Brooklyn","Berwyn","Logan Square","Wicker Park","Elgin",
"Washington","Annapolis","Arlington","El Paso","Lawrence","Omaha","Mesa","Yardley","Philadelphia","Lehigh Valley","Worcester","St Louis","Scranton","Torrance","Kingston","Baltimore"
};
static const char *const night_tracks[]={"Gtr 1","Gtr 2","Bass","Drums","Trumpet","Brush","Vibes","Str"};
static const char *np_track(int i){return pl_sound(i)?other_pl[i-4]:night_tracks[i];}
static const char *const night_knobs[][4]={
 {"","","",""},{"Drive","Dark","Level","Part"},{"Rise","Damp","Level","Part"},{"Rate","Depth","Level","Part"}};
static const char *const night_notes[]={"C","C#","D","D#","E","F","F#","G","G#","A","A#","B"};
static const int night_steps[]={0,2,4,5,7,9,11};
static uint16_t np_mix(uint16_t a,uint16_t b,int p){
 // p is a coverage in sixteenths. Two packed lanes, no divisions.
 unsigned rb=((a&0xf81fu)*(16-p)+(b&0xf81fu)*p+0x4008u)>>4;
 unsigned g=((a&0x7e0u)*(16-p)+(b&0x7e0u)*p+0x100u)>>4;
 return (rb&0xf81fu)|(g&0x7e0u);
}
static int np_text(int x,int y,const char *s,int font,uint16_t pen){
 int left=x;
 for(;*s;s++){
  unsigned ch=(unsigned char)*s;
  if(ch<32||ch>122)ch=63;
  int face=font;
  if(face&&ch>=48&&ch<=57)face=2;
  if(face&&!np_offset[91*face+ch-32]&&ch!=32)face=0;
  const uint8_t *p=np_alpha+np_offset[91*face+ch-32];
  int w=p[0],h=p[1],adv=p[2],top=p[3];
  p+=4;
  if(y>=0){
   for(int j=0,k=0;j<h;j++){
    int yy=y+top+j+cv_oy;if(yy<0){k+=w;continue;}
    if(yy>=(int)cv_h)break;
    for(int i=0;i<w;i++,k++){
     int xx=x+i,q=(p[k>>2]>>((k&3)*2))&3;
     if(!q||(unsigned)xx>=cv_w)continue;
     uint16_t *pixel=&cv_px[yy*cv_w+xx];
     *pixel=swap16(q==3?pen:np_mix(swap16(*pixel),pen,5*q));
    }
   }
  }
  x+=adv;
 }
 return x-left;
}
static void np_label(int x,int y,const char *s,uint16_t pen){np_text(x,y,s,0,pen);}
static void np_right(int x,int y,const char *s,uint16_t pen){np_label(x-np_text(0,-1,s,0,0),y,s,pen);}
static void np_centre(int x,int y,const char *s,uint16_t pen){np_label(x-np_text(0,-1,s,0,0)/2,y,s,pen);}
static void np_dot(int x,int y,int r,uint16_t col){
 int w=r;
 for(int i=0;i<=r;i++){
  while(w*w+i*i>r*r)w--;
  cv_rect(x-w,y+i,2*w+1,1,col);
  if(i)cv_rect(x-w,y-i,2*w+1,1,col);
 }
}
static int np_axis(int phase,int radius){
 int p=np_sin[phase%180]*radius;
 return (p+(p<0?-50:50))/100;
}
static void np_titlecase(char *s,const char *a){
 int cap=1;
 for(int i=0;i<14;i++){
  char ch=a[i];if(!ch)break;
  *s++=!cap&&ch>='A'&&ch<='Z'?ch+32:ch;cap=ch==' ';
 }
 *s=0;
}
static void np_chord(char *a,int r,int c){
 const char *s=night_notes[(r+night_steps[c%7])%12];
 while(*s)*a++=*s++;
 int d=c%7;
 s=c>=21?"sus4":c>=14?"add9":c>=7?"7":d==6?"dim":d==1||d==2||d==5?"m":"";
 while(*s)*a++=*s++;
 *a=0;
}
static int np_pct(int i,int v){
 if(!edit)return shape&&i==3?(v*100+3)/7:v;
 if(edit==1&&i<2)return (v-(i==0))*100/7;
 if(edit==2)return v*100/27;
 if(edit==4)return i==0?(v-1)*100/3:i==1?v*100/(live==3?128:100):i==2?v*100/15:v*20;
 if(edit==5&&i<3)return i==2?v*100:(v-1)*100/7;
 if(edit==6)return i==0?(v-1)*100/255:i==2?v*100/15:i==3?v*100/8:v;
 return v;
}
#ifdef APP_SYS_TEXT
static int32_t app_sys_h(int face){return face==SYS_BIG?24:18;}
static int32_t app_sys_w(int face,const char *s){return np_text(0,-1,s,face==SYS_BIG,0);}
static void app_sys_text(int32_t x,int32_t y,int face,const char *s,uint16_t c){
 np_text(x,y+2,s,face==SYS_BIG,c);
}
#endif

static int np_valid;
static uint16_t idle,hot,secink;
#define TXT ns->text
#define DIM secink
#define ACC ns->mark
#define HW ns->focus
#define BG ns->bg
#define DEEP ns->deep
#define INK ns->ink
#define FXT ns->tile
#define SMALL __attribute__((noinline,minsize))
static SMALL void box(int x,int y,int w,int h,int c){
 static const unsigned char pad[]={7,5,4,3,2,1,1,0,0,0};
 static const unsigned char cap[]={6,4,3,2,1,1,0,0,0};
 int r=h>=20?10:h>10?h/2:1;
 if(w<2*r)r=1;
 if(w<1)return;
 cv_rect(x,y+r,w,h-2*r,c);
 for(int i=0;i<r;i++){
  int a=r==10?pad[i]:r>1?cap[9-r+i]:1;
  cv_rect(x+a,y+i,w-2*a,1,c);
  cv_rect(x+a,y+h-i-1,w-2*a,1,c);
 }
}
static const char *numtxt(int v){
 static char bufs[8][8];static unsigned ix;
 char *p=bufs[ix++&7];pl_num(p,v);return p;
}
static SMALL const char *catpl(const char *a,const char *b){
 static char pool[8][36];static unsigned seq;
 char *q=pool[seq++&7],*t=q;
 while(*a&&t<q+35)*t++=*a++;
 while(*b&&t<q+35)*t++=*b++;
 *t=0;return q;
}
static const char *tc(const char *s){
 static char pool[4][16];static unsigned seq;char *a=pool[seq++&3];np_titlecase(a,s);return a;
}
static SMALL int textw(const char *s,int f){return np_text(0,-1,s,f,0);}
static SMALL void put(int x,int y,const char *s,int c,int f,int align,int limit){
 int w=textw(s,f);
 if(w>limit&&f)w=textw(s,f=0);
 if(w>limit){int i=0; char tmp[34];
  while(s[i]&&i<33){tmp[i]=s[i];tmp[i+1]=0;if(textw(tmp,0)>limit)break;i++;}
  tmp[i]=0;np_text(x-align*textw(tmp,0)/2,y,tmp,0,c);return;
 }
 np_text(x-align*w/2,y,s,f,c);
}
static SMALL void title(const char *a,const char *b){
 int w=textw(b,1);int f=w>111?0:1;
 w=textw(b,f);if(w>123)w=123;
 put(7,58,a,ACC,3,0,219-w);
 put(232,58,b,TXT,f,2,w);
}
static SMALL int badge(int x,int y,const char *s,const char *t){
 int w=textw(s,0)+10;
 box(x,y,w,15,DEEP);
 np_label(x+5,y+2,s,HW);
 if(t)np_label(x+w+4,y+2,t,TXT);
 return x+w+4;
}
static SMALL void pill(int x,int y,int w,const char *s,int sel){
 // Negative denotes the hardware cue. The 11 px cap height leaves 5 px each side.
 box(x,y,w,21,sel<0?DEEP:sel?hot:idle);
 np_centre(x+w/2,y+5,s,sel<0?HW:sel?TXT:y==141&&ns!=night_styles?np_mix(DIM,TXT,4):DIM);
}
static const char *metername(void){
 return ps[42]==14?"7/8":ps[42]==16?"4/4":ps[6]==12?"3/4":"6/8";
}
static int part_num(void){return song_pl[VAR+8*(ps[2]>=4)+live];}
static const char *pat_name(void){return tc(setting_pl(live,part_num()));}
static const char *scene_name(int j){return j<0?"Custom":tc(combo_names[j]);}
static const char *chname(int c){
 static char v[12];np_chord(v,(ps[43]+12+ps[7])%12,c);return v;
}
static const char *panname(int v){return v==50?"C":catpl(v<50?"L":"R",numtxt(v<50?50-v:v-50));}
static const char *art_names[]={"Clean","Legato","Mute","Bend","Vib","Power"};
static const char *rec_len(void){return song_pl[SPAN]?"4 bars":"1 bar";}
static const char *count_labels[]={"1 bar","2 bars","Off"};
static const char *click_labels[]={"REC","All","Count"};
static const char *mode_labels[]={"Shot","Loop","Hold"};
static const char *legends[][4]={
 {"","","",""},{"Track","Patt","Rate","Pan"},{"Bar 1","Bar 2","Bar 3","Bar 4"},
 {"Gain","Tone","Palm","Room"},{"Bar","Note","Vel","Art"},{"Length","Pos","A/B","BPM"},
 {"Var","Morph","Turn","Bars"},{0},{0},{"Mode","Swing","Count","Click"},{"Shift","Smart"}};
static SMALL void dial(int x,int y,int v){
 np_dot(x,y,17,INK);
 int a=68+clip_pl(v,0,100)*135/100;
 for(int k=7;k<=14;k++)np_dot(x+np_axis(a+45,k),y+np_axis(a,k),1,TXT);
}
static const char *home_track(int ch){
 return ch==4&&!pl_sound(ch)?"Tpt":ch==7&&!pl_sound(ch)?"Strings":np_track(ch);
}
static SMALL void cards(int y){
 int wide=edit==KEYSEL;
 int first=y==59?2+8*page:6;
 if(y==59)box(page?-48:234,y,54,79,idle);
 for(int i=0;i<(wide?2:4);i++){
  int x=first+i*(wide?116:58),w=wide?112:54,m=x+w/2;
  int ch=4*page+i,v=display_pl(i),pct=np_pct(i,v);
  int home=!edit&&!shape,sel=home?live==ch:pop==i+1;
  const char *a=home?home_track(ch):shape?night_knobs[shape][i]:legends[edit][i];
  const char *s=numtxt(v);
  if(shape&&i==3)s=numtxt(v+1);
  if(edit==TRACK&&i==1)s=numtxt(v+1);
  if(edit==TRACK&&i==3)s=panname(v);
  if(edit==CHORDS)s=chname(v);
  if(edit==STEPS&&i==1)s=v<2?(v?"Rest":"-"):s;
  if(edit==STEPS&&i==3)s=art_names[v%6];
  if(edit==SONG){
   if(i==2)s=v?"B":"A";
   if(i==3)pct=(v-55)*2/3;
  }
  if(edit==RIFFS){
   if(i!=1)pct=50*v;
   if(i==0)s=mode_labels[v];
   if(i==2)s=count_labels[v];
   if(i==3)s=click_labels[v];
  }
  if(wide){s=i?(v?"On":"Off"):numtxt(v-5);pct=i?100*v:v*100/11;}
  if(edit==CHORDS){
   // Edition cursor is independent of transport. Invert just the value on commit.
   int focus=i==measure,pulse=focus&&pop==i+1;
   box(x,y,w,79,focus?ACC:idle);
   put(m,y+4,a,focus?BG:TXT,0,1,w-2);
   dial(m,y+35,pct);
   if(pulse)box(x+2,y+53,w-4,23,BG);
   put(m,y+57,s,focus&&!pulse?BG:TXT,1,1,w-4);
   continue;
  }
  box(x,y,w,79,sel?hot:idle);
  put(m,y+4,a,sel&&home?ACC:TXT,0,1,w-2);
  int mute=home&&(ps[9]&(1<<ch)),solo=home&&(ps[57]&(1<<ch));
  int excluded=home&&ps[57]&&!solo;
  if(!pl_keys_page&&(mute||solo)){
   if(mute)np_centre(m,y+(solo?21:30),"Mute",ACC);
   if(solo)np_centre(m,y+(mute?38:30),"Solo",TXT);
  }else dial(m,y+35,pct);
  if(mix_side==2&&((shape&&i==2)||(edit==TRACK&&i==3))){
   int w=song_pl[(shape?LEVEL:PAN)+8+live];
   np_centre(m,y+55,s,TXT);
   np_centre(m,y+67,shape?numtxt(w):panname(w),ACC);
   continue;
  }
  put(m,y+57,s,pop==i+1?ACC:excluded&&!pl_keys_page?DIM:TXT,1,1,w-4);
  if(pl_keys_page&&(mute||excluded))cv_rect(m-11,y+51,22,2,ACC);
 }
}
static int guide_note(int i,int c){
 if(c<0||live==3||live==5)return 0;
 int n=(primary_note(i)-ps[7]+12-ps[43])%12;
 for(int j=0;j<(c>=7&&c<21?4:3);j++){
  int d=j==1&&c>=21?3:j==3?(c>=14?8:6):2*j;
  if(n==night_steps[(c+d)%7])return 1;
 }
 return 0;
}
static int key_glow(int i){
 return keys_pl&(1u<<i)?3:guide_note(i,ps[38])?2:guide_note(i,ps[PL_PREDICT])?1:0;
}
static SMALL void lower_line(int y);
static SMALL void cue(int x,int y,const char *key,const char *action){
 np_label(x,y,key,HW);
 if(action)np_label(x+textw(key,0)+9,y,action,TXT);
}
static const char *upper_value(int q){
 if(band_mode==1)return scene_name(q);
 return !q&&(live==7||pl_sound(live))?"Pat 1":pat_name();
}
static SMALL void row_hint(int y,const char *label,int focus){
 np_label(11,y,label,HW);
 if(focus)cv_rect(6,y-1,3,12,ACC);
}
static SMALL void assignment(int y,const char *subject,const char *value){
 int x=54+textw(subject,0);
 np_label(54,y,subject,TXT);
 if(value){
  np_dot(x+4,y+5,1,HW);
  np_label(x+9,y,value,TXT);
 }
}
static SMALL void playview(int combo){
 // The tops of the HOME cards are painted in the first LCD transfer.
 cards(59);
 box(6,164,228,43,idle);
 if(pl_keys_page){
  cue(11,146,"ARP","Keys");
  np_right(232,146,catpl("Shift ",numtxt(ps[7])),TXT);
  int n=last_key<0?-1:sounding[last_key];
  const char *z=n<0?"Keys":catpl(night_notes[n%12],numtxt(n/12-1));
  put(53,168,z,TXT,1,1,86);
  for(int j=0;j<27;j++){
   int i=j<16?pl_key[j]:high_pl[j-16],v=key_glow(i);
   int x=100+(j<16?j*8:((i+1)-(j-16))*8-12);
   if(j>=16)cv_rect(x,167,7,12,BG);
   cv_rect(x+(j>=16),168,j<16?7:5,j<16?19:10,v==3?C_WHITE:v==2?HW:v==1?hot:j<16?FXT:DEEP);
  }
 }else{
  int part=band_mode==2,q=part?part_num():combo;
  cue(10,146,"HOME",0);
  pill(58,141,46,"Part",part);pill(105,141,46,"Band",!part);
  cue(162,146,"ARP","Riffs");
  row_hint(170,part?"U1-8":"U1-11",pop==POP_UPPER);
  int hidden=ps[57]&&!(ps[57]&(15<<(4*page)));
  assignment(170,part?home_track(live):"Band",upper_value(q));
  if(hidden)np_right(227,170,catpl("Solo ",numtxt(__builtin_ctz((unsigned)ps[57])+1)),ACC);
  else if(part)np_right(227,170,ps[57]==(1<<live)?"U9 Unsolo":"U9 Solo",ACC);
 }
 if(!pl_live_on)lower_line(pl_keys_page?192:190);
}

static SMALL void mixer_view(void){
 for(int g=0;g<2;g++){
  int y=53+g*77,sel=g==(mixer&1),pan=mixer>=2,c=sel?TXT:DIM;
  box(6,y,228,74,sel?hot:DEEP);
  for(int j=0;j<4;j++){
   int i=4*g+j,t=y+6+18*j;
   int v=mix_read(mix_index(i));
   if(sel)np_label(11,t,catpl("K",numtxt(j+1)),ACC);
   put(38,t,np_track(i),c,0,0,66);
   if(mix_side==2){
    int w=song_pl[mix_index(i)+8];
    np_right(154,t,pan?panname(v):numtxt(v),sel?TXT:DIM);
    np_label(165,t,"/",HW);
    np_right(226,t,pan?panname(w):numtxt(w),sel?ACC:DIM);
    continue;
   }
   cv_rect(106,t+4,79,4,INK);
   int lit=sel&&pop==j+1;
   int a=pan?40:0,b=lit?(79*v+50)/100:79*v/100;
   if(lit&&pan)cv_rect(145,t-2,2,14,TXT);
   cv_rect(106+(a<b?a:b),t+4,a<b?b-a:a-b,4,lit?ACC:sel?HW:FXT);
   np_dot(106+b,t+5,4,lit?ACC:c);
   np_right(226,t,pan?panname(v):numtxt(v),lit?ACC:c);
  }
 }
}
static const uint8_t np_decay[]={
96,93,90,87,85,82,80,77,75,72,70,68,66,64,62,60,58,56,55,53,51,50,48,47,45,44,43,41,40,39,38,36,
35,34,33,32,31,30,29,28,28,27,26,25,24,24,23,22,21,21,20,20,19,18,18,17,17,16,16,15,15,14,14,13,
13,13,12,12,11,11,11,10,10,10,10,9,9,9,8,8,8,8,7,7,7,7,7,6,6,6,6,6,5,5,5,5,
5,5,4,4,4,4,4,4,4,4,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,2,
2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,
};
// Context diagrams are normalized parameter guides, never sampled audio.
// The timing and the selected control come from the existing panel state.
static SMALL void dial_caption(const char *name,const char *value){
 np_label(15,65,name,DIM);
 put(14,84,value,TXT,1,0,64);
}
static SMALL void dial_env(int decay,int v){
 // Restore the 0.6.7 contour, fitted to this panel's 56 px height.
 static const char *const labels[]={"Fast","Soft","Slow","Long","Mid","Short"};
 dial_caption(decay?"Decay":"Attack",labels[3*decay+(v>=34)+(v>=67)]);
 int edge[21],step=4+v*137/100;
 for(int i=0;i<=20;i++){
  int h=decay?(np_decay[(i*step+10)/20]+2)/4:clip_pl(120*i/(4+v),1,24);
  int x=85+(132*i+10)/20,rx=4+h*5/24,u=x+rx,w=84;
  int col=np_mix(ACC,HW,i*16/20);
  edge[i]=(22*h+12)/24;
  for(int a=9;a<=180;a+=9){
   int dy=np_axis(a,edge[i]),xx=x+np_axis(a+45,rx)-dy*3/10;
   cv_line(u,w,xx,84+dy,col);u=xx;w=84+dy;
  }
 }
 int x=85,y=84-edge[0];
 for(int i=1;i<=20;i++){
  int u=85+(132*i+10)/20+edge[i]*3/10;
  cv_line(x,y,u,84-edge[i],0xffff);x=u;y=84-edge[i];
 }
 int p=decay?10000/(100+v*43/10):4+v*96/100;
 int h=decay?np_decay[p*step/100]/4:24;
 np_dot(85+132*p/100+h*3/10,84-(h*22+12)/24,3,0xffff);
}
static SMALL void dial_fx(int dark,int v){
 static const char *const labels[]={"Clean","Mid","Hot","Bright","Mid","Dark"};
 dial_caption(dark?"Tone":"Shape",labels[3*dark+(v>=34)+(v>=67)]);
 int prev=84;
 for(int i=0;i<138;i++){
  int x=86+i,y=dark?105-4000/(100+v*i/18):84-clip_pl(np_axis(i*4,12+v/3),-21,21);
  int c=np_mix(ACC,HW,i*16/137);
  if(!(i%4))cv_line(x,dark?104:84,x,y,np_mix(idle,c,5));
  if(i){cv_line(x-1,prev,x,y,c);cv_line(x-1,prev+1,x,y+1,c);}
  prev=y;
 }
}
static SMALL void dial_lfo(int rate,int depth){
 // Hundredths of a Hz, one second across. The guide survives zero depth.
 int f=20+8*rate;
 char s[]="0.00 Hz";
 s[0]+=f/100;s[2]+=f/10%10;s[3]+=f%10;
 np_label(15,65,"1 sec",DIM);np_label(15,85,s,TXT);
 for(int j=0;j<2;j++){
  int prev=64,c=j?ACC:np_mix(idle,HW,11);
  for(int i=1;i<=139;i++){
   int a=i*f%13900;
   if(a>6950)a=13900-a;
   int y=64+(a*40*(j?depth:100)+347500)/695000;
   cv_line(83+i,prev,84+i,y,c);
   if(j)cv_line(83+i,prev+1,84+i,y+1,c);
   prev=y;
  }
 }
}
static SMALL void dial_level(int v){
 static const unsigned char peaks[]={4,8,11,7,14,21,25,17,9,12,8,15,20,23,16,21,15,10,12,7,4,8,5,4,2};
 dial_caption("Gain",!v?"Zero":v<34?"Quiet":v<67?"Mid":"Loud");
 for(int i=0;i<25;i++){
  int x=79+6*i,h=peaks[i],y=(h*v+50)/100;
  box(x,84-h,4,2*h,np_mix(idle,HW,5));
  if(y)box(x,84-y,4,2*y,np_mix(ACC,TXT,i*16/24));
 }
}
static SMALL void dial_parts(int next){
 for(int i=0;i<=(next>=0);i++){
  int y=next<0?84:i?95:73,c=i?ACC:TXT,v=i?next:part_num();
  np_label(14,y-5,i?"Next bar":"Now",c);
  put(225,y-5,tc(setting_pl(live,v)),c,0,2,59);
  for(int j=0;j<8;j++){
   int x=90+10*j;
   if(j==v){cv_rect(x-3,y-5,7,11,c);np_dot(x,y-5,3,c);np_dot(x,y+5,3,c);}
   else np_dot(x,y,2,np_mix(idle,TXT,8));
  }
 }
}
static SMALL void dial_pan(void){
 int pos=30+(9*clip_pl(display_pl(3),0,100)+2)/5;
 np_label(9,185,"L",DIM);np_label(222,185,"R",DIM);
 for(int j=-20;j<=20;j++){
  int x=120+9*j/2,k=j<0?-j:j,h=j?3+k/4:11;
  cv_line(x,190-h,x,190+h,!j?TXT:(x-120)*(x-pos)<=0?ACC:np_mix(FXT,DIM,8));
 }
 cv_line(120,190,pos,190,ACC);
 np_dot(pos,190,6,ACC);np_dot(pos,190,3,INK);
 if(pos==120)cv_rect(119,187,2,6,TXT);
}
static SMALL void dial_master(void){
 np_label(16,66,"Master",TXT);
 put(222,64,numtxt(master_pct),ACC,2,2,56);
 for(int j=0;j<50;j++){
  int x=17+4*j;
  cv_rect(x,90,2,12,np_mix(idle,HW,5));
  int w=clip_pl(master_pct-j*2,0,2);
  if(w)cv_rect(x,90,w,12,np_mix(ACC,TXT,j*16/49));
 }
}
static SMALL void fx_view(void){
 static const char *names[]={"Key and pitch","Drive and tone","Envelope","Amplitude LFO"};
 np_text(6,30,names[shape],3,TXT);
 box(6,56,228,56,idle);
 if(!shape){
  np_label(15,68,"Preset key",DIM);np_label(125,68,"Output key",DIM);
  put(54,87,night_notes[ps[43]],TXT,1,1,56);
  put(164,87,night_notes[(ps[43]+ps[7]+12)%12],ACC,1,1,56);
 }else if(ps[49+live]>=0||pop==4)dial_parts(ps[49+live]);
 else if(pop==7)dial_master();
 else if(pop==3)dial_level(clip_pl(display_pl(2),0,100));
 else{
  int second=pop==2,v=clip_pl(display_pl(second),0,100);
  if(shape==1)dial_fx(second,v);
  else if(shape==2)dial_env(second,v);
  else dial_lfo(clip_pl(display_pl(0),0,100),clip_pl(display_pl(1),0,100));
 }
 cards(119);
}
static SMALL void mem_view(void){
 int lock=blocked&(1<<slot),has=used&(1<<slot);
 np_text(6,30,"Memory",3,TXT);
 put(232,30,catpl("Slot ",numtxt(slot+1)),ACC,1,2,100);
 for(int i=0;i<8;i++){
  int x=6+i%4*58,y=58+39*(i/4);
  box(x,y,54,35,i==slot?hot:idle);
  put(x+27,y+((used&(1<<i))?3:12),numtxt(i+1),i==slot?ACC:TXT,0,1,52);
  if(used&(1<<i))np_centre(x+27,y+21,blocked&(1<<i)?"Lock":"Used",ACC);
 }
 if(confirm==2){
  np_centre(120,140,"Revert preset? Slots safe",ACC);
  badge(7,165,"U11","Confirm");badge(121,165,"HOME","Cancel");
  np_centre(120,191,"Part U10 to undo",TXT);return;
 }
 put(120,142,lock?"Slot locked":confirm?"Replace slot?":has?"Slot occupied":"Empty slot",confirm||lock?ACC:TXT,3,1,224);
 badge(6,172,lock?"HOME":has&&!confirm?"PLAY":"SAVE",lock?"Exit":confirm?"Confirm":has?"Load":"Store");
 if(!lock)badge(121,172,has&&!confirm?"SAVE":"HOME",confirm?"Cancel":has?"Replace":"Exit");
 if(confirm)np_centre(120,194,"Existing data will be lost",ACC);
 else {badge(6,191,"L1-8","Slot");badge(99,191,"U11","Revert");}
}
static SMALL void rec_view(void){
 if(review){
  put(8,70,review<0?"No notes":"Take not saved",ACC,3,0,224);
  np_label(8,100,review<0?"Unchanged":catpl(numtxt(review),review==1?" event":" events"),TXT);
  np_right(232,100,catpl("Loop ",rec_len()),TXT);
  badge(7,128,"PLAY",ps[0]?"Stop":"Listen");badge(120,128,"HOME","Keep");
  if(ps[0])np_centre(120,161,review<0?"Stop to save":"Stop to save or undo",HW);
  else{badge(7,158,"SAVE","Slots");if(review>0)badge(120,158,"U10",ps[PL_PRIOR]==1?"Undo take":"Undo");}
  np_centre(120,188,"REC locked",DIM);return;
 }
 int n=ps[PL_COUNT_IN],beats=ps[42]==16?4:ps[42]==12&&ps[6]!=12?2:3;
 badge(6,65,"REC",0);
 if(pop==17&&!n&&!ps[13]){
  put(54,65,"Cancelled",TXT,3,0,119);
  np_right(232,68,ps[0]?"Playing":"Stopped",DIM);
  box(6,92,228,76,idle);put(16,102,np_track(live),TXT,3,0,96);
  np_right(222,106,"Take kept",TXT);
  np_label(16,138,ps[2]>=4?"Chorus":"Verse",DIM);
  if(ps[0])np_centre(120,182,"Playback continues",TXT);
  else badge(59,180,"REC","Start again");
  return;
 }
 np_text(54,65,n<0?"Next bar":n?"Count in":"Recording",3,ACC);
 np_right(232,68,n<0?"Armed":n>0?catpl(catpl(numtxt((count_mode==1?2:1)-(n-1)/beats)," / "),numtxt(count_mode==1?2:1)):rec_len(),DIM);
 box(6,92,228,76,idle);
 put(16,105,np_track(live),TXT,3,0,88);
 np_label(16,138,metername(),DIM);
 if(n>0){
  int d=(n-1)%beats;
  for(int j=0;j<beats;j++){
   int w=124/beats,x=106+j*w;
   box(x,100,w-4,60,j==beats-1-d?hot:DEEP);
   put(x+w/2-2,118,numtxt(beats-j),j==beats-1-d?ACC:DIM,3,1,w-4);
  }
 }else{
  np_right(222,107,n?"Waiting":catpl(catpl("Bar ",numtxt(1+ps[2]%4))," of 4"),DIM);
  for(int i=0;i<4;i++)box(107+i*29,140,26,8,i==ps[2]%4?ACC:FXT);
 }
 badge(6,181,"REC",n?"Cancel":"End take");badge(151,181,"PLAY","Stop");
}
static SMALL void pages_view(int p,int combo){
 static const char *tabs[]={"Track","Chords","Amp","Song","Riffs","Gen","Steps","Lv 1-4","Lv 5-8","Pan 1-4","Pan 5-8"};
 int seq=on_seq(),g=edit==GLO;
 int track=edit_tab;
 int ix=g?mixer:seq?seq_tab:track,ct=g||seq?4:3;
 int single=shape||edit==KEYSEL||edit==MEMORY;
 const char *h=edit==MEMORY?"SAVE":edit==KEYSEL?"SEL":shape==1?"FX":shape==2?"ENV":shape==3?"LFO":g?"GLO":seq?"SEQ":"EDIT";
 int x=badge(6,5,h,0);
 const char *t=edit==TRACK?"SELECT":single?(shape?np_track(live):edit==MEMORY?"Stopped":"Global"):catpl("SELECT ",catpl(numtxt(ix+1),ct==4?"/4":"/3"));
 int w=229-x-textw(t,0);
 const char *side=mix_side==2?"Both":mix_side?"Chorus":"Verse";
 const char *target=shape?"Level ":edit==TRACK?"Pan ":"";
 if(mix_page()){
  np_label(x,7,catpl("Tap ",catpl(target,g&&mix_side==2?"Both V/C":side)),ACC);
 }else put(x,7,night_names[ps[6]],TXT,0,0,w);
 np_right(232,7,t,DIM);
 if(edit==MEMORY){mem_view();return;}
 if(single){fx_view();return;}
 for(int j=0;j<ct;j++)pill(6+j*(228/ct),26,228/ct-2,tabs[(g?7:seq?3:0)+j],j==ix);
 if(g){mixer_view();return;}
 cards(90);
 if(edit==TRACK){
  title(np_track(live),pat_name());
  if(pop==4){dial_pan();return;}
  badge(7,174,"U2",(ps[9]&(1<<live))?"Unmute":"Mute");
  np_right(232,176,catpl("Mute ",ps[2]>=4?"Chorus":"Verse"),DIM);
  if(alt_ok())badge(28,192,"UPPER 1",catpl("Switch to ",pl_sound(live)?night_tracks[live]:other_pl[live-4]));
  else for(int i=0;i<8;i++)box(7+28*i+(i>=4?4:0),194,24,8,i==live?ACC:FXT);
 }else if(edit==CHORDS){
  int c=display_pl(measure),root=(ps[43]+12+ps[7])%12;
  const char *tones="";
  for(int j=0;j<(c>=7&&c<21?4:3);j++){
   int d=j==1&&c>=21?3:j==3?(c>=14?8:6):2*j;
   tones=catpl(tones,catpl(" ",night_notes[(root+night_steps[(c+d)%7])%12]));
  }
  title(catpl(section_ui?"Chorus  ":"Verse  ",chname(c)),tones);
  badge(6,173,"L9","Verse");badge(113,173,"L10","Chorus");
  badge(6,192,"L1-4","Hear");badge(113,192,"U1-11","Set");
 }else if(edit==AMP||edit==GEN){
  if(edit==AMP){
   put(120,58,"Amp settings",TXT,3,1,224);
   badge(6,173,"U1-6",art_names[song_pl[ART]]);
   badge(127,173,"U7",catpl("REC ",rec_len()));
  }else{
   title("Band",scene_name(combo));
   badge(6,173,"U1","Pin");badge(76,173,"U2","Unpin");badge(161,173,"U3","Seed");
  }
  badge(6,192,"U10",undo_hint());badge(154,192,"U11","Redo");
 }else if(edit==STEPS){
  title(np_track(live),catpl("Step ",numtxt(cell+1)));
  np_label(6,176,"Lower keys",DIM);np_right(232,176,catpl(numtxt(ps[42])," steps"),TXT);
  for(int j=0;j<ps[42];j++)box(6+j*228/ps[42],193,228/ps[42]-2,12,j==cell?ACC:FXT);
 }else if(edit==SONG){
  title("A Verse","B Chorus");
  badge(6,173,"U1","Fit");badge(75,173,"U2-3","Bank");badge(175,173,"U4","End");
  badge(6,192,"L9","Verse");badge(80,192,"L10","Chorus");badge(174,192,"L11","Auto");
 }else{
  int next=ps[12];
  title(p<0?"Riffs":tc(pad_name(p)),next>=0?catpl("Next ",tc(pad_name(next))):p<0?"Stopped":catpl(numtxt(1+p%16)," of 16"));
  for(int j=0;j<16;j++)box(7+j*14,77,12,9,j==next%16?HW:j==p%16?ACC:FXT);
  badge(7,173,"OCT",0);
  for(int i=0;i<4;i++){
   char a[]={'A'+i,0};int x=56+i*45;
   box(x,172,42,17,i==song_pl[GROUP]?hot:idle);
   np_centre(x+21,175,a,ps[44]==i?HW:i==song_pl[GROUP]?ACC:DIM);
  }
  badge(6,191,"UPPER","Chords");badge(130,191,"LOWER","Riffs");
 }
}

// Live pads and queued pads carry their own bank bits. The OCT
// selector can change much later. A stored hook is not a held key.
static const char *riff_id(int p){
 char bank[]={'A'+p/16,0};
 return catpl(bank,numtxt(1+p%16));
}
static const char *riff_label(int p){
 return catpl(riff_id(p),catpl(" ",tc(pad_name(p))));
}
static SMALL void lower_line(int y){
 int p=ps[3],q=ps[12];
 row_hint(y,"L1-16",pop==POP_RIFF);
 if(pl_keys_page){
  const char *role=0;
  // Mirror carries the resolved pitch and the physical mask independently.
  int n=0,key=0;
  for(int j=0;j<16;j++)if(keys_pl&(1u<<pl_key[j])){n++;key=j+1;}
  if(n)role=n==1?catpl("L",numtxt(key)):catpl(numtxt(n)," keys");
  assignment(y,home_track(live),role);
  np_right(229,y,ps[39]?"Smart On":"Smart Off",ACC);
 }else{
  const char *name="Riffs";
  int h=song_pl[HOOK+ps[2]];
  const char *mode=mode_labels[ps[8]];
  // Keep the sounding bank and name until the next pad actually takes over.
  if(p>=0||q>=0){
   name=riff_label(p>=0?p:q);
   if(p<0)mode="Next";
  }else if(ps[0]&&(h&127))name=catpl(h&128?"Pin ":"Song ",riff_id((h&127)-1));
  if(!ps[8]&&p<0&&q<0)mode="OneShot";
  assignment(y,"Gtr 1",name);
  np_right(227,y,mode,ACC);
 }
}
static SMALL void pad_view(int p,int q,int upper){
 int count=16;
 const char *label;
 if(upper){
  int part=band_mode==2;
  p=part?part_num():pl_combo(ps[2]>=4);q=-1;
  count=part?8:11;
  label=p<0?"Custom":catpl(catpl("U",numtxt(p+1)),catpl(" ",upper_value(p)));
 }else label=riff_label(q>=0?q:p);
 put(8,4,label,TXT,3,0,155);
 np_right(232,8,q>=0?"Queued":"Active",q>=0?HW:ACC);
 int dx=224/count;
 for(int j=0;j<count;j++){
  int x=8+dx*j;
  box(x,28,dx-3,10,p>=0&&j==p%16?ACC:q>=0&&j==q%16?HW:FXT);
  if(q>=0&&j==q%16)cv_rect(x,28,dx-3,3,HW);
  if(keys_pl&(1u<<(upper?high_pl[j]:pl_key[j])))cv_rect(x,39,dx-3,3,C_WHITE);
 }
}
static SMALL void bank_label(int x,int y,int i,int color){
 char a[]={'A'+i,0};
 np_label(x,y,a,color);
 np_dot(x+13,y+5,1,color);
 np_label(x+18,y,tc(pl_groups[i]),color);
}
// Two 2-bit type masks from the original v0.6.7 divider, including
// the hand-placed period. The controls below remain live.
static SMALL void divider_view(void){
 static const uint8_t alpha[]={
  144,111,192,3,31,0,240,191,0,208,7,128,191,193,3,31,192,255,63,228,27,224,235,11,
  15,30,0,192,171,11,128,47,128,175,31,15,30,0,234,171,248,250,210,2,120,60,46,0,
  0,15,60,0,255,64,11,180,60,46,0,0,15,180,0,158,7,208,242,46,0,0,60,240,
  0,173,7,30,64,241,46,0,0,60,224,1,180,15,0,207,191,0,0,240,234,2,120,45,
  60,0,192,191,0,0,240,192,3,192,63,0,60,239,7,0,192,255,7,240,240,240,0,0,
  239,7,0,192,3,15,0,239,1,180,60,46,0,0,15,45,208,130,135,3,80,60,46,0,
  0,15,120,0,109,11,224,241,240,1,0,60,240,128,255,47,45,208,243,240,1,0,60,208,
  2,120,248,250,194,67,15,0,240,234,2,95,245,224,235,199,67,15,0,240,0,190,190,64,
  190,1,15,184,176,192,255,2,30,128,7,254,6,15,184,0,192,3,144,111,0,0,0,0,
  0,208,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,128,2,
  0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,249,111,0,252,255,27,64,127,
  0,240,255,193,47,0,240,7,0,249,111,0,0,0,0,248,255,63,192,255,255,11,240,11,
  64,255,31,252,7,0,127,0,248,255,127,0,0,0,224,255,255,15,252,255,255,1,253,0,
  248,254,193,255,0,240,7,224,255,255,31,0,0,128,191,1,254,194,31,144,63,192,47,208,
  223,31,252,31,0,127,64,191,1,253,3,0,0,252,2,128,63,252,1,244,7,244,3,190,
  252,193,255,3,240,7,252,2,64,127,0,0,208,15,0,240,199,31,0,127,0,127,240,199,
  31,252,191,0,127,208,15,0,80,5,0,0,190,0,0,0,252,1,244,7,224,143,47,252,
  193,223,31,240,7,190,0,0,0,0,0,240,7,0,0,192,31,144,63,0,252,253,193,31,
  252,249,3,127,240,7,0,0,0,0,0,127,0,0,0,252,255,255,2,128,255,15,252,193,
  31,191,240,7,127,0,252,255,0,0,240,7,0,0,192,255,255,11,0,240,127,192,31,252,
  209,31,127,240,7,192,255,15,0,0,127,0,0,0,252,255,31,0,0,254,3,252,193,31,
  248,242,7,127,0,252,255,0,0,224,11,0,0,192,31,252,2,0,192,31,192,31,252,1,
  127,127,224,11,0,208,15,0,0,253,0,0,106,252,129,63,0,0,252,1,252,193,31,208,
  255,7,254,0,0,254,0,0,192,47,0,248,199,31,240,7,0,192,31,192,31,252,1,248,
  127,192,47,0,244,15,0,0,248,27,224,47,252,1,254,0,0,252,1,252,193,31,64,255,
  7,248,27,208,255,0,0,0,254,255,255,192,31,208,31,0,192,31,192,31,252,1,224,127,
  0,254,255,255,15,0,252,128,255,255,7,252,1,252,2,0,252,1,252,193,31,0,252,7,
  128,255,255,253,0,192,15,144,255,6,192,31,64,127,0,192,31,192,31,252,1,64,127,0,
  144,255,194,15,0,252,
 };
 static const uint16_t ink[2][4]={{4328,23149,41970,64952},{4328,23343,42326,65535}};
 cv_rect(0,0,240,64,DEEP);
 int k=0;
 for(int j=0;j<2;j++)for(int y=0;y<(j?18:12);y++)for(int x=0;x<(j?94:85);x++,k++){
  int q=(alpha[k>>2]>>((k&3)*2))&3;
  if(q)cv_pset(x+(j?75:77),y+(j?29:9),ink[j][q]);
 }
 cv_rect(231,29,4,4,C_WHITE);
}
static SMALL void banner(int b){
 int p=ps[3],q=ps[12];
 if(ps[45]>=0||pl_follow){
  int j=ps[45];
  put(7,4,night_names[b],TXT,3,0,151);
  np_right(232,7,catpl(numtxt(ps[5])," bpm"),TXT);
  np_label(7,27,j<0?"Follow":"Next bar",ACC);
  if(j<0)np_right(232,27,"Gtr 1 muted",TXT);
  else{
   int pos=dial_pos[j];
   put(232,27,pos==255?night_names[j]:catpl(night_names[j],catpl("  ",catpl(numtxt(pos+1),"/25"))),TXT,0,2,161);
  }
 }else if(!pl_keys_page&&(pop==POP_UPPER||(pop==POP_RIFF&&(p>=0||q>=0))||(q>=0&&ps[PL_NEXT_CUT]<0)))pad_view(p,q,pop==POP_UPPER);
 else{
  home_bg=BG;
  pl_image(b);
  // Keep the right side of the artwork free except when a bank is pending.
  for(int y=0;y<64;y++){
   // Soft edges on the right and at the lower boundary. The title and
   // bank stay legible even over a light train, window or sunset.
   int tail=clip_pl(y-34,0,12),fall=clip_pl((64-y)*2,0,12);
   int edge=pl_keys_page&&y>22?194:182;
   for(int x=0;x<240;x++){
    int a=clip_pl(edge-x,tail,12);
    if(a>fall)a=fall;
    if(!a)break;
    uint16_t *v=cv_px+y*240+x,c=swap16(*v);
    int lum=(c>>11)+((c>>5)&63)+((c&31)>>1);
    if(lum>19)*v=swap16(np_mix(c,BG,clip_pl((lum-18)>>2,0,a)));
   }
  }
  int next=pl_keys_page||review?-1:ps[PL_NEXT_CUT];
  if(next>=0){
   box(158,1,77,31,DEEP);
   np_centre(196,4,"Next bar",HW);
   bank_label(164,18,next,TXT);
  }
  if(next>=0&&q>=0){
   np_label(8,6,catpl(riff_id(q)," Queued"),HW);
   if(keys_pl&(1u<<pl_key[q%16]))cv_rect(8,20,81,2,C_WHITE);
  }else{
   int limit=next>=0?99:165;
   int font=textw(night_names[b],3)>limit?0:3;
   put(8,font?5:9,night_names[b],C_WHITE,font,0,limit);
   if(dial_pos[b]==255)np_right(231,9,"Archive",TXT);
  }
  int by=review?27:(ps[13]||ps[PL_COUNT_IN]||pop==17)?(next>=0?33:27):36;
  np_label(8,by,catpl(numtxt(ps[5])," bpm"),C_WHITE);
  if(review)np_label(88,27,"Review",HW);
  else{
   cue(75,by,"OCT",pl_keys_page?catpl("Octave ",numtxt(pl_oct)):0);
   if(!pl_keys_page)bank_label(84+textw("OCT",0),by,song_pl[GROUP],pop==POP_GROUP?ACC:C_WHITE);
  }
 }
 if(review){np_label(8,47,np_track(live),TXT);np_right(232,47,ps[0]?"Playing":"Stopped",HW);}
 else if(ps[13]||ps[PL_COUNT_IN]||pop==17){
  if(!pl_live_on)lower_line(47);
 }else cards(59);
}
static SMALL void foot(int b,int n,int r,int divider){
 cv_rect(8,209,224,1,DEEP);
 int count=ps[PL_COUNT_IN],pulses=n==16?4:n==12&&b!=12?2:3;
 for(int j=0;j<n;j++){
  int x=11+(217*j)/(n-1);
  int z=n==14?(j==0||j==6||j==10):j%(n/pulses)==0;
  if(count>0){if(z){
    int beat=n==14?(j==0?0:j==6?1:2):j/(n/pulses);
    box(8+beat*224/pulses,213,224/pulses-4,5,beat==pulses-1-(count-1)%pulses?ACC:FXT);
   }}
  else if(j==ps[1]&&ps[0])np_dot(x,215,4,ACC);
  else cv_rect(x,215-(z?3:0),z?2:1,z?8:2,z?TXT:DIM);
 }
 const char *msg=notice_pl;
 if(save_hint&&ps[0])msg="PLAY stop / SAVE again";
 else if(pl_live_on)msg="Live / HOME exit";
 else if(ps[45]>=0&&(edit||shape))msg=catpl("Next  ",night_names[ps[45]]);
 else if(ps[44]>=0&&!pl_keys_page&&(edit||shape||divider||ps[45]>=0||pl_follow))msg=catpl("Next  ",pl_groups[ps[44]]);
 else if(pop==7&&!shape)msg=catpl("Master  ",numtxt(master_pct));
 else if(pop==6&&song_pl[1]>=PL_SCORED&&!count&&!ps[13]){
  static const char *const feel[]={"Lift","Sync","Ring","Half","Drive","Cross","Echo","Air"};
  int target=variant_target(),v=variation_number(target);
  const char *hint=v==1?"Original":feel[(v-1)&7];
  const char *state=target<0?0:(ps[9]&(1<<target))?"Muted":!ps[24+target]?"Level 0":0;
  np_label(9,224,target<0?"Band":np_track(target),HW);
  np_centre(state?91:109,224,state?numtxt(v):catpl("Var ",numtxt(v)),ACC);
  np_right(231,224,state?catpl(hint,catpl(" / ",state)):hint,TXT);
  msg=0;
 }
 else if(pop==6)msg=catpl("Variation  ",numtxt(variation_number(variant_target())));
 else if(pop==POP_OCTAVE&&!pl_keys_page)msg=catpl("Octave  ",numtxt(pl_oct));
 else if(pl_follow&&(edit||shape))msg="Follow   Gtr 1 muted";
 if(msg&&*msg&&!count&&!ps[13])put(120,224,msg,ACC,0,1,226);
 else if(msg){
  np_label(9,224,ps[2]>=4?"Chorus":"Verse",TXT);
  np_label(63,224,catpl("0",numtxt(ps[2]%4+1)),TXT);
  put(106,224,chname(ps[38]),TXT,0,1,54);
  np_centre(152,224,metername(),TXT);np_label(184,224,"Key",TXT);
  np_right(231,224,night_notes[r],TXT);
 }
 // A versioned RGB565 marker for the standalone emulator's LCD-only API.
 cv_pset(0,239,0x0821);cv_pset(1,239,0x1000+b+32*!!divider+64*(edit==MEMORY)+128*!!ps[PL_COUNT_IN]+256*!!(edit||shape||pl_keys_page));cv_pset(2,239,0x0822);
 cv_pset(3,239,0x1000+edit+16*shape+64*pl_keys_page+128*(band_mode==1)+256*!!ps[0]+512*!!ps[13]+1024*!!review);
 cv_pset(4,239,0x1000+ps[45]+1+64*live+512*(ps[2]>=4)+1024*(edit==CHORDS&&section_ui));
 cv_pset(7,239,0x1000+r+16*(ps[38]+1));
 cv_pset(6,239,0x1000+song_pl[GROUP]+4*(ps[44]+1)+32*(pl_oct+1)+128*ps[8]+512*measure+2048*(!edit&&!shape&&pl_sound(live)));
 // Signal a successful store only while its receipt is on the LCD.
 if(report_slot&&notice_pl[0]){
  cv_pset(4,239,0x1800+ps[45]+1+64*live+512*(ps[2]>=4)+1024*(edit==CHORDS&&section_ui));
  cv_pset(7,239,0x1000+r+16*(ps[38]+1)+512*(report_slot-1));
 }
 cv_pset(5,239,0x1000+ps[5]+256*mixer+1024*(mix_page()?mix_side+1:!!confirm));
}
// Keep the three original transfers. Skip only pixels fully covered by
// the four opaque dials and the opaque control strip. No full-screen cache.
static SMALL void home_floor(const uint8_t *r,int top){
 if(!r)return;
 uint32_t row[PLHC_COLS];
 int first=2+8*page;
 for(unsigned dy=0;dy<cv_h;dy++){
  unsigned y=top+dy;
  plhc_row(row,r,y);
  uint16_t *dst=cv_px+240*dy;
  for(unsigned x=0;x<240;x++){
   if(y>=69&&y<128&&x>=first&&x<first+228&&((x-first)%58)==0)x+=54;
   if(y>=174&&y<197&&x==6)x=234;
   dst[x]=swap16(plhc_lower(row,x,y));
  }
 }
}
static SMALL void np_draw(int b,int n,int p,int r,int divider){
 static uint32_t old;
 int theme=divider?0:b;
 const uint8_t *floor=!divider&&!edit&&!shape&&!review&&!ps[13]&&!ps[PL_COUNT_IN]&&pop!=17?
   plhc_record(dial_pos[b]):0;
 ns=night_styles+theme;
 idle=np_mix(DEEP,FXT,6);hot=np_mix(FXT,HW,1);secink=theme?np_mix(BG,HW,12):0x84b8;
 uint32_t h=keys_pl+((uint32_t)!!divider<<28)+((uint32_t)!!pl_follow<<27);
 for(int i=0;i<PL_STATUS_COUNT;i++)if(i!=1&&i!=4&&(i<16||i>=24))h=h*31+ps[i];
 int full=!np_valid||pl_dirty||h!=old;old=h;np_valid=1;
 if(full){
  int combo=pl_combo(ps[2]>=4);
  for(int y=0;y<=64;y+=64){
   cv_begin(240,y?144:64,BG);cv_oy=-y;
   if(y)home_floor(floor,y);
   if(!y&&divider){divider_view();cards(59);}
   else if(!edit&&!shape){
    if(!y)banner(b);
    else if(review||ps[13]||ps[PL_COUNT_IN]||pop==17)rec_view();
    else playview(combo);
   }else pages_view(p,combo);
   cv_oy=0;cv_blit(0,y);
  }
 }
 cv_begin(240,32,BG);cv_oy=-208;
 home_floor(floor,208);
 foot(b,n,r,divider);cv_oy=0;cv_blit(0,208);
}

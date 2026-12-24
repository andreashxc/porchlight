#include "scenes.h"

// SPDX-License-Identifier: MIT
typedef signed char int8_t;typedef unsigned char uint8_t;typedef unsigned short uint16_t; typedef unsigned int uint32_t;
#define abs __builtin_abs
#include "engine.h"
#include "art.h"
#define C_WHITE 65535
#define RGB(r,g,b) ((((r)>>3)<<11)|(((g)>>2)<<5)|((b)>>3))
#define assert(x) ((void)0)
static unsigned short pixels[240*240];
static unsigned char song_pl_local[128];
#define song_pl song_pl_local
static int ps[PL_STATUS_COUNT],gate,extended;
static unsigned cv_w,cv_h; static uint16_t cv_px[240*133],lcd[240*240];
static uint16_t swap16(uint16_t a){return __builtin_bswap16(a);}
static void cv_begin(int w,int h,uint16_t c){assert(w>0&&h>0&&w<=240&&h<=133);cv_w=w;cv_h=h;for(int i=0;i<w*h;i++)cv_px[i]=swap16(c);}
static void cv_pset(int x,int y,uint16_t c){if((unsigned)x<cv_w&&(unsigned)y<cv_h)cv_px[y*cv_w+x]=swap16(c);}
static void cv_rect(int x,int y,int w,int h,uint16_t c){for(int j=y;j<y+h;j++)for(int i=x;i<x+w;i++)cv_pset(i,j,c);}
static void cv_line(int x,int y,int x1,int y1,uint16_t c){
 int dx=abs(x1-x),sx=x<x1?1:-1,dy=-abs(y1-y),sy=y<y1?1:-1,err=dx+dy;
 for(;;){cv_pset(x,y,c);if(x==x1&&y==y1)break;int z=err*2;if(z>=dy){err+=dy;x+=sx;}if(z<=dx){err+=dx;y+=sy;}}
}

static void cv_blit(int x,int y){
 for(int i=0;i<cv_w*cv_h;i++)pixels[240*y+x+i]=swap16(cv_px[i]);
}
static const char *const pl_groups[]={"RIFFS","EUCLID","PHASE","MIRROR"};
static const unsigned char dial_pos[32]={0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,255,255,255,255,16,255,17,18,24,19,20,21,22,23,255,255};
static int cover_pl=-1;
static int clip_pl(int,int,int);
// One byte per decoded pixel. No allocation in the render interrupt.
// The offline encoder rejects unreachable intervals and checks every plane.
static void pl_image(int style){
 static unsigned char pixels[240*80];
 static unsigned short freq[256][16],sum[256];
 // The host overlays the nine newer scenes only after a grant. Until then v28 uses the skyline.
 int b=clip_pl(style,0,31);
 int scene=(int)dial_pos[b]-16;
 if(b>=16){
  cover_pl=-1;
  for(int x=0;x<240;x+=8){
   unsigned z=(x/8+19u)*(style*1783u+393u);
   int h=15+(z^(z>>7))%49;
   cv_rect(x,0,8,80,RGB(23,30,49));
   cv_rect(x,80-h,7,h,RGB(69,71,98));
   for(int y=84-h;y<76;y+=6)if(z&(1u<<(y%17)))cv_rect(x+2,y,3,2,RGB(255,169,96));
  }
  cover_pl=style;return;
 }
 int full=!b||b>=12;
 const unsigned short *palette=scene<0?porch_pal+16*b:city_pal+16*scene;
 int width=full?240:156;
 if(cover_pl!=b){
  for(int i=0;i<256;i++){
   sum[i]=16;for(int k=0;k<16;k++)freq[i][k]=1;
  }
  const unsigned char *stream=scene<0?porch_art:city_art;
  const unsigned short *offsets=scene<0?cover_start:city_start;
  int row=scene<0?b:scene;
  int offset=offsets[row],end=offsets[row+1];
  int weight=scene<0?8:city_weight[row];
  unsigned mask=scene<0?0:city_seed[row];
  int limit=scene<0?0:city_limit[row];
  unsigned lo=0,hi=~0u,code=0;
  for(int i=0;i<4;i++)code=(code<<8)|stream[offset++];
  int left=0;
  for(int i=0;i<(full?19200:8112);i++){
   // Regenerate only the original title mask. All other source pixels are coded.
   if(scene>=0&&i<240*58&&i%240<limit){
    int d=limit-i%240;
    mask=mask*1664525u+1013904223u;
    unsigned threshold=d>18?66u:(unsigned)(18*d+4)/5;
    // floor(100 * mask / 2^32) using a 32-bit high product.
    unsigned q=((mask>>16)*100u+(((mask&65535u)*100u)>>16))>>16;
    if(q<threshold){pixels[i]=(scene==3);continue;}
   }
   int key=left*16+(i>=width?pixels[i-width]:0);
   unsigned unit=(hi-lo)/sum[key];int x=0;
   if(!unit)return;
   while(x<15&&code-lo>=freq[key][x]*unit){lo+=freq[key][x]*unit;x++;}
   hi=lo+unit*freq[key][x]-1;
   pixels[i]=x;left=x;sum[key]+=weight;freq[key][x]+=weight;
   while((lo^hi)<0x1000000u){
    if(offset>=end)return;
    code=(code<<8)|stream[offset++];lo<<=8;hi=(hi<<8)|255;
   }
  }
  cover_pl=b;
 }
 for(int y=0;y<80;y++)for(int x=0;x<240;x++){
  int j=full?y*240+x:y*52/80*156+x*156/240;
  cv_pset(x,y,palette[pixels[j]]);
 }
}
static int clip_pl(int x,int lo,int hi){return x<lo?lo:x>hi?hi:x;}
static void pl_num(char *p,int val){
 if(val<0){*p++='-';val=-val;}
 if(val>99)*p++='0'+val/100;
 if(val>9)*p++='0'+val/10%10;
 *p++='0'+val%10;*p=0;
}

typedef struct { uint16_t tile,focus,mark,text,ink,bg,deep; } NightStyle;
#include "night_data.h"
static const NightStyle *ns;
static const char *const night_names[]={"Urbana","Kansas City","Champaign","Oak Park","Seattle","Austin","Milwaukee","Denver","Westport","Madison","Chicago","Brooklyn","Berwyn","Logan Square","Wicker Park","Elgin",
"Washington","Annapolis","Arlington","El Paso","Lawrence","Omaha","Mesa","Yardley","Philadelphia","Lehigh Valley","Worcester","St Louis","Scranton","Torrance","Kingston","Baltimore"
};
static const char *const night_tracks[]={"Gtr 1","Gtr 2","Bass","Drums","Trumpet","Brush","Vibes","Str"};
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
  if(ch<32||ch>122)continue;
  const uint8_t *p=np_alpha+np_offset[91*font+ch-32];
  int w=p[0],h=p[1],adv=p[2],top=p[3];
  p+=4;
  if(y>=0){
   for(int j=0,k=0;j<h;j++){
    int yy=y+top+j;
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
static void np_knob(int x,int y,int value,int lit){
 uint16_t col=lit?ns->ink:ns->text;
 if(lit)for(int a=60;a<=210;a+=10)
  cv_line(x+np_axis(a+45,19),y+np_axis(a,19),x+np_axis(a+45,21),y+np_axis(a,21),col);
 np_dot(x,y,lit?16:18,ns->ink);
 int a=62+clip_pl(value,0,100)*146/100;
 np_dot(x+np_axis(a+45,14),y+np_axis(a,14),2,lit?ns->mark:ns->text);
}
static void np_tile(int x,int y,uint16_t col){
 static const uint8_t corners[]={6,4,3,2,1,1};
 cv_rect(x,y+6,114,39,col);
 for(int k=0;k<6;k++){
  int dx=corners[k];
  cv_rect(x+dx,y+k,114-dx*2,1,col);
  cv_rect(x+dx,y+50-k,114-dx*2,1,col);
 }
}
static void np_titlecase(char *s,const char *a){
 int cap=1;
 for(int i=0;i<14;i++){
  char ch=a[i];if(!ch)break;
  *s++=!cap&&ch>='A'&&ch<='Z'?ch+32:ch;cap=ch==' ';
 }
 *s=0;
}
static void np_cover(int b,int bpm){
 pl_image(b);
 // Preserve the source pixels. Fade the artwork beneath the type and tick strip.
 static const uint8_t shade[]={3,12,9,12,10,12,12,10,13,12,10,10,16,14,14,15};
 for(int y=0;y<80;y++){
  int fade=y<54?0:((y-54)*16+12)/25;
  for(int x=0;x<(fade?240:164);x++){
   int p=x<164?((b<16?shade[b]:13)*(164-x)+82)/164:0;
   p+=((16-p)*fade+8)/16;
   if(p){
    uint16_t *q=cv_px+y*240+x;
    *q=swap16(np_mix(swap16(*q),ns->bg,p));
   }
  }
 }
 int start=9;
 np_text(start,9,night_names[b],1,C_WHITE);
 char v[8];pl_num(v,bpm);
 int x=start+1+np_text(start+1,35,v,0,C_WHITE);
 np_label(x+4,35,"bpm",C_WHITE);
 if(!extended){}else if(dial_pos[b]==255)np_label(78,35,"Archive",ns->focus);
 else{char no[8];pl_num(no,dial_pos[b]+1);
 np_right(102,35,no,C_WHITE);
 np_label(104,35,"/25",ns->focus);}
 if(song_pl[1]>=PL_SCORED){
  int g=song_pl[GROUP];char a[]={'A'+g,0},label[16];
  np_titlecase(label,pl_groups[g]);
  np_label(start+1,50,a,ns->mark);
  np_label(start+15,50,label,C_WHITE);
 }

}

static uint16_t np_back[240*16];
static int np_valid,edit,shape,live,pl_keys_page,keys_pl;
#define try_bar() 0
#define display_pl(x) 0
#define np_playing(x) 0
#define lane(x) 0
#define np_song() ((void)0)
#define np_try() ((void)0)
#define np_cuts() ((void)0)
#define np_hero(b,pane,v) np_cover(b,v)
static void np_top(int b,int n,int pane){
 static int last_b,last_pane,last_v,last_detail,last_step;
 int step=ps[1],v=pane&&pane<=4?display_pl(pane-1):ps[5];
 int detail=pane<=4&&pane?shape*100000+live*10000+(shape==3&&pane<=2?song_pl[lane(2-pane)]:pane==4&&shape?np_playing(live)*10+(ps[49+live]>=0):0):pane==6?pl_keys_page:0;
 if(!pane||pane==9)detail=2000+song_pl[1]*100+song_pl[GROUP]*10+ps[PL_NEXT_CUT];
 int hint=try_bar()&&!pane;
 if(hint)detail=1000000+(int)keys_pl;
 if(edit==5)detail=-1-ps[37]-3*(ps[32]+1)-12*pl_keys_page-24*!!ps[13];
 int g=gate;
 if(g)detail=-101;
 int fresh=!np_valid||b!=last_b||pane!=last_pane||v!=last_v||detail!=last_detail;
 if(!fresh&&step==last_step)return;
 if(fresh){
  cv_begin(240,80,edit==5?ns->bg:ns->deep);
  if(g){
   np_centre(120,9,"OK, BACK TO",ns->mark);
   np_text(75,29,"CRYING",1,C_WHITE);
   cv_rect(166,44,3,3,C_WHITE);
   cv_rect(231,29,4,4,C_WHITE);
  }else if(edit==5)np_song();else if(hint)np_try();else if(pane==9)np_cuts();else np_hero(b,pane,v);
  for(int i=0;i<240*16;i++)np_back[i]=cv_px[64*240+i];
 }else{
  cv_begin(240,16,ns->bg);
  for(int i=0;i<240*16;i++)cv_px[i]=np_back[i];
 }
 int y=fresh?72:8;
 for(int i=0;i<n;i++){
  int x=n==16?11+14*i+2*(i/4):11+(i*216+(n-1)/2)/(n-1);
  if(i==step)np_dot(x,y,4,ns->mark);
  else if(i%(n==14?2:n==12&&b!=12?6:4)==0)cv_rect(x-1,y-4,2,8,ns->text);
  else np_dot(x,y,1,i<step?ns->text:np_mix(ns->deep,ns->text,8));
 }
 cv_blit(0,fresh?0:64);
 last_b=b;last_pane=pane;last_v=v;last_detail=detail;last_step=step;
}

static uint8_t data[8];
uint8_t *levels(void){return data;}
uint16_t *panel(int b,int bpm,int bar,int step,int n,int bank,int run,int rec,int mute,int solo,int ext,int g,int next,int oct){
 if(b<0||b>=32||bank<0||bank>3||bar<0||bar>7||(n!=12&&n!=14&&n!=16))return 0;
 ns=night_styles+b;extended=ext;gate=g;
 song_pl[1]=11;song_pl[GROUP]=bank;
 ps[1]=step<n?step:-1;ps[5]=bpm;ps[6]=b;
 np_valid=0;np_top(b,n,0);
 cv_begin(240,27,ns->bg);
 char s[16];
 if(next>=0&&next<32){np_label(9,8,"Next",ns->mark);np_right(231,8,night_names[next],ns->text);}
 else if(oct>=0&&oct<4){np_label(9,8,"Next bar",ns->mark);s[0]='A'+oct;s[1]=0;np_centre(122,8,s,ns->mark);np_right(231,8,pl_groups[oct],ns->focus);}
 else {
  np_label(9,8,bar>=4?"Chorus":"Verse",ns->text);
  s[0]='0';s[1]='1'+bar%4;s[2]=0;np_label(63,8,s,ns->text);
  np_centre(152,8,n==12?(b==12?"3/4":"6/8"):n==14?"7/8":"4/4",ns->text);
  np_right(231,8,rec?"REC":run?"PLAY":"STOP",ns->focus);
 }
 cv_blit(0,80);
 cv_begin(240,133,ns->bg);
 for(int i=0;i<4;i++){
  int x=5+116*(i%2),y=53*(i/2),v=data[i];
  np_tile(x,y,ns->tile);
  np_knob(x+26,y+25,v,0);
  np_label(x+52,y+7,night_tracks[i],ns->text);
  pl_num(s,v);np_text(x+51,y+22,s,2,ns->text);
  if(!v||(mute&(1<<i)))np_right(x+109,y+27,"M",ns->text);
  else if(solo&(1<<i))np_right(x+109,y+27,"S",ns->text);
 }
 np_label(8,112,"USB",ns->focus);
 np_right(231,112,extended?"Mirror":"State",ns->text);
 cv_blit(0,107);
 return pixels;
}

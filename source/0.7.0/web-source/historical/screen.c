// Read-only renderer, actual SDK rasterizer and original panel code.
#include "gfx.h"
#define plat_ms() 0
enum {B_OCTDN=12,B_OCTUP};
/* SPDX-License-Identifier: MIT
   FM-1 front panel / fm1-base unity build. Audio interrupt owns the engine. */
#include "engine.h"
#include "art.h"
#include "scenes.h"

static volatile int gate, crossing; // transient Philadelphia to Urbana divider only
static uint32_t gate_ms;
static volatile int tomb,write_pl,read_pl,ps[PL_STATUS_COUNT];
static int pq[64][3],pl_oct,pl_keys_page,pl_dirty;
static uint32_t held_pl,keys_pl,notice_time,pop_time,bank_time;
static int pop=0,bank_wave,prev_master=-1,master_pct;
enum { POP_OCTAVE=11, POP_OCT_LIMIT, POP_SECTION, POP_FILL, POP_FOLLOW, POP_SCALE };
static uint32_t edit_time;
static int hold_edit,holding_reset,reset_rev,reset_seen,reset_play;
static uint32_t reset_time,sound_time;
static int hold_sound;
static int song_key(int mode){return mode?7+mode:10;}
static int octave_pop(int pane){return pane==POP_OCTAVE||pane==POP_OCT_LIMIT;}
static int held_pad[27];
static const char *const play_modes[]={"ONE SHOT","LOOP","HOLD"};
static void show_pl(int k){pop=k;pop_time=plat_ms();pl_dirty=1;}
static char notice_pl[26];
static const int pl_key[]={0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26};
static const int high_pl[]={1,3,5,8,10,13,15,17,20,22,25};
static const char *const pl_pads[]={"TAPPING","CASCADE","PULL-OFF","CHIMES","OCTAVES","TRILL","RISE","RESOLVE","WINDOWS","SKIP","REVERSE","HALF","PEDAL","FIVES","THREAD","LANDING"};
static const char *const pl_groups[]={"RIFFS","EUCLID","PHASE","MIRROR"};
static int page,live,pressed[27],band_mode,shape;
static const char *const effect[4][4]={
 {"","","",""},{"DRIVE","DARK","LEVEL","PART"},
 {"RISE","DAMP","LEVEL","PART"},{"RATE","DEPTH","LEVEL","PART"}};
static int lane(int i){
 return (shape==1?DIRT_PL:shape==2?RISE_PL:RATE_PL)+8*i+live;
}
static const char *const combo_names[]={"BASE","AIR","PICK","HALF","SYNC","MATH","PALM","PUNK","TOMS","RIDE","BUILD"};
static const char *const part_names[][8]={
 {"STYLE","SPACE","THIRDS","LOW","INVERT","PEDAL","OCTAVES","LEGATO"},
 {"STYLE","RING","PICK","OFFBEAT","GROUP","PALM","DOWN","BUILD"},
 {"STYLE","HOLD","FIFTH","SYNC","GROUP","OCTAVE","PULSE","WALK"},
 {"STYLE","RIM","HALF","SYNC","GROUP","TOMS","PUNK","RIDE"}
};
static const char *const roles_pl[]={"LEAD","RHYTHM","LOW","BEAT","BRASS","PERC","MALLET","PAD"};
static const char *const other_pl[]={"Swell","Rim","Keys","LowStr"};
static const char *setting_pl(int ch,int var){
 static const char *const base_pl[]={"MELODY","BACKING","BASSLINE","GROOVE","PHRASE","BRUSHES","CHIMES","STRINGS"};
 if(!var&&pl_sound(ch))return other_pl[ch-4];
 if(!var)return base_pl[ch];
 return ch<4?part_names[ch][var]:"OFFSET";
}
static int edit,slot,used,confirm,measure,cell,link_pl;
static const char *const labels[]={"GTR 1","GTR 2","BASS","DRUMS","TRUMPET","BRUSH","VIBES","STR"};
static const unsigned char dial_pos[32]={0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,255,255,255,255,16,255,17,18,24,19,20,21,22,23,255,255};
static int cover_pl=-1;
static int clip_pl(int,int,int);
// One byte per decoded pixel. No allocation in the render interrupt.
// The offline encoder rejects unreachable intervals and checks every plane.
static unsigned char cover_pixels[240*80];
static void pl_image(int style){
 unsigned char *pixels=cover_pixels;
 static unsigned short freq[256][16],sum[256];
 // Only archived projects keep their procedural skyline.
 int b=clip_pl(style,0,31);
 int scene=(int)dial_pos[b]-16;
 if(dial_pos[b]==255){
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
// The SDK calls this once with no animation tick, before the engine and USB.
static int clip_pl(int x,int lo,int hi){return x<lo?lo:x>hi?hi:x;}
static void pl_num(char *p,int val){
 if(val<0){*p++='-';val=-val;}
 if(val>99)*p++='0'+val/100;
 if(val>9)*p++='0'+val/10%10;
 *p++='0'+val%10;*p=0;
}

// Printed numbers refer to the 16 lower keys only. One cell = one step.
static const unsigned char first_bar[]={1,7,6,5,0,2,0,3,0,5,0,0};

static uint8_t a[184];
uint8_t *buffer(void){return a;}
unsigned char song_pl[SIZE_PL];
volatile int pl_live_on,pl_follow;
static int pair(int n){return a[n]+128*a[n+1];}
static int display_pl(int i){return pair(90+2*i);}
static int variation_number(int ch){return ch<0?pair(145):pair(73);}
static int try_bar(void){return a[137];}
static int addr_pl(void){return 0;}
int pl_sound(int ch){return ch>=4 && (a[38]>>(ch-4)&1);}
static int variant_target(void){
 return song_pl[1]>=PL_SCORED&&((!edit&&shape)||edit==1)?live:-1;
}

#include "night.h"
uint16_t *render(int n){
 if(n<147||n>172||a[98]!=5||pair(4)>=32||pair(8)>7||a[36]>3||a[82]>7||a[83]>3||a[86]>7||a[88]>1||a[131]>5||a[134]>64)return 0;
 for(int i=0;i<23;i++){
  static const uint8_t f[]={3,7,8,14,32,34,35,36,37,38,39,40,43,47,49,50,51,52,53,54,55,56,58};
  ps[f[i]]=a[99+i]-1;
 }
 if(ps[7]>63)ps[7]-=128;
 static const uint8_t g[]={0,13,6,5,2,1,9,57,42,15,24,25,26,27,28,29,30,31};
 for(int i=0;i<18;i++)ps[g[i]]=pair(2*i);
 if(ps[1]==16383)ps[1]=-1;
 if(ps[3]>63||ps[8]<0||ps[8]>2||ps[37]<0||ps[37]>2||ps[32]>2||ps[38]<0||ps[43]<0||ps[43]>=12)return 0;
 song_pl[1]=a[37];song_pl[GROUP]=a[36];
 held_pl=pair(40);keys_pl=pair(44)+(pair(46)<<14);ps[45]=a[61]-1;ps[44]=a[62]-1;
 master_pct=a[71];edit=a[82];shape=a[83];pl_keys_page=a[84];band_mode=a[85];live=a[86];pl_oct=a[87]-1;page=a[88];
 for(int i=0;i<8;i++){
  if(a[122+i]>7||ps[49+i]>7)return 0;
  song_pl[VAR+8*(ps[2]>=4)+i]=a[122+i];
 }
 if((!edit&&shape&&display_pl(3)>7)||(edit==4&&display_pl(3)>5))return 0;
 pop=a[130];song_pl[ART]=a[131];song_pl[SPAN]=a[132];cell=a[133];song_pl[HOOK+ps[2]]=pair(134);
 holding_reset=a[136];song_pl[128]=a[138]?0:2;
 slot=a[139];confirm=a[140];used=pair(141);pl_live_on=a[143];
 for(int i=147;i<n;i++)notice_pl[i-147]=a[i];
 notice_pl[n-147]=0;
 song_pl[RATE_PL+live]=display_pl(0);song_pl[DEPTH_PL+live]=display_pl(1);
 int p=ps[3];if(p<0&&ps[0]&&!ps[13]&&!pl_keys_page&&a[134])p=a[134]-1;
 np_valid=0;
 np_draw(ps[6],ps[42],p,(ps[43]+ps[7]+12)%12,a[144]);
 for(int i=0;i<57600;i++)lcd[i]=swap16(lcd[i]);
 return lcd;
}

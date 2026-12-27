# Adapted 2026-12-24 for the versioned source tree. Generated gfx.h retains the original MPL notices.
from pathlib import Path as P
import sys
q=P(sys.argv[1])
a=(q/"app.c").read_text()
def part(b,e):return a[a.index(b):a.index(e,a.index(b))]
gfx=(P(sys.argv[2])/'device/gfx.c').read_text().splitlines(True)
preamble='''#include <stdint.h>
static uint16_t lcd[240*240];
static void lcd_sync(void){}
static void lcd_blit(unsigned x,unsigned y,unsigned w,unsigned h,const uint16_t *s){
 if(x+w>240||y+h>240)return;
 for(unsigned j=0;j<h;j++)for(unsigned i=0;i<w;i++)lcd[(j+y)*240+x+i]=s[j*w+i];
}
'''
P('gfx.h').write_text(preamble+''.join(gfx[:31]+gfx[61:310]))
P('screen.c').write_text('''// Read-only renderer, actual SDK rasterizer and original panel code.
#include "gfx.h"
#define plat_ms() 0
enum {B_OCTDN=12,B_OCTUP};
''' +part('/* SPDX','static const int pl_btn')+part('static const int pl_key','static const char *const pl_names')+part('static const char *const pl_pads','typedef struct { int magic')+part('static const unsigned char dial_pos','static void panel_bank')+part('static int cover_pl','static int np_text')+part('static int clip_pl(int x','static int pl_slot')+part('static void pl_num','static int try_bar')+'''
static uint8_t a[212];
uint8_t *buffer(void){return a;}
unsigned char song_pl[SIZE_PL];
volatile int pl_live_on,pl_follow;
static int pair(int n){return a[n]+128*a[n+1];}
static int display_pl(int i){return pair(90+2*i);}
static int variation_number(int ch){return ch<0?pair(145):pair(73);}
static int try_bar(void){return a[137];}
static int addr_pl(void){return 0;}
int pl_sound(int ch){return ch>=4 && (a[38]>>(ch-4)&1);}
''' +part('static int variant_target(void){','static int addr_pl(void){')+'''
int pl_combo(int i){return a[152]-1;}
''' +part('static int on_seq','static void up_key')+'''
#include "night.h"
uint16_t *render(int n){
 if(n<183||n>208||a[98]!=6||pair(4)>=32||pair(8)>7||a[36]>3||a[82]>10||a[83]>3||a[86]>7||a[88]>1||a[130]>17||a[131]>5||a[134]>64)return 0;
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
  if(a[122+i]>(edit==GLO?100:7)||ps[49+i]>7)return 0;
  song_pl[VAR+8*(ps[2]>=4)+i]=a[122+i];
 }
 if((!edit&&shape&&display_pl(3)>7)||(edit==4&&display_pl(3)>5))return 0;
 pop=a[130];song_pl[ART]=a[131];song_pl[SPAN]=a[132];cell=a[133];song_pl[HOOK+ps[2]]=pair(134);
 holding_reset=a[136];song_pl[128]=a[138]?0:2;
 slot=a[139];confirm=a[140];used=pair(141);review=(used&1024)?(used&1023)-1:0;section_ui=cell>=12?cell&1:ps[2]>=4;pl_live_on=a[143];
 if(a[147]>9||a[148]>2||a[149]>2||a[150]>3||a[151]>3||a[152]>11||slot>7||cell>15||a[85]>2||a[87]>2||ps[45]>31||ps[44]>3||ps[38]>127||(ps[42]!=12&&ps[42]!=14&&ps[42]!=16)||a[153]>28||a[154]>64||ps[7]<-5||ps[7]>6||ps[38]>27)return 0;
 ps[PL_COUNT_IN]=a[147]-1;ps[PL_CLICK_MODE]=a[148];count_mode=a[149];mixer=a[150];measure=a[151];ps[PL_PREDICT]=a[153]-1;ps[12]=a[154]-1;
 last_key=a[155]?0:-1;sounding[0]=a[155]-1;pl_follow=a[156];blocked=pair(157);
 mix_side=mix_page()&&cell>=9&&cell<=11?cell-9:ps[2]>=4;
 for(int i=0;i<8;i++){
  if(edit==GLO){song_pl[mix_index(i)]=a[122+i];song_pl[mix_index(i)+8]=a[159+i];}
  else song_pl[(shape?LEVEL:PAN)+(mix_page()?8:8*(ps[2]>=4))+i]=a[159+i];
 }
 edit_tab=edit>=1&&edit<=3?edit-1:0;seq_tab=edit==SONG?0:edit==RIFFS?1:edit==GEN?2:3;
 if(edit==RIFFS&&(display_pl(0)>2||display_pl(2)>2||display_pl(3)>2))return 0;
 notice_pl[0]=0;
 if(!ps[PL_COUNT_IN]){
  for(int i=183;i<n;i++)notice_pl[i-183]=a[i];
  notice_pl[n-183]=0;
 }
 song_pl[RATE_PL+live]=display_pl(0);song_pl[DEPTH_PL+live]=display_pl(1);
 int p=ps[3];if(p<0&&ps[0]&&!ps[13]&&!pl_keys_page&&a[134])p=a[134]-1;
 np_valid=0;
 np_draw(ps[6],ps[42],p,(ps[43]+ps[7]+12)%12,a[144]);
 for(int i=0;i<57600;i++)lcd[i]=swap16(lcd[i]);
 return lcd;
}
''')

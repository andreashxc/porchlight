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
enum { POP_GROUP=9, POP_RIFF, POP_OCTAVE=11, POP_OCT_LIMIT, POP_SECTION, POP_FILL, POP_FOLLOW, POP_SCALE, POP_UPPER=8 };
enum { TRACK=1,CHORDS,AMP,STEPS,SONG,GEN,MEMORY,GLO,RIFFS,KEYSEL };
static int back_keys,mixer,seq_tab,edit_tab,holding_reset;
static const unsigned char seq_pages[]={SONG,RIFFS,GEN,STEPS};
static int last_key,blocked,sounding[27];
static int song_key(int mode){return mode?7+mode:10;}
static int octave_pop(int pane){return pane==POP_OCTAVE||pane==POP_OCT_LIMIT;}
static int held_pad[27];
static const char *const play_modes[]={"ONE SHOT","LOOP","HOLD"};
static void show_pl(int k){pop=k;pop_time=plat_ms();pl_dirty=1;}
static char notice_pl[26];
static unsigned received;
static int report_slot;
static const char *const tags_pl[]={"","Take","Fit","Pattern","Preset","Step","Band","Sound","Copy","Clear","Chords","Chain","Pin","Load","Variation","Revert","Level","Pan","Mute","Tempo","Key","Section","FX","ENV","LFO","Length","Click","Edit","Bank","Swing","Art","Loop","Amp","Rate"};
static const char *catpl(const char *,const char *);
static const char *undo_hint(void){
 for(int i=49;i<57;i++)if(ps[i]>=0)return "Cancel queue";
 return ps[PL_PRIOR]?catpl("Undo ",tags_pl[ps[PL_PRIOR]]):"Undo -";
}
static int count_mode,section_ui,save_hint,mix_side,mix_bank;
static int mix_page(void);
static int mix_index(int i){return (mixer<2?LEVEL:PAN)+i;}
static int mix_read(int i){return song_pl[i+8*(mix_side==1)];}
static volatile int review,hits;

// Also used by Connect LCD v5. Keep its boolean REC flag truthful.
static const char *readout_pl(void){
 static char cue[][19]={"> IN 1  REC CANCEL","> IN 1  CLICK ALL","> IN 1  CLICK CNT"};
 int beat=ps[PL_COUNT_IN];
 if(!beat)return notice_pl;
 if(beat<0)return "> NEXT BAR  REC CANCEL";
 char *line=cue[ps[PL_CLICK_MODE]];
 line[5]='0'+beat;
 return line;
}
static const int pl_btn[]={B_FX,B_SEL,B_ENV,B_LFO};
static const int pl_key[]={0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26};
static const int high_pl[]={1,3,5,8,10,13,15,17,20,22,25};
static const char *const pl_names[]={"URBANA","KANSAS CITY","CHAMPAIGN","OAK PARK","SEATTLE","AUSTIN","MILWAUKEE","DENVER","WESTPORT","MADISON","CHICAGO","BROOKLYN","BERWYN","LOGAN SQUARE","WICKER PARK","ELGIN"};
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
static int mix_page(void){return edit==GLO||edit==TRACK||shape;}
static const char *const labels[]={"GTR 1","GTR 2","BASS","DRUMS","TRUMPET","BRUSH","VIBES","STR"};
typedef struct { int magic,style,tempo,key,mutes,loop,gains[8]; } Patch;
// UI only. Confirm the final stored chord after the command queue drains.
static int chord_wait,chord_was,chord_bank,shape_dial=1,shape_bank;
static void request_pl(int op,int a,int b){
 int w=write_pl;if(((w+1)&63)==read_pl)return;
 if(edit==CHORDS&&op==PL_SET&&a>=CHORD&&a<LEVEL){
  chord_wait=a;chord_was=song_pl[a];chord_bank=ps[6];
 }
 pq[w][0]=op;pq[w][1]=a;pq[w][2]=b;
 __asm__ volatile("":::"memory");write_pl=(w+1)&63;pl_dirty=1;
}
static void cache_pl(void){for(int i=0;i<PL_STATUS_COUNT;i++)ps[i]=pl_status(i);}
#ifdef APP_SYSEX
void app_say(const char *,const char *);
static void panel_bank(int,int);
static int variation_number(int),variant_target(void),display_pl(int),try_bar(void),addr_pl(void);
#include "connect.h"
#endif
void app_init(void){
#ifdef APP_SYSEX
 pc_reset();
#endif
 crossing=gate=write_pl=read_pl=tomb=pl_keys_page=pl_oct=held_pl=keys_pl=0;notice_pl[0]=0;
 shape=page=live=edit=slot=used=confirm=measure=cell=link_pl=0;band_mode=2;
 count_mode=mixer=back_keys=seq_tab=edit_tab=pop=bank_wave=0;
 mix_side=mix_bank=review=hits=section_ui=save_hint=chord_wait=0;shape_dial=1;
 last_key=-1;
 for(int i=0;i<27;i++)pressed[i]=held_pad[i]=0;prev_master=-1;
 pl_init(44100);received=report_slot=0;
 Patch q;
 if(plat_store_load(OBJ_SETTINGS,&q,sizeof q)==sizeof q && q.magic==0x504c3032){
  pl_command(PL_BANK,q.style,0);pl_command(PL_TEMPO,q.tempo,0);
  pl_command(PL_SHIFT,q.key,0);pl_command(PL_MUTE,q.mutes,0);pl_command(PL_REPEAT,q.loop,0);
  for(int i=0;i<8;i++)pl_command(PL_LEVEL,i,q.gains[i]);
 }
 cache_pl();
}
void app_panic(void){tomb=1;}
void app_overload(void){pl_relief(1);}
// Panel coordinates only. Patch.style, song[2], engine commands and
// Connect remain canonical. Resolve queued turns on the audio owner.
static const unsigned char dial_city[25]={0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,20,22,23,25,26,27,28,29,24};
static const unsigned char dial_pos[32]={0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,255,255,255,255,16,255,17,18,24,19,20,21,22,23,255,255};
static void panel_bank(int amount,int mode){
 int now=pl_status(6),id=pl_status(45);
 int pos=dial_pos[id<0?now:id];
 if(mode!=1){
  gate=0;
  // No counterpart for 10-16. Start at Lawrence in the second group.
  pos=(pos==255?0:pos&15)+amount;
  if(pos>=25)pos=16;
 }else if(gate){
  if(amount<0){gate=0;return;}
  uint32_t ms=plat_ms(),gap=ms-gate_ms;gate_ms=ms;
  if(gap<160)return;
  // Consume the input pause now. Keep its artwork until the audio owner
  // commits Urbana, cancels it or selects a different destination.
  crossing=1;gate=0;pos=0;
 }else if(pos==255){
  pos=amount>0?0:24;
 }else if(amount>=25-pos){
  if(id>=0)pl_command(PL_BANK,now,0);
  if(now||id<0){gate_ms=plat_ms();gate=1;}
  return;
 }else pos=(pos+amount%25+25)%25;
 pl_command(PL_BANK,dial_city[pos],0);
}
void app_render(int32_t *lr,uint32_t n,uint32_t master_q12){
 static float data[512],master;
 if(plat_cpu_pct()>=70u)pl_relief(0);
 while(read_pl!=write_pl){
  int r=read_pl;
  if(pq[r][0]==PL_BANK&&pq[r][2])panel_bank(pq[r][1],pq[r][2]);
  else {gate=0;pl_command(pq[r][0],pq[r][1],pq[r][2]);}
  if(pq[r][0]==PL_NOTE&&pl_status(13)&&hits<999)hits++;
  read_pl=(r+1)&63;
 }
#ifdef APP_SYSEX
 if(pc.job>2&&pc.job<12)gate=0;
 pc_audio();
#endif
 for(uint32_t j=0;j<n;j+=256){
  int len=(int)(n-j>256?256:n-j);
  if(!tomb)pl_render(data,len);
  for(int i=0;i<2*len;i++){
   master+=((float)master_q12/4096.f-master)*.002f;
   lr[2*j+i]=tomb?0:(int32_t)(data[i]*master*8290000.f);
  }
 }
#ifdef APP_SYSEX
 // render_block latches full BEFORE app_render. Change it only for the next block.
 // Discard the full-level smoother on release so it cannot leak to local I2S.
 static int full_last;
 int next_full=usb_until!=0;
 if(next_full!=full_last){
  if(!next_full)master=0.f;
  plat_usb_audio_full(next_full);
  full_last=next_full;
 }
#endif
 int was_rec=ps[13];
 cache_pl();
 if(was_rec&&!ps[13]){
  review=hits?hits:-1;hits=0;
 }
 if(ps[45]!=0)crossing=0;
}
static int cover_pl=-1;
#include "home-strip.h"
static uint16_t home_bg;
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
  unsigned lo=0,hi=~0u,code=0;
  for(int i=0;i<4;i++)code=(code<<8)|stream[offset++];
  int left=0;
  for(int i=0;i<(full?19200:8112);i++){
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
 // Splash consumes cover_pixels directly, HOME paints through the strip codec.
 if(cv_h!=64)return;
 const uint8_t *r=plhc_record(dial_pos[b]);
 uint32_t row[PLHC_COLS];
 plhc_row(row,r,64);
 for(unsigned y=0;y<64;y++)for(unsigned x=0;x<240;x++)
  cv_px[y*240+x]=swap16(plhc_pixel(r,row,pixels,palette,b,home_bg,x,y));
}
// The SDK calls this once with no animation tick, before the engine and USB.
static int np_text(int,int,const char *,int,uint16_t);
static uint16_t np_mix(uint16_t,uint16_t,int);
void app_splash(void){
 const char *name="porchlight";
 int left=(240-np_text(0,-1,name,1,0))/2;
 cv_begin(240,120,0);
 pl_image(0);
 for(int y0=0;y0<240;y0+=120){
  if(y0)cv_begin(240,120,0);
  // Source columns 125..204, integer 3x replication without an extra frame.
  for(int y=0;y<120;y+=3){
   int row=y+y0;
   const unsigned char *src=cover_pixels+240*(row/3)+125;
   int fade=row>180?(row-180)/4:0;
   uint16_t *dst=cv_px+y*240;
   for(int x=0;x<80;x++,dst+=3){
    uint16_t c=porch_pal[src[x]];
    if(fade)c=np_mix(c,RGB(7,13,30),fade);
    c=swap16(c);
    dst[0]=dst[1]=dst[2]=c;
    dst[240]=dst[241]=dst[242]=c;
    dst[480]=dst[481]=dst[482]=c;
   }
  }
  // Stable local sequence. No dependency on the musical random state.
  unsigned s=20261225;
  for(int i=0;i<130;i++){
   s=s*1664525u+1013904223u;
   int x=(s>>16)%240, y=(s&65535)%240;
   if(y>=195&&y<230&&x>left-6&&x<246-left)continue;
   int size=1+(i%4==0);
   uint16_t ink=i%4?RGB(160,172,206):RGB(255,249,229);
   cv_rect(x,y-y0,size,size,ink);
   if(i%19==0){
    cv_rect(x-2,y-y0,5,1,ink);
    cv_rect(x,y-y0-2,1,5,ink);
   }
  }
  if(y0)np_text(left,76,name,1,RGB(255,249,229));
  cv_blit(0,y0);
 }
}
void app_say(const char *a,const char *b){
 int n=0;while(a&&*a&&n<24)notice_pl[n++]=*a++;
 notice_pl[n++]=' ';while(b&&*b&&n<25)notice_pl[n++]=*b++;notice_pl[n]=0;
 report_slot=0;notice_time=plat_ms();pl_dirty=1;
}
static int clip_pl(int x,int lo,int hi){return x<lo?lo:x>hi?hi:x;}

static int pl_slot(int n){
 int len=plat_store_size(OBJ_SONG+n);
 if(len<=0)return 0;
 if(len!=SIZE_PL&&len!=BASE_PL){blocked|=1<<n;return 0;}
 int nbytes=plat_store_load(OBJ_SONG+n,import_pl,SIZE_PL);
 int ok=(nbytes==SIZE_PL||(nbytes==BASE_PL&&import_pl[1]<5))&&pl_valid(import_pl);
 if(!ok||nbytes!=len){blocked|=1<<n;return 0;}
 return ok;
}
static void slot_pl(int n,int save){
 if(ps[0]){app_say("STOP FIRST","");return;}
 if(blocked&(1<<n)){app_say("SLOT LOCKED","");return;}
 if(save){
  if(!confirm&&plat_store_size(OBJ_SONG+n)>0){app_say("CHECK SLOT","");return;}
  if(!pl_valid(song_pl)){app_say("CHECK SONG","");return;}
  if(plat_store_save(OBJ_SONG+n,song_pl,SIZE_PL))app_say("SAVE ERROR","");
  else {char number[2]={49+n,0};app_say("Saved to slot",number);report_slot=n+1;used|=1<<n;edit=0;}
 }else if(pl_slot(n)){
  request_pl(PL_LOAD,0,0);app_say("SONG LOADED","");edit=pl_keys_page=0;
 }else app_say("EMPTY SLOT","");
 confirm=0;pl_dirty=1;
}
// One-based front panel. Keep the legacy seed byte (17 at power-up)
// and the original part offsets so old songs recall identically.
static int variation_number(int ch){
 return 1+((pl_variant(ch)-17)&255);
}
static int variant_target(void){
 return song_pl[1]>=PL_SCORED&&((!edit&&shape)||edit==1)?live:-1;
}
static int addr_pl(void){return ((4*(ps[2]>=4)+measure)*8+live)*16+cell;}
static int display_pl(int i){
 int idx=8*(ps[2]>=4)+live;
 int a=addr_pl(),v=song_pl[128+2*a],flag=song_pl[129+2*a];
 if(!edit&&shape)return i<2?song_pl[lane(i)]:i==2?mix_read(LEVEL+live):
    (ps[49+live]<0?song_pl[VAR+idx]:ps[49+live]);
 if(edit==1)return !i?live+1:i==3?mix_read(PAN+live):song_pl[(i==1?VAR:DENS)+idx];
 if(edit==2)return song_pl[CHORD+section_ui*4+i];
 if(edit==3)return song_pl[DRIVE+i];
 if(edit==4)return i==0?measure+1:i==1?v<2?v:live==3?v-128:v:i==2?(flag>>3)&15:flag&7;
 if(edit==SONG)return i==0?song_pl[9]:i==1?link_pl+1:i==2?song_pl[10+link_pl]:ps[5];
 if(edit==RIFFS)return i==0?ps[8]:i==1?song_pl[SWING]:i==2?count_mode:ps[PL_CLICK_MODE];
 if(edit==KEYSEL)return i?ps[39]:ps[7]+5;
 if(edit==GLO){int j=4*(mixer&1)+i;return mix_read(mix_index(j));}
 if(edit==6)return i? song_pl[i==1?MORPH:i==2?ROTATE:EVOLVE]:variation_number(-1);
 if(edit==7)return slot+1;
 return ps[24+page*4+i];
}
static void mix_move(int i,int d){request_pl(PL_MIX,i+128*mix_side,i<PAN?d*2:d);}
static void knob_pl(int i,int d){
 int idx=8*(ps[2]>=4)+live;
 if(!edit&&shape){
  if(i<2)request_pl(PL_SET,lane(i),display_pl(i)+d);
  else if(i==2)mix_move(LEVEL+live,d);
  else request_pl(PL_CYCLE,live,d);
 }else if(edit==1){
  if(!i){live=clip_pl(live+d,0,7);page=live/4;}
  else if(i==3)mix_move(PAN+live,d);
  else request_pl(PL_SET,(i==1?VAR:DENS)+idx,display_pl(i)+d);
 }else if(edit==2)request_pl(PL_SET,CHORD+4*section_ui+i,display_pl(i)+d);
 else if(edit==3)request_pl(PL_SET,DRIVE+i,display_pl(i)+d);
 else if(edit==4){
  if(!i){measure=clip_pl(measure+d,0,3);return;}
  int a=addr_pl(),n=song_pl[128+2*a],tag=song_pl[129+2*a];
  if(i==1){
   if(live==3)n=clip_pl(n<2?n+d:n-127+d,0,128),n=n<2?n:n+127;
   else n=clip_pl(n<2?n+d:n-22+d,0,78),n=n<2?n:n+22;
  }
  if(i==2)tag=(tag&135)+8*clip_pl(display_pl(2)+d,1,15);
  if(i==3)tag=(tag&248)+clip_pl(display_pl(3)+d,0,5);
  if(!(tag&120))tag|=96;
  request_pl(PL_STEP,a,n+256*tag);
 }else if(edit==5){
  if(!i){int length=clip_pl(song_pl[9]+d,1,8);request_pl(PL_SET,9,length);link_pl=clip_pl(link_pl,0,length-1);}
  if(i==1)link_pl=clip_pl(link_pl+d,0,song_pl[9]-1);
  if(i==2)request_pl(PL_SET,10+link_pl,d>0);
  if(i==3)request_pl(PL_TEMPO,ps[5]+d,0);
 }else if(edit==RIFFS){
  if(!i)request_pl(PL_REPEAT,clip_pl(ps[8]+d,0,2),0);
  if(i==1)request_pl(PL_SET,SWING,song_pl[SWING]+d);
  if(i==2)count_mode=clip_pl(count_mode+d,0,2);
  if(i==3)request_pl(PL_CLICK,d,0);
 }else if(edit==KEYSEL){
  if(i==0)request_pl(PL_SHIFT,ps[7]+d,0);
  if(i==1)request_pl(PL_SET,7,d>0);
 }else if(edit==GLO){
  int j=4*(mixer&1)+i;
  mix_move(mix_index(j),d);
 }else if(edit==6){
  if(!i)request_pl(PL_VARIANT,-1,d);
  else request_pl(PL_SET,i==1?MORPH:i==2?ROTATE:EVOLVE,display_pl(i)+d);
 }
 else if(!edit)request_pl(PL_LEVEL,page*4+i,display_pl(i)+d*2);
}
#ifdef APP_SYSEX
static int pending_panel[7],remote_key;
static __attribute__((noinline)) int encoder_pl(int i){
 if(pending_panel[i]){int t=pending_panel[i];pending_panel[i]=0;return t;}
 int d=plat_enc(i);
 if(d){pc.permit=0;pc.moved|=1u<<i;}
 if(d)pc.wheel[i]=clip_pl(pc.wheel[i]+d,-63,63);
 return d;
}
#else
#define encoder_pl plat_enc
#endif
static int on_seq(void){return edit==SONG||edit==RIFFS||edit==GEN||edit==STEPS;}
static int alt_ok(void){return live>=4&&song_pl[1]>=PL_METER;}
static int raw_key(int i){return 53+i+12*pl_oct;}
static int primary_note(int i){
 if(live==3||live==5)return -1;
 int n=raw_key(i);
 if(ps[39]){
  static const unsigned char flat[]={0,1,0,1,0,0,1,0,1,0,1,0};
  n-=flat[(n-ps[PL_ROOT]+12)%12];
 }
 return n+ps[7];
}
static void up_key(int i){
 if(held_pad[i])request_pl(PL_PAD_UP,held_pad[i]-1,0);
 if(pressed[i])request_pl(PL_RELEASE,pressed[i],i+1);
 held_pad[i]=pressed[i]=0;
 if(last_key==i){
  last_key=-1;
  for(int j=0;j<27;j++)if(pressed[j])last_key=j;
 }
}

static void upper_pl(int j){
 int sec=ps[2]>=4;
 if(j>=9&&(edit==GEN||edit==AMP||(!edit&&!shape&&band_mode==2))){
  request_pl(PL_UNDO,j==9?-1:1,0);

 }else if(edit==TRACK){
  if(!j&&alt_ok())request_pl(PL_SOUND,live,0);
  if(j==1)request_pl(PL_SET,MUTES+(ps[2]>=4),song_pl[MUTES+(ps[2]>=4)]^(1<<live));
 }else if(edit==SONG){
  if(!j){
   if(live==3||live==5)app_say("PITCHED PART","");
   else request_pl(PL_FIT,sec,live);
  }else if(j<3)request_pl(PL_BANK,16*(j-1),2);
  else if(j==3)request_pl(PL_PAD,-1,0);
 }else if(edit==GEN){
  if(!j&&ps[3]>=0)request_pl(PL_PIN,ps[3]+1,sec);
  if(j==1)request_pl(PL_PIN,0,sec);
  if(j==2)request_pl(PL_SET,SEED,song_pl[SEED]+93);
 }else if(edit==AMP){
  if(j<6)request_pl(PL_SET,ART,j);
  if(j==6)request_pl(PL_SET,SPAN,!song_pl[SPAN]);
 }else if(!edit&&!shape){
  if(band_mode==1||j<8)show_pl(POP_UPPER);
  if(band_mode==1)request_pl(PL_COMBO,j,0);
  else if(j<8)request_pl(PL_SWAP,live,j);
  else if(j==8)request_pl(PL_SOLO,ps[57]==(1<<live)?0:1<<live,0);
 }else if(edit==CHORDS||edit==RIFFS||shape||edit==KEYSEL||edit==GLO){
  static const unsigned char code[]={0,1,2,3,4,5,6,14,10,11,12};
  if(edit==CHORDS)request_pl(PL_SET,CHORD+4*section_ui+measure,code[j]);
  request_pl(PL_CHORD,code[j],0);
 }
}
static __attribute__((minsize)) void panel_pl(void){
 if(review<0){review=0;app_say("NO NOTES","");}
 // Keep release visible until the actual pad has settled. STOP,
 // cancellation or a short Hold ending must never leave an active label.
 if(((pop==POP_RIFF||pop==POP_UPPER)&&plat_ms()-pop_time>=900u)||(pop==POP_RIFF&&
    (read_pl==write_pl&&ps[12]<0&&ps[3]<0))){pop=0;pl_dirty=1;}
 if(mix_bank!=ps[6]){mix_bank=ps[6];mix_side=ps[2]>=4;}
 if(edit!=CHORDS)section_ui=ps[2]>=4;
 if(chord_wait&&read_pl==write_pl){
  int i=chord_wait;chord_wait=0;
  if(edit==CHORDS&&chord_bank==ps[6]&&i==CHORD+4*section_ui+measure&&song_pl[i]!=chord_was){
   show_pl(measure+1);
  }
 }
 if(edit==CHORDS&&pop>0&&pop<=4&&
    (plat_ms()-pop_time>=260u||chord_bank!=ps[6])){
  pop=0;pl_dirty=1;
 }
 uint32_t b=plat_buttons(),k=plat_keys(),e=b&~held_pl;

#ifdef APP_SYSEX
 if(b||k||held_pl||keys_pl)pc.permit=0;
 // Physical events take priority. Check all seven encoders before injection.
 int inject=-1;
 if(pc.defer==2){
  int a=pc.arg&63;
  int ok=!review&&(pc.permit&2)&&pc_online()&&plat_ms()-pc.issued<=450&&
    !tomb&&!ps[13]&&!ps[PL_COUNT_IN]&&!pl_live_on&&edit!=7&&write_pl==read_pl&&
    ps[15]==pc.rev&&ps[0]==pc.play&&ps[6]==pc.bank&&ps[45]<0&&
    ps[PL_NEXT_CUT]<0&&!(ps[PL_RESET_STATE]&1)&&!gate&&
    pc.side==page+2*(ps[2]>=4)&&
    a!=B_SAVE&&a!=B_REC&&a!=41&&(a<50||(a<=51&&(pc.permit&4)))&&
    !(edit>=4&&(a<4||(a>=14&&a<=40)))&&
    (edit!=AMP||a<14||a>40)&&
    (a<42||a>=50||(edit<4&&(edit||shape||pl_keys_page)))&&
    (!(pc.arg&64)||((a>=14&&a<=40)||(a==B_EDIT&&!edit&&!shape)));
  pc.permit=0;
  if(ok)for(int i=0;i<7;i++){int d=encoder_pl(i);pending_panel[i]=d;if(d)ok=0;}
  if(ok){
   inject=a;
   if(pc.arg&64){pc.since=plat_ms();pc.hold=a;}
  }
  pc.defer=0;
  if(pc_online())pc_reply(ok?0:3,0);
 }
 if(pc.hold){
  if(b||k||!pc_online()||plat_ms()-pc.since>=850||pl_live_on||ps[13]||ps[PL_COUNT_IN])pc.hold=0;
  else inject=pc.hold;
 }
 if(inject>=0){
  if(inject<14)b=1u<<inject;
  else if(inject<41)k=1u<<(inject-14);
  else if(inject==41)b=(1u<<B_HOME)|(1u<<B_GLO);
  else if(inject>=50)pending_panel[EN_SELECT]=inject==51?1:-1;
  else pending_panel[EN_K1+(inject-42)/2]=inject&1?1:-1;
  e=b&~held_pl;
 }
 if(e||k!=keys_pl)gate=0;
 // A local HOME or SAVE may bypass the normal release branch.
 if(remote_key&&(!pc.hold||!(k&(1u<<(remote_key-1))))){
  int i=remote_key-1;
  up_key(i);remote_key=0;
 }
 if(inject>=14&&inject<=40)remote_key=inject-13;
 pc.taps|=k&~keys_pl;
 static int wait_up;
 if(pl_live_on||wait_up){
  for(int i=EN_SELECT;i<=EN_K4;i++)(void)plat_enc(i);
  wait_up=!!(b||k);
  if(wait_up&&pl_live_on){pc.kill=1;app_say("LIVE OFF","");}
  held_pl=b;keys_pl=0;return;
 }
#endif
#ifndef APP_SYSEX
 if(e||k!=keys_pl)gate=0;
#endif
 // Release before routing the down edges. A key can outlive its page.
 for(int i=0;i<27;i++)if((keys_pl&~k)&(1u<<i))up_key(i);
 int counting=ps[PL_COUNT_IN],locked=counting||ps[13];
 if(cell>=ps[PL_GRID])cell=0;
 if(link_pl>=song_pl[9])link_pl=0;
 int delta=encoder_pl(EN_PRESET);
 if(delta&&edit!=MEMORY&&!locked&&!review)request_pl(PL_BANK,delta,1);
 int level=(int)plat_master();
 // The potentiometer is sampled continuously. Suppress small ADC changes
 // for the display only. Keep tracking slow turns against the last accepted
 // position, including small changes close to either stop.
 int pct=(level*100+2048)/4096;
 if(prev_master<0||plat_ms()<550){prev_master=level;master_pct=pct;}
 else if(level-prev_master>=64||prev_master-level>=64||
         ((pct==0||pct==100)&&pct!=master_pct)){
  prev_master=level;master_pct=pct;show_pl(7);
 }else if(pop==7&&pct!=master_pct&&
         (level*100-master_pct*4096>3100||master_pct*4096-level*100>3100)){
  master_pct=pct;pl_dirty=1;
 }
 int sel=encoder_pl(EN_SELECT),algo=encoder_pl(EN_ALGO);
 if(e||k!=keys_pl||sel||algo||delta){
  pl_dirty=1;
  if((pop!=POP_RIFF&&pop!=POP_UPPER&&(edit!=CHORDS||pop>4))||e||(k&~keys_pl)||sel||algo||delta)pop=0;
 }
 if(e||sel||algo||delta)notice_pl[0]=0;
 #define EDGE(x) (e&(1u<<(x)))
 int entering=!!(e&1023u);
 if(!ps[0]||entering||locked||review)save_hint=0;
 if(review){
  for(int i=0;i<4;i++)(void)encoder_pl(EN_K1+i);
  if(EDGE(B_PLAY))request_pl(PL_RUN,!ps[0],0);
  else if(EDGE(B_HOME)||(EDGE(B_SAVE)&&!ps[0])){
   review=0;
   if(EDGE(B_SAVE)){back_keys=1;goto memory_open;}
  }else if(!ps[0]&&review>0&&!b&&k==(1u<<high_pl[9])&&!keys_pl){
   request_pl(PL_UNDO,-1,0);review=0;
  }
  goto end_input;
 }
 if(edit==MEMORY&&!(e&1023u&~(1u<<B_SAVE))){
  if(sel){slot=clip_pl(slot+sel,0,7);confirm=0;}
  for(int j=0;j<8;j++)if((k&~keys_pl)&(1u<<pl_key[j])){slot=j;confirm=0;}
  if(!b&&!keys_pl&&k==(1u<<high_pl[10])&&!sel){
   if(confirm==2){
    request_pl(PL_RESET,ps[15],ps[6]);edit=confirm=pl_keys_page=0;band_mode=2;
   }else confirm=2;
  }
  if(!confirm&&!sel&&EDGE(B_PLAY)&&b==(1u<<B_PLAY)&&!k){confirm=0;slot_pl(slot,0);}
  if(confirm!=2&&!sel&&EDGE(B_SAVE)&&b==(1u<<B_SAVE)&&!k&&!(blocked&(1<<slot))){
   if(!confirm&&(used&(1<<slot)))confirm=1;
   else slot_pl(slot,1);
  }
  for(int i=0;i<4;i++)(void)encoder_pl(EN_K1+i);
 }else{
  if(EDGE(B_PLAY))request_pl(PL_RUN,!ps[0],0);
  else if(EDGE(B_REC)){
   if(counting)show_pl(17);
   request_pl(PL_REC,!locked,count_mode);
   edit=shape=0;pl_keys_page=1;locked=1;
  }else if(entering&&!locked){
   // A deliberate repeat of the current section key is the only
   // route to Both. All fresh entries capture the playing side.
   int cycle=(edit==GLO&&EDGE(B_GLO))||(edit==TRACK&&EDGE(B_EDIT))||
     (shape&&EDGE(pl_btn[shape==1?0:shape]));
   mix_side=cycle?(mix_side+1)%3:ps[2]>=4;
   int home=!edit&&!shape;
   if(home)back_keys=pl_keys_page;
   edit=shape=pl_keys_page=confirm=0;
   if(EDGE(B_HOME)){
    if(home&&!back_keys)band_mode=3-band_mode;
    pl_keys_page=home?0:back_keys;
   }else if(EDGE(B_ARP))pl_keys_page=!back_keys;
   else if(EDGE(B_SAVE)){
    if(ps[0]){save_hint=1;pl_keys_page=back_keys;}
    else{
memory_open:
     pop=confirm=shape=pl_keys_page=blocked=used=0;edit=MEMORY;
     for(int j=0;j<8;j++)if(pl_slot(j))used|=1<<j;
     used|=blocked;
     for(int j=0;j<8;j++)if(!(used&(1<<j))){slot=j;break;}
    }
   }else if(EDGE(B_EDIT))edit=TRACK+edit_tab;
   else if(EDGE(B_SEQ))edit=seq_pages[seq_tab];
   else if(EDGE(B_GLO))edit=GLO;
   else if(EDGE(B_SEL))edit=KEYSEL;
   else shape=EDGE(B_FX)?1:EDGE(B_ENV)?2:3;
  }
  if(sel&&!locked&&!entering){
   if(edit==GLO)mixer=(mixer+sel)&3;
   else if(on_seq()){seq_tab=(seq_tab+sel)&3;edit=seq_pages[seq_tab];}
   else if(edit>=TRACK&&edit<=AMP){mix_side=ps[2]>=4;edit_tab=(edit_tab+sel%3+3)%3;edit=TRACK+edit_tab;}
   else if(!edit){live=(live+sel)&7;page=live/4;}
  }
  if(algo&&!locked&&!entering){
   if(pl_keys_page)request_pl(PL_SHIFT,ps[7]+algo,0);
   else{request_pl(PL_VARIANT,variant_target(),algo);show_pl(6);}
  }
  for(int i=0;i<4;i++){
   delta=encoder_pl(EN_K1+i);
   if(delta&&!locked&&!entering&&!(edit==KEYSEL&&i>1)){
    if(edit!=CHORDS)show_pl(i+1);
    else if(measure!=i)pop=0;
    knob_pl(i,delta);
    if(edit==CHORDS)measure=i;
   }
  }
  if(EDGE(B_OCTDN)||EDGE(B_OCTUP)){
   int d=EDGE(B_OCTDN)?-1:1;
   if(pl_keys_page||edit==STEPS){pl_oct=clip_pl(pl_oct+d,-1,1);show_pl(POP_OCTAVE);}
   else if(!locked&&edit!=MEMORY){
    request_pl(PL_CUT,d,0);
    if(!edit&&!shape)show_pl(POP_GROUP);
   }
  }
  for(int i=0;i<27;i++)if((k&~keys_pl)&(1u<<i)){
   if(pl_keys_page){
    pressed[i]=raw_key(i);last_key=i;sounding[i]=primary_note(i);
    request_pl(PL_NOTE,pressed[i],108|(live<<8)|((i+1)<<16));continue;
   }
   if(locked||entering)continue;
   int p=-1;for(int j=0;j<16;j++)if(i==pl_key[j])p=j;
   if(edit==STEPS){
    if(p>=0){if(p<ps[PL_GRID])cell=p;}
    else{
     int n=live==3?128|(1<<(i%7)):raw_key(i);
     request_pl(PL_STEP,addr_pl(),n+256*(96+song_pl[ART]));
    }
   }else if(p<0){
    for(int j=0;j<11;j++)if(i==high_pl[j])upper_pl(j);
   }else if(edit==CHORDS){
    if(p==8||p==9){section_ui=p-8;pop=chord_wait=0;}
    if(p<4){measure=p;request_pl(PL_CHORD,display_pl(p),0);}
   }else if(p<8||edit!=SONG){
    held_pad[i]=p+16*(ps[PL_NEXT_CUT]<0?song_pl[GROUP]:ps[PL_NEXT_CUT])+1;
    request_pl(PL_PAD,held_pad[i]-1,0);
    if(!edit&&!shape)show_pl(POP_RIFF);
   }else if(p<11)request_pl(PL_SECTION,(p-7)%3,0);
   else if(p==11)request_pl(PL_FILL,0,0);
   else if(p==12)request_pl(PL_SET,8,(ps[40]+1)%3);
   else if(p==13)request_pl(PL_SET,7,!ps[39]);
   else if(p==14)request_pl(PL_VARY,(ps[2]>=4)*8+live,0);
   else request_pl(PL_UNDO,-1,0);
  }
 }
 // A parameter page always has a focused control. Keep the existing LCD
 // focus field alive for both the panel and its mirror, without redraws.
 if(shape){
  if(entering||shape_bank!=ps[6]){
   shape_bank=ps[6];shape_dial=1;
   if(pop<=4)pop=0;
  }
  if(pop<=4){
   if(pop)shape_dial=pop;
   else pop=shape_dial;
   pop_time=plat_ms();
  }
 }
 if(edit!=CHORDS)chord_wait=0;
end_input:
 #undef EDGE
 held_pl=b;keys_pl=k;
#ifdef APP_SYSEX
 // Offer the new job to the audio owner only after local input was sampled.
 if(pc.defer){pc.defer=0;PC_FENCE();pc.job=14;}
#endif
}
void app_input_only(void){panel_pl();}
static void pl_num(char *p,int val){
 if(val<0){*p++='-';val=-val;}
 if(val>99)*p++='0'+val/100;
 if(val>9)*p++='0'+val/10%10;
 *p++='0'+val%10;*p=0;
}

// Printed numbers refer to the 16 lower keys only. One cell = one step.
static const unsigned char first_bar[]={1,7,6,5,0,2,0,3,0,5,0,0};
static int try_bar(void){
 return variation_number(0)==1&&pl_keys_page&&!ps[0]&&!edit&&!shape&&!live&&!pl_oct&&
        ps[6]==0&&(song_pl[1]<PL_SCORED||!song_pl[GROUP])&&ps[PL_GRID]==12&&!ps[2]&&!ps[14]&&ps[38]==3&&
        !song_pl[HOOK]&&!song_pl[VAR]&&!song_pl[ROTATE];
}
#include "night.h"
static void draw_pl(void){
 uint32_t bright=ps[0]?1u<<B_PLAY:0,medium=0,low=0x3fff,lit=keys_pl,mid=0,glow=0;
 int rec=ps[13]||ps[PL_COUNT_IN],p=ps[3],n=ps[42];

 if(rec){
  low=(1u<<B_PLAY)|(1u<<B_REC)|(3u<<B_OCTDN);
  if(ps[13])bright|=1u<<B_REC;else medium|=1u<<B_REC;
 }else if(edit==MEMORY){
  low=1023u;
  if(!confirm&&(used&(1<<slot))&&!(blocked&(1<<slot)))low|=1u<<B_PLAY;
  if(confirm==2||(blocked&(1<<slot)))low&=~(1u<<B_SAVE);
 }
 bright|=1u<<(shape?pl_btn[shape==1?0:shape]:edit==MEMORY?B_SAVE:edit==GLO?B_GLO:edit==KEYSEL?B_SEL:on_seq()?B_SEQ:edit?B_EDIT:B_HOME);
 // ARP reports the active Riffs layer, including while the key is held.
 if(pl_keys_page)low&=~(1u<<B_ARP);
 if(!edit&&!shape&&!pl_keys_page)bright|=1u<<B_ARP;
 if(p<0&&ps[0]&&!rec&&song_pl[HOOK+ps[2]])p=(song_pl[HOOK+ps[2]]&127)-1;
 np_draw(ps[6],n,p,(ps[43]+12+ps[7])%12,gate||crossing);
 if(review){
  low=(1<<B_PLAY)|(1<<B_HOME);
  bright=ps[0]?1<<B_PLAY:0;
  if(!ps[0]){low|=1<<B_SAVE;if(review>0)glow=1<<high_pl[9];}
 }else if(pl_keys_page){
  for(int i=0;i<27;i++){
   int d=key_glow(i);
   if(d==2)mid|=1u<<i;
   if(d==1)glow|=1u<<i;
  }
 }else{
  int l=edit==MEMORY?8:edit==CHORDS?4:edit==STEPS?n:16,u=2047,t=0;
  for(int j=0;j<l;j++){
   uint32_t z=1u<<pl_key[j];
   glow|=z;
   if(edit==MEMORY){if(j==slot)lit|=z;else if(used&(1<<j))mid|=z;}
   else if(edit==STEPS){if(j==cell)lit|=z;else if(song_pl[128+2*(addr_pl()-cell+j)]>1)mid|=z;}
   else if(edit==CHORDS){if(j==measure)lit|=z;}
   else if(edit==SONG&&j>=8){if(j==song_key(ps[37])||(j==11&&ps[34])||(j==13&&ps[39]))lit|=z;}
   else if(p>=0&&j==p%16)lit|=z;
   else if(ps[12]>=0&&j==ps[12]%16)mid|=z;
  }
  int history=(!!ps[35]<<9)|(!!ps[36]<<10);
  if(edit==MEMORY)u=1024,t=confirm==2?1024:0;
  if(edit==TRACK)u=alt_ok()|2,t=(alt_ok()&&pl_sound(live))|(((ps[9]>>live)&1)<<1);
  if(edit==CHORDS){glow|=(1<<pl_key[8])|(1<<pl_key[9]);lit|=1<<pl_key[8+section_ui];static const unsigned char code[]={0,1,2,3,4,5,6,14,10,11,12};for(int j=0;j<11;j++)if(display_pl(measure)==code[j])t=1<<j;}
  if(edit==SONG)u=6|((live!=3&&live!=5)?1:0)|((ps[3]>=0||ps[12]>=0)?8:0);
  if(edit==GEN)u=history|4|(ps[3]>=0)|(song_pl[HOOK+ps[2]]?2:0);
  if(edit==AMP)u=history|127,t=(1<<song_pl[ART])|(song_pl[SPAN]<<6);
  if(!edit&&!shape){
   if(band_mode==2){u=511|history;t=(1<<part_num())|((ps[57]==(1<<live))<<8);}
   else{int c=pl_combo(ps[2]>=4);if(c>=0)t=1<<c;}
  }
  for(int j=0;j<11;j++){
   if(u&(1<<j))glow|=1u<<high_pl[j];
   if(t&(1<<j))lit|=1u<<high_pl[j];
  }
 }
 if(review||!pl_keys_page)lit&=glow|mid;
 bright|=held_pl&low;
#ifdef APP_SYSEX
 pc.light=bright;pc.lit=lit;
 pc.shades[0]=low;pc.shades[1]=medium;pc.shades[2]=glow;pc.shades[3]=mid;
#endif
 plat_lights(bright,lit,low&~(bright|medium),glow&~(lit|mid),2);
 plat_lights_mid(medium&~bright,mid&~lit);
}
void app_ui_init(void){np_valid=0;cover_pl=-1;pl_dirty=1;draw_pl();}
void app_frame(void){
#ifdef APP_SYSEX
 pc_poll();
#endif
 static uint32_t prev;panel_pl();
 unsigned result=pl_receipt;
 if(received!=result){
  received=result;int n=result&255;
  if(n==126||n==125)app_say(n==126?"Pattern queue cleared":"Revert cancelled","");
  else if(!(n&63))app_say(n?"Nothing to redo":"Nothing to undo","");
  else app_say(n&64?"Redid":"Undid",tags_pl[n&63]);
 }
 if(pop&&plat_ms()-pop_time>(pop<=4?1200u:1450u)){pop=shape?shape_dial:0;pl_dirty=1;}
 if(bank_wave&&plat_ms()-bank_time>360){bank_wave=0;pl_dirty=1;}
 if(notice_pl[0]&&plat_ms()-notice_time>3200){notice_pl[0]=0;pl_dirty=1;}
 uint32_t h=held_pl^keys_pl^(uint32_t)(gate||crossing)^((uint32_t)!!pl_follow<<27);
 for(int i=0;i<PL_STATUS_COUNT;i++)if(i<=15||i>=24)h=h*31u+(uint32_t)ps[i];
 // Wait for the command owner before showing Active. Repaint even if
 // the same slot was tapped again and the song revision did not change.
 if((pop==POP_UPPER||pop==POP_RIFF)&&read_pl!=write_pl){pl_dirty=1;return;}
 if(pl_dirty||h!=prev){prev=h;draw_pl();pl_dirty=0;}
}

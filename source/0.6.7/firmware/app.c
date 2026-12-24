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
static const char *const labels[]={"GTR 1","GTR 2","BASS","DRUMS","TRUMPET","BRUSH","VIBES","STR"};
typedef struct { int magic,style,tempo,key,mutes,loop,gains[8]; } Patch;
static void request_pl(int op,int a,int b){
 int w=write_pl;if(((w+1)&63)==read_pl)return;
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
 hold_sound=holding_reset=reset_seen=hold_edit=pop=bank_wave=0;prev_master=-1;
 pl_init(44100);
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
 cache_pl();
 if(ps[45]!=0)crossing=0;
}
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
 notice_time=plat_ms();pl_dirty=1;
}
static int clip_pl(int x,int lo,int hi){return x<lo?lo:x>hi?hi:x;}
static int blocked;
static int pl_slot(int n){
 int nbytes=plat_store_load(OBJ_SONG+n,import_pl,SIZE_PL);
 int ok=(nbytes==SIZE_PL||(nbytes==BASE_PL&&import_pl[1]<5))&&pl_valid(import_pl);
 if(nbytes>0&&!ok)blocked|=1<<n;
 return ok;
}
static void slot_pl(int n,int save){
 if(ps[0]){app_say("STOP FIRST","");return;}
 if(blocked&(1<<n)){app_say("SLOT LOCKED","");return;}
 if(save){
  if(!pl_valid(song_pl)){app_say("CHECK SONG","");return;}
  if(plat_store_save(OBJ_SONG+n,song_pl,SIZE_PL))app_say("SAVE ERROR","");
  else {app_say("SONG SAVED","");used|=1<<n;edit=0;}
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
 if(!edit&&shape)return i<2?song_pl[lane(i)]:i==2?ps[24+live]:
    (ps[49+live]<0?song_pl[VAR+idx]:ps[49+live]);
 if(edit==1)return i==0?live+1:song_pl[(i==1?VAR:i==2?DENS:PAN)+idx];
 if(edit==2)return song_pl[CHORD+(ps[2]>=4)*4+i];
 if(edit==3)return song_pl[DRIVE+i];
 if(edit==4)return i==0?measure+1:i==1?v<2?v:live==3?v-128:v:i==2?(flag>>3)&15:flag&7;
 if(edit==5)return i==0?song_pl[9]:i==1?link_pl+1:i==2?song_pl[10+link_pl]:song_pl[SWING];
 if(edit==6)return i? song_pl[i==1?MORPH:i==2?ROTATE:EVOLVE]:variation_number(-1);
 if(edit==7)return slot+1;
 return ps[24+page*4+i];
}
static void knob_pl(int i,int d){
 int idx=8*(ps[2]>=4)+live;
 if(!edit&&shape){
  if(i<2)request_pl(PL_SET,lane(i),display_pl(i)+d);
  else if(i==2)request_pl(PL_LEVEL,live,display_pl(i)+d*2);
  else request_pl(PL_CYCLE,live,d);
 }else if(edit==1){
  if(!i){live=clip_pl(live+d,0,7);page=live/4;}
  else request_pl(PL_SET,(i==1?VAR:i==2?DENS:PAN)+idx,display_pl(i)+d);
 }else if(edit==2)request_pl(PL_SET,CHORD+4*(ps[2]>=4)+i,display_pl(i)+d);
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
  if(i==3)request_pl(PL_SET,SWING,song_pl[SWING]+d);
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
static void panel_pl(void){
 uint32_t b=plat_buttons(),k=plat_keys(),e=b&~held_pl;

#ifdef APP_SYSEX
 if(b||k||held_pl||keys_pl)pc.permit=0;
 // Physical events take priority. Check all seven encoders before injection.
 int inject=-1;
 if(pc.defer==2){
  int a=pc.arg&63;
  int ok=(pc.permit&2)&&pc_online()&&plat_ms()-pc.issued<=450&&
    !tomb&&!ps[13]&&!pl_live_on&&edit!=7&&write_pl==read_pl&&
    ps[15]==pc.rev&&ps[0]==pc.play&&ps[6]==pc.bank&&ps[45]<0&&
    ps[PL_NEXT_CUT]<0&&!(ps[PL_RESET_STATE]&1)&&!gate&&
    pc.side==page+2*(ps[2]>=4)&&
    a!=B_SAVE&&a!=B_REC&&a<50&&
    !(edit>=4&&(a<4||(a>=14&&a<=40)))&&
    (a!=41||(!edit&&!pl_keys_page))&&
    (a<42||(edit<4&&(edit||shape||pl_keys_page)))&&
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
  if(b||k||!pc_online()||plat_ms()-pc.since>=850||pl_live_on||ps[13])pc.hold=0;
  else inject=pc.hold;
 }
 if(inject>=0){
  if(inject<14)b=1u<<inject;
  else if(inject<41)k=1u<<(inject-14);
  else if(inject==41)b=(1u<<B_HOME)|(1u<<B_GLO);
  else pending_panel[EN_K1+(inject-42)/2]=inject&1?1:-1;
  e=b&~held_pl;
 }
 if(e||k!=keys_pl)gate=0;
 // A local HOME or SAVE may bypass the normal release branch.
 if(remote_key&&(!pc.hold||!(k&(1u<<(remote_key-1))))){
  int i=remote_key-1;
  if(held_pad[i])request_pl(PL_PAD_UP,held_pad[i]-1,0);
  if(pressed[i])request_pl(PL_RELEASE,pressed[i],0);
  pressed[i]=held_pad[i]=remote_key=0;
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
 // SEL has no short action in Song. Only a fresh, isolated press can arm.
 int status=ps[PL_RESET_STATE];
 if(status!=reset_seen){
  if(!(status&1))app_say(status==reset_seen-1?"RESET CANCELLED":"RESET / 16 UNDO","");
  reset_seen=status;
 }
 int alone=edit==5&&!pl_keys_page&&!ps[13]&&b==(1u<<B_SEL)&&!k;
 if(alone&&e&&!held_pl&&!keys_pl&&!(status&1)){
  holding_reset=1;reset_time=plat_ms();reset_rev=ps[15];reset_play=ps[0];
  pl_dirty=1;
 }
 if(!(b&(1u<<B_EDIT))||e||k!=keys_pl)hold_edit=0;
 if(cell>=ps[PL_GRID])cell=0;
 if(link_pl>=song_pl[9])link_pl=0;
 int delta=encoder_pl(EN_PRESET),turned=delta;
 if(delta&&edit!=7){
  hold_edit=0;pop=0;
  if(ps[13])app_say("END REC FIRST","");
  else request_pl(PL_BANK,delta,1);
 }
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
 delta=encoder_pl(EN_SELECT);turned|=delta;
 if(delta){hold_edit=0;show_pl(5);if(edit==7){slot=clip_pl(slot+delta,0,7);confirm=0;}else request_pl(PL_TEMPO,ps[5]+delta,0);pl_dirty=1;}
 delta=encoder_pl(EN_ALGO);turned|=delta;if(delta&&edit!=7){
  hold_edit=0;show_pl(6);if(pl_keys_page)request_pl(PL_SHIFT,ps[7]+delta,0);
  else{request_pl(PL_VARIANT,variant_target(),delta);pl_dirty=1;}
 }
 if(e||k!=keys_pl)pl_dirty=1;
 // A played note must not erase the octave feedback before the next frame.
 if(e||(!octave_pop(pop)&&((k^keys_pl)&k)))pop=0;
 if((e&(1u<<B_HOME))&&(b&(1u<<B_GLO))&&!edit&&!pl_keys_page){
  band_mode=(band_mode+2)%3;shape=0;request_pl(PL_SOLO,0,0);app_say(band_mode==2?"EASY":band_mode?"BAND / PARTS":"CHORDS","");
 }else if(e&(1u<<B_HOME)){
  page=edit=pl_keys_page=live=confirm=shape=0;request_pl(PL_SOLO,0,0);request_pl(PL_PAD,-1,0);request_pl(PL_REC,0,0);notice_pl[0]=0;
 }else if(edit==7){
  for(int j=0;j<8;j++)if((k&~keys_pl)&(1u<<pl_key[j])){slot=j;confirm=0;}
  if(e&(1u<<B_PLAY))slot_pl(slot,0);
  if(e&(1u<<B_SAVE)){
   if(!confirm&&(used&(1<<slot)))confirm=1;
   else slot_pl(slot,1);
  }
 }else if(e&(1u<<B_SAVE)){
  if(ps[0])app_say("STOP TO SAVE","");
  else{
   blocked=used=confirm=shape=0;edit=7;
   for(int j=0;j<8;j++)if(pl_slot(j))used|=1<<j;
   used|=blocked;
   for(int j=0;j<8;j++)if(!(used&(1<<j))){slot=j;break;}
  }
 }else{
  if(e&(1u<<B_GLO)){page^=1;live=4*page+(live%4);if(ps[57])request_pl(PL_SOLO,1<<live,0);notice_pl[0]=0;}
  if(e&(1u<<B_EDIT)){
   hold_edit=!edit&&!shape&&!ps[13]&&b==(1u<<B_EDIT);
   edit_time=plat_ms();shape=0;edit=(edit+1)%7;notice_pl[0]=0;
  }
  if(hold_edit&&edit==1&&plat_ms()-edit_time>=550u){
   edit=5;hold_edit=pop=0;pl_dirty=1;
  }

  for(int i=0;i<4;i++){
   int ch=4*page+i;delta=encoder_pl(EN_K1+i);turned|=delta;
   if(delta){hold_edit=0;show_pl(i+1);knob_pl(i,delta);pl_dirty=1;}
   if(e&(1u<<pl_btn[i])){
    if(edit==1||edit==4){
     live=ch;
     if(edit==1&&page&&!pl_keys_page&&!ps[13]&&!held_pl&&!k&&b==(1u<<pl_btn[i])&&song_pl[1]>=PL_METER){
      hold_sound=i+1;sound_time=plat_ms();
     }
    }
    else if(edit==5&&i>=2&&!pl_keys_page&&!ps[13]&&!k&&b==(1u<<pl_btn[i])&&!held_pl&&!holding_reset&&!(ps[PL_RESET_STATE]&1)){
     request_pl(PL_BANK,i==3?16:0,2);
     app_say(i==3?"BANK II":"BANK I","");
    }
    else if(edit==5&&i==0){
     int has=0;
     for(int j=0;j<4;j++)for(int t=0;t<ps[PL_GRID];t++)
      if(song_pl[128+2*((4*(ps[2]>=4)+j)*128+16*live+t)]>1)has=1;
     if(live==3||live==5)app_say("PITCHED PART","");
     else if(!has)app_say("NO NOTES","");
     else{request_pl(PL_FIT,ps[2]>=4,live);app_say("FIT",pl_sound(live)?other_pl[live-4]:labels[live]);}
    }
    else if(edit==2){measure=i;request_pl(PL_CHORD,display_pl(i),0);}
    else if(edit==3){
     if(i<2)request_pl(PL_SET,ART,(song_pl[ART]+(i?1:5))%6);
     if(i==2)request_pl(PL_SET,SPAN,!song_pl[SPAN]);
     if(i==3)request_pl(PL_UNDO,1,0);
    }else if(edit==6){
     if(i==0&&ps[3]>=0&&!ps[13]){request_pl(PL_PIN,ps[3]+1,ps[2]>=4);app_say(song_pl[1]>=PL_METER?"PIN RAM":"OLD PIN RAM","");}
     if(i==1&&!ps[13]){request_pl(PL_PIN,0,ps[2]>=4);app_say("UNPIN RAM","");}
     if(i==2)request_pl(PL_SET,SEED,song_pl[SEED]+93);
     if(i==3)request_pl(PL_UNDO,-1,0);
    }else if(!edit){
     notice_pl[0]=0;
     if(i==1){live=(live+1)&7;page=live/4;pop=0;if(ps[57])request_pl(PL_SOLO,1<<live,0);notice_pl[0]=0;}
     else{int next=i?i:1;shape=shape==next?0:next;}
    }
   }
  }

  if(e&(1u<<B_PLAY))request_pl(PL_RUN,!ps[0],0);
  if(e&(1u<<B_SEQ)){request_pl(PL_REPEAT,(ps[8]+1)%3,0);show_pl(8);}
  if(e&(1u<<B_ARP)){if(ps[13])request_pl(PL_REC,0,0);pl_keys_page^=1;if(edit==4)edit=0;}
  if(e&(1u<<B_REC)){request_pl(PL_REC,!ps[13],0);pl_keys_page=1;edit=0;}
  if(!pl_keys_page&&!ps[13]){
   if(e&((1u<<B_OCTDN)|(1u<<B_OCTUP))){show_pl(9);bank_time=plat_ms();bank_wave=1;}
   if(e&(1u<<B_OCTDN))request_pl(PL_CUT,-1,0);
   if(e&(1u<<B_OCTUP))request_pl(PL_CUT,1,0);
  }else if(e&((1u<<B_OCTDN)|(1u<<B_OCTUP))){
   int previous=pl_oct;
   if((e&(1u<<B_OCTDN))&&pl_oct>-1)pl_oct--;
   if((e&(1u<<B_OCTUP))&&pl_oct<1)pl_oct++;
   int limit=pl_oct==previous&&pl_oct!=0;
   show_pl(limit?POP_OCT_LIMIT:POP_OCTAVE);
  }
  for(int i=0;i<27;i++)if((k^keys_pl)&(1u<<i)){
   if(!(k&(1u<<i))){
    if(held_pad[i]){request_pl(PL_PAD_UP,held_pad[i]-1,0);held_pad[i]=0;}
    if(pressed[i])request_pl(PL_RELEASE,pressed[i],0);
    pressed[i]=0;continue;
   }
   int p=-1;for(int j=0;j<16;j++)if(i==pl_key[j])p=j;
   if(edit==4&&p>=0){
    if(p<ps[PL_GRID])cell=p;
    else app_say(ps[PL_GRID]==12?"12 STEPS":"14 STEPS","");
    continue;
   }
   if(edit==4){
    int n=live==3?128|(1<<(i%7)):53+i+12*pl_oct;
    request_pl(PL_STEP,addr_pl(),n+256*(96+song_pl[ART]));continue;
   }
   if(pl_keys_page){pressed[i]=53+i+pl_oct*12;request_pl(PL_NOTE,pressed[i],108|(live<<8));continue;}
   if(p<0){
    int j=0;while(j<11&&high_pl[j]!=i)j++;
    static const int code[]={0,1,2,3,4,5,6,14,10,11,12};
    if(j<11&&!edit&&band_mode==2&&!ps[13]){
     if(j<8){request_pl(PL_SWAP,live,j);shape=0;notice_pl[0]=0;pop=0;}
     else if(j==8){request_pl(PL_SOLO,ps[57]==(1<<live)?0:1<<live,0);}
     else{
      int back=j==9;
      request_pl(PL_UNDO,back?-1:1,0);
      app_say(back?(ps[35]?"UNDO":"NO CHANGES"):(ps[36]?"REDO":"NO REDO"),"");
     }
    }else if(j<11&&!edit&&band_mode&&!ps[13]){
     request_pl(PL_COMBO,j,0);app_say(ps[2]>=4?"CHORUS /":"VERSE /",combo_names[j]);
    }else if(j<11){request_pl(PL_CHORD,code[j],0);if(edit==2)request_pl(PL_SET,CHORD+(ps[2]>=4)*4+measure,code[j]);}
   }else if(p<8||edit!=5){held_pad[i]=p+16*(ps[PL_NEXT_CUT]<0?song_pl[GROUP]:ps[PL_NEXT_CUT])+1;request_pl(PL_PAD,held_pad[i]-1,0);}
   else if(p<11){request_pl(PL_SECTION,(p-7)%3,0);show_pl(POP_SECTION);}
   else if(p==11){request_pl(PL_FILL,0,0);show_pl(POP_FILL);}
   else if(p==12){request_pl(PL_SET,8,(ps[40]+1)%3);show_pl(POP_FOLLOW);}
   else if(p==13){request_pl(PL_SET,7,!ps[39]);show_pl(POP_SCALE);}
   else if(p==14){request_pl(PL_VARY,(ps[2]>=4)*8+live,0);app_say("VARY",pl_sound(live)?other_pl[live-4]:labels[live]);}
   else {request_pl(PL_UNDO,-1,0);app_say(ps[35]?"UNDO":"NO CHANGES","");}
  }
 }
 if(hold_sound){
  int i=hold_sound-1;
  if(edit!=1||!page||turned||k||b!=(1u<<pl_btn[i])||pl_keys_page||ps[13])hold_sound=0;
  else if(plat_ms()-sound_time>=900){
   hold_sound=0;
   request_pl(PL_SOUND,4+i,0);
   app_say("SOUND",pl_sound(4+i)?labels[4+i]:other_pl[i]);
  }
 }
 if(holding_reset){
  if(!alone||turned||edit!=5||reset_rev!=ps[15]||reset_play!=ps[0]){
   holding_reset=0;
   pl_dirty=1;
  }else if(plat_ms()-reset_time>=1200u){
   holding_reset=0;
   pl_dirty=1;
   int busy=ps[12]>=0||ps[32]>=0||ps[PL_NEXT_CUT]>=0||ps[45]>=0;
   for(int j=0;j<8;j++)busy|=ps[49+j]>=0;
   if(busy)app_say("BUSY / TRY AGAIN","");
   else request_pl(PL_RESET,reset_rev,ps[6]);
  }
 }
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
 int divider=gate||crossing;
 int b=clip_pl(ps[6],0,PL_STYLES-1),n=ps[PL_GRID],p=ps[3];
 uint32_t light=ps[0]?1u<<B_PLAY:0;
 if(page)light|=1u<<B_GLO;
 if(ps[13])light|=1u<<B_REC;
 if(edit)light|=1u<<B_EDIT;
 if(ps[8])light|=1u<<B_SEQ;
 if(!pl_keys_page)light|=1u<<B_ARP;


 int d=ps[10],r=(ps[PL_ROOT]+ps[7]+12)%12;
 const int *intervals=night_steps;
 // Bright means engaged. Mid calls out a choice. Glow marks an action.
 uint32_t dim=0,mid=0,choices=0;
 if(edit!=7){
  dim=(1u<<B_EDIT)|(1u<<B_HOME)|(1u<<B_PLAY)|(1u<<B_ARP)|(1u<<B_SEQ)|
      (1u<<B_GLO)|(1u<<B_REC)|(1u<<B_OCTDN)|(1u<<B_OCTUP);
  if(!ps[0])dim|=1u<<B_SAVE;
  for(int i=0;i<4;i++){
   if(edit==5&&(i||live==3||live==5))continue;
   if(edit==6&&!i&&ps[3]<0)continue;
   int focus=edit==1||edit==4?live==4*page+i:edit==2?measure==i:
             !edit?(i==1||shape==(i?i:1)):0;
   if(focus)light|=1u<<pl_btn[i];
   else dim|=1u<<pl_btn[i];
  }
  if(edit==5&&pl_keys_page)mid|=1u<<B_ARP;
 }else dim=(1u<<B_HOME)|(1u<<B_SAVE)|(1u<<B_PLAY);
 if(p<0&&ps[0]&&!ps[13]&&!pl_keys_page&&song_pl[HOOK+ps[2]])p=(song_pl[HOOK+ps[2]]&127)-1;
 np_draw(b,n,p,r,divider);
 uint32_t guide=0,lit=0;
 if(edit==7){lit=1u<<pl_key[slot];for(int i=0;i<8;i++)if(used&(1<<i))guide|=1u<<pl_key[i];}
 else if(edit==4){
  lit=1u<<pl_key[cell];
  for(int i=0;i<n;i++){
   guide|=1u<<pl_key[i];
   if(song_pl[128+2*(addr_pl()-cell+i)]>1)choices|=1u<<pl_key[i];
  }
  for(int i=0;i<11;i++)guide|=1u<<high_pl[i];
 }else if(edit==5&&!pl_keys_page){
  for(int i=0;i<16;i++)guide|=1u<<pl_key[i];
  for(int i=0;i<11;i++)guide|=1u<<high_pl[i];
  for(int i=8;i<11;i++)choices|=1u<<pl_key[i];
  lit|=1u<<pl_key[song_key(ps[37])];
  if(ps[34])lit|=1u<<pl_key[11];
  if(p>=0&&p%16<8)lit|=1u<<pl_key[p%16];
  if(ps[12]>=0&&ps[12]%16<8)lit|=1u<<pl_key[ps[12]%16];
 }else if(!pl_keys_page){
  for(int i=0;i<16;i++)guide|=1u<<pl_key[i];
  if(!edit&&band_mode){
   int combo=band_mode==2?song_pl[VAR+(ps[2]>=4)*8+live]:pl_combo(ps[2]>=4);
   for(int i=0;i<11;i++)guide|=1u<<high_pl[i];
   if(combo>=0)lit|=1u<<high_pl[combo];
   if(band_mode==2&&ps[57])lit|=1u<<high_pl[8];
  }
  if(edit||!band_mode)for(int i=0;i<11;i++)guide|=1u<<high_pl[i];
  if(p>=0)lit|=1u<<pl_key[p%16];
  if(ps[12]>=0)lit|=1u<<pl_key[ps[12]%16];
  if(bank_wave&&song_pl[1]<PL_SCORED)for(int i=0;i<4;i++)lit|=1u<<pl_key[4*song_pl[GROUP]+i];
  if(!edit&&song_pl[1]>=PL_SCORED)mid|=(1u<<B_OCTDN)|(1u<<B_OCTUP);
  if(ps[0]&&ps[1]>=0&&ps[1]<n&&edit!=5)lit|=1u<<pl_key[ps[1]];
 }else for(int i=0;i<27;i++){
  int note=(53+i+12-ps[PL_ROOT])%12;
  for(int j=0;j<5;j+=2)if(note==intervals[(d+j)%7])guide|=1u<<i;
 }
 if(try_bar())for(int i=0;i<12;i++)if(first_bar[i])
   choices|=1u<<pl_key[first_bar[i]-1];
#ifdef APP_SYSEX
 pc.light=light|held_pl;pc.lit=keys_pl|lit;
#endif
 plat_lights(light|held_pl,keys_pl|lit,dim,guide,2);
 plat_lights_mid(mid,choices);
}
void app_ui_init(void){np_valid=0;cover_pl=-1;pl_dirty=1;draw_pl();}
void app_frame(void){
#ifdef APP_SYSEX
 pc_poll();
#endif
 static uint32_t prev;panel_pl();
 if(pop&&plat_ms()-pop_time>(pop<=4?1200u:1450u)){pop=0;pl_dirty=1;}
 if(bank_wave&&plat_ms()-bank_time>360){bank_wave=0;pl_dirty=1;}
 if(notice_pl[0]&&plat_ms()-notice_time>1200){notice_pl[0]=0;pl_dirty=1;}
 uint32_t h=held_pl^keys_pl^(uint32_t)(gate||crossing);
 for(int i=0;i<PL_STATUS_COUNT;i++)if(i<=15||i>=24)h=h*31u+(uint32_t)ps[i];
 if(pl_dirty||h!=prev){prev=h;pl_dirty=0;draw_pl();}
}

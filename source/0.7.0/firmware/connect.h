// SPDX-License-Identifier: MIT
// Porchlight Connect v1. Main handles USB and staging. The audio owner
// checks and applies the single pending command at a block boundary.
enum { PC_BLOCK=139, PC_PARTS=16, PC_HEAD=12 };
_Static_assert(SIZE_PL==PC_BLOCK*PC_PARTS,"wire format");
static struct {
 uint8_t base[SIZE_PL], stage[SIZE_PL], out[300], key[4];
 uint32_t shades[4],light,lit,taps,armed,bus, seen, seq, parts, stamp;
 signed char wheel[7];uint8_t event[7];volatile int kill;
 int snapshot, solo, arg, original;
 uint32_t grant, issued, moved;
 int rev, side, next, play, bank;
 volatile int permit, defer;
 uint32_t since; int hold;
 volatile int job, done;
} pc;
#define PC_FENCE() __asm__ volatile("":::"memory")
// Local QA build. Full USB only while owner explicitly monitors at MASTER zero.
// 0 normal, 1 request, 2 renew. No persisted state, no unsolicited sends.
static volatile unsigned usb_until;
static void usb_normal(void){usb_until=0;}
static void pc_reset(void){
 usb_normal();
 pc.hold=pc.defer=pc.permit=pc.kill=0;pc.armed=pc.bus=pc.parts=pc.seq=pc.snapshot=pc.job=pc.done=pc.solo=pc.original=0;
}
static unsigned pc_crc(const uint8_t *p,unsigned n){
 unsigned v=65535;
 while(n--){
  v^=(unsigned)*p++<<8;
  for(int j=0;j<8;j++)v=(v<<1)^((v&32768)?4129:0);
 }
 return v&65535;
}
static void pc_put(uint8_t *p,unsigned v){
 p[0]=v&127;p[1]=(v>>7)&127;p[2]=(v>>14)&3;
}
static unsigned pc_get(const uint8_t *p){
 return p[0]+(p[1]<<7)+(p[2]<<14);
}
static void pc_reply(int error,int len){
 uint8_t *o=pc.out;
 o[0]=240;o[6]|=64;o[13]=error;
 pc_put(o+14+len,pc_crc(o+1,13+len));o[17+len]=247;
 if(plat_sysex_room()>=(uint32_t)(18+len))plat_sysex_send(o,18+len);
}
static int pc_online(void){
 return pc.bus && pc.bus==plat_usb_session() && plat_usb_alive() && plat_ms()-pc.seen<5000;
}
// No precondition on the host can replace the final check in the audio owner.
static __attribute__((noinline)) int pc_busy(void){
 return !!(edit||pl_keys_page||held_pl||keys_pl||pl_live_on||pl_status(13)||pl_status(PL_COUNT_IN)||(pl_status(PL_RESET_STATE)&1));
}
static int pc_home(void){
 return !pc_busy()&&!shape&&song_pl[1]>=PL_METER&&song_pl[1]<=PL_PINS&&pl_status(PL_NEXT_CUT)<0;
}
// Expire the bar choice first. Only a live Follow command renews the mute.
enum { PC_CUE_MS=285, PC_FOLLOW_MS=900 };
static __attribute__((minsize)) void pc_audio(void){
 int j=pc.job;
 if(!j&&!pl_live_on&&!pl_follow){pc.kill=0;return;}
 int abort=pc.kill||tomb||!pc_online();
 if(abort||(pl_live_on&&plat_ms()-pc.stamp>700))pl_live(11,0);
 if(pl_follow){
  unsigned age=plat_ms()-pc.stamp;
  if(abort||age>PC_FOLLOW_MS||gate||edit||shape||pl_keys_page)lead_request(2,0,0);
  else if(age>PC_CUE_MS)pl_follow=1;
 }
 pc.kill=0;
 if(!j||pc.done)return;
 PC_FENCE();
 int err=0;
 if(abort||(review&&j!=12&&j!=2&&j!=1))err=2;
 else if(j==12||j==2){
  if(j==12){
  uint8_t *d=pc.out+14+39;
  d[0]=1;
  unsigned masks[]={held_pl,keys_pl,pc.light,pc.lit,pc.taps};pc.taps=0;pc.armed=1;
  for(int i=0;i<5;i++){
   unsigned v=masks[i];
   for(int k=0;k<4;k++,v>>=7)*++d=v&127;
  }
  d[1]=gate;
  d[2]=pl_status(45)+1;
  d[3]=pl_status(PL_NEXT_CUT)+1;
  d[4]=pc_busy();
  if(pc.arg>=2){
   pc.rev=pl_status(15);pc.play=pl_status(0);pc.next=pl_status(45);pc.bank=pl_status(6);
   pc.side=page+2*(pl_status(2)>=4)+4*gate;
   pc.issued=plat_ms();
   pc.grant=pc.grant%16383+1;
   pc.permit=pc_home();
   if(pc.arg>=4&&!review&&!tomb&&!held_pl&&!keys_pl&&!pl_live_on&&!pl_status(13)&&!pl_status(PL_COUNT_IN)&&edit!=7&&
      !gate&&pc.next<0&&pl_status(PL_NEXT_CUT)<0&&!(pl_status(PL_RESET_STATE)&1))
     pc.permit|=2+(pc.arg==6?4:0);
  }
  }
  uint8_t *d=pc.out+14;int sz=0;
  static const uint8_t fields[]={0,13,6,5,2,1,9,57,PL_GRID,15,24,25,26,27,28,29,30,31};
  for(unsigned i=0;i<sizeof fields;i++){
   int v=pl_status(fields[i]);d[sz++]=v&127;d[sz++]=(v>>7)&127;
  }
  d[sz++]=song_pl[GROUP];d[sz++]=song_pl[1];
  int mask=0;for(int i=4;i<8;i++)mask|=pl_sound(i)<<(i-4);d[sz++]=mask;
 }else if(j==14){
  int i=pc.arg>>1,dir=(pc.arg&1)?1:-1;
  if(!(pc.permit&1)||plat_ms()-pc.issued>450||!pc_home()||
    pc.side!=page+2*(pl_status(2)>=4)+4*gate||pc.rev!=pl_status(15)||
    pc.play!=pl_status(0)||pc.next!=pl_status(45)||pc.bank!=pl_status(6)||
    (i!=EN_PRESET&&(gate||pc.next>=0))||
    (gate&&dir>0&&plat_ms()-gate_ms<160))err=3;
  else if(i==EN_PRESET)panel_bank(dir,1);
  else if(i==EN_SELECT)pl_command(PL_TEMPO,pl_status(5)+dir,0);
  else if(i==EN_ALGO)pl_command(PL_VARIANT,-1,dir);
  else {
   int ch=page*4+i-EN_K1;
   pl_command(PL_LEVEL,ch,pl_status(24+ch)+2*dir);
  }
  pc.permit=0;
 }else if(j==13){
  int x=pc.arg;
  if(pc_busy())err=2;
  else if(x<2)panel_bank(x?1:-1,1);
  else if(gate)err=2;
  else if(x<4)pl_command(PL_CUT,x==3?1:-1,0);
  else {
   int cut=pl_status(PL_NEXT_CUT);
   int pad=x-4+16*(cut<0?song_pl[GROUP]:cut);
   pl_command(PL_PAD,pad,0);pl_command(PL_PAD_UP,pad,0);
  }
 }else if(j==17){
  int op=pc.event[1];
  if(op==1&&(!pc_home()||gate))err=2;
  else err=lead_request(op,pc.event[2],pc.out+14);
  if(!err&&op&&pl_follow)pc.stamp=plat_ms();
 }else if(j>=9){
  if(pl_follow)err=2;
  else if(j==9&&(edit||pl_keys_page||keys_pl||held_pl))err=2;
  else err=pl_live(j,pc.event);
  if(!err)pc.stamp=plat_ms();
 }else if(pl_live_on&&j!=2)err=2;
 // Keep STOP available while armed, without granting remote REC or edits.
 else if(pl_status(13)||edit==7||(pl_status(PL_COUNT_IN)&&(j!=3||pc.arg)))err=2;
 else if(j==3)pl_command(PL_RUN,pc.arg,0);
 else if(j==8){
  if(!pc.solo||pc.solo!=pl_status(57))pc.original=pl_status(57);
  pl_command(PL_SOLO,pc.arg,0);pc.solo=pc.arg;
 }else if(pl_status(0))err=2;
 else if(j==4){
  for(int i=0;i<SIZE_PL;i++)pc.base[i]=song_pl[i];
  pc.snapshot=1;
 }else if(j==7){
  for(int i=0;i<SIZE_PL;i++)if(pc.base[i]!=song_pl[i]){err=3;break;}
  if(!err){
   for(int i=0;i<SIZE_PL;i++)import_pl[i]=pc.stage[i];
   pl_command(PL_LOAD,0,0);pc.solo=0;
  }
  pc.snapshot=0;
 }
 PC_FENCE();pc.done=1+err;
}
static void pc_poll(void){
 if(usb_until&&((int32_t)(plat_ms()-usb_until)>=0||!pc_online()||
    !plat_usb_audio_rec()||plat_master()>=64))usb_normal();
 if(pc.done){
  if(pc.done==1&&pc.job==9)app_say("LIVE / HOME EXIT","");
  PC_FENCE();
  int len=pc.job==2?39:pc.job==12?64:pc.job==17?4:0;
  // Main-loop only. Never sample or clear encoder counters in audio IRQ.
  if(len==64&&pc.arg){
   for(int i=0;i<7;i++){pc.out[78+i]=pc.wheel[i]&127;pc.wheel[i]=0;}
   pc.out[85]=master_pct;
   pc.out[86]=edit==7?3+slot:edit||shape?2:page;
   int v=pl_keys_page?ps[7]+320:variation_number(variant_target());
   pc.out[87]=v&127;pc.out[88]=v>>7;
   len=75;
   if(pc.arg>=2){
    unsigned token=(pc.permit&1)?pc.grant:0;
    pc.out[89]=2;pc.out[90]=token&127;pc.out[91]=token>>7;pc.out[92]=pc.moved;len=79;
    if(pc.arg>=4){
     unsigned g=pc.permit&2?pc.grant:0;
     uint8_t *x=pc.out+93;
     x[0]=4;x[1]=g&127;x[2]=g>>7;x[3]=edit;x[4]=shape;x[5]=pl_keys_page;
     x[6]=band_mode;x[7]=live;x[8]=pl_oct+1;x[9]=page;x[10]=pc.hold;
     for(int i=0;i<4;i++){unsigned v=display_pl(i);x[11+i*2]=v&127;x[12+i*2]=(v>>7)&127;}
     len=98;
     if(pc.arg>=5){
      // Read-only LCD context, sampled in main. No frame transfer, no new control grants.
      static const uint8_t status[]={3,7,8,14,32,34,35,36,37,38,39,40,43,47,49,50,51,52,53,54,55,56,58};
      uint8_t *d=x+19;
      *d++=pc.arg;
      for(unsigned i=0;i<sizeof status;i++)*d++=(ps[status[i]]+1)&127;
      int off=8*(ps[2]>=4);
      for(int i=0;i<8;i++)*d++=song_pl[edit==GLO?mix_index(i):VAR+off+i];
      *d++=pop;*d++=song_pl[ART];*d++=song_pl[SPAN];*d++=edit==CHORDS?12+section_ui:mix_page()?9+mix_side:cell;
      *d++=song_pl[HOOK+ps[2]]&127;*d++=song_pl[HOOK+ps[2]]>>7;
      *d++=holding_reset;*d++=try_bar();*d++=song_pl[128+2*addr_pl()]<2;
      *d++=slot;*d++=confirm;int slots=review?1025+review:used;
      *d++=slots&127;*d++=slots>>7;
      *d++=pl_live_on;*d++=!!(gate||crossing);
      *d++=variation_number(-1)&127;*d++=variation_number(-1)>>7;
      if(pc.arg==6){
       *d++=ps[PL_COUNT_IN]+1;*d++=ps[PL_CLICK_MODE];*d++=count_mode;
       *d++=mixer;*d++=measure;*d++=pl_combo(ps[2]>=4)+1;
       *d++=ps[PL_PREDICT]+1;*d++=ps[12]+1;
       *d++=last_key<0?0:sounding[last_key]+1;*d++=!!pl_follow;
       *d++=blocked&127;*d++=blocked>>7;
       for(int i=0;i<8;i++)*d++=song_pl[edit==GLO?mix_index(i)+8:(shape?LEVEL:PAN)+(mix_page()?8:off)+i];
       for(int j=0;j<4;j++)for(int i=0;i<4;i++)*d++=(pc.shades[j]>>(7*i))&127;
      }
      const char *msg=readout_pl();
      for(int i=0;i<25&&msg[i];i++)*d++=msg[i];
      len=d-(pc.out+14);
     }
    }
   }
   pc.moved=0;
  }
  if(pc_online())pc_reply(pc.done-1,pc.done==1?len:0);
  pc.job=0;PC_FENCE();pc.done=0;pl_dirty=1;
 }
 if(pc.bus&&!pc_online()&&!pc.job){
  if(pc.solo&&ps[57]==pc.solo)request_pl(PL_SOLO,pc.original,0);
  pc_reset();
 }
}
int app_sysex(const uint8_t *p,uint32_t n){
 if(n<4||p[0]!=125||p[1]!=80||p[2]!=76||p[3]!=67)return 0;
 if(n<15||n>294||pc.defer||pc.job||!plat_usb_alive())return 1;
 for(unsigned i=0;i<n;i++)if(p[i]>127)return 1;
 if(pc_get(p+n-3)!=pc_crc(p,n-3)||p[5]>=64)return 1;
 const uint8_t *a=p+PC_HEAD;
 uint8_t *d=pc.out+14;
 unsigned seq=p[6]+128*p[7],cmd=p[5],len=n-15;
 for(int i=0;i<PC_HEAD;i++)pc.out[i+1]=p[i];
 if(p[4]!=1){pc_reply(1,0);return 1;}
 if(cmd==1&&len==0&&seq==0){
  if(pl_live_on){pc_reply(2,0);return 1;}
  if(pl_follow)pc.kill=1;
  usb_normal();
  pc.hold=pc.moved=pc.permit=pc.armed=pc.taps=0;memset(pc.wheel,0,7);
  pc.bus=plat_usb_session();pc.seen=plat_ms();pc.seq=pc.snapshot=pc.parts=0;
  for(int i=0;i<4;i++)pc.key[i]=p[i+8];
  d[0]=0;d[1]=7;d[2]=0;d[3]=1;d[4]=8;d[5]=PL_PINS;d[6]=127;
  pc_reply(0,7);return 1;
 }
 for(int i=0;i<4;i++)if(pc.key[i]!=p[i+8])return 1;
 if(!pc_online()||seq!=pc.seq+1){pc_reply(4,0);return 1;}
 pc.seq=seq;pc.seen=plat_ms();
 if(cmd==16&&len==2&&a[0]==1&&a[1]<4){
  if(a[1]==3){d[0]=1;d[1]=!!usb_until;pc_reply(0,2);return 1;}
  if(!a[1])usb_normal();
  else if(plat_master()>=64||!plat_usb_audio_rec()||((a[1]==2)!=!!usb_until)||(usb_until&&(int32_t)(plat_ms()-usb_until)>=0)){
   pc_reply(2,0);return 1;
  }else{usb_until=(plat_ms()+1800u)|1u;}
  d[0]=!!usb_until;pc_reply(0,1);return 1;
 }
 if(cmd==15){
  if(len==1&&!a[0]){pc.hold=pc.permit=0;pc_reply(0,0);return 1;}
  if(len==4&&a[0]==4&&(pc.permit&2)&&pc.grant==a[1]+128u*a[2]){
   pc.arg=a[3];pc.defer=2;return 1;
  }
  pc.permit=0;pc_reply(3,0);return 1;
 }
 if(cmd==14&&len==4&&a[0]==2&&a[3]<14&&(pc.permit&1)&&pc.grant==a[1]+128u*a[2]){
  pc.arg=a[3];PC_FENCE();pc.defer=1;return 1;
 }
 pc.permit=0;
 if(cmd==14){pc_reply(3,0);return 1;}
 int err=5,sz=0;
 if((cmd==17&&len==3&&a[0]==1&&a[1]<40)||(cmd==9&&len==3)||(cmd==10&&len==7)||(cmd==11&&!len)){
  for(unsigned i=0;i<len;i++)pc.event[i]=a[i];
  PC_FENCE();pc.job=cmd;return 1;
 }
 if((cmd==12&&(!len||(len==1&&(a[0]==1||a[0]==2||a[0]==4||a[0]==5||a[0]==6))))||(cmd==13&&pc.armed&&len==1&&a[0]<20)){
  pc.arg=len?a[0]:0;PC_FENCE();pc.job=cmd;return 1;
 }
 if(cmd==2&&!len){
  PC_FENCE();pc.job=2;return 1;
 }else if(cmd==5&&pc.snapshot&&len==1&&a[0]<PC_PARTS){
  d[sz++]=a[0];
  for(int i=0;i<PC_BLOCK;i++){
   int v=pc.base[a[0]*PC_BLOCK+i];d[sz++]=v&15;d[sz++]=v>>4;
  }
  err=0;
 }else if(cmd==6&&pc.snapshot&&len==279&&a[0]==pc.parts&&pc.parts<PC_PARTS){
  for(int i=1;i<279;i++)if(a[i]>15){pc_reply(5,0);return 1;}
  for(int i=0;i<PC_BLOCK;i++)pc.stage[PC_BLOCK*pc.parts+i]=a[1+i*2]+16*a[2+i*2];
  pc.parts++;err=0;
 }else if((cmd==3&&len==1&&a[0]<=1)||(cmd==4&&!len)||
          (cmd==8&&len==1&&a[0]<=8)||(cmd==7&&len==3&&pc.snapshot&&pc.parts==PC_PARTS)){
  if(cmd==7&&(pc.stage[1]<PL_METER||!pl_valid(pc.stage)||pc_get(a)!=pc_crc(pc.stage,SIZE_PL))){
   pc.parts=0;pc_reply(5,0);return 1;
  }
  if(cmd==4)pc.snapshot=pc.parts=0;
  pc.arg=!len?0:cmd==8&&a[0]?1<<(a[0]-1):a[0];
  PC_FENCE();pc.job=cmd;return 1;
 }
 pc_reply(err,sz);return 1;
}

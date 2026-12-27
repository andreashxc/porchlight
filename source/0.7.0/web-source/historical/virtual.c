// Private adapter for the existing FM-1 application. Session memory only.
#include <stdint.h>
void *memset(void *d,int x,__SIZE_TYPE__ n){volatile unsigned char *p=d;while(n--)*p++=x;return d;}
void *memcpy(void *d,const void *s,__SIZE_TYPE__ n){volatile unsigned char *p=d;const unsigned char *q=s;while(n--)*p++=*q++;return d;}
enum {OBJ_SETTINGS,OBJ_SONG};
enum {B_FX,B_SEL,B_ENV,B_LFO,B_EDIT,B_GLO,B_HOME,B_SAVE,B_ARP,B_SEQ,B_PLAY,B_REC,B_OCTDN,B_OCTUP};
enum {EN_SELECT,EN_ALGO,EN_PRESET,EN_K1,EN_K2,EN_K3,EN_K4};
#define APP_SYSEX
#define plat_master() 1024
#define plat_cpu_pct() 0
#define plat_store_size(...) -1
#define plat_store_load(...) 0
#define plat_store_save(...) 1
#define plat_lights(...)
#define plat_lights_mid(...)
#define plat_usb_audio_full(...)
#define plat_usb_audio_rec() 0
#define plat_usb_session() 1
#define plat_usb_alive() 1
#define plat_sysex_room() 640
#define plat_buttons() 0
#define plat_keys() 0
#define plat_enc(i) 0
// The UI thread already draws the full LCD using panel.wasm.
#define cv_rect(...)
#define cv_text(...)
#define cv_pset(...)
#define cv_line(...)
#define cv_begin(...)
#define cv_blit(...)
#define swap16(x) (x)
#define C_WHITE 65535
#define RGB(r,g,b) 0
static int cv_oy;
static uint16_t cv_px[240*144];
static unsigned cv_w=240,cv_h=133;
static unsigned ticks;
static uint32_t plat_ms(void){return ticks;}
static uint8_t packet[320];static unsigned length;
static int plat_sysex_send(const uint8_t *s,unsigned n){
 if(n>sizeof packet)return 1;
 for(unsigned i=0;i<n;i++)packet[i]=s[i];length=n;return 0;
}
#include "app.c"
static int32_t frames[256];
uint8_t *io(void){return packet;}
void startup(void){ticks=1000;app_init();app_ui_init();app_frame();}
int request(int n){
 if(n<17||n>300||packet[0]!=240||packet[n-1]!=247)return 0;
 int id=packet[6];if(id!=1&&id!=2&&id!=3&&id!=8&&(id<12||id>17))return 0;
 length=0;app_sysex(packet+1,n-2);return 1;
}
int32_t *block(unsigned time){
 ticks=time;
 if(pc.defer||pc.hold)app_input_only();
 app_render(frames,128,1024);
 app_input_only();
 if(pc.job==12)draw_pl();
 if(pop&&ticks-pop_time>(pop<=4?1200u:1450u))pop=0;
 if(notice_pl[0]&&ticks-notice_time>1200)notice_pl[0]=0;
 pc_poll();
 return frames;
}
unsigned response(void){unsigned n=length;length=0;return n;}

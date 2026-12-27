/* Porchlight HOME art, review only. C99 reference. Include in ONE TU.
 * Input is the existing decoded palette index buffer, not screen bytes.
 * Use only with validated, unmodified assets and x,y in [0,239].
 * No transport, audio, input, display writes or allocation in this file. */
#ifndef PLHC_ART_V1_H
#define PLHC_ART_V1_H
#include <stdint.h>
#ifndef PLHC_COLS
#define PLHC_COLS 9
#endif
// Lossless UI-only pack. Expanded once on the UI thread. The static data
// is generated and byte-verified by tests/pack_ui.py before building.
enum { PLHC_STRIDE=150, PLHC_LOG=5 };
static const uint8_t ui_pack[]={
#include "ui-pack.inc"
};
static uint8_t ui_pixels[3750+6713];
static __attribute__((noinline,minsize)) uint8_t *ui_data(void){
 static int done;
 if(!done){
  unsigned j=0,i=0,m=0;
  while(i<sizeof ui_pack){
   if(m<2)m=256+ui_pack[i++];
   unsigned z=ui_pack[i++];
   if(m&1){
    z+=256*ui_pack[i++];
    for(int l=3+(z>>12);l--;j++)ui_pixels[j]=ui_pixels[j-(z&4095)];
   }else ui_pixels[j++]=z;
   m>>=1;
  }
  done=1;
 }
 return ui_pixels;
}
#define plhc_data (ui_data())
static inline const uint8_t *plhc_record(unsigned dial_index) {
    return dial_index<25 ? plhc_data+dial_index*PLHC_STRIDE : (const uint8_t*)0;
}
static inline uint16_t plhc_mix(unsigned a,unsigned b,unsigned t){
    return (uint16_t)(((((a&0xf81fu)*(16-t)+(b&0xf81fu)*t+0x4008u)>>4)&0xf81fu)
                  | ((((a&0x07e0u)*(16-t)+(b&0x07e0u)*t+0x0100u)>>4)&0x07e0u));
}
static inline uint32_t plhc_wide(const uint8_t *p){
    unsigned w=p[0]+256u*p[1];
    return (w&31u)|((w&2016u)<<5)|((w&63488u)<<10);
}
/* One row of Q4 RGB nodes. Call once per absolute y >= 58. */
static inline void plhc_row(uint32_t *row,const uint8_t *r,unsigned y){
    static const uint8_t ys[8]={64,80,112,144,176,208,224,240};
    unsigned j=0;
    if(y<58 || y>=240 || !r)return;
    while(y>=ys[j+1])++j;
    unsigned v=y>ys[j]?y-ys[j]:0;
    if(ys[j+1]-ys[j]==32)v=(v+1)>>1;
    const uint8_t *p=r+6+2*j*PLHC_COLS;
    for(unsigned i=0;i<PLHC_COLS;++i,p+=2)
        row[i]=plhc_wide(p)*(16-v)+plhc_wide(p+2*PLHC_COLS)*v;
}
static inline unsigned plhc_lane(unsigned a,unsigned b,unsigned t,unsigned d){
    return ((a&1023u)*(32-t)+(b&1023u)*t+d)>>9;
}
static inline uint16_t plhc_lower(const uint32_t *row,unsigned x,unsigned y){
    static const uint8_t ranks[16]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};
    unsigned i=x>>PLHC_LOG, t=(x<<(5-PLHC_LOG))&31u;
    unsigned a=row[i],b=row[i+1],d=100u+20u*ranks[((y&3u)<<2)|(x&3u)];
    return (uint16_t)((plhc_lane(a>>21,b>>21,t,d)<<11)|
                      (plhc_lane(a>>10,b>>10,t,d)<<5)|plhc_lane(a,b,t,d));
}
/* All colours are logical RGB565 before LCD byte swap. For y>=64 use
 * plhc_lower directly on exposed spans. Pass bg=theme[5]. */
static inline uint16_t plhc_pixel(const uint8_t *r,const uint32_t *row,
    const uint8_t *index,const uint16_t *pal,unsigned bank,uint16_t bg,
    unsigned x,unsigned y) {
    if(!r || x>=240 || y>=240)return bg;
    if(y>=64)return plhc_lower(row,x,y);
    int sx=239-r[3]-(int)(((479u-2*x)*r[2])>>8);
    unsigned xx=(unsigned)(sx<0?-sx:sx);
    unsigned yy=r[0]+(2*(y<60?y:59)+1)*(r[1]-r[0])/120;
    unsigned offset=(!bank || bank>=12)?yy*240+xx:(yy*52/80)*156+xx*156/240;
    unsigned end=r[5]+64u;
    unsigned a=x<=r[5]?r[4]:x>=end?0:(r[4]*(end-x)+32)>>6;
    uint16_t v=plhc_mix(pal[index[offset]],bg,a);
    return y<58?v:plhc_mix(v,plhc_lower(row,x,y),2*(y-57));
}
#endif

// SPDX-License-Identifier: GPL-3.0-only
// Porchlight Live Guitar host ABI. No sequencer or generated events here.
#include "engine.c"
static float stereo[256];
float *output(void){return stereo;}
void boot(int city){
 pl_init(44100);
 new_song(city==3||city==7?city:1);
 muted=S[MUTES]=S[MUTES+1]=241;
 for(int i=0;i<8;i++)mix[i]=0;
}
void band_tick(int s,int b,int tempo,int busy,int echo,int flag){
 step=s&15;bar=b&7;lap=b&255;bpm=tempo;fill=flag;
 kit(step,bar>=4,busy,echo,0);
}
void hit(int ch,int n,int velocity,int wait,int kind){
 if(ch==1||ch==2)emit(ch,lim(n,27,78),lim(velocity,1,110)*.01f,wait,kind);
}
int lead_attacks(void){return attacks[0];}
void render(int frames){pl_render(stereo,lim(frames,1,128));}

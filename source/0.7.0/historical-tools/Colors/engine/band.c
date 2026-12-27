// SPDX-License-Identifier: MIT
// Private WebAssembly instrument. No device, storage, MIDI or emulator imports.
#include "../fw/source/firmware/engine.c"
static float stereo[256];
float *output(void){return stereo;}
void boot(int city){
 pl_init(44100);
 new_song(city==3||city==7?city:1);
 // No automatic tick. The worklet drives this instance on its own clock.
 muted=S[MUTES]=S[MUTES+1]=0xf1;
 for(int j=0;j<8;j++)mix[j]=0;
}
void band_tick(int t,int bars,int tempo,int busy,int accent,int turn){
 step=t&15;bar=bars&7;lap=bars&255;bpm=tempo;fill=turn;
 kit(step,(bar>=4),busy,accent,0);
}
void hit(int ch,int pitchValue,int velocity,int delay,int articulation){
 if(ch==1||ch==2)emit(ch,lim(pitchValue,27,78),lim(velocity,1,110)*.01f,delay,articulation);
}
int lead_attacks(void){return attacks[0];}
void render(int n){pl_render(stereo,lim(n,1,128));}

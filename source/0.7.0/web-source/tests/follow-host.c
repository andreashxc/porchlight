// SPDX-License-Identifier: GPL-3.0-only
// Test-only native endpoint. Never include this bridge in a device or web build.
#include <stdio.h>
#include <assert.h>
#include "../historical/virtual.c"

static void next_bar(void){
 // Advance the sequencer independently of USB time to force a status/start race.
 int before=pl_status(41);
 float data[512];
 for(int i=0;i<1500&&pl_status(41)==before;i++)pl_render(data,256);
 assert(pl_status(41)!=before);
}

int main(void){
 char op;
 unsigned arg;
 startup();
 while(scanf(" %c%u",&op,&arg)==2){
  if(op=='P'){
   assert(arg<=sizeof packet);
   for(unsigned i=0;i<arg;i++)assert(scanf("%2hhx",packet+i)==1);
   assert(request(arg));
   block(ticks);
   unsigned n=response();
   assert(n);
   for(unsigned i=0;i<n;i++)printf("%02x",packet[i]);
   putchar('\n');
  }else{
   switch(op){
    case 'T': block(ticks+arg);break;
    case 'B': while(arg--)next_bar();break;
    case 'M': pl_command(PL_MUTE,arg,0);break;
    case 'L': pl_command(PL_LEVEL,0,arg);break;
    case 'R': pl_command(PL_REC,arg,0);break;
    case 'G': gate=arg;break;
    case 'H': shape=arg;break;
    case 'E': edit=arg;break;
    case 'K': pl_keys_page=arg;break;
    case 'A': pc.kill=arg;break;
    case 'S': break;
    default: return 2;
   }
   int part=pl_status(2)>=4;
   printf("%d %d %d %d %d %d %d %d %u %u %d\n",pl_follow,pl_status(9),
    song_pl[MUTES+part],pl_status(24),song_pl[LEVEL+8*part],pl_status(15),
    pl_status(0),pl_status(41)&127,ticks,pc.stamp,pl_status(16));
  }
  fflush(stdout);
 }
 return 0;
}

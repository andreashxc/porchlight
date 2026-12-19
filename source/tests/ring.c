// To isolate the optimization, use the same pre-change performance code
// with either mixer. Compile with -I pointing to one isolated source tree.
#include <stdio.h>
#include "engine.c"
static void play(int n){
 float block[512];while(n--){pl_render(block,256);fwrite(block,sizeof block,1,stdout);}
}
int main(void){
 for(int i=0;i<12;i++){
  pl_init(44100);pl_command(PL_NEW,i,0);pl_command(PL_PAD,0,0);play(148);
  pl_command(PL_SET,DIRT_PL,20);pl_command(PL_SET,DARK_PL,21);
  for(int j=0;j<4;j++)pl_command(PL_NOTE,52+j*4,104);
  play(18);pl_command(PL_SET,DIRT_PL,0);pl_command(PL_SET,DARK_PL,0);
  for(int j=0;j<4;j++)pl_command(PL_RELEASE,52+j*4,0);
  pl_command(PL_RUN,0,0);play(236);
 }
}

#include <stdio.h>
#include "engine.h"
int main(void){
 for(int i=0;i<32;i++){
  pl_init(44100);pl_command(PL_NEW,i,0);
  if(!pl_valid(song_pl)||song_pl[1]!=9)return 1;
  fwrite(song_pl,1,SIZE_PL,stdout);
 }
}

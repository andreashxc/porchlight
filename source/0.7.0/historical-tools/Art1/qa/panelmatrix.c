#include <stdio.h>
#include <stdlib.h>
#include "panel.c"
int main(){
 for(int b=0;b<32;b++){
  int grid=b==23?14:b==27?12:16;
  for(int bank=0;bank<4;bank++)for(int step=-1;step<grid;step++){
   int bpm=55+((b*31+bank*51+step+1)%151);
   unsigned short *px=panel(b,bpm,0,step,grid,bank,0,0,0,0,1,0,-1,-1);
   if(fwrite(px,2,19200,stdout)!=19200)return 3;
  }
 }
}

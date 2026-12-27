// Convert the Berwyn plate to a native 16-entry FM-1 palette.
// Input: area-resampled 240x80 RGB8. Output: one sprite index per byte.
#include <cstdio>
#include <cassert>
#include <cstdlib>
#include <cmath>
#include <algorithm>
using namespace std;
static unsigned char pixels[80][240][3],idx[80][240];
static unsigned colors[16]={0x100b10,0x161c2d,0x283c54,0x4b6378,0x696674,0x948985,0xc5b19b,0xfce3b6,0x331721,0x100b10,0xc07a43,0xffac5a,0xfff4d4,0x104553,0x218b8a,0x52e4ce};
int main(){
 assert(fread(pixels,1,sizeof pixels,stdin)==sizeof pixels);
 for(int y=0;y<80;y++)for(int x=0;x<240;x++){
  int best=10000000,which=0;
  for(int c=0;c<16;c++){
   int d=0;
   for(int k=0;k<3;k++){
    int v=pixels[y][x][k]-((colors[c]>>(16-k*8))&255);
    d+=v*v*(k==1?3:2);
   }
   if(d<best){best=d;which=c;}
  }
  idx[y][x]=x<109?(x<54?0:9):which;
 }
 // Half-pixel highlights from source require snapping to the LCD grid.
 // Preserve glass, steel, saddle and fretboard between the six strings.
 static int sample_row[]={33,36,40,44,47};
 for(int x=118;x<240;x++){
  int gap[5];for(int i=0;i<5;i++)gap[i]=idx[sample_row[i]][x];
  for(int s=0;s<6;s++){
   int y=30+s*4;
   if(x<121){
    idx[y][x]=x==118?7:12;
    idx[y+1][x]=x==118?6:8;
    continue;
   }
   idx[y][x]=s<3?11:s<5?7:12;
   idx[y+1][x]=s<3?0:1;
   if(s==5)continue;
   for(int i=2;i<4;i++){
    int bg=gap[s];
    if(x>=203){
     bg=8;
     if((x-207)%9==0)bg=6;
     if((x-208)%9==0)bg=0;
    }
    idx[y+i][x]=bg;
   }
  }
 }
 fwrite(idx,1,sizeof idx,stdout);
}

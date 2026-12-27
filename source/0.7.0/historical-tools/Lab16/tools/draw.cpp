// 240 x 80, 4 bpp native FM-1 header sprites. No external assets.
#include <cmath>
#include <cstdlib>
#include <cstdio>
#include <algorithm>
using namespace std;
static unsigned char P[80][240];
void dot(int x,int y,int c){if((unsigned)x<240&&(unsigned)y<80)P[y][x]=c;}
void box(int x,int y,int w,int h,int c){for(int j=0;j<h;j++)for(int i=0;i<w;i++)dot(x+i,y+j,c);}
void line(int x,int y,int X,int Y,int c){
 int s=max(abs(X-x),abs(Y-y));if(!s){dot(x,y,c);return;}
 for(int i=0;i<=s;i++)dot(x+(X-x)*i/s,y+(Y-y)*i/s,c);
}
void disk(int x,int y,int r,int col){for(int j=-r;j<=r;j++)for(int i=-r;i<=r;i++)if(j*j+i*i<=r*r+r/2)dot(x+i,y+j,col);}
int pick(int n){return rand()%n;}
void write_art(int i){
 char path[40];sprintf(path,"cover%d.idx",i);
 FILE*f=fopen(path,"wb");fwrite(P,1,sizeof P,f);fclose(f);
}
void panel(int x,int y){
 box(x,y,110,16,1);box(x+1,y+1,108,11,3);box(x+3,y+2,102,8,0);
 box(x+55,y+3,24,6,2);box(x+57,y+5,17,1,3);box(x+84,y+2,1,8,5);
 for(int i=0;i<3;i++)box(x+87+i*6,y+4,4,3,i?4:15);
 for(int i=0;i<9;i++)box(x+6+4*i,y+4,2+(i%2),2,6);
 for(int i=0;i<7;i++)dot(x+7+3*i,y+8,5);
}
void door(int x,int y){
 for(int j=-29;j<=29;j++)for(int i=-29;i<=29;i++){
  float r=hypotf(i,j);if(r>=29)continue;
  int idx=int(atan2f(j,i)*7+32)&15;
  int col=r>28?2:r>27?13:r>26?2:r>24?(idx<3?14:idx<7?5:idx<13?7:4):r>23?1:r>22?12:r>20?3:r>19?2:0;
  if(r<=19){
   if(j>9)col=2;
   if(i+j/3< -7&&i+j/3> -14)col=2;
   if(i+j/3==-8||i+j/3==-16)col=4;
   if(j>13)col=1;
   if(i>10&&j<0)col=1;
  }
  dot(x+i,y+j,col);
 }
 for(int i=0;i<5;i++)line(x+22+i,y-10,x+24+i,y+8,i?i<4?1:6:3);
 box(x-29,y-4,4,9,2);box(x-28,y-4,3,8,5);box(x-28,y-4,3,2,7);
}
void berwyn(){
 box(0,0,240,80,2);
 for(int j=0;j<80;j++){
  int c=j<12?2:j<16?6:j<21?5:j<45?4:j<55?5:3;
  line(0,j,239,j,c);
  if(j>14)for(int i=0;i<8;i++){int a=pick(238);line(a,j,a+pick(9),j,pick(2)?c:min(c+1,6));}
 }
 for(int a=-5;a<240;a+=120){box(a,0,2,80,1);box(a+2,12,2,67,7);panel(a+6,-1);}
 door(55,41);for(int y=12;y<74;y++)for(int x=0;x<116;x++)P[y][x]=P[y][x]>4?3:P[y][x]>2?2:1;
 // Spruce top meeting brushed metal, rosewood pickguard, chrome rosette.
 for(int y=0;y<80;y++){
  int edge=119+int(12*sin(y*.082+3.2)+.012*(y-38)*(y-38));
  line(edge,y,239,y,y<14?10:y<44?11:10);box(edge,y,2,1,8);dot(edge+2,y,13);
  for(int k=0;k<4;k++){int i=edge+3+pick(100);line(i,y,i+pick(27),y,k?10:12);}
 }
 disk(202,49,18,9);disk(201,49,17,8);box(175,50,28,15,8);
 panel(122,-1);
 box(225,12,12,9,1);
 int digits[2][5]={{7,4,7,5,7},{7,5,7,1,7}};
 for(int d=0;d<2;d++)for(int j=0;j<5;j++)for(int i=0;i<3;i++)if((4>>i)&digits[d][j])dot(227+d*5+i,14+j,7);
 door(174,40);
 // Neck, fret wire and bridge. Six unbroken strings cross the glass.
 box(200,29,40,22,8);box(200,30,40,19,1);
 for(int i=203;i<240;i+=10){box(i,30,1,19,5);box(i+1,30,1,19,9);}
 dot(218,39,13);dot(218,40,13);
 box(125,25,10,30,8);box(126,27,7,26,1);box(133,29,2,22,13);
 for(int i=0;i<6;i++){
  int y=32+3*i;
  line(130,y+1,239,y+1,2);line(130,y,239,y,i<3?12:i<5?13:7);
  dot(129,y,7);dot(130,y,7);
 }
}
void sky(int x,int y){
 for(int j=0;j<80;j++)for(int i=0;i<240;i++){
  int v=(j+pick(3))/9;
  dot(i,j,min(v+1,7));
 }
 disk(x,y,15,8);
 for(int j=0;j<24;j++){
  int a=pick(240),b=8+pick(42),c=pick(28)+9;
  line(a,b,a+c,b,min(b/9+2,7));
  line(a-6,b+1,a+c-11,b+1,min(b/9+2,7));
 }
 for(int i=0;i<240;i+=8){int h=30+pick(22);box(i,h,9,60,12);if(!pick(4))box(i+2,h-4,2,6,12);}
 for(int i=0;i<240;){
  int w=10+pick(15),h=42+pick(15);
  box(i,h,w,40,13);box(i+1,h-2,w-4,2,14);
  for(int j=h+4;j<65;j+=5)for(int k=2;k<w-2;k+=4)box(i+k,j,2,3,pick(5)?12:9);
  i+=w;
 }
}
void tree(int x,int y,int r){
 box(x-1,y,3,75-y,15);
 for(int i=0;i<100;i++){int X=x+pick(r*2)-r,Y=y+pick(r*2)-r;
  if(hypot(X-x,Y-y)<r)disk(X,Y,pick(5),i<32?13:i<49?14:15);}
}
void logan(){
 sky(206,35);tree(139,50,11);tree(233,49,14);
 for(int x=0;x<239;x+=21)tree(x,57+pick(6),5);
 box(171,21,10,39,13);box(173,21,6,38,10);box(179,21,2,38,9);
 for(int i=0;i<3;i++)box(172+3*i,24,1,28,12);
 for(int i=0;i<3;i++){box(167+i,18+i*2,18-i*2,2,14);box(168+i,18+i*2,15-i*2,1,10);}
 for(int i=0;i<4;i++){box(169-i*2,52+3*i,14+i*4,4,14);box(170-i*2,52+3*i,13+i*4,1,9);}
 for(int i=-1;i<=1;i+=2)for(int j=1;j<16;j++){
  int y=j<7?8-j/2:4+(j-6)/4;
  box(175+i*j,y,2,max(1,10-j/2)-j%2,15);
 }
 disk(176,13,4,15);box(175,7,4,5,15);box(177,8,4,2,15);dot(177,8,10);
 line(177,12,183,6,12);line(177,13,182,8,13);
 for(int i=0;i<2;i++){int x=i?212:121;box(x,38,1,32,15);disk(x,37,2,8);box(x-1,34,3,1,14);}
}
void wicker(){
 sky(172,27);
 // Elevated platform and a Blue Line train in perspective.
 for(int i=0;i<2;i++){
  int x=i?216:137;box(x,5,2,68,15);box(x-6,10,14,2,15);
  for(int d=0;d<=2;d++)for(int j=0;j<79;j++)dot(137+j,9+d*3+int(7*sin(j*3.14159/79)),14);
 }
 for(int x=0;x<240;x++){
  int k=(x-70)/6,y=44-k/2;
  if(k>0){box(x,y,1,k,10);box(x,y,1,2,14);box(x,y+2,1,1,9);
   box(x,y+k*3/4,1,k/8+1,11);
   if((x-100)%13<10)box(x,y+4,1,max(0,k/2-1),(x%17<7?8:13));
   if(x%55<2)box(x,y,1,k,15);}
  box(x,45+k/2,1,6,15);dot(x,45+k/2,12);
 }
 for(int j=0;j<8;j++){int x=85+j*24;box(x,50+(x-70)/12,3,23,15);line(x,69,x+21,51+(x-70)/12,15);}
 box(126,30,4,43,15);box(123,29,31,14,15);box(124,30,29,12,11);box(125,31,27,10,14);
 int damen[]={6,5,5,5,6,2,5,7,5,5,5,7,7,5,5,7,4,6,4,7,5,7,7,7,5};
 for(int i=0;i<25;i++)for(int j=0;j<3;j++)if((4>>j)&damen[i])dot(127+5*(i/5)+j,33+i%5,8);
 tree(237,18,13);tree(109,34,11);
}
void elgin(){
 sky(204,28);
 box(116,27,105,36,13);box(116,28,105,2,10);box(116,31,105,2,14);
 for(int i=119;i<219;i+=7){box(i,35,4,16,14);box(i,36,3,11,pick(2)?12:9);box(i+1,35,1,12,14);box(i,41,4,1,13);}
 box(162,12,23,48,14);box(166,14,16,46,12);
 for(int j=0;j<13;j++)box(173-j,j,1+2*j,1,15);
 box(158,13,31,3,15);box(160,14,27,1,9);
 disk(173,26,10,15);disk(173,26,8,8);
 for(int k=0;k<12;k++)dot(173+round(7*sin(.5236*k)),26+round(7*cos(.5236*k)),12);
 line(173,26,169,23,14);line(173,26,178,23,15);disk(173,26,1,14);
 for(int i=165;i<185;i+=5){box(i,38,3,14,15);box(i,40,2,9,10);}
 box(100,53,140,27,14);box(95,54,145,1,9);
 for(int j=0;j<75;j++)box(108+pick(130),56+pick(13),pick(11),1,pick(2)?12:9);
 tree(142,43,12);tree(227,42,15);tree(104,38,17);
}
int main(){berwyn();write_art(12);logan();write_art(13);wicker();write_art(14);elgin();write_art(15);}

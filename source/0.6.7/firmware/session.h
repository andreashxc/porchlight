// SPDX-License-Identifier: MIT
// Audio owner only. Transient overlay, never a song edit. No slot or history writes.
static unsigned char live_slots[4][7];
static void live_exit(void){
 if(!pl_live_on)return;
 int r=rev;pl_live_on=0;stop();refresh();rev=r;
}
int pl_live(int cmd,const unsigned char *a){
 if(cmd==11){live_exit();return 0;}
 if(cmd==9){
  if(active||recording||solo||a[0]!=1||a[2]>125||
    (a[1]!=1&&a[1]!=3&&a[1]!=7))return 2;
  start();shift=0;bank=a[1];bpm=55+a[2];muted=241;pl_live_on=1;bar=0;
  for(int i=0;i<4;i++)live_slots[i][0]=0;
  clock_s=.070f*rate;
  return 0;
 }
 if(!pl_live_on)return 2;
 unsigned delta=(a[0]+128*a[1]-(pl_live_on-1))&16383;
 if(delta>3||a[4]>12||a[5]>15||a[6]>125||
    (a[2]&&(a[2]<27||a[2]>55))||(a[3]&&(a[3]<40||a[3]>80))||
    (!a[4]&&(a[2]||a[3])))return 5;
 unsigned char *q=live_slots[a[0]&3];
 if(q[0])return 5;
 for(int i=2;i<7;i++)q[i]=a[i];
 q[0]=1;return 0;
}
__attribute__((minsize)) static void live_tick(void){
 int i=pl_live_on-1;step=i&15;bar=(i>>4)&7;lap=i>>4;
 unsigned char *q=live_slots[i&3];pl_live_on=1+((i+1)&16383);
 if(!q[0])return; // Missed grid points stay silent.
 q[0]=0;
 if(!step)bpm+=lim((55+q[6])-bpm,-1,1);
 int f=q[5];fill=f&4;kit(step,bar>=4,f&1,f&2,0);
 if(q[2])emit(2,q[2],.82f,2,(f&1)?2:0);
 if(q[3]&&(f&8)&&!(f&1))emit(1,q[3],.65f,6,0);
}

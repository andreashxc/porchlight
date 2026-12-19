// Exhaustive closed-loop ADPCM search. Host only. No runtime lookahead.
// For every block try eight two-pole predictors and 32 residual steps.
#include <stdint.h>
#include <string.h>
#include <math.h>
double encode(const int16_t *x, int n, const int *params, uint8_t *out){
 int a=0,b=0;
 double error=0,energy=0;
 for(int t=0;t<n;t+=32,out+=17){
  uint64_t best=UINT64_MAX;
  int last=0,prev=0;
  for(int j=0;j<256;j++){
   const int *p=params+j*3;
   int q=p[2],y=b,z=a;
   uint64_t err=0;
   unsigned char buf[16]={0};
   for(int i=0;i<32;i++){
    int pred=(p[0]*y+p[1]*z+32)>>6;
    int d=x[t+i]-pred;
    int code=(d>=0?d+q/2:d-q/2)/q;
    code=code<-8?-8:code>7?7:code;
    int val=pred+q*code;
    if(val>32767||val< -32768){err=UINT64_MAX;break;}
    int64_t delta=x[t+i]-val;
    err+=delta*delta;
    if(err>=best)break;
    buf[i>>1]|=(code+8)<<(4*(i&1));
    z=y;y=val;
   }
   if(err<best){
    best=err;last=y;prev=z;
    out[0]=j;memcpy(out+1,buf,16);
   }
  }
  if(best==UINT64_MAX)return -1;
  error+=best;a=prev;b=last;
  for(int i=0;i<32;i++)energy+=x[t+i]*x[t+i];
 }
 return 10*log10(energy/(error+1));
}

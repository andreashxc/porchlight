static __attribute__((noinline)) float channel_sample(Voice *w){
 if(w->gain<.0008f){w->gain=0;return 0;}
 if(w->delay>0){w->delay--;return 0;}
 unsigned int n=(unsigned int)w->pos;
 float s=0;
 if(n+1>=w->limit||(w->period&&w->pos*w->ramp>=1.f)){
  if(!w->period){w->gain=0;return 0;}
 }else{
 // Closed-loop predictions exactly match the encoder. Advance only when
 // the playback cursor crosses another source sample. In a 32-frame block
 // the predictor/scale byte is followed by 16 low-nibble-first data bytes.
 if(w->decoded<n+2)do{
  unsigned i=w->decoded++;
  if(!(i&31))w->forecast=&table_pl[*w->stream++];
  int code=(*w->stream>>((i&1)*4)&15)-8;
  w->stream+=i&1;
  const Forecast *f=w->forecast;
  int next=((w->b*f->p+w->a*f->q+32)>>6)+f->step*code;
  w->a=w->b;w->b=next;
 }while(w->decoded<n+2);
 int a=w->a,b=w->b;
 s=(a+(b-a)*(w->pos-n))*(1.f/32768);
 }
 if(w->bend||w->vib){
 if(w->bend&&(!w->vib||w->age<(unsigned)rate/8))w->speed+=w->bend*(w->goal-w->speed);

 if(w->vib&&w->age>(unsigned)rate/8){
  w->speed+=w->goal*w->vib*.00046f;
  if(w->speed>w->goal*1.004f||w->speed<w->goal*.996f)w->vib=-w->vib;
 }
 }
 w->lp+=(s-w->lp)*w->tone;
 w->env+=w->attack*(1.f-w->env);
 float wave=w->lp*w->env;
 if(w->period){
  wave=string_sample(w,wave);
  if(w->age>(unsigned)rate*(w->manual?3u:2u))fade(w,.99945f);
 }
 w->age++;w->pos+=w->speed;
 float value=w->gain*wave;
 w->gain*=w->damp;
 w->recent_out=value;
 return value;
}
// Two pickup paths into a shared non-linear stage on each channel.
// All state is transient. A validity horizon prevents replaying an earlier bank.
static __attribute__((noinline)) float rig(int i,float x,float drive,float tone,int hard){
 float *v=ampMem[i],*d=doubleMem[i];
 unsigned t=cursor;
 v[0]+=(i?.016f:.011f)*(x-v[0]);
 x-=v[0]*.96f;
 v[1]+=(i?.091f:.073f)*(x-v[1]);
 float edge=x-v[1];
 float a=x+edge*(hard?5.15f:i?3.55f:2.85f);
 d[t&1023]=a;
 unsigned k=(t+(i?16000u:0u))&65535u;
 float lag=(i?513.f:702.f)+(hard?.0031f:.0014f)*(float)(k<32768?k:65535-k);
 unsigned n=(unsigned)lag;
 float w=0;
 if(rigReady>n){
  w=d[(t-n)&1023];
  w+=(lag-n)*(d[(t-n-1)&1023]-w);
 }
 float heat=drive*(hard?(i?12.f:5.7f):(i?3.55f:2.1f));
 // Deterministic grain gated by the strings, no idle noise or sequencer RNG.
 unsigned noise=(t+i*7919u)*2654435769u;noise^=noise>>11;noise*=0x7845d23bu;
 float rasp=(int)noise*(1.f/2147483648.f);
 a+=rasp*(hard?(i?.255f:.13f):.017f)*(absf1(a)+absf1(w));
 float z=1.f+heat;
 float b=sat(z*(a+.24f*w))+(hard?.78f:bank==31?.52f:.19f)*sat(z*(w-.19f*a));
 v[2]+=(hard?.052f:.029f)*(b-v[2]);
 b-=v[2]*(hard?.82f:.49f);
 float y=b*(hard?2.56f:1.23f);
 if(y>1)y=1;
 if(y< -1)y=-1;
 y=y*(1.5f-.5f*y*y)*(hard?.226f:.21f);
 v[3]+=(i?.512f:.48f)*(y-v[3]);
 v[4]+=(i?.39f:.41f)*(v[3]-v[4]);
 v[5]+=.15f*(v[4]-v[5]);
 v[6]+=.045f*(v[5]-v[6]);
 float out=v[4]+(tone-.45f)*(v[4]-v[5])-.51f*(v[5]-v[6]);
 float f=i?.356f:.454f;
 v[7]=.76f*v[7]+f*(out-v[8]);
 v[8]+=f*v[7];
 return (out+.41f*v[7])*tone;
}
// Two preamps with different input filters, gain, and cabinet roll-off.
static float guitar(int i,float x,float drive,float tone,float push){
 if(rigBank)return rig(i,x,drive,tone,rigBank==31&&S[GROUP]!=2);
 ampHigh[i]+=(i?.014f:.011f)*(x-ampHigh[i]);
 x-=ampHigh[i]*.92f;
 // Two-stage cabinet. Drive primarily on the rhythm side: the lead
 // can articulate hammer-ons over a crunch chord without clipping with it.
 float dirt=styles[bank].power?drive*(i?.148f:.033f):drive*.034f;
 if(push!=6.9f)dirt=drive*(i?.32f:.18f);
 if(dirt>1)dirt=1;
 x*=1.f+.23f*drive;
 float y=x/(1.f+drive*absf1(x)*.70f);
 if(dirt>0){
  float h=x*push;
  float fuzz=(push==6.9f?.376f:.22f)*h/(1.f+absf1(h));
  y+=dirt*(fuzz-y);
 }
 // The rhythm cabinet is darker. Reduce the lower-mid buildup from
 // stacked strings. A broad presence peak keeps the pick above it.
 ampLow[i]+=(i?.39f:.46f)*(tone*y-ampLow[i]);
 body[i]+=.133f*(ampLow[i]-body[i]);
 lowmid[i]+=.040f*(body[i]-lowmid[i]);
 float x0=ampLow[i]+(ampLow[i]-body[i])*(tone-.25f+.41f*dirt)-.28f*(body[i]-lowmid[i]);
 float band=.80f*cab1[i]+(i?.293f:.368f)*(x0-cab2[i]);
 cab1[i]=band;
 cab2[i]+=(i?.293f:.368f)*band;
 return x0+(i?.17f:.33f)*band;
}
// Three decorrelated allpass stages spread the tail over many quiet
// reflections. No vibrato on the dry path, and no pitch LFO on the room.
static inline __attribute__((always_inline)) float diffuse(int c,float in){
 static const unsigned short delay[2][3]={{127,233,401},{151,211,463}};
 #pragma clang loop unroll(full)
 for(int j=0;j<3;j++){
  float *d=allpass[c][j];
  float delayed=d[(cursor-delay[c][j])&511];
  float t=delayed-.62f*in;
  d[cursor&511]=in+.62f*t;
  in=t;
 }
 late_lp[c]+=.41f*(in-late_lp[c]);
 return late_lp[c];
}
static void faders(float *target){
 for(int c=0;c<8;c++){
  int bit=1<<c;
  target[c]=((muted&bit)||(solo&&!(solo&bit)))?0:lev[c]*.01f;
 }
}
static __attribute__((noinline)) float part_fx(int j,float sample){
 // The muted effect path is bit-transparent. It costs no division per
 // sample on the compact engine and cannot accumulate subnormal filter tails.
 if(!S[DEPTH_PL+j]&&!S[DIRT_PL+j]&&!S[DARK_PL+j]&&
    lfo_depth[j]+colour[j]+crunch[j]<.00001f){
  lfo_depth[j]=colour[j]=crunch[j]=0;fx_lp[j]=sample;
  return sample;
 }
 // Smooth knob changes. The amplitude LFO never modulates pitch.
 float phase=phase_pl[j]+(.2f+.08f*S[RATE_PL+j])/rate;
 phase_pl[j]=phase>=1.f?phase-1.f:phase;
 lfo_depth[j]+=.002f*(.01f*S[DEPTH_PL+j]-lfo_depth[j]);
 crunch[j]+=.002f*(.01f*S[DIRT_PL+j]-crunch[j]);
 colour[j]+=.002f*(.01f*S[DARK_PL+j]-colour[j]);
 float gr=crunch[j],tone=1.f-.85f*colour[j];
 if(gr>.00001f)sample+=gr*(.70f*sat(sample*6.f)-sample);
 fx_lp[j]+=tone*tone*(sample-fx_lp[j]);
 if(colour[j]>.00001f)sample=fx_lp[j];
 return sample*(1.f-lfo_depth[j]*(1.f-absf1(phase_pl[j]*2.f-1.f)));
}
// Reuse the sequencer's fractional clock, including swing and residual.
static __attribute__((minsize,noinline)) void transport_tick(void){
 int t;
 if(pre>0){
  int n=count();
  --pre;t=n-pre;
  if(t<0)t+=n;
 }else{
  if(pre<0&&(step<0||step+1==count())){
   prepare_take();pre=beat=0;recording=1;
  }
  tick();t=step;
 }
 clock_s+=duration(t);
 int enabled=pre>0||click_mode==CLICK_ALL||(recording&&click_mode==CLICK_REC);
 if(!enabled||!active||pl_live_on)return;
 // 7/8 = 3+2+2 eighths, 6/8 = 3+3. Other metres use quarters.
 int n=count(),p=pulses(n);
 int mask=n==14?0x441:p==2?0x41:0x1111;
 if((mask>>t)&1){
  if(pre&&t)beat--;
  if(pre&&!t&&pre==n)beat=p;
  click_left=384;
  click_level=t?.105f:.19f;
 }
}
void pl_render(float *lr,int frames){
 float target[8];faders(target);
 // Hold control-rate quantities for one uninterrupted run. Refresh on
 // every event boundary, including a bank/section change inside a block.
 Voice *playing[VOICES]; int nplay=0,fxmask=0,bleed=0;
 float grit=0,push=6.9f,drive=0,tone=0,wet=0,swell=0,pan[8],drum_gain=0,bright=0;
 int power=0;
 time_s=(time_s+frames)&0x3fffffff;
 for(int i=0;i<frames;i++){
  if(!i||(active&&clock_s<=0)){
   if(active&&clock_s<=0){transport_tick();faders(target);}
   nplay=fxmask=bleed=0;
   for(int j=0;j<VOICES;j++)if(v[j].gain>.00079f)playing[nplay++]=v+j;
   int base=PAN+section();
   for(int j=0;j<8;j++){
    pan[j]=S[base+j]-50;
    if(residue[j])bleed=1;
    if(S[DEPTH_PL+j]||S[DIRT_PL+j]||S[DARK_PL+j]||
       lfo_depth[j]+colour[j]+crunch[j]>=.00001f)fxmask|=1<<j;
    else lfo_depth[j]=colour[j]=crunch[j]=0;
   }
   drum_gain=bpm>140?1.065f:1.08f;power=styles[bank].power;bright=.45f+S[TONE]*.004f;
  static const float trims[]={1.047f,.768f,.88f,.692f,.799f,1.165f,.81f,.799f,.9f,.88f,.871f,.776f,1.25f,.965f,.99f,.797f,
.79f,.92f,.87f,.74f,.91f,.83f,.86f,.89f,.86f,.81f,.8f,.97f,.86f,.77f,.82f,.78f
};
  int movement=lap%32;
  swell=trims[bank]*(bank==5?.81f+.008f*(movement<28?movement:7*(32-movement))+.025f*(bar%4):1.f);
  drive=.11f+S[DRIVE]*.040f+(bank==5?(movement<28?movement:7*(32-movement))*.058f:bank==4&&bar>=4?2.f:0);
  tone=.86f+.0024f*S[TONE],wet=.0082f*S[SPACE];
  // Room and edge are phrasing offsets, leaving the saved controls and Live untouched.
  grit=0;push=6.9f;
  int use=((bank==24||bank==31)&&!pl_live_on)?bank:0;
  if(rigBank!=use){
   rigBank=use;rigReady=0;
   for(int c=0;c<2;c++){
    for(int k=0;k<9;k++)ampMem[c][k]=0;
    ampHigh[c]=ampLow[c]=body[c]=lowmid[c]=cab1[c]=cab2[c]=0;
   }
  }
  if(bank>=16&&!pl_live_on){
   const Color *c=color();
   wet=(S[SPACE]*.00114f)*(1+c->air);
   // Push one cabinet harder while preserving custom pan positions. All changes
   // happen on a control boundary. The user still owns each fader.
   const Band *p=player();
   drive=S[DRIVE]*.0062f*c->gain;
   push=8.f+drive*p->amp*.24f;
   bright=.265f+.0048f*S[TONE];
   drum_gain*=p->kit*.0135f;
   tone=.735f+.0035f*S[TONE];
   if(c->air>=10){bright=.41f;drum_gain*=.87f;}
   // Bass edge follows the arrangement. Pan and manual lane data stay intact.
   grit=.0028f*c->gain*p->amp;
   if(bank==31){
    if(bar>=4){wet+=.006f*S[SPACE];target[0]*=1.12f;}
    else if(S[GROUP]==2){drive*=.35f;wet*=2.2f;}
    if(S[GROUP]==2){target[1]*=.71f;target[0]*=1.3f;wet*=2.f;}
    else if(S[GROUP]==1&&bar>=4)drive*=.70f;
    push*=1.19f;
   }
   if(bank==30){
    if(S[GROUP]==2&&bar>=4)drive*=5.f;
    if(S[GROUP]>=2){wet*=1.23f;bright=.245f;target[0]*=.78f;}
    push*=1.28f;
   }
   if(bank==24){wet*=2.7f;if(S[GROUP]==0&&bar<4)drive*=.26f;}
   if(bank==18&&S[GROUP]==1&&bar<4){target[1]*=.33f;target[0]*=.38f;drum_gain*=1.15f;}
   if(bank==21)target[7]*=1.42f;
   if(bank==27)target[4]*=.78f;
   if(bank==30&&S[GROUP]>=2)target[4]*=1.33f;
   target[0]*=p->lead*.008f;
   target[1]*=p->rhythm*.009f;
   target[2]*=p->bass*.0102f;
   if(bar<4&&c->air>7)swell*=.81f;
  }
  }
  if(active){
   clock_s-=1;
   // Arm before the next input block, even if it starts exactly on the one.
   if(pre==1&&clock_s<=0){
    pre=beat=0;recording=1;
   }
  }
  float x[8]={0};
  if(bleed)for(int j=0;j<8;j++){
   x[j]=residue[j];
   residue[j]=absf1(x[j])>.000001f?x[j]*.977f:0;
  }
  for(int j=0;j<nplay;j++){Voice *w=playing[j];x[w->ch]+=channel_sample(w);}
  #pragma clang loop unroll(full)
  for(int j=0;j<8;j++){
   mix[j]+=.003f*(target[j]-mix[j]);
   if(fxmask&(1<<j))x[j]=part_fx(j,x[j]);
   else fx_lp[j]=x[j];
   x[j]*=mix[j];x[j]*=swell;
  }
  float l=guitar(0,x[0],drive*.69f,tone,push),r=guitar(1,x[1],drive*1.18f,tone,push);
  if(rigBank&&rigReady<1024)rigReady++;
  lowbass+=.055f*(x[2]-lowbass);
  // Keep bass transients, but leave the upper midrange to the fretted notes.
  float mid=1.22f*sat(.52f*x[2]+.63f*lowbass);
  if(grit>0)mid+=.24f*sat(grit*(x[2]-.55f*lowbass));
  float drum=x[3]*drum_gain,brush=x[5]*.81f;
  if(power){l*=1.14f;r*=.85f;}
  float g0=l*.80f+r*.625f+.72f*x[4]+.68f*x[6]+.67f*x[7];
  float side=.012f*(l*pan[0]+r*pan[1]+x[4]*pan[4]+x[6]*pan[6]+x[7]*pan[7]);
  float spread=.02f*(mid*pan[2]+drum*pan[3]+brush*pan[5]);
  float pair[2];
  #pragma clang loop unroll(full)
  for(int c=0;c<2;c++){
   float center=mid+drum+brush+(c?spread:-spread);
   float g=g0+(c?side:-side);
   cur[c]+=(g-cur[c])*bright;
   float first=early[c][(cursor-(c?989:671))&4095];
   float reflection=early[1-c][(cursor-(c?1789:2297))&4095];
   float tail=ring[c][(cursor-(c?3671:4903))&16383];
   float air=ring[1-c][(cursor-(c?6317:7481))&16383];
   early[c][cursor&4095]=cur[c]+.59f*drum+.19f*first-.14f*reflection;
   float room=diffuse(c,.68f*first+.38f*reflection+.47f*air+(c?.37f:-.37f)*tail);
   ring[c][cursor&16383]=room;
   float out=cur[c]+center+wet*(.39f*first+.32f*reflection+.94f*room+.32f*air);
   hip[c]+=.0021f*(out-hip[c]);out-=hip[c];
   bus[c]+=(out-bus[c])*.89f;
   pair[c]=bus[c];
  }
  // Dry, centred monitor click. No voice, delay, RNG, MIDI or song event.
  // Twelve cycles at 44.1 kHz, with a short linear decay.
  float click=0;
  if(click_left){
   int k=--click_left;
   click=click_level*k*(absf1((float)((k+9)&31)-16.f)-8.f)*(1.f/3072.f);
  }
  // Linked envelope and a continuous soft knee. Leave space for transients.
  float peak=absf1(pair[0]);if(absf1(pair[1])>peak)peak=absf1(pair[1]);
  detector+=(peak-detector)*(peak>detector?.0052f:.00019f);
  float gain=1.18f/(1.f+1.28f*(detector>.215f?detector-.215f:0));
  #pragma clang loop unroll(full)
  for(int c=0;c<2;c++){
   float a=pair[c]*gain+click,ex=absf1(a)-.66f;
   if(ex>0)a=(a>0?1:-1)*(.66f+ex/(1.f+ex*3.4f));
   lr[2*i+c]=a;
  }
  cursor++;
 }
 if(relief>0)relief-=frames;
 if(urgent_pl>0)urgent_pl-=frames;
}

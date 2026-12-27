// SPDX-License-Identifier: GPL-3.0-only
// Compare Project Reset configuration only. No audio, no event loop, no file output.
#include "engine.c"
static unsigned char reference[SIZE_PL];
unsigned char *input(void){return reference;}
int check(int slot){
 if((unsigned)slot>=32)return -1;
 factory(slot);
 for(int i=0;i<SIZE_PL;i++)if(S[i]!=reference[i])return 1+i;
 return 0;
}

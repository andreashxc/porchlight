// SPDX-License-Identifier: MIT
// Per-band pick weight, rhythm weight, low end, kit, preamp, gate and second neck.
// This is a performance profile, not part of a song slot. First 16 bypass.
typedef struct {unsigned char lead,rhythm,bass,kit,amp,stop,neck;} Band;
static const Band players[]={
 {59,97,80,95,46,4,0},   // Washington
 {62,91,98,88,52,1,0},    // Annapolis
 {51,83,96,79,66,13,2},   // Arlington
 {73,90,80,90,53,5,2},    // El Paso
 {68,72,75,82,18,0,1},    // Lawrence
 {49,75,80,81,57,6,2},    // Omaha
 {68,78,86,81,29,1,1},    // Mesa
 {85,87,78,85,12,0,1},    // Yardley
 {68,83,63,67,41,1,1},   // Philadelphia
 {80,92,84,99,46,2,2},   // Lehigh Valley
 {69,95,76,86,58,1,0},    // Worcester
 {60,65,76,66,38,0,1},    // St Louis
 {67,86,87,87,36,1,1},    // Scranton
 {61,103,97,104,55,7,0},  // Torrance
 {65,96,66,96,88,3,0},   // Kingston
 {66,103,77,108,89,4,3},   // Baltimore
};
static const Band *player(void){return players+(bank&15);}
// Per arrangement: edge, ambience, bass motion (packed diatonic offsets),
// cymbal pulse (one bit per eighth). See music/colors.txt.
typedef struct {unsigned char gain,air,bass,hat;} Color;
#include "paint.h"
static const Color *color(void){return paints+(bank&15)*4+S[GROUP];}

// Independent keyboard phrases. Zero keeps the original performance.
static int quartet(void){return bank==18?1:bank==24?2:bank==30?3:bank==31?4:0;}

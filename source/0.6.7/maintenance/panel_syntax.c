/* SPDX-License-Identifier: GPL-3.0-only
 * Syntax probe. Uses pinned plat.h and the app's definitions with declarations
 * for canvas calls. No executable, board I/O, audio, drawing or font engine. */
#include <stdint.h>
#include <string.h>
#include "plat.h"
#include "app.h"
extern uint16_t cv_px[];
extern uint32_t cv_w,cv_h;
extern uint16_t swap16(uint32_t);
extern void cv_begin(uint32_t,uint32_t,uint16_t);
extern void cv_blit(uint32_t,uint32_t);
extern void cv_pset(int32_t,int32_t,uint16_t);
extern void cv_rect(int32_t,int32_t,int32_t,int32_t,uint16_t);
extern void cv_line(int32_t,int32_t,int32_t,int32_t,uint16_t);
struct probe_font;
extern const struct probe_font FONT_XS,FONT_B;
extern int32_t cv_text(int32_t,int32_t,const struct probe_font *,const char *,uint16_t);
#define C_WHITE 65535u
#define RGB(r,g,b) ((uint16_t)((((r)>>3)<<11)|(((g)>>2)<<5)|((b)>>3)))
#include "app.c"

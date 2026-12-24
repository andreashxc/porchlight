"""Render the nine LCD backgrounds with the RGB565 shade in firmware/night.h. No music or audio."""
from pathlib import Path
from struct import pack,unpack
from hashlib import sha256
import sys

def render(app):
    lines=(app/'firmware/night_data.h').read_text().split('night_styles[]={',1)[1].split('};',1)[0]
    palettes=[list(map(int,s.strip().rstrip(',').strip('{}').split(','))) for s in lines.splitlines() if s.strip()]
    out=bytearray()
    for pos,city in enumerate((20,22,23,25,26,27,28,29,24),17):
        raw,=(app/'artwork/raw').glob(str(pos)+'-*.rgb565')
        b=palettes[city][5]
        for i,a in enumerate(unpack('<19200H',raw.read_bytes())):
            y,x=divmod(i,240)
            fade=0 if y<54 else ((y-54)*16+12)//25
            p=(13*(164-x)+82)//164 if x<164 else 0
            p+=((16-p)*fade+8)//16
            rb=((a&0xf81f)*(16-p)+(b&0xf81f)*p+0x4008)>>4
            g=((a&0x7e0)*(16-p)+(b&0x7e0)*p+0x100)>>4
            out.extend(pack('<H',(rb&0xf81f)|(g&0x7e0)))
    return out

if __name__=='__main__':
    result=render(Path(sys.argv[1]))
    assert sha256(result).hexdigest()=='d33de5a1a41a33ca53591215acc7f5b5438396a25713a62c4f5db9e2aa803580'
    with open(sys.argv[2],'xb') as f:
        f.write(result)

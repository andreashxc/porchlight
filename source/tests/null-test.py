"""Isolate the DSP optimization from the arrangement, take selector and damping.
Run from source root with the 0.5.1 RC1 firmware/ directory as argument.
"""
import sys,tempfile,shutil,subprocess as sp,numpy as np,hashlib
from pathlib import Path as P
def render(root):
 with tempfile.TemporaryDirectory() as d:
  x=P(d,'runner')
  sp.run(['cc','-I',root,'-O2','-ffp-contract=off','tests/ring.c','-lm','-o',x],check=True)
  return np.frombuffer(sp.check_output([x]),'<f')
old=P(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as d:
 new=P(d)
 for f in old.iterdir():
  if f.suffix in ('.h','.c'):shutil.copyfile(f,new/f.name)
 for f in ['strings.h','mix.h']:shutil.copyfile(P('firmware',f),new/f)
 s=(new/'engine.c').read_text().replace('float period,bridge','unsigned tap_index;float frac_delay,period,bridge')
 (new/'engine.c').write_text(s)
 a,b=render(old),render(new)
 assert np.all(np.isfinite(a+b)) and np.max(abs(a))>.1
 print('Isolated mixer changes only. 12 styles, host stereo frames',len(a)//2)
 print('sha256',hashlib.sha256(a).hexdigest(),hashlib.sha256(b).hexdigest())
 print('absolute peak error',abs(a-b).max(),'error RMS',np.mean((a-b)**2)**.5)
 assert abs(a-b).max()<.00001

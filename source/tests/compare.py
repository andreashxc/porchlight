"""Run on raw 44.1k stereo float captures, before level matching or encoding."""
import numpy as np
from pathlib import Path as P
import sys
def db(y):return float(10*np.log10(np.mean(y*y)+1e-14))
for path in sys.argv[1:]:
 x=np.fromfile(P(path,'Twins.f32'),'<f').reshape(-1,2).mean(1)
 print(P(path).name,'centroid power-weighted Hz / RMS dBFS (25..145 ms since press), pre-press RMS (-25..0 ms, repeats only)')
 for n,on in [('G3',[6,17,28,39]),('D4',[66,77,88,99])]:
  hz=[];amp=[];pause=[]
  for f in on:
   t=f*1470
   y=x[t+1103:t+6395]
   amp.append(db(y))
   w=abs(np.fft.rfft(y*np.hanning(len(y))))**2
   hz.append(float(np.average(np.fft.rfftfreq(len(y),1/44100),weights=w)))
   if f!=on[0]:pause.append(db(x[t-1103:t]))
  print(n,'centroids',np.round(hz).astype(int).tolist(),'range Hz',round(np.ptp(hz)),'attack dB',np.round(amp,1).tolist(),'rest dB',np.round(pause,1).tolist(),'mean rest',round(float(np.mean(pause)),1))

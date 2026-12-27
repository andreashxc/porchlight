# SPDX-License-Identifier: GPL-3.0-only
# Read only the top-level sections of known, trusted builds.
def leb(d,i):
 a=shift=0
 while True:
  n=d[i];i+=1;a|=(n&127)<<shift
  if n<128:return a,i
  shift+=7
def sections(d):
 i=8
 while i<len(d):
  tag=d[i];s,i=leb(d,i+1);end=i+s
  if tag==0:
   n,i=leb(d,i);tag=d[i:i+n].decode();i+=n
  yield str(tag),d[i:end]
  i=end

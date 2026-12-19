from pathlib import Path
from hashlib import sha256
from sys import exit
root=Path(__file__).resolve().parent
def read(name,expected):
 b=(root/name).read_bytes()
 if sha256(b).hexdigest()!=expected: exit('Checksum mismatch '+name)
 print(name,len(b),expected)
 return b[1044:1044+0x93000]
old=read('rollback/porchlight-0.5.2-rc1.fwsc','5b3a70c156b673cd480fc4ed9039125ffae59c93260868436eb1a05615a254ae')
new=read('porchlight-0.5.3-rc1.fwsc','7331ede82cf3fe66ea1e7ccbefaf60d3d8d9be1d7e62209dfe6421b1ac5c610e')
if [i for i in range(0,len(new),4096) if new[i:i+4096]!=old[i:i+4096]]!=list(range(0x4000,0x8e000,4096)):exit('Unexpected sector differences')
print('138 application sectors, 0x04000–0x8DFFF. Offline only.')

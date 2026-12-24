# SPDX-License-Identifier: GPL-3.0-only
"""Read-only verification from web-source. No playback or device connection."""
import argparse, csv, hashlib, re, subprocess
from pathlib import Path
from wasmformat import sections

def require(test, what):
    if not test:
        raise SystemExit(f'Failed: {what}')

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def entries(path):
    return dict((name, sha) for sha, name in (ln.split('  ',1) for ln in path.read_text().splitlines()))

def tree(folder):
    return {str(p.relative_to(folder)):digest(p) for p in folder.rglob('*') if p.is_file()}

def executable(path):
    data=path.read_bytes()
    require(data[:8]==b'\0asm\1\0\0\0', path)
    return [(tag,body) for tag,body in sections(data) if tag.isdecimal()]

parser=argparse.ArgumentParser()
parser.add_argument('--dist',type=Path,help='optional complete reference directory')
parser.add_argument('--built',type=Path,help='optional build-source.sh output')
args=parser.parse_args()
client=Path('client')
sources=tree(client)
assets=entries(Path('ASSETS.sha256'))
require(not sources.keys() & assets.keys(),'overlapping inputs')
require([p for p in assets if p.endswith('.fwsc')]==['porchlight-0.6.7-lead2.fwsc'],'one firmware')
for file in sorted(sources):
    p=client/file
    text=p.read_text()
    require('\x00' not in text and not re.search('data:[^,]*;base64,',text),file)
    if p.suffix in ('.js','.mjs'):
        subprocess.run(['node','--check',p],check=True)
        require('display.wasm' not in text and 'band.wasm' not in text,file)
        for ref in re.findall(r"""(?:from\s*|import\s*|new URL\(\s*)['"](\.{1,2}/[^'"]+\.(?:js|mjs|wasm|bin))(?:\?[^'"]*)?['"]""",text):
            link=str((p.parent/ref).resolve().relative_to(client.resolve()))
            require(link in sources or link in assets,link)
for row in csv.DictReader(Path('WEB-OUTPUTS.tsv').read_text().splitlines(),delimiter='\t'):
    require(assets[row['path']]==row['sha256'],row['path'])
print(len(sources),'text files,',len(assets),'external dependencies, JS syntax and direct imports OK')
if args.dist:
    files=tree(args.dist)
    require(files=={**sources,**assets},'release tree differs from text or asset manifest')
    print(len(files),'reference files matched')
if args.built:
    for name,value in entries(Path('COMPAT.sha256')).items():
        require(digest(args.built/name)==value,name)
    if args.dist:
        require(executable(args.built/'local.wasm')==executable(args.dist/'connect/local.wasm'),'local.wasm standard sections')
        subprocess.run(['node','check-factory.mjs',args.built/'check.wasm',args.dist/'connect/factory.bin'],check=True)
    print('Rebuilt module checks passed')

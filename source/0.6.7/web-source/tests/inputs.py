# SPDX-License-Identifier: GPL-3.0-only
"""Verify the exact historical source inputs before compiling."""
import csv, hashlib
from pathlib import Path
inputs=list(csv.DictReader(Path('LOCAL-INPUTS.tsv').read_text().splitlines(),delimiter='\t'))
for row in inputs:
    name=row['input']
    path=Path('historical/virtual.c') if name=='virtual.c' else Path('..')/name
    if path.stat().st_size!=int(row['bytes']) or hashlib.sha256(path.read_bytes()).hexdigest()!=row['sha256']:
        raise SystemExit('Source differs: '+name)
print(len(inputs),'source inputs matched')

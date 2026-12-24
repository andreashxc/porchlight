// SPDX-License-Identifier: GPL-3.0-only
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [wasm,file]=process.argv.slice(2)
const m=new WebAssembly.Module(fs.readFileSync(wasm))
assert.deepEqual(WebAssembly.Module.exports(m).map(x=>x.name).sort(),['check','input','memory'])
const c=new WebAssembly.Instance(m,{}).exports, b=fs.readFileSync(file)
assert.equal(b.length,32*2224)
for(let j=0;j<32;j++){
 const v=b.subarray(j*2224,(j+1)*2224)
 new Uint8Array(c.memory.buffer,c.input(),2224).set(v)
 assert.equal(c.check(j),0,'slot '+j+' first mismatch (1-based)')
}
console.log('factory.bin matches 32 x 2224 bytes')

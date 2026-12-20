import tempfile,zipfile,sys,json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
import flipper_to_json as conv
sample="""Filetype: IR signals file
Version: 1
#
name: Power
type: parsed
protocol: NEC
address: 04 00 00 00
command: 08 00 00 00
#
name: Vol_up
type: parsed
protocol: NECext
address: 04 FB 00 00
command: 02 FD 00 00
#
name: Raw
type: raw
frequency: 38000
duty_cycle: 0.33
data: 9000 4500 560 560 560
#
name: Bad
type: parsed
protocol: Invalid
address: 04 00 00 00
command: 08 00 00 00
"""
script="""
const fs=require('fs'),assert=require('node:assert/strict');
global.IR=require('./web/ir.js');const arch=require('./web/archive.js');
const raw=new Uint8Array(fs.readFileSync(process.argv[1]));
const list=arch.list(raw);
assert.equal(list.length,2);
assert.equal(list[0].cat,'car');assert.equal(list[1].cat,'tv');
for(let entry of list){
  const found=IR.parse(entry.open());
  assert.equal(found.count,3);assert.equal(found.skipped,1);
  assert.deepEqual(found.keys.power,['NEC',4,8]);assert.deepEqual(found.keys.plus,['NECext',0xfb04,0xfd02])
}
const db=IR.group(JSON.parse(fs.readFileSync(process.argv[2])));
assert.equal(db.remotes.length,2);assert.equal(db.skipped,0);
assert.throws(()=>arch.list(raw.subarray(0,40)));
const corrupt=raw.slice();corrupt[30+corrupt[26]+22]^=255;
assert.throws(()=>arch.list(corrupt)[0].open());
console.log('PASS ZIP central directory, CRC, DEFLATE, stored members, Flipper, JSON');
"""
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'demo.zip'
    with zipfile.ZipFile(path,'w') as archive:
        archive.writestr('Flipper-IRDB-main/Car_Multimedia/Pioneer/Sample.ir',sample,zipfile.ZIP_DEFLATED)
        archive.writestr('Flipper-IRDB-main/TVs/LG/Another.ir',sample,zipfile.ZIP_STORED)
        archive.writestr('README.md','Ignore this')
    rows,stats=conv.convert(path)
    assert len(rows)==6 and stats=={'files':2,'skipped':2}
    assert rows[1]['address']==0xfb04 and rows[1]['command']==0xfd02
    assert len(conv.convert(path,'Car_Multimedia')[0])==3
    json_file=Path(tmp)/'devices.json'
    subprocess.run([sys.executable,'tools/flipper_to_json.py',str(path),'--output',str(json_file)],cwd=root,check=True)
    subprocess.run(['node','-e',script,str(path),str(json_file)],cwd=root,check=True)


'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=__dirname+'/..';
const source=['ir','archive','db','packed','bank'].map(f=>fs.readFileSync(root+'/web/'+f+'.js','utf8')).join('\n');
const {Bank,IR}=vm.runInNewContext(source+'\n;({Bank,IR});',{atob,TextDecoder,Uint8Array});
const report=require('../data/bank-report.json');
assert.equal(Bank.summary().cache,0);
assert.equal(Bank.summary().bank,report.counts.model_files);
assert.equal(new Set(Bank.remotes.map(d=>d.id)).size,Bank.remotes.length);
const counts={};let controls=0,commands=0,maxKeys=0,maxBytes=0;
for(let d of Bank.remotes){
 const keys=d.keys;
 assert.equal(Object.keys(keys).length,d.size,d.name);
 assert.equal(Bank.get(d.id),d);
 assert.ok(d.size>0);
 maxKeys=Math.max(d.size,maxKeys);
 let json=JSON.stringify({name:d.name,cat:d.cat,keys,format:'HMZ1'});
 maxBytes=Math.max(maxBytes,json.length);
 assert.ok(json.length<1500000);
 counts[d.cat]=(counts[d.cat]||0)+1;
 for(let [k,code] of Object.entries(keys)){
   assert.ok(k.length>0&&!k.includes('\0'));
   let {f,p}=IR.encode(code);
   assert.ok(f>=20000&&f<=60000&&p.length<=1500&&p.join(',').length<=16000);
   if(d.source)commands++;
   controls++
 }
 assert.ok(Bank.summary().cache<=6)
}
assert.equal(commands,report.counts.bank_commands);
assert.equal(report.counts.source_commands,commands+report.counts.invalid_commands+report.counts.duplicates_within_file);
assert.equal(controls,Bank.summary().commands);
assert.ok(Bank.remotes.find(d=>d.name==='Pioneer DEH 80PRS').keys.plus);
assert.equal(IR.encode(['RCA',15,84]).p.length,51);
assert.ok(Bank.remotes.some(d=>d.name.includes('Kenwood RC-406')&&d.cat==='car'));
console.log('PASS',Bank.summary(),counts,{maxKeys,maxBytes});

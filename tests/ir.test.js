'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const IR=require('../web/ir.js');
const data=JSON.parse(fs.readFileSync(__dirname+'/../app/src/main/assets/devices.json','utf8'));const {remotes:db,skipped}=IR.group(data);assert.equal(skipped,0);
const count={};let total=0;
assert.equal(new Set(db.map(x=>x.id)).size,db.length);
for(let d of db){
 count[d.cat]=1+(count[d.cat]||0);
 let backup=JSON.stringify({...d,format:'HMZ1'}),x=IR.parse(backup);
 assert.equal(x.count,Object.keys(d.keys).length);
 for(let [k,cmd] of Object.entries(d.keys)){
   total++;
   for(let t of [0,1]){
    let {f,p}=IR.encode(cmd,t);
    assert.ok(p.length>=3&&p.length<=1500&&p.reduce((a,b)=>a+b)<2e6);
    assert.ok(p.every(n=>n>0&&Number.isInteger(n)));
    assert.ok(f>=20000&&f<=60000);
    assert.deepEqual(IR.encode(x.keys[k],t),{f,p})
   }
 }
}
assert.deepEqual(IR.encode(['NEC',4,8]),IR.encode(['HEX',0x20df10ef]));
assert.deepEqual(IR.encode(['NECext',0xfb04,0xf708]),IR.encode(['HEX',0x20df10ef]));
assert.deepEqual(IR.encode(['SAMSUNG32',7,2]),IR.encode(['SAMSUNGHEX',0xe0e040bf]));
assert.deepEqual(IR.encode(db.find(o=>o.id==='pioneer').keys.plus),IR.encode(['HEX',0xb54a50af]));
assert.deepEqual(IR.encode(db.find(o=>o.id==='sony95').keys.plus),IR.encode(['SIRC15',132,18]));
for(let [n,a] of [[12,1],[15,132],[20,1100]]){
 let p=IR.encode([n===12?'SIRC':'SIRC'+n,a,21]).p;
 assert.equal(p.length,3*(2*n+2)-1);
 assert.equal(p.slice(0,n*2+2).reduce((a,b)=>a+b),45000)
}
assert.notDeepEqual(IR.encode(['RC5',1,5],1),IR.encode(['RC5',1,5],0));
assert.notDeepEqual(IR.encode(['RC6',1,5],1),IR.encode(['RC6',1,5],0));
assert.equal(IR.encode(['NEC42',66,4]).p.length,87);
const kas=IR.encode(['Kaseikyo',0x20028a,0x356]);
assert.deepEqual(kas.p.slice(2,-1).filter((_,i)=>i%2).map(x=>+(x>800)).join(''),
 [2,32,0x80,0x6a,0x35,0x80^0x6a^0x35].map(x=>x.toString(2).padStart(8,'0').split('').reverse().join('')).join(''));
const raw=IR.parse('name: Raw\nfrequency: 38000\ntype: raw\ndata: 912 502 440\n#\nname: P\ntype: parsed\nprotocol: NEC\naddress: 04 00 00 00\ncommand: 08 00 00 00\n#\nname: Skip\nprotocol: UNK\n');
assert.equal(raw.skipped,1);assert.equal(raw.count,2);assert.deepEqual(raw.keys.P,['NEC',4,8]);
assert.equal(IR.parse('key = 0000 006D 0002 0000 0155 00AA 0015 003F').count,1);
assert.deepEqual(IR.parse('کلید = 20DF10EF').keys['کلید'],['HEX',0x20df10ef]);
assert.equal(IR.parse('A=NEC 01 04\nA=NEC 02 05').count,2);
for(let bad of ['','word','bad=RC5 99 02','bad=NEC 03 100','bad=RAW 38000 1 -2 5','bad=RAW 8000 100 200 300','X=RAW 38000 900000 900000 3','bad=0000 006D 0002 0000 0155','not a code','{"format":"HMZ1","keys":{"K":["RAW",38000,[1,2,-1]]}}'])assert.throws(()=>IR.parse(bad));
console.log('PASS',count,db.length,'profiles',total,'commands');

assert.deepEqual(IR.encode(IR.classic('sony12',2704)),IR.encode(['SIRC',1,21]));
assert.deepEqual(IR.encode(IR.classic('samsung',3772793023)),IR.encode(['SAMSUNG32',7,2]));
assert.deepEqual(IR.encode(IR.classic('rc5',0x100c)),IR.encode(['RC5',0,12]));
assert.notDeepEqual(IR.encode(['RC5',0,12]),IR.encode(['RC5',0,16]));
assert.notDeepEqual(IR.encode(['RC6',0,12]),IR.encode(['RC6',0,16]));
assert.equal(IR.encode(IR.classic('sony20',0x1af00)).p.length,125);
assert.deepEqual(IR.encode(IR.classic('panasonic',0x40040100bcbd)).p.slice(0,6),[3456,1728,432,432,432,1296]);
assert.equal(IR.encode(IR.classic('sharp',0x41a2)).p.length,63);
assert.equal(IR.encode(IR.classic('denon',0x1828)).p.length,95);
assert.equal(IR.encode(IR.classic('mitsubishi',0xe240)).f,40000);
assert.throws(()=>IR.classic('unsupported',123));
console.log('PASS classic codes, carrier selection and biphase distinction');

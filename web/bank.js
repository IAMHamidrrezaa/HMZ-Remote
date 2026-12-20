'use strict';
// Catalog rows are searchable without inflating the IR signals.
// Only a selected map (or a remote used by the manual tester) is decoded.
const Bank=(()=>{
 const cache=new Map(),index=new Map(),decoder=new TextDecoder();
 function load(i){
   if(cache.has(i))return cache.get(i);
   const [length,packed]=PACKED_MAPS[i],raw=atob(packed),bytes=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
   const codes=JSON.parse(decoder.decode(Archive.inflate(bytes,length)));
   if(cache.size>=6)cache.delete(cache.keys().next().value);
   cache.set(i,codes);return codes
 }
 const list=PACKED_MODELS.map(([id,name,cat,kind,brand,source,size,map])=>{
    let d={id,name,cat,kind,brand,source,size,map,get keys(){return load(map)}};
    index.set(id,d);return d
 });
 const remotes=DATABASE.concat(list);
 for(let d of DATABASE){
   d.brand=d.name.split(' ')[0];d.kind='';d.size=Object.keys(d.keys).length;
   index.set(d.id,d)
 }
 function summary(){
   return {models:remotes.length,commands:remotes.reduce((n,r)=>n+r.size,0),bank:list.length,cache:cache.size}
 }
 return {remotes,summary,get:id=>index.get(id)}
})();

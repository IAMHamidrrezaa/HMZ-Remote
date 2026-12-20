'use strict';
// A size-limited ZIP reader. No archive member is written to the filesystem.
// Decode only the .ir file selected by the user. Handles stored and DEFLATE files.
const Archive=(()=>{
 function check(x){if(!x)throw Error('ساختار یا اندازهٔ فایل ZIP پشتیبانی نمی‌شود.')}
 function inflate(data,size){
   let pos=0,used=0,output=new Uint8Array(size);
   function read(n){
     check(pos+n<=8*data.length);
     let j=pos>>3,word=(data[j]|(data[j+1]<<8)|(data[j+2]<<16))>>>(pos&7);
     pos+=n;return word&((1<<n)-1)
   }
   function table(lens){
     let count=Array(16).fill(0),start=Array(16).fill(0),map=[];
     for(let l of lens){check(l>=0&&l<16);if(l)count[l]++}
     for(let i=1;i<=15;i++){
       start[i]=(start[i-1]+count[i-1])*2;check(start[i]+count[i]<=2**i);
       map[i]=new Map()
     }
     lens.forEach((v,k)=>{if(v)map[v].set(start[v]++,k)});
     return ()=>{
       let code=0;
       for(let n=1;n<=15;n++){
         code=2*code+read(1);
         if(map[n].has(code))return map[n].get(code)
       }
       check(false)
     }
   }
   function emit(v){check(used<size);output[used++]=v}
   let last=false,blocks=0;
   while(!last){
     check(++blocks<=8192);
     last=read(1);const kind=read(2);check(kind<3);
     if(!kind){
       pos=(pos+7)&~7;const n=read(16);check((n^read(16))===65535);
       for(let i=0;i<n;i++)emit(read(8));continue
     }
     let lit,dist;
     if(kind===1){
       lit=table(Array.from({length:288},(_,j)=>j<144?8:j<256?9:j<280?7:8));
       dist=table(Array(32).fill(5))
     }else{
       let l=read(5)+257,d=read(5)+1,c=read(4)+4,order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],ls=Array(19).fill(0);
       for(let i=0;i<c;i++)ls[order[i]]=read(3);
       let next=table(ls),lens=[];
       while(lens.length<l+d){
         let v=next();
         if(v<=15)lens.push(v);
         else{
           if(v===16)check(lens.length);
           let k=v===16?3+read(2):v===17?3+read(3):11+read(7);
           let x=v===16?lens[lens.length-1]:0;
           check(lens.length+k<=l+d);while(k--)lens.push(x)
         }
       }
       check(lens[256]);lit=table(lens.slice(0,l));dist=table(lens.slice(l))
     }
     for(;;){
       let v=lit();if(v===256)break;
       if(v<256){emit(v);continue}
       const index=v-257;check(index<29);
       const len=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258][index]+read(index===28?0:Math.max(0,(index>>2)-1));
       const d=dist();check(d<30);
       const shift=(d>>1)-1;
       let delta=d<4?d+1:1+((2+(d&1))<<shift)+read(shift);
       check(delta<=used);
       for(let i=0;i<len;i++)emit(output[used-delta])
     }
   }
   check(used===size);return output
 }
 const crc32=bytes=>{
   let x=-1;for(let b of bytes){x^=b;for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0)}
   return (~x)>>>0
 };
 function list(bytes){
   const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
   const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
   const decoder=new TextDecoder('utf-8');
   let end=bytes.length-22;
   for(;end>=Math.max(0,bytes.length-65557);end--)if(u32(end)===0x06054b50&&end+22+u16(end+20)===bytes.length)break;
   check(end>=0&&u32(end)===0x06054b50&&u32(end+4)===0);
   let count=u16(end+10),at=u32(end+16),entries=[];
   check(count<65535&&at+u32(end+12)<=end);
   for(let i=0;i<count;i++){
     check(at+46<=end&&u32(at)===0x02014b50);
     let len=u16(at+28),offset=u32(at+42),size=u32(at+24),packed=u32(at+20),mode=u16(at+10),checksum=u32(at+16);
     let name=decoder.decode(bytes.subarray(at+46,at+46+len));
     if(/\.ir$/i.test(name)&&!name.startsWith('__MACOSX/')&&!(u16(at+8)&1)&&size>0&&size<=512000&&packed<=1024000&&len<=1024&&(mode===8||mode===0)){
       const path=name.split('/'),model=path.pop().slice(0,-3).replace(/_/g,' '),brand=path.pop()||'';
       entries.push({
         name:(model.toLowerCase().includes(brand.toLowerCase())?model:brand+' '+model).slice(0,120),
         hint:name.slice(0,-3),cat:IR.category(path.join('/')+' '+brand+' '+model),
         open(){
            check(offset+30<=end&&u32(offset)===0x04034b50&&u16(offset+8)===mode);
            const from=offset+30+u16(offset+26)+u16(offset+28);
            check(from+packed<=end);let result=bytes.subarray(from,from+packed);
            if(mode===8)result=inflate(result,size);
            check(result.length===size&&crc32(result)===checksum);
            return decoder.decode(result)
         }
       })
     }
     at+=46+len+u16(at+30)+u16(at+32)
   }
   check(entries.length);return entries
 }
 return {list,inflate}
})();
if(typeof module!=='undefined')module.exports=Archive;


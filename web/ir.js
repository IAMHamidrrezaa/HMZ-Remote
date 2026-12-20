'use strict';
// Durations in microseconds, starting with a mark. Parsed Flipper fields
// are little-endian numeric values. Classic LIRC hexadecimal is MSB first.
const IR=(()=>{
 const fail=(m='کد یا طول داده معتبر نیست.')=>{throw new Error(m)};
 const check=(v,m)=>{if(!v)fail(m)};
 const bits=(a,n)=>Array.from({length:n},(_,i)=>(a>>>i)&1);
 const msb=(v,n)=>bits(v,n).reverse();
 const sum=p=>p.reduce((a,b)=>a+b,0);
 const pd=(head,b,m=560,z=560,o=1690)=>head.concat(...b.map(v=>[m,v?o:z]),m);
 function validate(f,p){
   check(Number.isInteger(f)&&f>=20000&&f<=60000,'فرکانس باید بین ۲۰ تا ۶۰ کیلوهرتز باشد.');
   check(Array.isArray(p)&&p.length>=3&&p.length<=1500&&p.every(n=>Number.isInteger(n)&&n>=1&&n<=1000000)&&sum(p)<=1700000,'زمان‌بندی پالس نامعتبر یا بیش از حد طولانی است.');
   return {f,p}
 }
 // Adjacent half-bits at the same level belong to a single pulse.
 function manchester(proto,a,c,t){
   let p=[], high=false;
   function add(h,n){if(high===h){if(p.length)p[p.length-1]+=n}else{p.push(n);high=h}}
   if(proto==='RC6'){
     add(true,2666);add(false,889);
     [1,0,0,0,t,...msb(a,8),...msb(c,8)].forEach((b,i)=>{const u=i===4?888:444;add(!!b,u);add(!b,u)})
   }else{
     [1,proto==='RC5X'||c>=64?0:1,t,...msb(a,5),...msb(c,6)].forEach(b=>{add(!b,889);add(!!b,889)})
   }
   if(!high)p.pop();
   return p
 }
 const limits={RCA:[15,255],NEC:[255,255],NECEXT:[65535,65535],NEC42:[8191,255],NEC42EXT:[67108863,65535],PIONEER:[255,255],SAMSUNG32:[255,255],SIRC:[31,127],SIRC15:[255,127],SIRC20:[8191,127],RC5:[31,127],RC5X:[31,127],RC6:[255,255],KASEIKYO:[67108863,1023],JVC:[255,255]};
 function encode(code,toggle=0){
   check(Array.isArray(code)&&typeof code[0]==='string');
   let [proto,a,c]=code, k=proto.toUpperCase(),f=38000,p;
   if(k==='RAW')return validate(a,c);
   if(c!==undefined){
     k=({SONY:'SIRC',SONY12:'SIRC',SONY15:'SIRC15',SONY20:'SIRC20',SAMSUNG:'SAMSUNG32',LG:'NEC'})[k]||k;
     if(k==='SHARP'||k==='DENON'){
       check(Number.isInteger(a)&&a>=0&&a<32&&Number.isInteger(c)&&c>=0&&c<=255);
       const n=parseInt(bits(a|(c<<5)|(k==='SHARP'?8192:0),15).join(''),2);
       return encode([k,n])
     }
   }
   if(k==='SHARP'||k==='DENON'){
     check(Number.isInteger(a)&&a>=0&&a<32768);
     const packet=n=>pd([],msb(n,15),260,780,1820);
     const first=packet(a),inv=packet(a^1023);
     return validate(f,k==='DENON'?[...first,45000,...inv,45000,...first]:[...first,45000,...inv])
   }
   if(k==='MITSUBISHI'||k==='MITSUBISHI33'){
     check(c===undefined&&Number.isInteger(a)&&a>=0&&a<65536);
     const diva=k==='MITSUBISHI',first=pd([],msb(a,16),300,diva?880:900,diva?1950:2100);
     return validate(diva?40000:33000,[...first,diva?21950:Math.max(28080,53580-sum(first)),...first])
   }
   if(k==='PANASONIC48'){
     check(Number.isSafeInteger(a)&&a>=0&&a<2**48);
     return validate(37000,pd([3456,1728],[...msb(Math.floor(a/2**32),16),...msb(a,32)],432,432,1296))
   }
   if(k==='SONY12'||k==='SONY20'){
     const n=k==='SONY12'?12:20;check(Number.isInteger(a)&&a>=0&&a<2**n);
     return sony(msb(a,n))
   }
   if(['HEX','SAMSUNGHEX','JVCHEX','SONY15'].includes(k)){
     const n=k==='JVCHEX'?16:k==='SONY15'?15:32;
     check(Number.isInteger(a)&&a>=0&&a<2**n);
     if(k==='SONY15')return sony(msb(a,15));
     p=k==='JVCHEX'?pd([8400,4200],msb(a,16),525,525,1575):pd(k==='SAMSUNGHEX'?[4500,4500]:[9000,4500],msb(a,32));
     return validate(f,p)
   }
   check(Object.prototype.hasOwnProperty.call(limits,k),'پروتکل پشتیبانی نمی‌شود.');
   check([a,c].every((v,i)=>Number.isInteger(v)&&v>=0&&v<=limits[k][i]),'آدرس یا فرمان خارج از محدوده است.');
   const b=(v,n=8)=>bits(v,n);
   switch(k){
    case 'RCA':p=pd([4000,4000],[...b(a,4),...b(c),...b(~a,4),...b(~c)],500,1000,2000);break;
    case 'NEC':p=pd([9000,4500],[...b(a),...b(~a),...b(c),...b(~c)]);break;
    case 'NECEXT':p=pd([9000,4500],[...b(a,16),...b(c,16)]);break;
    case 'NEC42':p=pd([9000,4500],[...b(a,13),...b(~a,13),...b(c),...b(~c)]);break;
    case 'NEC42EXT':p=pd([9000,4500],[...b(a,26),...b(c,16)]);break;
    case 'SAMSUNG32':p=pd([4500,4500],[...b(a),...b(a),...b(c),...b(~c)]);break;
    case 'JVC':p=pd([8400,4200],[...b(a),...b(c)],525,525,1575);break;
    case 'PIONEER': f=40000;p=pd([8500,4250],[...b(a),...b(~a),...b(c),...b(~c)],531,531,1593);break;
    case 'SIRC':case 'SIRC15':case 'SIRC20':return sony([...b(c,7),...b(a,k==='SIRC'?5:k==='SIRC15'?8:13)]);
    case 'RC5':case 'RC5X':case 'RC6': f=36000;p=manchester(k,a,c,toggle&1);break;
    case 'KASEIKYO':{
      const vendor=(a>>>8)&65535, parity=(vendor^(vendor>>>4)^(vendor>>>8)^(vendor>>>12))&15;
      const x=parity|(a&240),y=(a&15)|((c&15)<<4),z=(c>>>4)|((a>>>24)<<6);
      f=37000;p=pd([3456,1728],[...b(vendor,16),...b(x),...b(y),...b(z),...b(x^y^z)],432,432,1296);break
    }
   }
   return validate(f,p)
 }
 function sony(b){
   const p=[2400,600];for(let x of b)p.push(x?1200:600,600);
   p[p.length-1]+=45000-sum(p);
   return validate(40000,p.concat(p,p.slice(0,-1)))
 }
 function pronto(s){
   const w=s.trim().split(/\s+/);check(w.every(x=>/^[a-f0-9]{4}$/i.test(x)));
   const [mode,div,n,r,...vals]=w.map(x=>parseInt(x,16));
   check(mode===0&&div>0&&vals.length===(n+r)*2,'فقط Pronto با شروع 0000 و طول صحیح پذیرفته می‌شود.');
   const us=div*0.241246;
   const code=['RAW',Math.round(1e6/us),vals.slice(0,2*(n||r)).map(x=>Math.round(x*us))];encode(code);return code
 }
 const hex=x=>{check(/^(?:0x)?[a-f0-9]{1,8}$/i.test(x));return parseInt(x,16)};
 const le=x=>{let words=x.trim().split(/\s+/);check(words.length<=4&&words.every(w=>/^[0-9a-f]{2}$/i.test(w)));return hex(words.reverse().join(''))};
 function classic(protocol,code){
   let k=String(protocol).toUpperCase(),v=Number(code);
   check((typeof code==='number'||typeof code==='string'&&/^(0x[\da-f]+|\d+)$/i.test(code))&&Number.isSafeInteger(v)&&v>=0&&v<2**48);
   switch(k){
    case 'LG':case 'NEC':case 'NECEXT':case 'HEX':return ['HEX',v];
    case 'SAMSUNG':case 'SAMSUNG32':return ['SAMSUNGHEX',v];
    case 'SIRC':case 'SONY':case 'SONY12':return ['SONY12',v];
    case 'SIRC15':case 'SONY15':return ['SONY15',v];
    case 'SIRC20':case 'SONY20':return ['SONY20',v];
    case 'PANASONIC':case 'KASEIKYO':return ['PANASONIC48',v];
    case 'JVC':return ['JVCHEX',v];
    case 'MITSUBISHI':case 'MITSUBISHI33':case 'SHARP':case 'DENON':return [k,v];
    case 'RC5':case 'RC5X':check(v<16384);return [k,(v>>6)&31,(v&63)|((v&4096)===0&&v>=2048?64:0)];
    case 'RC6':check(v<2**20&&v<0x20000);return [k,(v>>8)&255,v&255];
    default:fail('پروتکل ناشناخته است.')
   }
 }
 function rowCode(o){
   let p=String(o.protocol||'').trim();
   if(p.toLowerCase()==='raw'||o.type==='raw')return ['RAW',Number(o.frequency),Array.isArray(o.data)?o.data:String(o.data).trim().split(/\s+/).map(Number)];
   if(o.address!=null&&o.command!=null){
     const n=x=>typeof x==='string'&&x.trim().includes(' ')?le(x):Number(x);
     return [p,n(o.address),n(o.command)]
   }
   return classic(p,o.code)
 }
 function category(type){
   const t=String(type||'').toLowerCase();
   if(/(^|\/)car[s_ ]|^car$|head_units|car multimedia|vehicle|stereo_car/.test(t))return 'car';
   if(/light|led|bulb|lamp|rgb/.test(t))return 'light';
   if(/((?:^|\/)tv|television|smart_tv|projector|video|set.top|streaming)/.test(t))return 'tv';
   if(/audio|stereo|receiver|speaker|sound|amplifier|music|^av$|radio/.test(t))return 'audio';
   return 'other'
 }
 function buttonName(n){
   let k=String(n||'').trim().slice(0,48);check(k);
   const names={volup:'plus',volumeup:'plus','vol+':'plus','volume+':'plus',voldn:'minus',voldown:'minus',volumedown:'minus','vol-':'minus','volume-':'minus',playpause:'toggle',previous:'prev',chup:'chup',chdown:'chdn',chdn:'chdn','ch+':'chup','ch-':'chdn',chnext:'chup',chprev:'chdn',input:'source',enter:'ok',brightnessup:'brighter',brightnessdown:'darker'};
   let v=k.toLowerCase().replace(/^key_/,'').replace(/[\s_]/g,'');
   if(Object.prototype.hasOwnProperty.call(names,v))return names[v];
   if(/^(power|plus|minus|mute|play|pause|stop|menu|up|down|right|left|ok|next|prev|back|exit|mode|source|on|off|red|green|blue|white|yellow|orange|purple|pink|cyan|brighter|darker|toggle)$/.test(v))return v;
   return k
 }
 function group(rows){
    check(Array.isArray(rows)&&rows.length>0&&rows.length<=250000);
    const units=new Map();let skipped=0;
    for(const row of rows){
      try{
        const code=rowCode(row);encode(code);
        const base=buttonName(row.label||row.name);
        let cat=category(row.type),name=String(row.model||row.brand||'Remote').slice(0,80).trim();
        const id=String(row.remote||cat+' '+String(row.brand||'')+' '+name);
        if(!units.has(id))units.set(id,{id,name,cat,keys:Object.create(null),size:0});
        const dev=units.get(id);check(dev.size<180);
        let k=base,i=1;
        while(dev.keys[k]&&JSON.stringify(dev.keys[k])!==JSON.stringify(code))k=base+' '+(++i);
        if(!dev.keys[k]){dev.keys[k]=code;dev.size++}
      }catch(e){skipped++}
    }
    const remotes=Array.from(units.values());
    check(remotes.length>0,'فرمان سازگاری در فایل وجود ندارد.');
    return {remotes,skipped}
 }

 function manual(s){
   s=s.trim();if(s.startsWith('0000 '))return pronto(s);
   if(/^(?:0x)?[0-9a-f]{6,8}$/i.test(s))return ['HEX',hex(s)];
   const [p,...v]=s.split(/[,\s]+/);let code;
   if(p.toLowerCase()==='raw')code=['RAW',Number(v[0]),v.slice(1).map(Number)];
   else if(v.length===1&&/^(?:0x)?[0-9a-f]{1,12}$/i.test(v[0]))code=classic(p,parseInt(v[0],16));
   else{check(v.length===2);code=[p,hex(v[0]),hex(v[1])]}
   encode(code);return code
 }
 function parse(s){
   check(typeof s==='string'&&s.length&&s.length<=(s.trimStart().startsWith('{')?1500000:512000),'داده خالی یا بزرگ‌تر از حد مجاز است.');
   s=s.trim();const keys=Object.create(null);let skipped=0,name='',cat='other';
   function put(n,v){n=String(n||'').trim().slice(0,160);check(n.length>0);encode(v);let k=n,i=1;while(keys[k])k=n+' '+(++i);keys[k]=v}
   if(s.startsWith('[')){
      let batch=group(JSON.parse(s));check(batch.remotes.length===1,'برای انتخاب از چند مدل، فایل JSON را باز کن.');
      let remote=batch.remotes[0];return {...remote,count:remote.size,skipped:batch.skipped}
   }
   if(s.startsWith('{')){
     let obj=JSON.parse(s);check(obj.format==='HMZ1'&&obj.keys&&typeof obj.keys==='object');
     name=String(obj.name||'').slice(0,50);if(['car','audio','light','tv','other'].includes(obj.cat))cat=obj.cat;
     for(let [k,v] of Object.entries(obj.keys))put(k,v)
   }else if(/^name:\s*/im.test(s)){
     for(let block of s.split(/^\s*name:\s*/im).slice(1)){
       try{let [n,...lines]=block.split(/\r?\n/),o=Object.create(null);
        for(let l of lines){let i=l.indexOf(':');if(i>0)o[l.slice(0,i).trim().toLowerCase()]=l.slice(i+1).trim()}
        if(o.type==='raw')put(buttonName(n),['RAW',Number(o.frequency),o.data.split(/\s+/).map(Number)]);
        else put(buttonName(n),[o.protocol,le(o.address),le(o.command)])
       }catch(e){skipped++}
     }
   }else{
     for(let l of s.split(/\r?\n/)){
       if(!l.trim()||l.trim().startsWith('#'))continue;
       let i=l.indexOf('=');check(i>0,'هر خط را به شکل «نام دکمه = کد» وارد کن.');
       put(l.slice(0,i),manual(l.slice(i+1)))
     }
   }
   let count=Object.keys(keys).length;
   check(count>0&&count<=(s.startsWith('{')?4096:180),'تعداد کلیدهای سازگار در فایل معتبر نیست.');
   return {keys,skipped,count,name,cat}
 }
 return {parse,encode,manual,classic,group,category}
})();
if(typeof module!=='undefined')module.exports=IR;

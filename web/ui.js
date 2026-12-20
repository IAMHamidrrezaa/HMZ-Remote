'use strict';
const $=s=>document.querySelector(s), fa=x=>String(x).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const escapeHTML=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const esc=escapeHTML, act=(a,x,c='')=>`<button data-a="${esc(a)}" class="${c}">${x}</button>`;
const labels={car:'ضبط خودرو',light:'روشنایی',audio:'سیستم صوتی',tv:'تلویزیون',phone:'صدای گوشی',other:'سایر',all:'همه'};
const shortLabels={car:'خودرو',light:'چراغ',audio:'صوتی',tv:'تلویزیون',phone:'هدفون',other:'سایر'};
const title={home:'خانه',clear:'پاک کردن',setup:'تنظیمات',guide:'راهنما',rewind:'عقب',forward:'جلو',record:'ضبط',sleep:'خواب',subtitle:'زیرنویس',zoom:'بزرگ‌نمایی',plus:'افزایش صدا',minus:'کاهش صدا',mute:'بی‌صدا',power:'پاور',att:'کاهش صدا',prev:'قبلی',next:'بعدی',toggle:'پخش / مکث',play:'پخش',pause:'مکث',stop:'توقف',up:'بالا',down:'پایین',left:'چپ',right:'راست',ok:'تأیید',source:'ورودی',radio:'رادیو',band:'باند رادیو',audio:'تنظیم صدا',eq:'اکولایزر',function:'تنظیمات',cd:'دیسک',sound:'صدا',discdo:'دیسک قبلی',discdn:'دیسک قبلی',discup:'دیسک بعدی',star:'✱',scan:'جستجو',off:'خاموش',on:'روشن',menu:'منو',list:'فهرست',mode:'حالت',display:'نمایش',repeat:'تکرار',random:'تصادفی',chup:'کانال بعدی',chdn:'کانال قبلی',channel:'کانال',h100:'+100',h200:'+200',sd:'USB / SD',dso:'DSO',af:'AF / TA',brighter:'نور بیشتر',darker:'نور کمتر',flash:'فلش',strobe:'چشمک',fade:'محو',smooth:'نرم',auto:'خودکار',quick:'سریع',slow:'آهسته',redplus:'قرمز +',redminus:'قرمز −',greenplus:'سبز +',greenminus:'سبز −',blueplus:'آبی +',blueminus:'آبی −',ctplus:'سردتر',ctminus:'گرم‌تر',memory:'حافظه',timer:'تایمر',rainbow:'رنگین‌کمان',tree:'جلوهٔ نور',speed:'سرعت',swing:'چرخش',tools:'ابزار',info:'اطلاعات',back:'بازگشت',exit:'خروج',red:'قرمز',green:'سبز',blue:'آبی',white:'سفید',orange:'نارنجی',yellow:'زرد',pink:'صورتی',cyan:'فیروزه‌ای',purple:'بنفش',magenta:'ارغوانی',reddish:'قرمز روشن',deepblue:'آبی تیره',greenish:'سبز روشن',turquoise:'فیروزه‌ای',aqua:'آبی روشن',yellowish:'زرد روشن',warmwhite:'سفید گرم',coldwhite:'سفید سرد'};
const palette={red:'#ff515e',green:'#50dc86',blue:'#3982ff',white:'#f6f7ff',reddish:'#ff7049',greenish:'#9bea53',deepblue:'#5349fa',warmwhite2:'#ffb164',orange:'#ff982d',turquoise:'#35d9ac',purple:'#934afd',warmwhite:'#ffd494',yellowish:'#ffc443',cyan:'#24d2ee',magenta:'#d851f1',coldwhite:'#ceecff',yellow:'#fee159',aqua:'#69edfb',pink:'#ff66af',coldwhite2:'#a5ceff'};
const aliases={Xiaomi:'شیائومی شیاومی',TCL:'تی سی ال',Toshiba:'توشیبا',Aiwa:'آیوا ایوا',Daikin:'دایکین',Hisense:'هایسنس',Midea:'میدیا',Hitachi:'هیتاچی',Huawei:'هواوی',HisenseTV:'هایسنس',Lexus:'لکسوس',Volvo:'ولوو',Toyota:'تویوتا',Stinger:'استینگر',Dual:'دوآل',GPX:'جی پی ایکس',PowerAcoustik:'پاور آکوستیک',AstonMartin:'استون مارتین',YamahaAV:'یاماها',Onkyo:'اونکیو',Marantz:'مارانتز',Casio:'کاسیو',Epson:'اپسون',YamahaPro:'یاماها',BenQ:'بنکیو',Gree:'گری',Dyson:'دایسون',Bowers:'باورز',Creative:'کریتیو',Dell:'دل',Harman:'هارمن',Apple:'اپل',Sharp:'شارپ',Denon:'دنن دنون',Mitsubishi:'میتسوبیشی',Pioneer:'پایونیر پایونر پخش',Kenwood:'کنوود کن وود',Sony:'سونی',Alpine:'آلپاین',JVC:'جی وی سی',Clarion:'کلاریون',Samsung:'سامسونگ',LG:'ال جی',Edifier:'ادیفایر',Bose:'بوز',JBL:'جی بی ال',Yamaha:'یاماها',Microlab:'میکرولب میکرولب',Panasonic:'پاناسونیک',Logitech:'لاجیتک',Philips:'فیلیپس',RGB:'ال ای دی LED ریسه لامپ',Hoffen:'پنکه',MP3:'ام پی تری چینی فلش'};
const phone={id:'phone',cat:'phone',name:'پخش رسانه',keys:{plus:1,minus:-1,mute:101,prev:88,next:87,toggle:85,stop:86}};
const bridge=window.Handset;
let ready=false;
try{ready=!!bridge&&bridge.ready()}catch(e){}
const def={car:'pioneer',audio:'aud6',light:'led24',tv:'samsung',other:'fan',phone:'phone'};
let store={current:'pioneer',last:{},custom:[],fav:[],names:{}};
try{Object.assign(store,JSON.parse(localStorage.getItem('hmz-v1')||'{}'))}catch(e){}

let page='remote',filter='all',timer,query='',candidate=0,trial=[],toggleBit=0,highlight;
function toast(msg,ms=2300){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,ms)}
function save(){try{localStorage.setItem('hmz-v1',JSON.stringify(store));return true}catch(e){toast('فضای ذخیره‌سازی در دسترس نیست.');return false}}
function modal(t,body){$('#sheet').innerHTML=`<div class="title"><h2>${esc(t)}</h2>${act('dismiss',I('close'),'square')}</div>`+body;$('#overlay').hidden=false;document.body.classList.add('modal');$('#sheet').scrollTop=0}
function closeSheet(){$('#overlay').hidden=true;document.body.classList.remove('modal');$('#sheet').innerHTML=''}
function show(next='remote',cat='all'){
 closeSheet();page=next;filter=cat;query='';selectedBrand='';selectedKind='';resultPage=0;render();window.scrollTo(0,0)
}
function select(d){
 if(page==='catalog')lastTrialIds=matches.length>1&&(query||selectedBrand||selectedKind)?matches.filter(x=>x.cat===d.cat).map(x=>x.id):null;
 else if(!lastTrialIds||!lastTrialIds.includes(d.id))lastTrialIds=null;
 store.last[d.cat]=d.id;store.current=d.id;save();show()}
function display(d){return esc(store.names[d.id]||d.name)}
function label(k){
 if(Object.hasOwnProperty.call(title,k))return title[k];
 const dup=k.match(/^(.*?) (\d+)$/);
 if(dup&&Object.prototype.hasOwnProperty.call(title,dup[1]))return title[dup[1]]+' '+fa(dup[2]);
 let m=k.match(/^([a-z]+)(2+)$/);if(m&&Object.hasOwnProperty.call(title,m[1]))return title[m[1]]+' '+fa(m[2].length+1);
 return /^[a-z]+\d+$/i.test(k)?k.toUpperCase():k
}
function volume(){if(!bridge)return null;try{let n=bridge.audio(0);return n<0?null:n}catch(e){return null}}
function level(){let n=volume();return n==null?'صدای رسانه':fa(n)+'٪'}
function remote(d){
 const K=d.keys,allKeys=Object.keys(K),isPhone=d.cat==='phone',saved=store.fav.includes(d.id);
 const front=['power','on','off','plus','minus','vol','mute','toggle','play','pause','next','prev','source','menu','up','down','right','left','ok','back','brighter','darker','chup','chdn','mode','sound','radio','audio','stop','home',...Object.keys(palette),...'1234567890'];
 const active=allKeys.length>84?Array.from(new Set([...front.filter(k=>Object.prototype.hasOwnProperty.call(K,k)),...allKeys])).slice(0,48):allKeys;
 const used=new Set();
 const key=(k,mode='normal',extra='')=>{
   used.add(k);const icon=({audio:'audioeq',eq:'audioeq',sound:'audioeq',source:'switch',off:'power',on:'power',brighter:'plus',darker:'minus',att:'mute'})[k]||k;
   const name=esc(label(k)),hasIcon=Object.prototype.hasOwnProperty.call(paths,icon);
   return `<button class="key ${['power','off'].includes(k)?'power':''} ${extra}" data-k="${esc(k)}" aria-label="${name}">${hasIcon?I(icon,mode==='icon'?26:19,['prev','next','play','toggle'].includes(icon)):''}${mode==='icon'&&hasIcon?'':'<span dir="auto">'+name+'</span>'}</button>`
 };
 const group=(list,style='extras',mode='normal',prime='')=>{
   list=list.filter(k=>active.includes(k)&&!used.has(k));if(!list.length)return '';
   let cols=style==='extras'&&list.length===8?'style="grid-template-columns:repeat(4,minmax(0,1fr))"':list.length<3&&!['numbers','pad'].includes(style)?'style="grid-template-columns:repeat('+list.length+',1fr)"':'';
   return `<div class="keys ${style}" ${cols}>`+list.map(k=>key(k,mode,k===prime?'primary':'')).join('')+'</div>'
 };
 const rocker=(neg,pos,icon,caption)=>active.includes(neg)&&active.includes(pos)?`<div class="rocker">${key(neg,'icon')}<div class="mid">${I(icon,21)}<span id="level">${caption}</span></div>${key(pos,'icon')}</div>`:'';
 let freq=isPhone?'MEDIA':(IR.encode(K[active[0]]).f/1000).toFixed(1).replace('.0','')+' kHz';
 let html=Social.strip()+`<div class="categories">${Object.keys(shortLabels).map(c=>act('cat:'+c,I(c,22)+shortLabels[c],'cat '+(d.cat===c?'active':''))).join('')}</div>
 <div class="hero ${d.cat}">${art(d.cat)}<span class="protocol" dir="ltr">${freq}</span><button aria-label="ذخیره در علاقه‌مندی‌ها" class="fav ${saved?'on':''}" data-a="fav">${I('heart',21,saved)}</button>
 <div class="device between"><div><strong dir="auto">${display(d)}</strong><small>${esc(kindFor(d))} · ${grouping(allKeys.length)} کلید</small></div>${act(isPhone?'help':'models',I(isPhone?'info':'switch',16)+(isPhone?'راهنما':'تغییر مدل'),'pill')}</div></div>
 <div class="title"><h3>${isPhone?'هدفون و اسپیکر متصل':d.cat==='light'?'نور و رنگ':'کنترل دستگاه'}</h3>${isPhone?'':act('test','تست ریموت'+I('left',15),'plain')}</div>`;
 if(allKeys.length>24)html+=act('keySearch',I('search',17)+' جست‌وجو در '+grouping(allKeys.length)+' کلید','soft wide mb');
 if(isPhone)html+='<p>صدا و پخش خروجی فعلی گوشی را کنترل می‌کنی. هدفون یا اسپیکر را اول به گوشی وصل کن.</p>';
 if(d.cat==='light'){
   html+=group(['off','on','power'],'extras','normal','on')+rocker('darker','brighter','sun','شدت نور');
   let colors=Object.keys(palette).filter(k=>active.includes(k));
   if(colors.length)html+='<div class="keys palette">'+colors.map(k=>{used.add(k);return `<button data-k="${k}" class="color" aria-label="${esc(label(k))}" style="background:${palette[k]}"></button>`}).join('')+'</div>'
 }
 html+=rocker('minus','plus','vol',isPhone?level():'بلندی صدا');
 if(d.cat==='tv')html+=group(['mute','source','power']);
 let play=active.includes('toggle')?'toggle':active.includes('play')?'play':'pause';
 if(d.cat!=='tv')html+=group(['prev',play,'next'],'transport','icon',play);
 if(['left','right','up','down','ok'].every(k=>active.includes(k))){
   html+='<div class="keys pad">'+['up','left','ok','right','down'].map(k=>key(k,'icon',k==='ok'?'primary':'').replace('class="key','style="grid-area:'+k+'" class="key')).join('')+'</div>'
 }
 const order=['mute','att','radio','audio','source','power','off','mode','eq','band','sound','cd','function','pause','play','stop','up','down','chdn','chup','channel','menu','back'];
 const rest=Array.from(new Set([...order,...active])).filter(k=>active.includes(k)&&!used.has(k)&&!/^\d$/.test(k));
 html+=group(rest,'extras','normal',rest.length===1?'power':'');
 html+=group('1234567890'.split(''),'numbers');
 if(active.length<allKeys.length)html+=act('keySearch','نمایش همهٔ کلیدها','action wide mt');
 return html
}
function render(){
 $('#head').innerHTML=`<div class="brand">${logo}<div><b>HMZ</b> <span>Remote</span></div></div>`+act('help',I('wave',17)+(!bridge?'پیش‌نمایش':ready?'مادون‌قرمز فعال':'بدون فرستنده'), 'status '+(!bridge?'demo':ready?'':'warn'));
 $('#nav').innerHTML=[['remote','remote','ریموت'],['catalog','grid','دستگاه‌ها'],['saved','heart','ذخیره‌شده'],['custom','add','افزودن']].map(([a,i,l])=>act('go:'+a,I(i)+l,page===a?'active':'')).join('');
 if(page==='remote')$('#main').innerHTML=remote(curr());
 if(page==='catalog')catalog();
 if(page==='saved'){
 let list=store.fav.map(find).filter(Boolean);
 $('#main').innerHTML='<h1>ریموت‌های من</h1><p>برای دسترسی سریع، روی قلب کنار مدل بزن.</p>'+ (list.length?items(list):`<div class="empty"><div class="badge">${I('heart',28)}</div><h3>هنوز ریموتی ذخیره نکردی</h3>${act('go:catalog','انتخاب اولین ریموت','action mt')}</div>`)+
 (store.custom.length?'<h2 class="mt">ریموت‌های شخصی</h2>'+items(store.custom.filter(d=>!store.fav.includes(d.id))) :'');
 if(!store.custom.some(d=>!store.fav.includes(d.id))){let h=$('#main h2');if(h)h.remove()}
 }
 if(page==='custom')form()
}
let selectedKind='',selectedBrand='',resultPage=0,matches=[],lastTrialIds=null;
const viewCount=32;
const grouping=n=>fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'٬'));
const brandId=d=>norm(d.brand||d.name.split(' ')[0]);
const kindFor=d=>d.kind||labels[d.cat];
const keyCount=d=>d.size||Object.keys(d.keys).length;
const byName=new Map();
const allStatics=Bank.remotes.concat(phone);
const profiles=()=>store.custom.concat(allStatics);
const find=id=>id==='phone'?phone:Bank.get(id)||store.custom.find(d=>d.id===id);
const curr=()=>find(store.current)||DATABASE[0];
function norm(s){return String(s).toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[\s._·+,/،\u200c-]/g,'')}
const aliasIndex=new Map(Object.entries(aliases).map(([k,v])=>[norm(k),v]));
function brandAlias(d){return aliasIndex.get(brandId(d))||''}
function terms(d){
 if(!byName.has(d.id)){
   let extra=brandAlias(d);
   if(d.cat==='car')extra+=' خودرو ماشین ضبط پخش car stereo';
   if(d.cat==='light')extra+=' چراغ لامپ ال ای دی روشنایی LED ریسه';
   if(d.cat==='audio')extra+=' بلندگو باند آمپلی فایر صوتی صدا';
   if(d.cat==='phone')extra+=' هدفون هندزفری بلوتوث';
   if(d.kind==='پنکه')extra+=' fan';
   if(d.kind==='کولر و تهویه')extra+=' AC air conditioner اسپیلت اسپلیت';
   if(d.kind==='اسپیکر')extra+=' speaker';
   if(d.kind==='ساندبار')extra+=' soundbar';
   if(d.kind==='پروژکتور')extra+=' projector';
   byName.set(d.id,norm(d.name+' '+(d.brand||'')+' '+kindFor(d)+' '+labels[d.cat]+' '+extra))
 }
 return byName.get(d.id)+(store.names[d.id]?' '+norm(store.names[d.id]):'')
}
function items(list){
 const current=curr().id;
 return list.map(d=> `<div class="item ${d.id===current?'chosen':''}">${act('use:'+d.id,`<div class="badge">${I(d.cat)}</div><span class="detail"><b><bdi>${display(d)}</bdi></b><small>${esc(kindFor(d))} · ${grouping(keyCount(d))} کلید${d.source?'<em dir="ltr">'+esc(d.source.replace('_',' '))+'</em>':''}</small></span>`,'pick')}${act('edit:'+d.id,I('edit',18),'tool')}</div>`).join('')
}
function chips(){
 $('.filters').innerHTML=['all',...Object.keys(shortLabels)].map(k=>act('filter:'+k,k==='all'?'همه':shortLabels[k],'chip '+(k===filter?'active':''))).join('');
 const a=$('.chip.active');if(a)a.scrollIntoView({block:'nearest',inline:'nearest'})
}
function catalog(){
 const summary=Bank.summary();
 $('#main').innerHTML=`<div class="between"><h1>بانک ریموت</h1><span class="bankstat">${grouping(summary.models)} ریموت IR</span></div>
 <div class="search">${I('search',21)}<input id="query" placeholder="برند یا مدل، مثلاً پایونیر یا RC-406" autocomplete="off" value="${esc(query)}"><button id="emptyQ" data-a="emptyQ" aria-label="پاک کردن جستجو">${I('close',17)}</button></div>
 <div class="filters"></div><div class="between" id="facets"></div>
 <div id="results"></div>`;
 $('#query').oninput=e=>{query=e.target.value;resultPage=0;results()};chips();facets();results()
}
function facets(){
 let selected=selectedBrand&&profiles().find(d=>brandId(d)===selectedBrand);
 $('#facets').innerHTML=act('brands','<span dir="auto">'+(selected?esc(selected.brand||selected.name.split(' ')[0]):'همهٔ برندها')+'</span>'+I('down',16),selectedBrand?'picked':'')+act('kinds','<span>'+esc(selectedKind||'نوع دستگاه')+'</span>'+I('down',16),selectedKind?'picked':'')
}
function chooseFacet(isBrand){
 const opts=new Map();
 for(let d of profiles()){
   if(filter!=='all'&&d.cat!==filter)continue;
   if(isBrand&&selectedKind&&selectedKind!==kindFor(d))continue;
   if(!isBrand&&selectedBrand&&brandId(d)!==selectedBrand)continue;
   const id=isBrand?brandId(d):kindFor(d);
   if(!id)continue;
   if(!opts.has(id))opts.set(id,{text:isBrand?(d.brand||d.name.split(' ')[0]):kindFor(d),extra:isBrand?brandAlias(d):'',count:0});
   opts.get(id).count++
 }
 const sorted=Array.from(opts.entries()).sort((a,b)=>b[1].count-a[1].count||a[1].text.localeCompare(b[1].text));
 const placeholder=isBrand?'نام برند':'نوع دستگاه';
 modal(isBrand?'انتخاب برند':'انتخاب نوع دستگاه',`<div class="search">${I('search',19)}<input id="fq" placeholder="${placeholder}"></div><div id="choices"></div>`);
 const box=$('#choices');
 function update(){
    const t=norm($('#fq').value);
    const options=sorted.filter(([id,d])=>!t||norm(d.text+' '+d.extra).includes(t));
    box.innerHTML='<button data-id="-1" class="plain wide">'+(isBrand?'همهٔ برندها':'همهٔ انواع')+'</button>';
    let count=0;
    function next(){
      const fragment=document.createDocumentFragment();
      for(let [id,d] of options.slice(count,count+45)){
         const el=document.createElement('button');el.className='item between';el.dataset.id=String(count++);
         el.innerHTML='<span dir="auto">'+esc(d.text)+'</span><small>'+grouping(d.count)+'</small>';
         fragment.append(el)
      }
      box.append(fragment);
      if(count<options.length){
         const more=document.createElement('button');more.className='plain wide';more.textContent='نمایش بیشتر';
         more.onclick=()=>{more.remove();next()};box.append(more)
      }
    }
    next();
    if(!options.length)box.insertAdjacentHTML('beforeend','<p>موردی پیدا نشد.</p>');
    box.onclick=e=>{
      let b=e.target.closest('button[data-id]');if(!b)return;
      const v=+b.dataset.id<0?'':options[+b.dataset.id][0];
      if(isBrand)selectedBrand=v;else selectedKind=v;
      resultPage=0;closeSheet();facets();results()
    }
 }
 $('#fq').oninput=update;update()
}
function results(){
 const q=query.trim().split(/\s+/).map(norm).filter(Boolean);
 $('#emptyQ').hidden=!query;
 matches=profiles().filter(d=>{
  if(filter!=='all'&&d.cat!==filter)return false;
  if(selectedBrand&&selectedBrand!==brandId(d)||selectedKind&&selectedKind!==kindFor(d))return false;
  if(!q.length)return true;
  const text=terms(d);return q.every(t=>text.includes(t))
 });
 if(q.length){
   // Put exact model names before partial matches. Preserve catalog order otherwise.
   const exact=norm(query);
   const rank=d=>norm(d.name)===exact?0:norm(d.name).includes(exact)?1:2;
   matches=matches.map(d=>[rank(d),d]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 }
 const pageCount=Math.ceil(matches.length/viewCount);
 resultPage=Math.max(0,Math.min(resultPage,pageCount-1));
 const clear=filter!=='all'||selectedKind||selectedBrand||q.length;
 let top=`<div class="title"><small>${grouping(matches.length)} مورد${matches.includes(phone)?" با صدای گوشی":""}${pageCount>1?' · صفحهٔ '+grouping(resultPage+1)+' از '+grouping(pageCount):''}</small>${clear?act('resetFilters','حذف فیلترها','plain'):act('go:custom',I('add',17)+' افزودن کد','plain')}</div>`;
 if(filter==='car')top+='<p>مدل ضبط یا ریموت را جستجو کن. برند خودرو به‌تنهایی کافی نیست.</p>';
 $('#results').innerHTML=top+(matches.length?items(matches.slice(resultPage*viewCount,(resultPage+1)*viewCount)):'<div class="empty"><p>مدلی پیدا نشد. نام کوتاه‌تر یا دستهٔ «همه» را امتحان کن.</p>'+act('go:custom','افزودن ریموت شخصی','action mt')+'</div>')+
  (pageCount>1?`<div class="between paging">${resultPage>0?act('pgprev',I('right',18)+' قبلی','soft'):''}<span>${grouping(resultPage+1)} / ${grouping(pageCount)}</span>${resultPage+1<pageCount?act('pgnext','بعدی '+I('left',18),'soft'):''}</div>`:'')
}
function keySearch(){
 const d=curr(),list=Object.keys(d.keys);
 modal('همهٔ کلیدها',`<div class="search">${I('search',19)}<input id="keyQuery" placeholder="نام یا شمارهٔ کلید"></div><small id="foundCount"></small><div class="keys extras" id="foundKeys"></div>${act('morekeys','نمایش بیشتر','plain wide')}`);
 let all=[],n=0;
 function add(){
    const rows=all.slice(n,n+54);
    $('#foundKeys').insertAdjacentHTML('beforeend',rows.map(k=>`<button class="key" data-k="${esc(k)}"><span dir="auto">${esc(label(k))}</span></button>`).join(''));
    n+=rows.length;$('#sheet [data-a=morekeys]').hidden=n>=all.length
 }
 function update(){
    const q=norm($('#keyQuery').value);
    all=list.filter(k=>norm(k+' '+label(k)).includes(q));
    $('#foundCount').textContent=grouping(all.length)+' کلید';$('#foundKeys').innerHTML='';n=0;add()
 }
 $('#keyQuery').oninput=update;$('#sheet [data-a=morekeys]').onclick=add;update()
}

let libraryEntries=[],loading=false;
const FILE_LIMIT=96*1024*1024;
function fileError(e){
 const msg=e&&e.message&&!/SyntaxError|Unexpected|undefined|JSON/i.test(e.message)?e.message:'فایل خوانده نشد. قالب و اندازه را بررسی کن.';
 if($('#msg'))$('#msg').textContent=msg;else toast(msg)
}
async function importPicked(){
 if(!bridge||loading)return;
 loading=true;
 try{
   let chunks=[],size=0;
   while(true){
     if(page!=='custom')return;
     const chunk=bridge.readBlock();
     if(chunk==='!')throw Error('خواندن فایل ممکن نشد.');
     if(!chunk)break;
     const text=atob(chunk),bytes=new Uint8Array(text.length);
     size+=bytes.length;if(size>FILE_LIMIT)throw Error('فایل باید کوچک‌تر از ۹۶ مگابایت باشد.');
     for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
     chunks.push(bytes);
     if(chunks.length%8===0){
        $('#msg').textContent='در حال خواندن فایل… '+fa((size/1048576).toFixed(1))+' مگابایت';
        await new Promise(resolve=>setTimeout(resolve,1))
     }
   }
   const data=new Uint8Array(size);
   let start=0;for(let i=0;i<chunks.length;i++){data.set(chunks[i],start);start+=chunks[i].length;chunks[i]=null}
   loadBytes(data)
 }catch(e){fileError(e)}finally{loading=false;bridge.closeFile()}
}
function loadBytes(data){
 if(!$('#code'))return;
 try{
   if(data.length>FILE_LIMIT)throw Error('فایل بزرگ‌تر از ۹۶ مگابایت است.');
   if(data[0]===80&&data[1]===75){
     libraryEntries=Archive.list(data);libraryView();return
   }
   if(data.length>24*1024*1024)throw Error('فایل متنی بزرگ‌تر از ۲۴ مگابایت است.');
   let text=new TextDecoder('utf-8').decode(data).trim();
   if(text.startsWith('[')){
      let {remotes,skipped}=IR.group(JSON.parse(text));
      libraryEntries=remotes.map(d=>({name:d.name,hint:labels[d.cat]+' · '+fa(d.size)+' کلید',cat:d.cat,
       open:()=>JSON.stringify({format:'HMZ1',name:d.name,cat:d.cat,keys:d.keys})}));
      libraryView(skipped);return
   }
   importContent(text)
 }catch(e){fileError(e)}
}
function libraryView(skipped=0){
 if(!libraryEntries.length)return;
 if($('#msg'))$('#msg').textContent='';
 if($('#reopen'))$('#reopen').hidden=false;
 modal('فهرست فایل',`<p>${fa(libraryEntries.length)} مدل پیدا شد. مدل را انتخاب و ذخیره کن.${skipped?' '+fa(skipped)+' فرمان قابل استفاده نبود.':''}</p>
 <div class="search">${I('search')}<input id="inArchive" placeholder="نام مدل یا برند" autocomplete="off"></div><div id="archiveList"></div>`);
 const renderList=()=>{
    const q=norm($('#inArchive').value),node=$('#archiveList');
    let cards='',count=0;
    for(let i=0;i<libraryEntries.length;i++){
      let d=libraryEntries[i];
      if(q&&!norm(d.name+' '+d.hint+' '+labels[d.cat]).includes(q))continue;
      if(++count>80)break;
      cards+=act('extract:'+i,`<span class="badge">${I(d.cat)}</span><span class="entry"><b dir="auto">${esc(d.name)}</b><small dir="auto">${esc(d.hint)}</small></span>`,'item')
    }
    node.innerHTML=(cards||'<p>مدلی پیدا نشد.</p>')+(count>80?'<p>۸۰ مورد اول نمایش داده شده است. جستجو را دقیق‌تر کن.</p>':'')
 };
 $('#inArchive').oninput=renderList;renderList()
}
function extract(i){
 try{
   const item=libraryEntries[i],text=item.open(),r=IR.parse(text);
   closeSheet();
   $('#name').value=(r.name||item.name).slice(0,50);$('#cat').value=item.cat;
   importContent(text)
 }catch(e){toast('این مدل کد سازگار ندارد یا فایل آسیب دیده است.')}
}

function form(){
 $('#main').innerHTML=`<h1>ریموت شخصی</h1><p>برای دستگاه‌های فهرست‌نشده، فایل ریموت یا کد دکمه‌ها را وارد کن.</p>
 <label for="name">نام ریموت</label><input id="name" maxlength="50" placeholder="مثلاً ضبط ماشین من">
 <label for="cat">دستهٔ دستگاه</label><select id="cat">${['other','car','light','audio','tv'].map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')}</select>
 <div class="title"><h3>فرمان‌ها</h3>${act('file',I('upload',18)+' انتخاب فایل','plain')}</div>
 <input type="file" id="file" hidden>
 <button id="reopen" data-a="reopen" class="plain" ${libraryEntries.length?'':'hidden'}>بازگشت به فهرست فایل</button>
 <p class="mb">فایل ‎.ir، پایگاه devices.json یا ZIP مخزن Flipper-IRDB را بدون استخراج انتخاب کن.</p>
 <textarea id="code" rows="6" placeholder="Power = 00FFA25D&#10;Volume = NEC 00 15" spellcheck="false"></textarea>
 <p id="msg" role="status"></p><div class="row mt">${act('sample','نمونه','soft')}${act('check',I('ok',18)+' بررسی و ذخیره','action flex')}</div>
 <div class="panel"><h3>کدام کدها قابل استفاده‌اند؟</h3>
 <p>فایل متنی Flipper با پسوند ‎.ir، نسخهٔ پشتیبان HMZ یا یک فرمان در هر خط. نام و کد را با علامت مساوی جدا کن.</p>
 <code>Power = 20DF10EF<br>Mute = NEC 04 09<br>Key = SIRC 01 15</code>
 <p>کدهای آدرس و فرمان به مبنای ۱۶ هستند. برای Pronto HEX کد کامل با 0000 شروع می‌شود. برای RAW ابتدا فرکانس بر حسب هرتز و سپس زمان پالس‌ها بر حسب میکروثانیه را با فاصله بنویس.</p>
 <p>برای ورود دستی یا فایل ‎.ir سقف هر ریموت ۱۸۰ دکمه و ۵۱۲ هزار نویسه است. نسخهٔ پشتیبان HMZ می‌تواند تا ۴٬۰۹۶ دکمه داشته باشد. حداکثر اندازهٔ ZIP برابر ۹۶ مگابایت است. برنامه از روی ریموت فیزیکی کد ضبط نمی‌کند.</p></div>`;
 $('#file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(f.size>FILE_LIMIT)return fileError(Error('حجم فایل زیاد است.'));let r=new FileReader();r.onload=()=>loadBytes(new Uint8Array(r.result));r.onerror=()=>importContent(null);r.readAsArrayBuffer(f);e.target.value=''};
 $('#code').oninput=()=>$('#msg').textContent=''
}
function importContent(s){
 if(!$('#code'))return;
 if(!s||s.length>(s.trimStart().startsWith('{')?1500000:512000)||s.indexOf('\x00')!==-1){$('#msg').textContent='امکان خواندن فایل نبود. یک فایل متنی کوچک‌تر انتخاب کن.';return}
 $('#code').value=s;
 try{let x=IR.parse(s);if(!$('#name').value)$('#name').value=x.name;if(x.cat!=='other')$('#cat').value=x.cat;$('#msg').textContent=summary(x)}
 catch(e){$('#msg').textContent='فایل سازگار نیست یا کدها ناقص‌اند.'}
}
function summary(x){return fa(x.count)+' کلید قابل استفاده'+(x.skipped?'، '+fa(x.skipped)+' فرمان ناسازگار حذف می‌شود.':'')}
let pending;
function validateForm(){
 try{
  let x=IR.parse($('#code').value),n=$('#name').value.trim()||x.name;
  if(!n){$('#name').focus();$('#msg').textContent='نام ریموت را وارد کن.';return}
  pending={id:'u'+Date.now(),name:n.slice(0,50),keys:x.keys,cat:$('#cat').value};
  modal('ذخیرهٔ ریموت',`<p>${summary(x)}</p><div class="panel" style="overflow-wrap:anywhere">${Object.keys(x.keys).slice(0,10).map(k=>esc(label(k))).join('، ')}${x.count>10?' …':''}</div>${act('confirm','ذخیره و باز کردن','action wide')}`)
 }catch(e){$('#msg').textContent=e instanceof SyntaxError?'ساختار فایل معتبر نیست.':e.message}
}
function edit(d){
 modal('مدیریت ریموت',`<p dir="auto">${esc(d.name)}</p><label for="alias">نام دلخواه</label><input id="alias" maxlength="48" value="${display(d)}"><div class="row mt">${act('rename:'+d.id,'ذخیرهٔ نام','action flex')}${act('pin:'+d.id,store.fav.includes(d.id)?'حذف از علاقه‌ها':'افزودن به علاقه‌ها','soft')}</div>
 ${d.cat!=='phone'?act('backup:'+d.id,I('copy',17)+' نسخهٔ پشتیبان متنی','soft wide mt'):''}
 ${d.id.startsWith('u')?act('remove:'+d.id,I('bin',17)+' حذف ریموت شخصی','soft danger wide mt'):''}`)
}
function help(){
 modal('وضعیت و راهنما',`<div class="panel"><h3>${!bridge?'پیش‌نمایش مرورگر':ready?'فرستندهٔ مادون‌قرمز شناسایی شد':'فرستندهٔ داخلی در دسترس نیست'}</h3>
 <p>${!bridge?'برای ارسال واقعی فرمان، نسخهٔ اندروید را نصب کن. در این صفحه فقط رابط و تبدیل کد آزمایش می‌شود.':ready?'لبهٔ دارای فرستنده را مستقیم به سمت گیرنده بگیر. ارسال فرمان به‌معنی تأیید دریافت آن توسط دستگاه نیست.':'برای کنترل IR، گوشی باید فرستندهٔ داخلی قابل دسترس اندروید داشته باشد. حسگر مجاورت یا دوربین کافی نیست.'}</p></div>
 ${Social.details()}
 <div class="panel"><h3>بانک آفلاین</h3><p>${grouping(Bank.summary().models)} پروفایل و ${grouping(Bank.summary().commands)} فرمان. مدل‌های Flipper-IRDB در فهرست دستگاه‌ها آماده‌اند. نیازی به وارد کردن دوبارهٔ فایل نیست.</p></div>
 <h3>انتخاب ریموت</h3><p class="mb">برند و مدل ریموت یا خود دستگاه را در «دستگاه‌ها» جستجو کن. اگر مدل دقیق را نمی‌دانی، «تست ریموت» را بزن و فقط روی دستگاه خودت امتحان کن. ضبط خودرو را در حالت توقف تنظیم کن.</p>
 <h3>هدفون و بلندگو</h3><p>بخش هدفون روی خروجی فعلی گوشی کار می‌کند. پخش و مکث به پشتیبانی برنامهٔ موسیقی نیاز دارد. برای خاموش و روشن کردن لوازم بلوتوثی کاربرد ندارد.</p>
 ${act('cat:phone','کنترل صدای گوشی','action wide mt')}<div class="panel"><h3>حریم خصوصی</h3><p>ریموت‌ها فقط روی گوشی ذخیره می‌شوند. برنامه دسترسی اینترنت ندارد. برای انتقال کدها به گوشی دیگر، از گزینهٔ ویرایش و نسخهٔ پشتیبان متنی استفاده کن.</p></div>
 <div dir="ltr" class="foot">HMZ REMOTE · 1.2</div><small dir="ltr">GPL-3.0 · IR data: Flipper-IRDB (CC0), Flipper Devices, LIRC, WLED & contributors. Noto Sans Arabic · OFL.</small>`)
}
function pin(d){
 let i=store.fav.indexOf(d.id);if(i<0)store.fav.push(d.id);else store.fav.splice(i,1);
 let ok=save();closeSheet();render();if(ok)toast(i<0?'به ریموت‌های من اضافه شد.':'از علاقه‌مندی‌ها حذف شد.',1400)
}
function test(){
 let d=trial[candidate];
 const all=Object.keys(d.keys),available=all.length>180?Array.from(new Set(['minus','darker','mute','white','pause','mode','power',...all.slice(0,100)])).filter(x=>all.includes(x)):all;
 let first=['minus','darker','mute','white','pause','mode','power'].find(k=>available.includes(k))||available[0];
 modal('آزمایش مدل‌ها',`<p>گوشی را به سمت دستگاه بگیر و یک فرمان را امتحان کن. اگر دستگاه واکنش نداشت مدل بعدی را انتخاب کن.</p>
 <div class="panel test"><small>مدل ${fa(candidate+1)} از ${fa(trial.length)}</small><h2 dir="auto">${display(d)}</h2>
 <select id="testkey">${available.map(k=>`<option value="${esc(k)}" ${k===first?'selected':''}>${esc(label(k))}</option>`).join('')}</select>
 ${act('probe',I('wave')+' ارسال فرمان آزمایشی','action wide mt')}</div>
 ${trial.length>1?`<div class="row">${act('prior',I('right',18)+'مدل قبلی','soft flex')}${act('nextmodel','مدل بعدی'+I('left',18),'soft flex')}</div>`:''}
 ${act('choose','انتخاب و ذخیرهٔ این مدل','plain wide mt')}`)
}
function send(d,k,el,repeat=false){
 try{
   if(!Object.prototype.hasOwnProperty.call(d.keys,k))return;
   if(!bridge){toast('پیش‌نمایش است. فرمانی ارسال نمی‌شود.');return}
   if(d.cat==='phone'){
     let n=bridge.audio(d.keys[k]);if(n<0){toast('کنترل رسانه در دسترس نیست.');return}
     if($('#level'))$('#level').textContent=fa(n)+'٪'
   }else{
     if(!ready){toast('فرستندهٔ مادون‌قرمز پیدا نشد. راهنما را ببین.');return}
     if(!repeat)toggleBit^=1;
     const s=IR.encode(d.keys[k],toggleBit);
     if(!bridge.send(s.f,s.p.join(','))){toast('ارسال ناموفق بود. فرکانس یا سخت‌افزار را بررسی کن.');return}
     if(!el)toast('فرمان ارسال شد. واکنش دستگاه را بررسی کن.',1600)
   }
   if(el){el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),160)}
   $('.status').classList.add('pressed');setTimeout(()=>$('.status').classList.remove('pressed'),130)
 }catch(e){toast('اجرای فرمان ممکن نشد.')}
}
function backApp(){
 if(!$('#overlay').hidden)closeSheet();
 else if(page!=='remote')show();
 else if(bridge)bridge.closeApp()
}
function run(a){
 const [op,v]=a.split(':'),d=find(v);
 switch(op){
 case 'go':show(v);break;
 case 'help':help();break;
 case 'profile':Social.open(v);break;
 case 'copyProfile':Social.copy();break;
 case 'dismiss':closeSheet();break;
 case 'cat':select(find(store.last[v])||find(def[v]));break;
 case 'models':show('catalog',curr().cat);break;
 case 'filter':filter=v;selectedBrand='';selectedKind='';resultPage=0;chips();facets();results();break;
 case 'keySearch':keySearch();break;
 case 'brands':chooseFacet(true);break;
 case 'kinds':chooseFacet(false);break;
 case 'resetFilters':show('catalog');break;
 case 'emptyQ':query='';$('#query').value='';resultPage=0;results();$('#query').focus();break;
 case 'pgprev':case 'pgnext':resultPage+=op==='pgprev'?-1:1;results();window.scrollTo(0,0);break;
 case 'use':select(d);break;
 case 'edit':edit(d);break;
 case 'rename':store.names[v]=$('#alias').value.trim()||d.name;save();closeSheet();render();break;
 case 'fav':pin(curr());break;
 case 'pin':pin(d);break;
 case 'remove':modal('حذف ریموت شخصی','<p>این ریموت و تمام دکمه‌های آن از گوشی حذف می‌شوند.</p>'+act('delete:'+v,'تأیید حذف','soft wide danger mt'));break;
 case 'delete':store.custom=store.custom.filter(x=>x.id!==v);store.fav=store.fav.filter(x=>x!==v);delete store.names[v];if(v===store.current)store.current=def[d.cat];save();closeSheet();render();break;
 case 'backup':modal('نسخهٔ پشتیبان','<p>این متن را می‌توانی در بخش افزودن یک گوشی دیگر وارد کنی.</p><textarea id="backup" class="mt" readonly rows="6"></textarea>'+act('copy','کپی متن','action wide mt'));$('#backup').value=JSON.stringify({format:'HMZ1',cat:d.cat,name:store.names[v]||d.name,keys:d.keys});break;
 case 'copy':$('#backup').select();toast(document.execCommand('copy')?'متن کپی شد.':'متن را انتخاب و کپی کن.');break;
 case 'test':{
   const current=curr();
   trial=lastTrialIds&&lastTrialIds.includes(current.id)?lastTrialIds.map(find).filter(Boolean):[];
   if(trial.length<2)trial=profiles().filter(x=>x.cat===current.cat&&(x.kind!=='کد عمومی'||x.id===current.id));
   candidate=trial.findIndex(x=>x.id===current.id);test();break
 }
 case 'prior':case 'nextmodel':candidate=(candidate+(op==='prior'?-1:1)+trial.length)%trial.length;test();break;
 case 'probe':send(trial[candidate],$('#testkey').value);break;
 case 'choose':if(!store.fav.includes(trial[candidate].id))store.fav.push(trial[candidate].id);select(trial[candidate]);break;
 case 'extract':extract(Number(v));break;
 case 'reopen':libraryView();break;
 case 'file':if(loading)break;if(bridge)bridge.pickFile();else $('#file').click();break;
 case 'sample':if($('#code').value.trim()){toast('برای نمایش نمونه، ابتدا کادر را خالی کن.');break}$('#code').value='power = 20DF10EF\nplus = 20DF40BF\nminus = 20DFC03F\nmute = 20DF906F';$('#cat').value='tv';$('#name').value='نمونهٔ تلویزیون LG';break;
 case 'check':validateForm();break;
 case 'confirm':if(!pending)break;store.custom.unshift(pending);store.fav.unshift(pending.id);if(!save()){store.custom.shift();store.fav.shift();break}select(pending);pending=null;break
 }
}
document.addEventListener('click',e=>{
 if(e.target===$('#overlay'))return closeSheet();
 let b=e.target.closest('button');if(!b)return;
 if(b.dataset.a)run(b.dataset.a);
 else if(b.dataset.k){if(held===b&&e.detail>0){held=null;return}send(curr(),b.dataset.k,b)}
});
let held,holdTimer,holdStart;
function stopHold(){clearTimeout(holdTimer)}
document.addEventListener('pointerdown',e=>{
 stopHold();held=null;let b=e.target.closest('[data-k]');if(!b||!bridge||!['plus','minus','brighter','darker'].includes(b.dataset.k)||!(ready||curr().cat==='phone'))return;
 let d=curr();holdStart=Date.now();holdTimer=setTimeout(function tick(){
   if(!b.isConnected||document.hidden||Date.now()-holdStart>4500)return;
   send(d,b.dataset.k,b,held===b);held=b;holdTimer=setTimeout(tick,160)
 },380)
});
for(let evt of ['pointerup','pointercancel','scroll','visibilitychange','contextmenu'])document.addEventListener(evt,stopHold,true);
window.addEventListener('blur',stopHold);
document.addEventListener('keydown',e=>{if(e.key==='Escape')backApp()});
setInterval(()=>{if(!document.hidden&&page==='remote'&&curr().cat==='phone'&&$('#level'))$('#level').textContent=level()},1200);
render();

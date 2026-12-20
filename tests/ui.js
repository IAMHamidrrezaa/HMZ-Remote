// Run in a desktop browser console against an isolated copy of the bundled preview.
(()=>{
 if(window.Handset)throw Error('Use an isolated browser preview only');
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const before=localStorage.getItem('hmz-v1');
 try{
  store={current:'pioneer',last:{},custom:[],fav:[],names:{}};
  show('remote');
  const anchors=(root)=>{
    const verifyLink=(name,url)=>{
      let a=document.querySelector(root+' a.'+name);
      ok(a&&a.href===url&&a.target==='_blank'&&a.rel.includes('noopener')&&a.rel.includes('noreferrer'),root+' '+name);
      ok(a.getBoundingClientRect().height>=44,'tap target');
    };
    verifyLink('github','https://github.com/IAMHamidrrezaa');
    verifyLink('telegram','https://t.me/hmz_ir');
    const mark=document.querySelector(root+' .signature');
    ok(mark.textContent==='powered by HMZ'&&getComputedStyle(mark.querySelector('b')).textShadow!=='none','neon signature');
  };
  anchors('.socialBar');
  run('help');anchors('.accountPanel');run('dismiss');
  ok(document.documentElement.scrollWidth<=window.innerWidth,'viewport width');
  let count=0,scratch=document.createElement('div');
  for(let d of [...DATABASE,phone,...Bank.remotes.filter((d,i)=>d.source&&d.size<=84&&i%100===0)]){
    scratch.innerHTML=remote(d);
    let list=Array.from(scratch.querySelectorAll('[data-k]'),el=>el.dataset.k);
    ok(new Set(list).size===list.length,d.name+' duplicate');
    ok(list.sort().join('|')===Object.keys(d.keys).sort().join('|'),d.name+' missing');
    count+=list.length
  }
  show('catalog');
  ok(matches.length===Bank.summary().models+1&&document.querySelectorAll('#results .item').length===32,'page size');
  run('pgnext');ok(resultPage===1&&document.querySelectorAll('#results .item').length===32,'next page');
  run('filter:car');ok(matches.length===40&&resultPage===0,'car');
  run('brands');ok($('#sheet').getBoundingClientRect().top<innerHeight&&$('#overlay').offsetHeight>=innerHeight-2,'visible modal');$('#fq').value='کنوود';$('#fq').dispatchEvent(new Event('input'));$('#choices button[data-id="0"]').click();
  ok(matches.length===3&&matches.every(x=>x.brand==='Kenwood'),'brand');
  run('kinds');$('#choices button[data-id="0"]').click();ok(matches.length===3,'type');
  run('resetFilters');$('#query').value='RC-۴۰۶';$('#query').dispatchEvent(new Event('input'));
  ok(matches.some(d=>d.name==='Kenwood RC-406'),'number normalization');
  show('catalog','car');query='پایونیر';results();
  ok(matches.length>=5&&matches.some(d=>d.name==='Pioneer DEH 80PRS'),'search');
  let chosen=matches.find(d=>d.name==='Pioneer DEH 80PRS');run('use:'+chosen.id);
  ok(curr().keys.plus&&document.querySelectorAll('#main [data-k]').length===14,'new remote');
  run('test');ok(trial.every(d=>d.brand==='Pioneer'),'scoped tester');run('dismiss');
  const biggest=Bank.remotes.find(d=>d.size>3000);
  select(biggest);run('keySearch');
  ok(document.querySelectorAll('#foundKeys [data-k]').length===54,'large profile');
  $('#sheet [data-a=morekeys]').click();ok(document.querySelectorAll('#foundKeys [data-k]').length===108,'expand');
  const finalKey=Object.keys(biggest.keys).pop();
  $('#keyQuery').value=label(finalKey);$('#keyQuery').dispatchEvent(new Event('input'));
  ok([...document.querySelectorAll('#foundKeys [data-k]')].some(b=>b.dataset.k===finalKey),'find last key');
  run('dismiss');run('backup:'+biggest.id);ok(IR.parse($('#backup').value).count===biggest.size,'large backup');
  show('catalog','car');run('emptyQ');
  run('use:pioneer');run('fav');ok(store.fav[0]==='pioneer','fav');
  run('test');run('nextmodel');ok($('#testkey').value==='minus','test');run('choose');ok(curr().id==='jvc','trial');
  run('go:custom');run('sample');run('check');run('confirm');ok(curr().cat==='tv','sample');
  let id=curr().id;
  run('edit:'+id);$('#alias').value='<img src=x onerror=alert(1)>';run('rename:'+id);ok(!$('#main img'),'name escaping');
  run('backup:'+id);ok(IR.parse($('#backup').value).count===4,'backup');
  run('remove:'+id);run('delete:'+id);ok(!find(id),'delete');
  show('custom');importContent('name: Power\ntype: parsed\nprotocol: NEC\naddress: 04 00 00 00\ncommand: 08 00 00 00');
  $('#name').value='ریموت';run('check');run('confirm');ok(curr().keys.power[2]===8,'import');
  run('cat:light');ok(document.querySelectorAll('.color').length===16,'colors');
  run('cat:phone');ok($('#level'),'headphone panel');run('help');backApp();ok($('#overlay').hidden,'close');
  run('go:saved');ok($('#results')===null,'saved');
  console.log('PASS UI, controls checked',count);
  return 'PASS UI, controls checked '+count
 }finally{if(before===null)localStorage.removeItem('hmz-v1');else localStorage.setItem('hmz-v1',before)}
})();

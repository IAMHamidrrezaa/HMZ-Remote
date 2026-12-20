'use strict';
// On Android the bridge accepts numeric IDs only. The preview uses ordinary web links.
const Social=(()=>{
 const accounts={
   github:{id:1,label:'GitHub',fa:'گیت‌هاب',handle:'IAMHamidrrezaa',url:'https://github.com/IAMHamidrrezaa',
    icon:'<path fill="currentColor" d="M12 1.4a10.7 10.7 0 0 0-3.38 20.86c.53.1.73-.23.73-.52v-1.95c-3.03.61-3.65-1.24-3.65-1.24-.49-1.24-1.2-1.57-1.2-1.57-.99-.67.07-.66.07-.66 1.1.08 1.68 1.12 1.68 1.12.98 1.67 2.56 1.19 3.17.91.1-.7.39-1.19.7-1.46-2.37-.27-4.87-1.2-4.87-5.31 0-1.17.42-2.15 1.11-2.9-.11-.27-.48-1.37.1-2.86 0 0 .91-.29 2.97 1.12a10.25 10.25 0 0 1 5.44 0c2.07-1.41 2.98-1.12 2.98-1.12.58 1.49.21 2.59.1 2.86.7.75 1.11 1.73 1.11 2.9 0 4.12-2.5 5.03-4.89 5.3.39.34.74 1 .74 2v2.86c0 .29.2.63.74.52A10.7 10.7 0 0 0 12 1.4Z"/>'},
   telegram:{id:2,label:'Telegram',fa:'کانال تلگرام',handle:'@hmz_ir',url:'https://t.me/hmz_ir',
    icon:'<circle cx="12" cy="12" r="10.7" fill="currentColor"/><path fill="#071927" d="M5.5 11.6l12-4.9q1.15-.46.96.91l-1.92 9.5q-.18 1.21-1.38.56l-4.21-3.12q-.58-.45.06-1.01l4.97-4.6q.4-.48-.21-.21l-6.46 4.09q-.55.33-1.33.08l-2.51-.79q-.77-.25.03-.51Z"/>'}
 };
 const signature='<span class="signature" dir="ltr">powered by <b>HMZ</b></span>';
 function link(name,full){
   const a=accounts[name], cls='socialLink '+name+(full?' expanded':'');
   const icon='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">'+a.icon+'</svg>';
   const content=icon+(full?'<span class="account"><b>'+a.label+'</b><small>'+a.handle+'</small></span><span class="outArrow" aria-hidden="true">↗</span>':'<span>'+a.label+'</span>');
   const attrs=' class="'+cls+'" dir="ltr" aria-label="'+a.fa+' '+a.handle+'" title="'+a.url+'"';
   if(window.Handset)return '<button type="button" data-a="profile:'+name+'"'+attrs+'>'+content+'</button>';
   return '<a href="'+a.url+'" target="_blank" rel="noopener noreferrer"'+attrs+'>'+content+'</a>'
 }
 function strip(){
   return '<div class="socialBar" dir="ltr">'+link('github',false)+signature+link('telegram',false)+'</div>'
 }
 function details(){
   return '<div class="accountPanel" dir="ltr">'+signature+link('github',true)+link('telegram',true)+'</div>'
 }
 function open(name){
   if(!Object.prototype.hasOwnProperty.call(accounts,name))return;
   const a=accounts[name];
   try{if(window.Handset&&window.Handset.openProfile(a.id))return}catch(e){}
   modal(a.fa,'<p>لینک باز نشد. نشانی را کپی کن و در مرورگر باز کن.</p><input id="profileURL" class="mt" dir="ltr" readonly value="'+a.url+'">'+act('copyProfile','کپی لینک','action wide mt'))
 }
 function copy(){
   const i=$('#profileURL');if(!i)return;
   i.focus();i.select();let ok=false;
   try{ok=document.execCommand('copy')}catch(e){}
   toast(ok?'لینک کپی شد.':'برای کپی، نشانی را لمس کن و نگه دار.')
 }
 return {strip,details,open,copy}
})();

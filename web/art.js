'use strict';
const paths={
car:'M3 11l2.2-5.3A2 2 0 0 1 7 4.5h10a2 2 0 0 1 1.8 1.2L21 11m-18 0h18v7H3zM6 14h2m8 0h2M4 18v2m16-2v2M2 9h1m18 0h1',
light:'M8.5 16v-1.2A7 7 0 1 1 15.5 14.8V16zM9 19h6m-5 3h4m-2-6v-5m-2-2 2 2 2-2',
audio:'M5 4q0-2 2-2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2z M8 14a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M11 6a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
tv:'M2 6q0-2 2-2h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2z M8 21h8m-4-3v3',
phone:'M3 15v-3a9 9 0 1 1 18 0v3M3 14q0-2 2-2h2v9H5q-2 0-2-2zM21 14q0-2-2-2h-2v9h2q2 0 2-2z',
other:'M12 12a5.5 5.5 0 0 1-4-6q1-5 6-3 3 2-2 9a5.5 5.5 0 0 1 7-1q5 3 1 7-3 2-8-6a5.5 5.5 0 0 1-3 7q-5 2-6-4 0-4 9-3z',
remote:'M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2z M9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0M10 15h.1m3.9 0h.1M10 18h.1m3.9 0h.1',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
add:'M12 5v14M5 12h14', plus:'M12 5v14M5 12h14', minus:'M5 12h14',
star:'m12 2 3.1 6.4 7 1-5 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5-5 7-1z',
heart:'M12 21S2 14 2 8a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2c0 6-10 13-10 13z',
wave:'M3 9a13 13 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0m-3 3v1',
switch:'M3 7h17l-4-4m5 14H4l4 4',
prev:'M5 5v14m14-14L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',play:'M6 4l13 8-13 8z',toggle:'M4 5l10 7-10 7zM18 5v14',pause:'M8 5v14m8-14v14',stop:'M5 5h14v14H5z',
vol:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
power:'M12 2v10M7 5a9 9 0 1 0 10 0',
radio:'M3 9q0-2 2-2h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z M4 7l13-5M6 13.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 12h3m-3 3h3',
audioeq:'M4 9v6m4-10v14m4-12v10m4-15v20m4-13v6',
function:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4m-5 2v4m8 2v4',
cd:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 11a6 6 0 0 1 5-5m7 7a6 6 0 0 1-5 5',
up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
ok:'m4 12 5 5L20 6',close:'M6 6l12 12M6 18 18 6',
search:'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6',
edit:'m15 5 4 4M4 20l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L5 15z',
bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M2 12h1m18 0h1M12 2v1m0 18v1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
copy:'M8 8h13v13H8zM15 4V3H3v12h1',upload:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
back:'M4 6h11a6 6 0 1 1 0 12h-2M9 1 4 6l5 5',info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v6m0-10v.4'
};
const I=(k,s=22,fill=false)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.remote}"/></svg>`;
const logo=`<svg viewBox="0 0 38 38" width="32" height="32"><rect width="38" height="38" rx="12" fill="#bef781"/><g stroke="#14231b" fill="none" stroke-linecap="round" stroke-width="3.1"><path d="M8 15q11-11 22 0M12 20q7-7 14 0M16 25q3-3 6 0"/></g><circle cx="19" cy="29" r="1.65" fill="#14231b"/></svg>`;
function art(cat){
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const defs=`<defs>
 <linearGradient id="frame" x2="0.15" y2="1"><stop stop-color="#8a979e"/><stop offset=".09" stop-color="#414851"/><stop offset=".55" stop-color="#22292f"/><stop offset=".97" stop-color="#12161a"/><stop offset="1" stop-color="#47535b"/></linearGradient>
 <linearGradient id="steel" x2=".8" y2="1"><stop stop-color="#adb5bb"/><stop offset=".33" stop-color="#272f34"/><stop offset=".6" stop-color="#171b1c"/><stop offset="1" stop-color="#606b71"/></linearGradient>
 <linearGradient id="glass" x2=".4" y2="1"><stop stop-color="#34493c"/><stop offset="1" stop-color="#0e1c19"/></linearGradient>
 <linearGradient id="rgb"><stop stop-color="#ee63a1"/><stop offset=".23" stop-color="#925cfa"/><stop offset=".45" stop-color="#63c7ff"/><stop offset=".66" stop-color="#70ffb9"/><stop offset=".87" stop-color="#d5ff71"/><stop offset="1" stop-color="#ffa258"/></linearGradient>
 <radialGradient id="cone"><stop stop-color="#4b5357"/><stop offset=".45" stop-color="#12171b"/><stop offset=".85" stop-color="#373e44"/><stop offset=".97" stop-color="#080c0f"/></radialGradient>
 <filter id="blur" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
 const speaker=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#cone)" stroke="#81908b"/><circle r="${r-4}" fill="none" stroke="#baf58a" stroke-width="1.5"/><circle r="${r*.35}" fill="url(#steel)" stroke="#111"/><circle r="${r*.27}" fill="url(#frame)"/></g>`;
 const waves=(x,y,n)=>rep(n,i=>{let h=[5,13,9,16,24,18,8,11,7,5,14,21,16,12,16,7,10,16,22,18,5,8,14,6][i%24];return `<rect x="${x+4*i}" y="${y-h/2}" width="2.4" height="${h}" rx="1" fill="#b9f884"/>`});
 let body='';
 if(cat==='car')body=`<rect x="14" y="16" width="232" height="70" rx="8" fill="url(#frame)" stroke="#5d6871"/><rect x="17" y="19" width="226" height="63" rx="6" fill="#13191d"/><rect x="21" y="22" width="218" height="56" rx="4" fill="url(#frame)" opacity=".55"/>
 <path d="M75 26H231" stroke-width="3.5" stroke-linecap="round" stroke="#07090b"/><rect x="72" y="32" width="161" height="30" rx="3" fill="url(#glass)" stroke="#070c0d" stroke-width="2"/>
 <g fill="#c6ff8c" font-family="monospace" font-size="13" letter-spacing="2"><text direction="ltr" style="unicode-bidi:bidi-override;direction:ltr" x="79" y="52">HMZ</text></g>${waves(117,47,24)}<g fill="#b9f884">${rep(4,i=>`<rect x="${219+i*3}" y="${52-i*3}" width="1.5" height="${3+i*3}"/>`)}</g>
 ${rep(7,i=>`<rect x="${73+i*23}" y="66" width="20" height="9" rx="2" fill="#11161a" stroke="#4b555d"/><rect x="${80+i*23}" y="70" width="6" height="1" fill="#c0ef96"/>`)}
 <circle cx="46" cy="50" r="23" fill="#0b1014"/>
 ${rep(27,i=>`<path d="M46 26v2" stroke="${i<19?'#bff888':'#596362'}" transform="rotate(${i*10-130} 46 50)"/>`)}
 <circle cx="46" cy="50" r="19.3" fill="url(#steel)" stroke="#baf57f" stroke-width="1.4"/><circle cx="46" cy="50" r="16" fill="url(#frame)" stroke="#080f13"/><path d="M53 39l-2 4" stroke="#c3ff8c" stroke-width="2"/>`;
 else if(cat==='audio')body=`<rect x="47" y="18" width="166" height="68" rx="13" fill="url(#frame)" stroke="#667477"/><rect x="51" y="22" width="158" height="59" rx="11" fill="#12161a"/>${speaker(84,51,26)}${speaker(176,51,26)}${waves(115,51,8)}`;
 else if(cat==='light')body=`<g fill="none" stroke="url(#rgb)" stroke-linecap="round" stroke-width="9"><path id="strip" d="M40 77C81 77 77 25 113 25S134 77 169 77 187 26 222 26"/><use href="#strip" filter="url(#blur)" stroke-width="16" opacity=".58"/></g><use href="#strip" stroke="white" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>`;
 else if(cat==='tv')body=`<path d="M80 76l-7 12m107-12 7 12" stroke="#899194" stroke-width="4"/><rect x="60" y="8" width="140" height="73" rx="4" fill="url(#frame)"/><rect x="63" y="11" width="134" height="67" fill="url(#glass)"/><path d="M63 68L100 26 130 67 161 36 197 61V78H63" fill="#81b381"/><path d="M63 70L93 54 120 71 152 51 185 72 197 67V78H63" fill="#406650"/><circle cx="135" cy="28" r="10" fill="#c3fd90"/>`;
 else if(cat==='phone')body=`<path d="M89 66V51a41 41 0 0 1 82 0v15" fill="none" stroke="url(#frame)" stroke-width="10"/><path d="M92 57v-6a38 38 0 0 1 76 0v6" stroke="#b4ed77" stroke-width="2" fill="none"/>${[85,151].map(x=>`<rect x="${x}" y="47" width="24" height="39" rx="10" fill="url(#steel)" stroke="#727c81"/><rect x="${x+4}" y="49" width="16" height="35" rx="7" fill="url(#frame)"/>`).join('')}${waves(116,65,8)}`;
 else body=`<g transform="translate(130 50)">${rep(3,i=>`<path transform="rotate(${120*i})" d="M0 0C-50-14 -20-56 1-42Q19-30 0 0" fill="url(#steel)" stroke="#93c474"/>`)}<circle r="9" fill="#bbf68b"/></g>`;
 return `<svg class="art" dir="ltr" viewBox="0 0 260 100" aria-hidden="true">${defs}${body}</svg>`
}

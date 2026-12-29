// THE COMPLETE COLLECTION (directive 29 Dec 2026): BASKETBALL DOMINOES opens with the HOOPORIA pass and is never sold separately. Free for everyone: the ceremony, BRUNO's whole lesson and PRACTICE at 60 BPM. The rules, speeds and records are not touched.
(()=>{const S=window.GostarStore;if(!S)return;
 const free=(m)=>m==='practice'&&(LS.get('hoopdom.bpm',60)||60)===60,own=()=>S.owns('dominoes'),ng=newGame;
 newGame=function(m,...a){if(own()||free(m)||START_ROUND===2)return ng(m,...a);try{doc.fullscreenElement&&doc.exitFullscreen().catch(()=>{})}catch{}$('results').hidden=true;$('game').hidden=true;$('start').hidden=false;showBests();S.open('dominoes')};
 const b=doc.createElement('div');b.id='gsBadge';$('fan').before(b);S.badge(b,'dominoes');const n=doc.createElement('div');n.className='small';n.id='gsFree';b.after(n);
 const w=()=>{n.textContent=own()?'':lang==='es'?'GRATIS: la ceremonia, la lección de BRUNO™ y PRÁCTICA a 60 BPM. Con el pase: 90 y 120 BPM, SOLO, RETO DIARIO y CAMPEONATO.':'FREE: the ceremony, BRUNO™\'s lesson and PRACTICE at 60 BPM. With the pass: 90 and 120 BPM, SOLO, DAILY CHALLENGE and CHAMPIONSHIP.';n.hidden=own()};
 const ap=apply;let L='';apply=function(){ap();w();if(L!==lang){L=lang;S.refresh&&S.refresh()}};S.onChange(w);w()})();

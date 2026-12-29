// THE GRAND OPENING CEREMONY (directives 28 Dec 2026, 23:37 and 23:39): GRAND OPENING -> BRUNO's HOW TO PLAY -> GAME SELECTION -> THE ARENA. The approved film in the edition of the screen, with its own sound; SKIP; a fade to BRUNO.
const CEREMONY=(()=>{const F={port:['media/OPENING-PORTRAIT.mp4','media/OPENING-PORTRAIT.jpg'],land:['media/OPENING-LANDSCAPE.mp4','media/OPENING-LANDSCAPE.jpg']},W={en:['BEGIN THE CEREMONY','SKIP','WATCH THE GRAND OPENING'],es:['COMENZAR LA CEREMONIA','SALTAR','VER LA GRAN APERTURA']},w=()=>W[lang]||W.en,go=$('go'),pl=$('goPlay'),sk=$('goSkip');
 const shape=()=>innerHeight>innerWidth?'port':'land';let v=null,cur='',on=false,live=false,then=null,T=0;
 const again=doc.createElement('button');again.id='goAgain';again.className='link';again.type='button';$('langLbl').closest('.langpick').after(again);
 const tl2=doc.createElement('button');tl2.id='tutLang';tl2.type='button';$('tutHome').before(tl2);tl2.onclick=()=>{const to=lang==='es'?'en':'es';clearInterval(TEMPO_T);lang=to;try{localStorage.setItem('rp-lang',lang)}catch{}apply();tutorial()};   // BRUNO in the other language, from the first line
 const words=()=>{pl.lastChild.textContent=w()[0];pl.setAttribute('aria-label',w()[0]);sk.textContent=w()[1]+' ›';again.textContent='▶ '+w()[2];tl2.textContent=lang==='es'?'ENGLISH':'ESPAÑOL';tl2.lang=lang==='es'?'en':'es'};
 const ap=apply;apply=function(){ap();words()};
 function load(at){cur=shape();go.classList.toggle('wide',cur==='land');go.style.setProperty('--p','url('+F[cur][1]+')');v.poster=F[cur][1];v.src=F[cur][0]+(at?'#t='+at.toFixed(2):'');v.load()}
 const hold=()=>{live=false;pl.hidden=false;go.classList.add('wait')};
 function play(){pl.hidden=true;go.classList.remove('wait');let p;try{p=v.play()}catch{return hold()}if(p)p.then(()=>{live=true},e=>{if(on&&e&&e.name==='NotAllowedError')hold()});clearTimeout(T);T=setTimeout(()=>{sk.hidden=false},1200)}
 function unlock(){try{TA.muted=false;TA.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';TSRC='';const p=TA.play();if(p)p.catch(()=>{})}catch{}}   // iPhone: the tap that begins the ceremony also lets BRUNO speak after it
 function start(next){on=true;then=next;go.hidden=false;go.classList.remove('out','dark');sk.hidden=true;v=doc.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.disablePictureInPicture=true;v.onended=end;v.onerror=()=>{if(on)end()};go.insertBefore(v,pl);words();load();play()}
 function end(){if(!on)return;on=live=false;clearTimeout(T);pl.hidden=sk.hidden=true;go.classList.remove('wait');go.classList.add('dark');const s=v,a=s.volume,t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/750);try{s.volume=a*(1-k)}catch{}if(k<1)requestAnimationFrame(f)})();   // the picture and the music fade to black
  setTimeout(()=>{try{s.pause()}catch{}s.removeAttribute('src');s.load();s.remove();then&&then();requestAnimationFrame(()=>go.classList.add('out'));setTimeout(()=>{if(!on)go.hidden=true},1050)},800)}                                       // ...and the black opens on BRUNO
 addEventListener('resize',()=>{if(!on||shape()===cur)return;const at=v.currentTime,was=live;load(at);if(was)play()});   // the phone turned: the same moment, in the other edition
 pl.onclick=()=>{unlock();play()};sk.onclick=()=>{unlock();end()};again.onclick=()=>{unlock();start(()=>goStart())};
 const bruno=()=>brunoLesson(lang);let seen=false;try{seen=sessionStorage.getItem('hoopdom-opening')==='1'}catch{}words();
 if(!seen&&!/[?&]opening=0/.test(location.search)){try{sessionStorage.setItem('hoopdom-opening','1')}catch{}start(bruno)}
 return{start,end,state:()=>({on,live,cur,t:v?v.currentTime:0,wait:!pl.hidden})}})();

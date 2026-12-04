/* HOOPORIA — the cinematic storefront (hooporia.com).
   A page apart from the games: it reads one key (whether this device remembers an access code,
   to say CONTINUE PLAYING) and the shared language choice. It changes nothing in any game,
   licence, record or preference, sends nothing anywhere, and sells nothing. */
/* hero: the championship arena — four beams, the trophy, gold light. Live canvas, no video, no sound. */
(function(){
  var cv=document.getElementById('hc'),x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();
  function size(){var r=Math.min(2,devicePixelRatio||1);cv.width=cv.clientWidth*r;cv.height=cv.clientHeight*r;return r}
  var r=size();addEventListener('resize',function(){r=size()});
  var conf=CHAMP.confetti(11,60);
  function f(now){var W=cv.width/r,H=cv.height/r,t=still?2.4:(now-t0)/1000,desk=W>=900;
    x.setTransform(r,0,0,r,0,0);
    CHAMP.stage(x,W,H,t,{crowd:.8,floor:1,beams:[1,1,1,1],gold:.35});
    var sz,cx,base;if(desk){sz=Math.min(H*.5,460);cx=W*.72;base=H*.74}else{
      /* the trophy always sits above the hero text, whatever the screen height */
      var top=document.querySelector('.hero .inner').getBoundingClientRect().top-cv.getBoundingClientRect().top;
      base=Math.min(H*.3,top-8);sz=Math.max(90,Math.min(W*.5,H*.21,(base-12)/1.02));cx=W/2}
    CHAMP.rays(x,cx,base-sz*.62,Math.max(W,H)*.7,t,.75);
    CHAMP.trophy(x,cx,base,sz,t,{glow:1});
    if(!still)CHAMP.drawConfetti(x,W,H,t,conf,.55);
    if(!still)requestAnimationFrame(f)}
  requestAnimationFrame(f);
})();

/* words */
var EN={nGames:'GAMES',nFilm:'TRAILER',nProg:'PROGRAMS',login:'LOG IN',presents:'GOSTAR DIGITAL PRESENTS',t1:'FOUR GAMES',t2:'FOUR CINEMATIC WORLDS',t3:'ONE CHAMPIONSHIP',play:'▶ PLAY NOW',watch:'🎬 WATCH TRAILER',get:'GET ACCESS',
 colK:'THE COLLECTION',colH:'FOUR CINEMATIC WORLDS',colP:'Every game is its own world: its own color, music, opening and celebration. CINEMATIC or CLASSIC, under the same licence.',
 rcS:'SEE THE PLAY. RUN IT IN ORDER.',rcP:'The play lights up once. Memorize it and tap it back in order before the shot clock. Every level, a longer play.',
 rgS:'WATCH THE TAPE. SPOT THE CHANGE.',rgP:'Study the play like in the film room. Something moved: find it and mark it with the telestrator.',
 rpS:'HEAR THE CHAIN. DROP IT.',rpP:'Every spot has its own note. The chain grows song after song: listen, replay it and don’t miss one.',
 ftS:'FOLLOW THE SEQUENCE. ONE MORE EVERY ROUND.',ftP:'Five balls in the gold arena. Watch which one lights up, repeat the sequence and defend the fortress round after round.',playG:'PLAY →',
 fourK:'THE SIGNATURE COMPETITION',fourEd:'CHAMPIONSHIP EDITION',fourP:'Four 60-second stations, one after another. A championship entrance, cinematic transitions, a live scoreboard, the grand finale and the golden trophy. Your best championship total is kept on your device.',enter4:'▶ ENTER THE CHAMPIONSHIP',
 j1:'THE ENTRANCE',j2:'STATION 1 OF 4',j3:'THE SCOREBOARD',j4:'THE HAND-OFF',j5:'THE TROPHY',filmK:'THE TRAILER',filmH:'WATCH THE CHAMPIONSHIP',filmC:'Tap to watch · 75 seconds',pos1:'BASKETBALL BEYOND THE COURT.',pos2:'FOR EVERYONE. EVERY DAY.',pos1f:'BASKETBALL BEYOND THE COURT.',fTerms:'Terms of Use',fPriv:'Privacy Policy',fContact:'Contact',
 progK:'FOR PLAYERS AND PROGRAMS',progH:'GET ACCESS',progP:'Access-code licences for players, teams, clubs, academies, schools, municipalities and sponsors. Introductory prices.',skip:'Skip to content',enter4n:'Log in with your access code and choose THE FOUR in the lobby.',askN:'Opens an email to gostardigital@gmail.com. This is an inquiry, not a purchase: nothing is charged here.',cont:'▶ CONTINUE PLAYING',contS:'▶ CONTINUE',ask1:'ASK ABOUT THIS PLAN →',
 tax:'Licences cover the software. On-site organization, travel, equipment, staffing, venue and prizes are not included and are quoted separately. Prices in US dollars; IVU applies in Puerto Rico. Existing contracts and codes are honoured until they expire.',
 askH:'BRING HOOPORIA TO YOUR PROGRAM',askP:'Ask for a demo or a quote for your team, club, academy, school, municipality — or as a sponsor.',askB:'REQUEST A DEMO',
 accK:'PLAYERS AND COACHES',accH:'ALREADY HAVE YOUR CODE?',a1:'Log in with your access code',a1s:'The same entrance as always. Your licence, records and achievements stay the same.',a2s:'Progress by game and by age group.'};
var ES={};document.querySelectorAll('[data-t]').forEach(function(e){ES[e.dataset.t]=e.textContent});
ES.cont='▶ SEGUIR JUGANDO';ES.contS='▶ SEGUIR';ES.ask1='PREGUNTAR POR ESTE PLAN →';
/* the approved plans, word for word from programas.html */
var PL=[['Jugador','Player','$4.99',{es:'/mes',en:'/month'},{es:'o $39/año',en:'or $39/year'},{es:['1 jugador, todos los juegos','1 código personal · hasta 2 dispositivos','Récords personales y logros','Soporte por correo: respuesta en 2 días laborables'],en:['1 player, every game','1 personal code · up to 2 devices','Personal records and achievements','Email support: reply within 2 business days']}],
 ['Equipo','Team','$149',{es:'/temporada de 4 meses',en:'/4-month season'},null,{es:['1 código de equipo · hasta 15 dispositivos (uno por jugador)','1 código Coach View · 1 dispositivo','Vence al terminar la temporada de 4 meses','Soporte: respuesta en 2 días laborables'],en:['1 team code · up to 15 devices (one per player)','1 Coach View code · 1 device','Ends when the 4-month season ends','Support: reply within 2 business days']}],
 ['Club / Academia','Club / Academy','$499',{es:'/año',en:'/year'},null,{es:['Códigos por categoría · hasta 150 dispositivos en total','Hasta 10 códigos Coach View (1 dispositivo cada uno)','Kit THE FOUR CUP: reglas, plantillas y ayuda remota','Soporte: respuesta en 1 día laborable'],en:['Codes by category · up to 150 devices in total','Up to 10 Coach View codes (1 device each)','THE FOUR CUP kit: rules, templates and remote setup help','Support: reply within 1 business day']},1],
 ['Escuela','School','$599',{es:'/año',en:'/year'},null,{es:['1 plantel · hasta 410 dispositivos (400 estudiantes + 10 pantallas de salón)','Hasta 10 códigos Coach View para el personal','Kit THE FOUR CUP: reglas, plantillas y ayuda remota','Soporte: respuesta en 1 día laborable'],en:['1 campus · up to 410 devices (400 students + 10 classroom screens)','Up to 10 Coach View codes for staff','THE FOUR CUP kit: rules, templates and remote setup help','Support: reply within 1 business day']}],
 ['Municipio','Municipal','$1,500',{es:'/año',en:'/year'},null,{es:['Códigos por sede o categoría · hasta 600 dispositivos en total','Hasta 25 códigos Coach View (1 dispositivo cada uno)','Kit THE FOUR CUP para la copa municipal','Soporte: respuesta en 1 día laborable + llamada mensual de 30 minutos'],en:['Codes by site or category · up to 600 devices in total','Up to 25 Coach View codes (1 device each)','THE FOUR CUP kit for the municipal cup','Support: reply within 1 business day + 30-minute monthly call']}],
 ['Patrocinador','Sponsor','$1,000',{es:'/temporada de 4 meses',en:'/4-month season'},null,{es:['"THE FOUR presentado por" en el evento','Créditos en materiales de entrenadores y familias','Premiación con el patrocinador','Opcional: cubrir licencias de un club o municipio'],en:['"THE FOUR presented by" at the event','Credits on coach and family materials','Awards with the sponsor','Optional: cover licences for a club or municipality']},0,1]];
var MAIL='gostardigital@gmail.com';
function mailto(subject){return 'mailto:'+MAIL+'?subject='+encodeURIComponent(subject)}
var remembered=false;try{remembered=!!localStorage.getItem('hm-remember')}catch(e){}
function paint(L){document.documentElement.lang=L;var D=L==='en'?EN:ES;
 document.querySelectorAll('[data-t]').forEach(function(e){if(D[e.dataset.t])e.textContent=D[e.dataset.t]});
 document.querySelectorAll('.lang button').forEach(function(b){b.classList.toggle('on',b.dataset.l===L);b.setAttribute('aria-pressed',String(b.dataset.l===L))});
 if(remembered){document.querySelector('.hero [data-play]').textContent=D.cont;document.querySelector('.login').textContent=D.contS}
 document.getElementById('plans').innerHTML=PL.map(function(p){var who=(L==='en'?p[1]:p[0]);return '<div class="plan'+(p[6]?' top':'')+'"><div class="who">'+who+'</div><div class="price">'+(p[7]?'<small style="margin:0 6px 0 0">'+(L==='en'?'from':'desde')+'</small>':'')+p[2]+'<small>'+p[3][L]+'</small></div>'+(p[4]?'<div style="color:var(--mu);font-size:.8rem;margin:-4px 0 8px">'+p[4][L]+'</div>':'')+'<ul>'+p[5][L].map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul><a class="ask1" href="'+mailto('HOOPORIA — '+p[1]+' licence inquiry')+'">'+D.ask1+'</a></div>'}).join('');
 document.getElementById('askMail').href=mailto(L==='en'?'HOOPORIA — demo request':'HOOPORIA — solicitud de demostración');}
document.querySelectorAll('.lang button').forEach(function(b){b.onclick=function(){try{localStorage.setItem('rp-lang',b.dataset.l)}catch(e){}paint(b.dataset.l)}});
var L0='es';try{if(localStorage.getItem('rp-lang')==='en')L0='en'}catch(e){}
var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='es')L0=q;
paint(L0);

/* the trailer: nothing plays until it is asked for; the phone gets the vertical master, wide screens the 16:9 presentation */
(function(){var tv=document.getElementById('tv'),v=document.getElementById('tvV');
 function open(){var wide=innerWidth>innerHeight&&innerWidth>=700,src=wide?'storefront/trailer-desktop.mp4':'storefront/trailer-mobile.mp4';
  if(v.getAttribute('src')!==src){v.setAttribute('src',src)}tv.classList.add('on');document.body.style.overflow='hidden';try{var p=v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}document.getElementById('tvX').focus()}
 function close(){v.pause();tv.classList.remove('on');document.body.style.overflow=''}
 document.querySelectorAll('[data-trailer]').forEach(function(b){b.addEventListener('click',open)});
 document.getElementById('tvX').addEventListener('click',close);tv.addEventListener('click',function(e){if(e.target===tv)close()});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&tv.classList.contains('on'))close()});})();

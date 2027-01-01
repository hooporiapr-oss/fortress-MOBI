"""HOOPORIA.COM around its flagship (John Burgos, 31 Dec 2026, 14:38 to 14:42): the opening film, then the game selection. THE MAIN EVENT: BASKETBALL DOMINOES. THE TRAINING EXPERIENCE: SHOT CLOCK, INFINITY, PRISM, PULSE. THE DISCOVERY EXPERIENCE: LEGENDS.
THE FOUR leaves this page and stays whole at HOOPORIA.MOBI. One pass, five premium games, $1.99, 90 days. python3 development/flagship/home.py, then development/search/apply.py (which writes /es/, /cinematic/ and the sitemap)."""
import pathlib, re
H = pathlib.Path(__file__).resolve().parent; R = H.parent.parent; s = (H / 'home-approved-2026-12-30.html').read_bytes().decode('utf-8')
def r(a, b, n=1):
    global s; assert s.count(a) == n, (a[:110], s.count(a)); s = s.replace(a, b)
def cut(a, b, new):
    global s; assert s.count(a) == 1, (a[:90], s.count(a)); i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
# ---- the grand opening: the approved film, and one touch for its sound
cut('<div id="open" role="dialog" aria-label="HOOPORIA">', '<header class="top"', '''<div id="open" class="film" role="dialog" aria-label="HOOPORIA">
  <div class="obg"></div><video id="oV" playsinline preload="auto" disablepictureinpicture></video>
  <button class="btn chrome" id="oGo" type="button" hidden>▶ <span data-i="enter">ENTER</span></button>
  <button class="btn chrome" id="oSnd" type="button" hidden>♪ <span data-i="snd">TAP FOR SOUND</span></button>
  <button class="chip" id="oSkip" data-i="skip">Skip ›</button>
</div>

''')
r('</style>\n</head>', '''#open.film{background:#000;display:block}#open .obg{position:absolute;inset:-8%;background:center/cover no-repeat;filter:blur(36px) brightness(.3)}#open video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .75s ease}#open.dark video,#open.dark .obg{opacity:0;transition:opacity .75s ease}
#open.film .btn{position:absolute;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap}#open.film #oGo{top:46%}#open.film #oSnd{bottom:calc(78px + env(safe-area-inset-bottom));min-height:52px}#open .btn[hidden]{display:none}@media(max-height:480px){#open.film #oSnd{bottom:calc(16px + env(safe-area-inset-bottom))}}
/* the main event */
#main{padding-bottom:20px}#w4 .lens::after{background:linear-gradient(90deg,var(--bg) 0%,rgba(3,5,15,.86) 30%,rgba(3,5,15,.1) 66%),linear-gradient(0deg,var(--bg),transparent 24%),linear-gradient(180deg,var(--bg),transparent 16%)!important}#w4{--bg:#03050f;--c:#5b8cff;--grad:linear-gradient(180deg,#fff7d6,#ffd264 38%,#b77616 60%,#ffe28c)}#w4 .uni{color:#ffe28c}#w4 .steps i{background-color:#0b1740;border-color:rgba(255,210,122,.6);color:#ffe28c}#w4 .steps li{color:#dbe5fb}#w4 .inc{color:#cfdcff}
#w4 .phone,#w5 .phone{position:absolute;right:7vw;top:50%;transform:translateY(-50%);width:min(25vw,330px);z-index:1;border-radius:34px;border:3px solid #e9c566;box-shadow:0 30px 90px #000,0 0 70px rgba(80,130,255,.35);display:block}
.btn.royal{color:#fff;background:linear-gradient(180deg,#4d7bf0,#1f3fa8 60%,#10246a);box-shadow:0 0 0 1px rgba(255,220,140,.7),0 12px 40px rgba(60,110,255,.35)}.doors .names small{display:block;margin-top:4px;font-size:.86em;font-weight:600;color:#ffe28c;letter-spacing:.02em}
.door.m::after{background:linear-gradient(0deg,rgba(3,5,15,.96) 0%,rgba(3,5,15,.5) 38%,transparent 68%),linear-gradient(180deg,#03050f 0%,transparent 20%)}.door .main-c{background:linear-gradient(180deg,#fff7d6,#ffd264 40%,#c98a1e 70%,#ffe28c);-webkit-background-clip:text;background-clip:text;color:transparent}.main-c{background:linear-gradient(180deg,#fff7d6,#ffd264 40%,#c98a1e 70%,#ffe28c);-webkit-background-clip:text;background-clip:text;color:transparent}
.doors{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)}.door .big{font-size:clamp(38px,4.6vw,84px)}
#w5{--bg:#0a0301;--c:#ff7a2a;--grad:linear-gradient(180deg,#ffffff,#ffd9b0 34%,#ff7a2a 72%,#d8310c);background:var(--bg)}#w5 .uni{color:#ffb38a}#w5 .inc{color:#ffcfb0}#w5 .in{display:block}#w5 .in>*{max-width:min(44vw,540px)}#w5 .lens video,#w5 .lens img{object-position:50% 40%;left:12%;width:88%}#w5 .lens::after{background:linear-gradient(90deg,var(--bg) 0%,var(--bg) 12.5%,rgba(10,3,1,.8) 32%,rgba(10,3,1,.04) 58%),linear-gradient(0deg,var(--bg),transparent 24%),linear-gradient(180deg,var(--bg),transparent 16%)}
@media (max-width:1100px) and (orientation:portrait),(max-width:820px){.doors{grid-template-columns:1fr;grid-template-rows:1.35fr 1fr 1fr}#w4 .phone,#w5 .phone{position:static;transform:none;width:min(62vw,280px);margin:10px auto 56px}#w5 .in>*{max-width:none}#w5 .lens{aspect-ratio:4/5;max-height:70svh;margin-top:0}#w5 .lens video,#w5 .lens img{left:0;width:100%}#w5 .lens::after{background:linear-gradient(0deg,var(--bg),transparent 34%)}#w5 .in{margin-top:-60px;padding-top:0}.door .big{font-size:clamp(38px,11vw,72px)}}
@media (max-width:480px){.stage .row .btn{padding:0 14px;letter-spacing:.06em;text-indent:.06em;font-size:clamp(14px,4vw,16px)}}
</style>
</head>''')
# ---- the way around
cut('<nav aria-label="Main">', '</nav>', '<nav aria-label="Main"><a href="#main" data-i="nMain">MAIN EVENT</a><a href="#train" data-i="nTrain">TRAINING</a><a href="#discover" data-i="dDisc">DISCOVER</a><a href="#trailer" data-i="nTrailer">TRAILER</a>')
cut('  <div class="doors rv d3">', '\n</section>', '''  <div class="doors rv d3">
    <a class="door a m" href="#main"><img src="/cinematic/media/world-dominoes-landscape.webp" alt=""><video muted playsinline loop preload="none" data-hero="/cinematic/media/world-dominoes-landscape.mp4"></video><span class="big main-c" data-i="dMain">THE MAIN EVENT</span><span class="names">BASKETBALL DOMINOES<small data-i="one1">ONE ON ONE. FIRST TO 100.</small></span></a>
    <a class="door b" href="#train"><img src="/cinematic/media/world-infinity.webp" alt=""><video muted playsinline loop preload="none" data-hero="/cinematic/media/world-infinity.mp4"></video><span class="big comp-c" data-i="dTrain">TRAINING</span><span class="names">SHOT CLOCK<br>INFINITY · PRISM · PULSE</span></a>
    <a class="door c" href="#discover"><img src="/cinematic/media/world-legends-landscape.webp" alt=""><video muted playsinline loop preload="none" data-hero="/cinematic/media/world-legends-landscape.mp4"></video><span class="big myth-c" data-i="dDisc">DISCOVER</span><span class="names" data-i="dLeg">LEGENDS ART GALLERY</span></a>
  </div>''')
s = s.replace('.door>img,.door>video{', '.door>img,.door picture img,.door>video{').replace('.door.a>img,.door.a>video{object-position:100% 50%}', '.door.a>img,.door.a>video{object-position:50% 45%}.door.b>img,.door.b>video{object-position:80% 50%}')
# ---- THE MAIN EVENT, THE TRAINING EXPERIENCE
a = s.index('<section class="chapter" id="play" data-s>'); b = s.index('<section id="trailer" data-s>'); c = s.index('<section class="world" id="w1"'); d = s.index('<section class="chapter" id="compete" data-s>'); e = s.index('<div id="theater"'); trailer, trilogy = s[b:c], s[c:d]
main = '''<section class="chapter" id="main" data-s><h2 class="big main-c rv" data-i="mainT">The main event</h2><p class="rv d1" data-i="mainP">Real dominoes. Golden basketballs. You against one rival, first to one hundred points.</p></section>
<section class="world stage" id="w4" data-s data-motif="dom">
  <div class="lens"><picture><source media="(max-aspect-ratio:1/1)" srcset="/dominoes/media/journey/opening-portrait.webp"><img src="/dominoes/media/journey/opening-landscape.webp" alt="" loading="lazy"></picture></div>
  <div class="in"><h2 class="rv">BASKETBALL<br>DOMINOES</h2><div class="uni rv d1" data-i="one1">ONE ON ONE. FIRST TO 100.</div>
    <p class="d rv d2" data-i="w4d"></p><ol class="steps rv d3" id="steps"></ol><div class="row rv d4"><a class="btn chrome" href="/dominoes/?play=solo" data-go data-i="pSolo">▶ PLAY SOLO</a><a class="btn royal" href="/dominoes/?play=friend" data-go data-i="pFriend">PLAY A FRIEND</a><a class="btn line" href="/dominoes/training-camp/" data-go data-i="pCamp">TRAINING CAMP: FREE</a><button class="btn gild" type="button" data-buy data-i="gca">GET COMPLETE ACCESS — $1.99</button></div><p class="inc rv d4" data-i="gcs">Five premium games. 90 days. One payment. No subscription.</p></div>
  <img class="phone" src="/dominoes/media/flagship-match.webp" width="390" height="664" alt="BASKETBALL DOMINOES" loading="lazy">
</section>

<section class="chapter" id="train" data-s><h2 class="big comp-c rv" data-i="trainT">The training experience</h2><p class="rv d1" data-i="trainP">Four games that sharpen the player in you: speed, focus, memory and rhythm.</p></section>
<section class="world stage" id="w5" data-s data-motif="dom">
  <div class="lens"><picture><source media="(max-aspect-ratio:1/1)" srcset="/dominoes/media/journey/crimson-portrait.webp"><img src="/dominoes/media/journey/crimson-landscape.webp" alt="" loading="lazy"></picture></div>
  <div class="in"><h2 class="rv">SHOT CLOCK</h2><div class="uni rv d1" data-i="w5u">BEAT THE CLOCK.</div><p class="d rv d2" data-i="w5d"></p><div class="row rv d3"><a class="btn ember" href="/shot-clock/" data-go data-i="w5p">▶ PLAY SHOT CLOCK</a></div><p class="inc rv d4" data-i="w5i">Official daily and weekly rankings, every result verified.</p></div>
  <img class="phone" src="/dominoes/media/shot-clock.webp" width="390" height="664" alt="SHOT CLOCK" loading="lazy">
</section>
'''
s = s[:a] + main + trilogy + trailer + '\n' + s[e:]
# ---- one pass, five games
r('<a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a><a class="cp" href="#w4">BASKETBALL DOMINOES</a>', '<a class="cp" href="#w4">BASKETBALL DOMINOES</a><a href="#w5">SHOT CLOCK</a><a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a>')
r('<a href="#w5">THE FOUR</a> <span aria-hidden="true">·</span> <a href="#w6" data-i="freeL">', '<a href="/dominoes/training-camp/" data-i="freeC">BRUNO\'S TRAINING CAMP</a> <span aria-hidden="true">·</span> <a href="#w6" data-i="freeL">')
r('<div class="links"><a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a><a href="#w4">BASKETBALL DOMINOES</a><a href="#w5">THE FOUR</a>', '<div class="links"><a href="/dominoes/">BASKETBALL DOMINOES</a><a href="/dominoes/training-camp/" data-i="freeC">BRUNO\'S TRAINING CAMP</a><a href="/shot-clock/">SHOT CLOCK</a><a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a>')
r("SHOP=[['all','#play']]", "SHOP=[['all','#main']]"); r("$(o?'play':'buy')", "$(o?'main':'buy')")
# ---- the words
def word(l, k, v):
    global s; i = s.index("\n en:{" if l == 'en' else "\n es:{"); m = re.compile(r"(?<![\w$])" + k + r":'(?:[^'\\]|\\.)*'").search(s, i) if not isinstance(v, list) else None; q = lambda x: "'" + x.replace("'", "\\'").replace('\n', '\\n') + "'"
    if m and (l == 'es' or m.start() < s.index("\n es:{")): s = s[:m.start()] + k + ':' + q(v) + s[m.end():]
    else: j = s.index('presents:', i); s = s[:j] + k + ':' + q(v) + ',' + s[j:]
for l, W in {'en': {'snd': 'TAP FOR SOUND', 'nMain': 'MAIN EVENT', 'nTrain': 'TRAINING', 'dMain': 'THE MAIN EVENT', 'dTrain': 'TRAINING', 'one1': 'ONE ON ONE. FIRST TO 100.', 'mainT': 'The main event', 'mainP': 'Real dominoes. Golden basketballs. You against one rival, first to one hundred points.', 'trainT': 'The training experience', 'trainP': 'Four games that sharpen the player in you: speed, focus, memory and rhythm.',
    'w4d': 'Match the numbers, empty your hand and count the points your rival still holds. The scoreboard does the arithmetic. Finish with a domino that fits both ends and the arena calls it: HOOPORIA! 25 extra points.', 'pSolo': '▶ PLAY SOLO', 'pFriend': 'PLAY A FRIEND', 'pCamp': 'TRAINING CAMP: FREE', 'gcs': 'Five premium games. 90 days. One payment. No subscription.',
    'w5u': 'BEAT THE CLOCK.', 'w5d': 'Twenty-eight dominoes against time. Match a number at center court, on the beat, faster than anyone. Then take THE FINAL SHOT™.', 'w5p': '▶ PLAY SHOT CLOCK', 'w5i': 'Official daily and weekly rankings, every result verified.', 'buyH': 'FIVE PREMIUM GAMES.\n90 DAYS. $1.99.', 'freeC': "BRUNO'S TRAINING CAMP", 'pcd': 'PLAY. TRAIN. DISCOVER.', 'old': 'Already have a HOOPORIA pass? It opens all five games until its original end date, at no additional charge.', 'tBuy': 'GET ALL FIVE GAMES · $1.99', 'best': 'FIVE PREMIUM GAMES'},
  'es': {'snd': 'TOCA PARA OÍR', 'nMain': 'EVENTO PRINCIPAL', 'nTrain': 'ENTRENAR', 'dMain': 'EL EVENTO PRINCIPAL', 'dTrain': 'ENTRENAR', 'one1': 'UNO CONTRA UNO. A 100 PUNTOS.', 'mainT': 'El evento principal', 'mainP': 'Dominó de verdad. Balones dorados. Tú contra un rival, a cien puntos.', 'trainT': 'La experiencia de entrenamiento', 'trainP': 'Cuatro juegos que afinan al jugador que llevas dentro: velocidad, enfoque, memoria y ritmo.',
    'w4d': 'Iguala los números, juega todas tus fichas y gana los puntos que le queden a tu rival. El marcador lleva la cuenta. Termina con una ficha que sirva en las dos puntas y la arena lo canta: ¡HOOPORIA! 25 puntos más.', 'pSolo': '▶ JUGAR SOLO', 'pFriend': 'JUGAR CON UN AMIGO', 'pCamp': 'CAMPAMENTO DE BRUNO: GRATIS', 'gcs': 'Cinco juegos premium. 90 días. Un solo pago. Sin suscripción.',
    'w5u': 'VENCE AL RELOJ.', 'w5d': 'Veintiocho fichas contra el tiempo. Iguala un número en el centro de la cancha, a tiempo y más rápido que nadie. Luego lanza EL TIRO FINAL.', 'w5p': '▶ JUGAR SHOT CLOCK', 'w5i': 'Rankings oficiales diarios y semanales, con cada resultado verificado.', 'buyH': 'CINCO JUEGOS PREMIUM.\n90 DÍAS. $1.99.', 'freeC': 'EL CAMPAMENTO DE BRUNO', 'pcd': 'JUEGA. ENTRENA. DESCUBRE.', 'old': '¿Ya tienes un pase de HOOPORIA? Abre los cinco juegos hasta su fecha de fin original, sin cargo adicional.', 'tBuy': 'COMPRAR LOS CINCO JUEGOS · $1.99', 'best': 'CINCO JUEGOS PREMIUM'}}.items():
    for k, v in W.items(): word(l, k, v)
r("'INFINITY, PRISM, PULSE and BASKETBALL DOMINOES.'", "'BASKETBALL DOMINOES, SHOT CLOCK, INFINITY, PRISM and PULSE.'"); r("'INFINITY, PRISM, PULSE y BASKETBALL DOMINOES.'", "'BASKETBALL DOMINOES, SHOT CLOCK, INFINITY, PRISM y PULSE.'")
r("w4s:[['The Grand Opening Ceremony','The lights go up and the arena is yours.'],['HOW TO PLAY with BRUNO™','An interactive lesson. He speaks, you play.'],['THE LEGENDARY JOURNEY™','Four kingdoms in every game, then THE CONVERGENCE.'],['The fastest time wins','Official daily and weekly rankings, every result verified.']]",
  "w4s:[['PLAY SOLO','Three computer rivals: ROOKIE, PRO and LEGEND.'],['BRUNO\\'S ACADEMY','Never played? Ten free lessons, no registration.'],['FOUR KINGDOMS','A new kingdom every round, then THE CONVERGENCE.'],['PLAY A FRIEND','Send a link and play one on one, wherever you both are.']]")
r("w4s:[['La gran ceremonia de apertura','Se encienden las luces y la arena es tuya.'],['CÓMO JUGAR con BRUNO™','Una lección interactiva. Él habla, tú juegas.'],['EL VIAJE LEGENDARIO™','Cuatro reinos en cada juego y, al final, LA CONVERGENCIA.'],['Gana el tiempo más rápido','Rankings oficiales diarios y semanales, con cada resultado verificado.']]",
  "w4s:[['JUGAR SOLO','Tres rivales de la computadora: NOVATO, PRO y LEYENDA.'],['LA ACADEMIA DE BRUNO','¿Nunca has jugado? Diez lecciones gratis, sin registro.'],['CUATRO REINOS','Un reino nuevo en cada mano y, al final, LA CONVERGENCIA.'],['JUGAR CON UN AMIGO','Envía un enlace y jueguen uno contra uno, dondequiera que estén.']]")
r("['▶','','♛','1ST'][i]", "['1','','♛','1v1'][i]")
# ---- the opening, once per visit
cut("var op=$('open'),oT=[];", "/* ═════ INTO A WORLD", """var op=$('open'),oV=$('oV'),ending=false,F=innerHeight>innerWidth?'PORTRAIT':'LANDSCAPE';
function enter(){if(ending)return;ending=true;try{sessionStorage.setItem('hooporia-film','1')}catch(e){}op.classList.add('dark');$('oSnd').hidden=$('oGo').hidden=true;var a=oV.volume,t0=performance.now();(function f(){var k=Math.min(1,(performance.now()-t0)/750);try{oV.volume=a*(1-k)}catch(e){}if(k<1)requestAnimationFrame(f)})();
  setTimeout(function(){try{oV.pause()}catch(e){}op.classList.add('gone');flare=1;reveal();setTimeout(function(){op.remove()},1300)},RM?100:780)}
var seen=false;try{seen=sessionStorage.getItem('hooporia-film')==='1'}catch(e){}
if(seen||location.hash||/store_(paid|cancel)=/.test(location.search)){op.remove();reveal()}else{
  /* the film starts by itself; where no sound is allowed before a touch it starts silent at once, and one touch begins it again with its soundtrack */
  var set=function(at){oV.poster='/dominoes/media/OPENING-'+F+'.jpg';op.firstElementChild.style.backgroundImage='url('+oV.poster+')';oV.src='/dominoes/media/OPENING-'+F+'.mp4'+(at?'#t='+at.toFixed(2):'')},go=function(q){oV.muted=q;$('oSnd').hidden=!q;$('oGo').hidden=true;var p=oV.play();if(p)p.catch(function(e){if(ending||e.name!=='NotAllowedError')return;if(q){$('oSnd').hidden=true;$('oGo').hidden=false}else go(true)})},loud=function(){try{oV.currentTime=0}catch(e){}go(false)};
  oV.onended=enter;oV.onerror=enter;$('oSkip').onclick=function(e){e.stopPropagation();enter()};op.onclick=function(){if(!ending&&(oV.muted||oV.paused))loud()};addEventListener('resize',function(){var n=innerHeight>innerWidth?'PORTRAIT':'LANDSCAPE';if(ending||n===F||!op.isConnected)return;F=n;var at=oV.currentTime,q=oV.muted;set(at);go(q)});set(0);go(false)}

""")
# ---- THE FULL JOURNEY (John Burgos, 31 Dec 2026, 15:59): one link to the whole film, in the site's own theater; its closing billboard stays clear
cut('  <div class="hl gold rv d2" data-i="one">', '\n', '  <div class="hl gold rv d2" data-i="one">ONE WORLD. ONE PASSION.</div>\n  <button class="fj rv d2" id="fullJ" type="button" data-i="fullJ">▶ WATCH THE FULL JOURNEY</button>')
r('#theater{position:fixed;', '.fj{margin-top:6px;min-height:44px;padding:0 14px;border:0;background:none;color:#ffe2a0;font-family:inherit;font-weight:700;font-size:clamp(14px,1.5vw,17px);line-height:1.2;letter-spacing:.12em;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;cursor:pointer}.fj:hover{color:#fff}#theater.journey .te{display:none!important}\n#theater{position:fixed;')
r("function edition(){return th.dataset.dir+'hooporia-trailer-'", "var REEL='trailer';function edition(){return th.dataset.dir+'hooporia-'+REEL+'-'")
r('load(done?67.36:at)', "load(done?(REEL==='journey'?52.2:67.36):at)")
r("$('bigplay').onclick=playT;", "function reel(n){REEL=n;th.classList.toggle('journey',n==='journey');playT()}$('bigplay').onclick=function(){reel('trailer')};$('fullJ').onclick=function(){reel('journey')};")
word('en', 'fullJ', '▶ WATCH THE FULL JOURNEY'); word('es', 'fullJ', '▶ VER EL VIAJE COMPLETO')
# ---- SMOOTH FILMS (John Burgos, 31 Dec 2026, 16:17 to 16:23). While a film is on the screen the page behind it rests: no sky, no background clips, nothing repainted. The border of the opening is a small picture already blurred.
# A film that does not start, stops, or freezes under its sound gives way to the homepage at once.
r("/dominoes/media/OPENING-'+F+'.jpg'", "/dominoes/media/GRAND-OPENING-'+F+'.jpg'"); r("/dominoes/media/OPENING-'+F+'.mp4'", "/dominoes/media/GRAND-OPENING-'+F+'.mp4'"); r("'url('+oV.poster+')'", "'url('+oV.poster.replace('.jpg','-GLOW.jpg')+')'")
r('background:center/cover no-repeat;filter:blur(36px) brightness(.3)}', 'background:center/cover no-repeat}')
r('</style>\n</head>', 'html.film main,html.film #top,html.film #sky{visibility:hidden}html.film #theater.on,html.film #legfilm.on{visibility:visible}\n</style>\n</head>')
r('var musicOn=false;\n', """var musicOn=false;
/* a film on the screen: the page behind it rests */
var DE=document.documentElement;function resting(){return DE.classList.contains('film')}
function rest(on){DE.classList.toggle('film',on);document.querySelectorAll('main video').forEach(function(v){if(on)v.pause();else if(v._in&&v._go)v._go()})}
/* a film that never starts, stops, or freezes under its sound: fail() */
function guard(v,alive,fail,S,Z){var N=function(){return performance.now()},rv='requestVideoFrameCallback' in v,n=0,c0=0,born=N(),lf=born,lm=born,lt=v.currentTime;
  if(rv)(function cb(){v.requestVideoFrameCallback(function(){n++;cb()})})();
  var id=setInterval(function(){if(!alive())return clearInterval(id);var w=N(),c=rv?n:v.getVideoPlaybackQuality?v.getVideoPlaybackQuality().totalVideoFrames:-1;
    if(document.hidden||v.paused||v.ended){lf=lm=w;if(!c)born=w;return}
    if(c<0||c!==c0){c0=c;lf=w}if(v.currentTime!==lt){lt=v.currentTime;lm=w}
    if(c===0?w-born>S:w-lf>Z||w-lm>Z){clearInterval(id);fail()}},300)}
""")
r("function draw(ts){var s=ts/1000;", "function draw(ts){if(resting())return requestAnimationFrame(draw);var s=ts/1000;")
r("if(v&&!RM){if(en.isIntersecting){if(!v.src)v.src=v.dataset.tall&&innerHeight>=innerWidth?v.dataset.tall:v.dataset.src;v.play().then(function(){var im=s.querySelector('.lens img');if(im)im.style.opacity=0}).catch(function(){})}else v.pause()}",
  "if(v&&!RM){v._in=en.isIntersecting;v._go=function(){if(!v.src)v.src=v.dataset.tall&&innerHeight>=innerWidth?v.dataset.tall:v.dataset.src;v.play().then(function(){var im=s.querySelector('.lens img');if(im)im.style.opacity=0}).catch(function(){})};if(!v._in)v.pause();else if(!resting())v._go()}")
r("var v=e.target;if(e.isIntersecting){if(!v.src)v.src=v.dataset.hero;v.play().catch(function(){})}else v.pause()", "var v=e.target;v._in=e.isIntersecting;v._go=function(){if(!v.src)v.src=v.dataset.hero;v.play().catch(function(){})};if(!v._in)v.pause();else if(!resting())v._go()")
r("op.classList.add('gone');flare=1;", "rest(false);op.classList.add('gone');flare=1;")
r("set(0);go(false)}", "rest(true);set(0);go(false);guard(oV,function(){return !ending},enter,8000,2500)}")
r("document.documentElement.style.overflow='hidden';load(0);", "document.documentElement.style.overflow='hidden';rest(true);load(0);if(REEL==='journey'&&!v._g){v._g=1;guard(v,function(){return v._g=th.classList.contains('on')&&REEL==='journey'?1:0},closeT,15000,8000)}")
r("function closeT(){if(!th.classList.contains('on'))return;", "function closeT(){if(!th.classList.contains('on'))return;rest(false);")
r("lE=lEd();lf.className='on';", "lE=lEd();lf.className='on';rest(true);"); r("function lClose(){if(!lf.classList.contains('on'))return;", "function lClose(){if(!lf.classList.contains('on'))return;rest(false);")
r("'hooporia-'+REEL+'-'", "'hooporia-'+(REEL==='journey'?'journey-film':REEL)+'-'")
# ---- ONE PASS, FIVE GAMES (31 Dec 2026, 16:23): the offer leaves the box of BASKETBALL DOMINOES and stands on its own with the five names
r('<button class="btn gild" type="button" data-buy data-i="gca">GET COMPLETE ACCESS — $1.99</button></div><p class="inc rv d4" data-i="gcs">Five premium games. 90 days. One payment. No subscription.</p></div>', '</div></div>')
r('<section class="chapter" id="train" data-s>', """<section class="onepass" id="pass" data-s><div class="k rv" data-i="buyK">ONE COMPLETE ACCESS PASS</div><h2 class="gold rv d1" data-i="opH">ALL FIVE GAMES. $1.99.</h2>
  <div class="pass5 rv d2"><a class="cp" href="#w4">BASKETBALL DOMINOES</a><a href="#w5">SHOT CLOCK</a><a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a></div>
  <div class="rv d3"><button class="btn gild" type="button" data-buy data-i="gca">GET COMPLETE ACCESS — $1.99</button></div><p class="inc rv d4" data-i="gcs">Five premium games. 90 days. One payment. No subscription.</p></section>

<section class="chapter" id="train" data-s>""")
s = s.replace('#pass5{', '#pass5,.pass5{').replace('#pass5 a{', '#pass5 a,.pass5 a{').replace('#pass5 a.cp{', '#pass5 a.cp,.pass5 a.cp{').replace('#pass5 a:hover{', '#pass5 a:hover,.pass5 a:hover{')
r('html.film main,', '.onepass{min-height:0;padding:72px 18px 64px;text-align:center;background:radial-gradient(ellipse at 50% 40%,#16233f,var(--ink) 75%);border-top:1px solid rgba(255,210,122,.3);border-bottom:1px solid rgba(255,210,122,.3)}.onepass h2{margin-top:12px;font-weight:800;font-size:clamp(30px,5vw,64px);line-height:1.08;letter-spacing:.04em}.onepass .btn{margin-top:30px}@media(max-width:480px){.onepass .btn{padding:0 16px;letter-spacing:.05em;text-indent:.05em;font-size:clamp(13px,3.9vw,16px);max-width:100%;white-space:nowrap}}.onepass .inc{margin-top:16px;font-size:clamp(16px,1.6vw,19px);color:#e3e1ee}\nhtml.film main,')
word('en', 'opH', 'ALL FIVE GAMES. $1.99.'); word('es', 'opH', 'LOS CINCO JUEGOS. $1.99.')
# ---- HOOPORIA LEGENDS ON HOLD (31 Dec 2026, 16:45): it leaves this site and launches on its own in 2027. Everything is kept: development/legends-hold/README.md
cut('<section id="discover" data-s', '<section id="buy" data-s>', '')
cut('    <a class="door c" href="#discover">', '  </div>\n</section>', '')
cut('<a href="#discover" data-i="dDisc">', '<a href="#trailer" data-i="nTrailer">TRAILER</a></nav>', '')
r(' <span aria-hidden="true">·</span> <a href="#w6" data-i="freeL">THE LEGENDS GALLERY</a>', ''); r('<a href="/legends/">LEGENDS</a>', '')
cut('/* ═════ HOOPORIA LEGENDS: one touch', "function reel(n)", '')
s = re.sub(r"MOT\.leg=function\(\)\{.*?\};\n", '', s, count=1, flags=re.S); r('html.film #theater.on,html.film #legfilm.on{', 'html.film #theater.on{')
for k in ('dDisc', 'dLeg', 'legT', 'legP', 'univ', 'freeL', 'w6d', 'w6p', 'w6s', 'w6f', 'lgW', 'lgG', 'lgF', 'lgP', 'lfS'): s = re.sub(r"(?<![\w$])" + k + r":'(?:[^'\\]|\\.)*',?", '', s)
s = '\n'.join(l for l in s.split('\n') if not re.match(r'^(#legfilm|#discover|#w6|/\* the film on the whole screen; it dissolves)', l))
word('en', 'pcd', 'PLAY. TRAIN.'); word('es', 'pcd', 'JUEGA. ENTRENA.')
r('</style>\n</head>', '.world .in>h2{max-width:none;width:max-content}.doors{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}@media (max-width:1100px) and (orientation:portrait),(max-width:820px){.doors{grid-template-columns:1fr;grid-template-rows:1.25fr 1fr}}\n</style>\n</head>')
# ---- FOUR EXPERIENCES (31 Dec 2026, 16:46): BASKETBALL DOMINOES leads as ONE; INFINITY, PRISM and PULSE follow as TWO, THREE and FOUR
kc = re.search(r'<div class="([^"]*)" data-i="w1k">', s).group(1)
r('<h2 class="rv">BASKETBALL<br>DOMINOES</h2>', f'<div class="wnum rv">01</div><div class="{kc}" data-i="w4k">EXPERIENCE ONE</div><h2 class="rv">BASKETBALL<br>DOMINOES</h2>')
for k, v in (('w3k', '04'), ('w2k', '03'), ('w1k', '02')): s, c = re.subn(r'<div class="wnum rv">\d\d</div>(<div class="[^"]*" data-i="' + k + '")', lambda m_: '<div class="wnum rv">' + v + '</div>' + m_[1], s); assert c == 1
for l, N in {'en': ('EXPERIENCE ONE', 'EXPERIENCE TWO', 'EXPERIENCE THREE', 'EXPERIENCE FOUR'), 'es': ('EXPERIENCIA UNO', 'EXPERIENCIA DOS', 'EXPERIENCIA TRES', 'EXPERIENCIA CUATRO')}.items():
    for k, v in zip(('w4k', 'w1k', 'w2k', 'w3k'), N): word(l, k, v)
s = re.sub(r'/\* DISCOVER: the LEGENDS art gallery \*/', '', s)
# ---- THE BASKETBALL DOMINOES FAMILY (31 Dec 2026, 16:56): the flagship, and four complementary games with the same golden basketballs
for g in ('infinity', 'prism', 'pulse'): s = s.replace(f'/cinematic/media/world-{g}.', f'/cinematic/media/world-{g}-golden.')
word('en', 'trainP', 'Four complementary games in the BASKETBALL DOMINOES family. The same golden basketballs, four ways to sharpen your speed, focus, memory and rhythm.')
word('es', 'trainP', 'Cuatro juegos complementarios de la familia BASKETBALL DOMINOES. Los mismos balones dorados y cuatro maneras de afinar tu velocidad, tu enfoque, tu memoria y tu ritmo.')
# ==== THE DEFINITIVE HOOPORIA (John Burgos, 31 Dec 2026, 17:02): the exclusive home of BASKETBALL DOMINOES. A NEW WAY TO PLAY BASKETBALL.
# SHOT CLOCK, INFINITY, PRISM and PULSE are in reserve, whole: development/reserve/README.md
W0 = {'en': {'hero': 'BASKETBALL DOMINOES™', 'neu': 'A NEW WAY TO PLAY BASKETBALL.', 'nGame': 'THE GAME', 'nFilm': 'THE JOURNEY', 'fjK': 'THE FULL JOURNEY', 'fjH': 'FROM PUERTO RICO TO THE WORLD',
  'gca': 'GET ACCESS — $1.99', 'gcs': '90 days of BASKETBALL DOMINOES. One payment. No subscription.', 'buyK': 'YOUR ACCESS PASS', 'buyH': '$1.99\n90 DAYS OF BASKETBALL DOMINOES', 'buyL': 'One payment. No subscription. No automatic renewal. In a 1-ON-1 match, each player needs their own pass.',
  'free': 'Free for everyone:', 'freeR': 'YOUR FIRST ROUND', 'pcd': 'A NEW WAY TO PLAY BASKETBALL.', 'best': '90-DAY ACCESS PASS', 'buy': 'GET ACCESS', 'tBuy': 'GET ACCESS · $1.99'},
 'es': {'hero': 'BASKETBALL DOMINOES™', 'neu': 'UNA NUEVA FORMA DE JUGAR BALONCESTO.', 'nGame': 'EL JUEGO', 'nFilm': 'EL VIAJE', 'fjK': 'EL VIAJE COMPLETO', 'fjH': 'DE PUERTO RICO PARA EL MUNDO',
  'gca': 'OBTENER ACCESO — $1.99', 'gcs': '90 días de BASKETBALL DOMINOES. Un solo pago. Sin suscripción.', 'buyK': 'TU PASE DE ACCESO', 'buyH': '$1.99\n90 DÍAS DE BASKETBALL DOMINOES', 'buyL': 'Un solo pago. Sin suscripción. Sin renovación automática. En un partido 1-ON-1 cada jugador necesita su propio pase.',
  'free': 'Gratis para todos:', 'freeR': 'TU PRIMERA MANO', 'pcd': 'UNA NUEVA FORMA DE JUGAR BALONCESTO.', 'best': 'PASE DE ACCESO POR 90 DÍAS', 'buy': 'OBTENER ACCESO', 'tBuy': 'OBTENER ACCESO · $1.99'}}
ROW = '<div class="row rv d4"><a class="btn chrome" href="/dominoes/?play=solo" data-go data-i="pSolo">▶ PLAY SOLO</a><a class="btn royal" href="/dominoes/?play=friend" data-go data-i="pFriend">PLAY A FRIEND</a><a class="btn line" href="/dominoes/training-camp/" data-go data-i="pCamp">TRAINING CAMP: FREE</a>'
# the first screen: the game, the line, and every way in
cut('<section id="home" data-s>', '<section class="world stage" id="w4"', """<section id="home" data-s>
  <h1 class="logo rv">HOOPORIA<span class="tm">™</span></h1>
  <div class="hl gold rv d1" data-i="hero">BASKETBALL DOMINOES™</div>
  <p class="neu rv d2" data-i="neu">A NEW WAY TO PLAY BASKETBALL.</p>
  <button class="fj rv d2" id="fullJ" type="button" data-i="fullJ">▶ WATCH THE FULL JOURNEY</button>
  <div class="doors one rv d3"><div class="door a m"><img src="/cinematic/media/world-dominoes-landscape.webp" alt=""><video muted playsinline loop preload="none" data-hero="/cinematic/media/world-dominoes-landscape.mp4"></video>
    <div class="ways">""" + ROW.replace(' rv d4', '') + """<button class="btn gild" type="button" data-buy data-i="gca">GET ACCESS — $1.99</button></div></div></div></div>
</section>

""")
r('<div class="wnum rv">01</div><div class="' + kc + '" data-i="w4k">EXPERIENCE ONE</div>', '')
r(ROW + '</div>', ROW + '<button class="btn gild" type="button" data-buy data-i="gca">GET ACCESS — $1.99</button></div><p class="inc rv d4" data-i="gcs"></p>')
cut('<section class="onepass" id="pass" data-s>', '<section id="trailer" data-s>', '')
# the full journey takes the place of the earlier trailer, which showed the games in reserve
s = s.replace('/cinematic/media/trailer-cover-', '/cinematic/media/journey-cover-'); r('data-i="trK">OFFICIAL TRAILER ▶', 'data-i="fjK">THE FULL JOURNEY'); r('data-i="trH">BEYOND THE GAME. BEYOND IMAGINATION.', 'data-i="fjH">FROM PUERTO RICO TO THE WORLD')
r("$('bigplay').onclick=function(){reel('trailer')}", "$('bigplay').onclick=function(){reel('journey')}"); r('aria-label="HOOPORIA trailer"', 'aria-label="THE FULL JOURNEY"'); r("var REEL='trailer';", "var REEL='journey';"); r("(REEL==='journey'?'journey-film':REEL)", "'journey-film'"); r("(REEL==='journey'?52.2:67.36)", '52.2')
cut('<nav aria-label="Main">', '</nav>', '<nav aria-label="Main"><a href="#w4" data-i="nGame">THE GAME</a><a href="/dominoes/training-camp/" data-i="nCamp">TRAINING CAMP</a><a href="#trailer" data-i="nFilm">THE JOURNEY</a>')
# one game, one pass
cut('  <div id="pass5"', '  <p id="free"', ''); r('<a href="/dominoes/training-camp/" data-i="freeC">BRUNO\'S TRAINING CAMP</a></p>', '<a href="/dominoes/?play=solo" data-i="freeR">YOUR FIRST ROUND</a> <span aria-hidden="true">·</span> <a href="/dominoes/training-camp/" data-i="freeC">BRUNO\'S TRAINING CAMP</a></p>')
cut('  <p class="old rv d4" data-i="old">', '  <div class="shopf', '')
r("['infinity','prism','pulse','dominoes'].every(G.owns)", "G.owns('dominoes')", 2); r("['infinity','prism','pulse','dominoes'].every(GS.owns)", "GS.owns('dominoes')"); r("SHOP=[['all','#main']]", "SHOP=[['all','/dominoes/']]"); r("$(o?'main':'buy')", "$(o?'w4':'buy')")
r('<a href="/shot-clock/">SHOT CLOCK</a><a href="#w1">INFINITY</a><a href="#w2">PRISM</a><a href="#w3">PULSE</a><a href="#trailer" data-i="nTrailer">TRAILER</a>', '<a href="#trailer" data-i="fjK">THE FULL JOURNEY</a>')
r('<div class="gold" style="margin-top:12px;font-size:clamp(22px,4vw,40px)" data-i="one">ONE WORLD. ONE PASSION.</div>', '<div class="gold" style="margin-top:12px;font-size:clamp(22px,4vw,40px)" data-i="hero">BASKETBALL DOMINOES™</div>')
# the words of the games in reserve leave the page; the new ones enter
GONE = 'nMain nTrain dMain dTrain mainT mainP trainT trainP opH w4k w4u w4p worldOf one pcb recT comT dPlay dComp recP comP tag ped watch explore w1k w1u w1d w1p w2k w2u w2d w2p w3k w3u w3d w3p w5u w5d w5p w5r w5i trK trH nTrailer nPlay nComp old'.split()
for k in GONE: s = re.sub(r"(?<![\w$])" + k + r":'(?:[^'\\]|\\.)*',?", '', s)
s = re.sub(r"(?<![\w$])w[123]l:\[(?:'(?:[^'\\]|\\.)*',?)*\],?", '', s)
for l in W0:
    for k, v in W0[l].items(): word(l, k, v)
word('en', 'nCamp', 'TRAINING CAMP'); word('es', 'nCamp', 'CAMPAMENTO')
for a, b in ((r"\['ONE COLLECTION','No separate game purchases\.'\]", "['ONE GAME, WHOLE','SOLO, 1-ON-1 and every kingdom.']"), (r"shop:\[\['HOOPORIA™','THE COMPLETE COLLECTION','[^']*','\$1\.99'\]\]", "shop:[['HOOPORIA™','BASKETBALL DOMINOES','SOLO against ROOKIE, PRO and LEGEND, and 1-ON-1 online.','$1.99']]"), (r"shop:\[\['HOOPORIA™','LA COLECCIÓN COMPLETA','[^']*','\$1\.99'\]\]", "shop:[['HOOPORIA™','BASKETBALL DOMINOES','SOLO contra NOVATO, PRO y LEYENDA, y 1-ON-1 en línea.','$1.99']]"), (re.escape("['UNA COLECCIÓN','Sin compras de juegos por separado.']"), "['EL JUEGO COMPLETO','SOLO, 1-ON-1 y todos los reinos.']")):
    s, c = re.subn(a, lambda _: b, s); assert c == 1, (a, c)
s = re.sub(r"MOT=\{inf:.*?\}\};\n", 'MOT={};\n', s, count=1, flags=re.S); s = re.sub(r"MOT\.four=function\(\)\{.*?\};\n", '', s, count=1, flags=re.S)
r('</style>\n</head>', """#home .neu{margin-top:10px;font-size:clamp(15px,2.1vw,26px);font-weight:800;letter-spacing:.16em;text-indent:.16em;color:#fff}#home .hl{margin-top:8px}
.doors.one{grid-template-columns:1fr!important;grid-template-rows:1fr!important}.doors.one{min-height:0!important;margin-top:clamp(10px,2.4vh,30px)}.doors.one .door{clip-path:none!important;min-height:230px!important;padding-left:0!important;padding-right:0!important;margin:0!important;cursor:default}.doors.one .door:hover>img,.doors.one .door:hover>video{transform:none}.doors.one .door>img,.doors.one .door>video{object-position:50% 42%}
.doors.one .door::after{background:linear-gradient(0deg,rgba(3,5,15,.94) 0%,rgba(3,5,15,.45) 34%,transparent 64%),linear-gradient(180deg,#03050f 0%,transparent 18%)!important}
.ways .btn.gild,.stage .row .btn.gild{color:#1a0f00;background:linear-gradient(180deg,#fff1bf,#f0b93f 55%,#b77616);border:0;box-shadow:0 0 0 1px rgba(255,235,170,.8),0 10px 34px rgba(240,170,50,.35)}#trailer .cover::after{background:linear-gradient(180deg,rgba(3,5,15,.62) 0%,rgba(3,5,15,.5) 45%,rgba(3,5,15,.78) 100%)!important}#trailer .cover img{object-position:62% 40%}#trailer h2{text-shadow:none;filter:drop-shadow(0 3px 14px rgba(0,0,0,.85))}.ways{position:relative;width:100%;align-self:flex-end;padding:0 14px max(22px,env(safe-area-inset-bottom))}.ways .row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}.ways .btn{margin:0}
@media (max-width:640px){.ways .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ways .btn{padding:0 8px;letter-spacing:.04em;text-indent:.04em;font-size:clamp(13px,3.7vw,16px);min-height:56px;white-space:normal;line-height:1.15}#home .neu{letter-spacing:.08em;text-indent:.08em}}
</style>
</head>""")
r('/dominoes/media/flagship-match.webp', '/dominoes/media/flagship-obsidian.webp')   # the signature obsidian dominoes, approved 31 Dec 2026, 17:19
# ==== THE TRAINING CAMP (John Burgos, 31 Dec 2026, 17:40 and 17:55): right after the flagship, with its own identity. TRAIN. COMPETE. BECOME A CHAMPION.
# BRUNO introduces four disciplines: BASKETBALL CAPICÚ, INFINITY, PRISM, PULSE. SHOT CLOCK stays in reserve. The $1.99 pass opens them whole; each has a free preview.
import json as _j; CV = _j.loads((H / 'camp.json').read_text(encoding='utf-8'))
DIS = [('capicu', 'CAPICÚ', '/training/capicu/', 'world-capicu', ('SPEED AND DECISIONS', 'VELOCIDAD Y DECISIÓN')), ('infinity', 'INFINITY', '/cinematic/infinity/', 'world-infinity-golden', ('FOCUS AND TRACKING', 'ENFOQUE Y SEGUIMIENTO')), ('prism', 'PRISM', '/cinematic/prism/', 'world-prism-golden', ('PATTERN RECOGNITION', 'RECONOCER PATRONES')), ('pulse', 'PULSE', '/cinematic/pulse/', 'world-pulse-golden', ('RECALL AND RHYTHM', 'MEMORIA Y RITMO'))]
card = lambda i, d: f"""<article class="dis" data-d="{d[0]}"><a class="dv" href="{d[2]}" data-go aria-label="{d[1]}"><img src="/cinematic/media/{d[3]}.webp" alt="" loading="lazy"><video muted playsinline loop preload="none" data-dis="/cinematic/media/{d[3]}.mp4"></video><span class="tr"><b data-i="t_{d[0]}">{d[4][0]}</b></span></a>
      <h3>{d[1]}<small data-i="tc">TRAINING CENTER</small></h3><p data-i="p_{d[0]}"></p><div class="dr"><a class="btn ember" href="{d[2]}" data-go data-i="goTrain">▶ TRAIN</a><button class="hb" type="button" data-hear="cd_{d[0]}" hidden><span data-i="hear">HEAR BRUNO</span></button></div></article>"""
CAMP = """<section id="academy" data-s><div class="cin"><div class="at"><h2 class="rv"><small data-i="acK">BRUNO'S BASKETBALL DOMINOES</small><span data-i="acT">ACADEMY</span></h2><p class="mot rv d1" data-i="acM">NEVER PLAYED? START HERE.</p><p class="say rv d2" data-i="acP"></p><div class="row rv d3"><a class="btn chrome" href="/dominoes/academy/" data-go data-i="acB">▶ START THE FREE ACADEMY</a></div></div><a class="ai rv d2" href="/dominoes/academy/" data-go aria-label="ACADEMY"><img src="/dominoes/media/academy-dominoes.webp" alt="" loading="lazy"></a></div></section>

<section id="camp" data-s><div class="floor" aria-hidden="true"><svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#ffcf8a" stroke-width="3"><path d="M0 350H1200"/><circle cx="600" cy="350" r="120"/><circle cx="600" cy="350" r="34"/><path d="M430 700V500H770V700M490 500A110 110 0 0 1 710 500M430 0V200H770V0M490 200A110 110 0 0 0 710 200"/><path d="M190 700V640A410 410 0 0 1 1010 640V700M190 0V60A410 410 0 0 0 1010 60V0"/></g></svg></div>
  <div class="cin">
    <div class="chead"><figure class="rv"><img src="/dominoes/media/bruno-camp.webp" width="900" height="1158" alt="BRUNO™" loading="lazy"><figcaption><b>BRUNO<sup>™</sup></b><span data-i="coach">HEAD COACH</span></figcaption></figure>
      <div class="ct"><h2 class="rv"><small data-i="campK">BRUNO'S</small><span data-i="campT">THE TRAINING CAMP</span></h2><p class="mot rv d1" data-i="campM">TRAIN. COMPETE. BECOME A CHAMPION.</p><p class="say rv d2" data-i="p_camp"></p>
        <div class="row rv d3"><button class="hb" type="button" data-hear="cd_camp" hidden><span data-i="hear">HEAR BRUNO</span></button></div></div></div>
    <div class="dgrid rv d3">""" + ''.join(card(i, d) for i, d in enumerate(DIS)) + """</div>
    <p class="cnote cw rv d4" data-i="campW"></p><p class="cnote rv d4" data-i="campN"></p>
  </div></section>

"""
r('<section id="trailer" data-s>', CAMP + '<section id="trailer" data-s>'); r('<a href="/dominoes/training-camp/" data-i="nCamp">', '<a href="#academy" data-i="nAcad">ACADEMY</a><a href="#camp" data-i="nCamp">')
B_ = lambda x: x.replace("I'm Bruno.", "I'm BRUNO.").replace('Soy Bruno.', 'Soy BRUNO.')
for n, l in enumerate(('en', 'es')):
    for k, v in {'tc': ('TRAINING CENTER', 'CENTRO DE ENTRENAMIENTO'), 'coach': ('HEAD COACH', 'ENTRENADOR'), 'campK': ("BRUNO'S", 'EL CAMPAMENTO'), 'campT': ('TRAINING CAMP', 'DE BRUNO'), 'campM': ('LEARN. TRAIN. COMPETE. BECOME A CHAMPION.', 'APRENDE. ENTRENA. COMPITE. SÉ CAMPEÓN.'), 'acK': ("BRUNO'S BASKETBALL DOMINOES", 'BASKETBALL DOMINOES DE BRUNO'), 'acT': ('ACADEMY', 'ACADEMIA'), 'acM': ('NEVER PLAYED? START HERE.', '¿NUNCA HAS JUGADO? EMPIEZA AQUÍ.'), 'acP': ('BRUNO teaches you the game from the first domino. Ten free lessons: rules, scoring, gameplay and competitive strategy.', 'BRUNO te enseña el juego desde la primera ficha. Diez lecciones gratis: reglas, puntuación, juego y estrategia de competencia.'), 'acB': ('▶ START THE FREE ACADEMY', '▶ COMENZAR LA ACADEMIA GRATIS'), 'nAcad': ('ACADEMY', 'ACADEMIA'), 'campW': ('The Academy teaches. The Training Centers develop skills. BASKETBALL DOMINOES puts those skills to the test.', 'La Academia enseña. Los Centros de Entrenamiento desarrollan destrezas. BASKETBALL DOMINOES las pone a prueba.'),
        'campN': ('Try every Training Center free. Your $1.99 pass opens all four completely.', 'Prueba gratis cada Centro de Entrenamiento. Tu pase de $1.99 abre los cuatro por completo.'), 'goTrain': ('▶ TRAIN', '▶ ENTRENAR'), 'hear': ('HEAR BRUNO', 'ESCUCHA A BRUNO'), 'stopB': ('STOP', 'DETENER')}.items(): word(l, k, v[n])
    for d in DIS: word(l, 't_' + d[0], d[4][n]); word(l, 'p_' + d[0], CV['cd_' + d[0]][l])
    word(l, 'p_camp', B_(CV['cd_camp'][l]))
r('<div class="in"><h2 class="rv">BASKETBALL<br>DOMINOES</h2>', '<div class="in"><p class="main rv" data-i="mainE">THE MAIN EVENT</p><h2 class="rv">BASKETBALL<br>DOMINOES</h2>'); word('en', 'mainE', 'THE MAIN EVENT'); word('es', 'mainE', 'EL EVENTO PRINCIPAL')
word('en', 'pCamp', 'TRAINING CAMP'); word('es', 'pCamp', 'CAMPAMENTO DE BRUNO'); word('en', 'freeC', "BRUNO'S ACADEMY"); word('es', 'freeC', 'LA ACADEMIA DE BRUNO')
r('href="/dominoes/training-camp/" data-go data-i="pCamp"', 'href="#camp" data-i="pCamp"', 2)
word('en', 'gcs', '90 days of BASKETBALL DOMINOES and the whole Training Camp. One payment. No subscription.'); word('es', 'gcs', '90 días de BASKETBALL DOMINOES y todo el Campamento. Un solo pago. Sin suscripción.')
for a, b in (('SOLO against ROOKIE, PRO and LEGEND, and 1-ON-1 online.', 'SOLO, 1-ON-1 online and the four Training Centers.'), ('SOLO contra NOVATO, PRO y LEYENDA, y 1-ON-1 en línea.', 'SOLO, 1-ON-1 en línea y los cuatro Centros de Entrenamiento.'), ("['PRISM',", "['PRISM',")):
    if a != b: r(a, b)
# BRUNO's voice: one recording per discipline; the button appears only when his recording is there
r("$('bigplay').onclick=", """(function(){var A=new Audio(),on=null,U=function(k){return 'https://heybori.app/bruno-hooporia/audio/'+k+'-'+lang+'.mp3'},B=[].slice.call(document.querySelectorAll('[data-hear]')),seen=false;
 function paintB(){B.forEach(function(b){var p=on===b;b.classList.toggle('on',p);b.setAttribute('aria-pressed',String(p));b.firstElementChild.textContent=T[lang][p?'stopB':'hear']})}
 function stop(){A.pause();on=null;paintB()}A.onended=stop;A.onerror=function(){if(on)on.hidden=true;stop()};
 function probe(){B.forEach(function(b){var a=new Audio();a.preload='metadata';a.muted=true;a.onloadedmetadata=function(){b.hidden=false};a.onerror=function(){b.hidden=true};a.src=U(b.dataset.hear)})}
 B.forEach(function(b){b.onclick=function(){if(on===b)return stop();if(musicOn)setMusic(false);on=b;A.src=U(b.dataset.hear);A.play().catch(stop);paintB()}});
 new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();seen=true;probe()}},{rootMargin:'600px'}).observe($('camp'));new IntersectionObserver(function(e){if(!e[0].isIntersecting&&on)stop()}).observe($('camp'));$('lang').addEventListener('click',function(){stop();if(seen)probe()})})();
if(!RM){var dio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._in=e.isIntersecting;v._go=function(){if(!v.src)v.src=v.dataset.dis;v.play().then(function(){v.classList.add('run')}).catch(function(){})};if(!v._in)v.pause();else if(!resting())v._go()})},{threshold:.35});document.querySelectorAll('[data-dis]').forEach(function(v){dio.observe(v)})}
$('bigplay').onclick=""")
r('</style>\n</head>', """#camp{min-height:0;padding:0;background:radial-gradient(90% 46% at 50% 0,rgba(255,196,110,.30),transparent 70%),linear-gradient(180deg,#1a0b03 0,#3a1a07 22%,#4a220a 60%,#1c0c04 100%);border-top:3px solid #ffb04a;border-bottom:3px solid #ffb04a}
#camp .floor{position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(90deg,rgba(0,0,0,.20) 0 2px,transparent 2px 64px),repeating-linear-gradient(90deg,rgba(255,190,110,.05) 0 64px,transparent 64px 128px)}#camp .floor svg{width:100%;height:100%;opacity:.17}
#camp .cin{width:min(1320px,100% - 36px);margin:0 auto;padding:clamp(56px,8vw,104px) 0 clamp(48px,6vw,84px)}
.chead{display:grid;grid-template-columns:minmax(240px,.72fr) 1.28fr;gap:clamp(24px,4.5vw,76px);align-items:center}.chead figure{margin:0;position:relative;border-radius:26px;overflow:hidden;border:3px solid #ffcf70;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 90px rgba(255,170,70,.32)}.chead figure img{display:block;width:100%;height:auto;aspect-ratio:900/1000;object-fit:cover;object-position:50% 12%}
.chead figcaption{position:absolute;left:0;right:0;bottom:0;padding:60px 18px 14px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;background:linear-gradient(0deg,rgba(12,5,1,.94),transparent);color:#fff}.chead figcaption b{font:400 clamp(28px,2.9vw,44px)/1 "Anton","Avenir Next Condensed",Impact,sans-serif;letter-spacing:.03em}.chead figcaption sup{font:600 .42em/1 sans-serif;vertical-align:.95em;margin-left:2px}#w4 .main{font-weight:800;font-size:clamp(17px,1.7vw,24px);letter-spacing:.2em;color:#ffcf70;margin-bottom:12px}.chead figcaption span{font-weight:800;font-size:clamp(13px,1.1vw,16px);letter-spacing:.14em;color:#ffcf70}
#camp h2{margin:0;font:400 clamp(58px,9.2vw,158px)/.98 "Anton","Avenir Next Condensed",Impact,sans-serif;letter-spacing:.01em;color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.5)}#camp h2 small{display:block;font-size:.42em;letter-spacing:.04em;color:#ffcf70;margin-bottom:.12em}
#camp .mot{margin-top:18px;font-weight:800;font-size:clamp(17px,1.9vw,27px);letter-spacing:.1em;color:#ffcf70}#camp .say{margin-top:16px;max-width:620px;font-size:clamp(19px,1.7vw,24px);line-height:1.5;color:#fff3e2}#camp .row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:26px}#camp .btn{margin:0;color:#1c0c02;background:linear-gradient(180deg,#ffe7ac,#ffb33c 55%,#e07c14);border:0;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.hb{min-height:52px;padding:0 20px 0 16px;display:inline-flex;align-items:center;gap:9px;border-radius:999px;border:1.5px solid rgba(255,220,160,.75);background:rgba(20,8,2,.5);color:#ffe9c6;font:800 14px/1.1 inherit;font-family:inherit;letter-spacing:.06em;cursor:pointer}.hb[hidden]{display:none}.hb::before{content:"♪";font-size:18px}.hb.on{background:#ffcf70;color:#1c0c02}.hb.on::before{content:"■";font-size:13px}
.dgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.5vw,24px);margin-top:clamp(34px,4.6vw,66px)}.dis{display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,rgba(24,10,3,.92),rgba(12,5,1,.96));box-shadow:0 0 0 1.5px rgba(255,207,112,.55),0 24px 60px rgba(0,0,0,.5)}
.dv{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:#060302}.dv img,.dv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.dv video{opacity:0;transition:opacity .5s}.dv video.run{opacity:1}[data-d=infinity] .dv img,[data-d=infinity] .dv video{object-position:78% 50%}.dv .tr{position:absolute;left:0;bottom:0;padding:9px 16px 8px;border-top-right-radius:16px;background:#ffcf70;color:#1c0c02;font-size:15px;font-weight:800;letter-spacing:.06em}.dv .tr i{font-style:normal;font-weight:600}
.dis h3{margin:18px 18px 0;font:400 clamp(38px,3.7vw,62px)/1 "Anton","Avenir Next Condensed",Impact,sans-serif;letter-spacing:.02em;color:#fff}.dis h3 small{display:block;font-size:clamp(17px,1.35vw,22px);line-height:1.1;letter-spacing:.06em;color:#ffcf70;margin-top:7px}.dis p{margin:12px 18px 18px;font-size:17px;line-height:1.5;color:#f7e6cf}.dr{margin:auto 18px 20px;display:flex;flex-wrap:wrap;gap:10px}.dr .btn{min-height:52px;padding:0 22px;font-size:16px}
#academy{min-height:0;padding:0;background:radial-gradient(70% 90% at 82% 50%,rgba(48,92,214,.42),transparent 70%),linear-gradient(180deg,#050a1c,#0a1638 55%,#050a1c);border-top:1px solid rgba(233,197,102,.55)}#academy .cin{width:min(1320px,100% - 36px);margin:0 auto;padding:clamp(48px,6vw,84px) 0;display:grid;grid-template-columns:1.25fr .75fr;gap:clamp(24px,4vw,64px);align-items:center}
#academy h2{margin:0;font:400 clamp(54px,8vw,132px)/.98 "Anton","Avenir Next Condensed",Impact,sans-serif;letter-spacing:.01em;color:#fff}#academy h2 small{display:block;font-size:max(24px,.36em);line-height:1.12;letter-spacing:.03em;color:#ffd77e;margin-bottom:.16em}#academy .mot{margin-top:16px;font-weight:800;font-size:clamp(16px,1.6vw,23px);letter-spacing:.1em;color:#ffd77e}#academy .say{margin-top:14px;max-width:600px;font-size:clamp(18px,1.6vw,23px);line-height:1.5;color:#e6edff}#academy .row{margin-top:24px}#academy .btn{margin:0}.ai{display:block}.ai img{display:block;width:100%;max-width:460px;height:auto;margin:0 auto;filter:drop-shadow(0 24px 50px rgba(0,0,0,.6))}@media(max-width:760px){#academy .cin{grid-template-columns:1fr}.ai img{max-width:300px}}@media(max-width:560px){#academy .row .btn{width:100%;padding:0 12px;letter-spacing:.03em;text-indent:0;font-size:clamp(14px,4vw,17px)}}
header nav a{white-space:nowrap}@media(max-width:1280px){header nav{gap:clamp(8px,1.4vw,18px)}header nav a{letter-spacing:.08em;font-size:12px}}#camp .cnote.cw{font-size:clamp(18px,1.9vw,27px);font-weight:800;color:#fff;text-wrap:balance;margin-top:36px}#camp .cnote{margin-top:14px;text-align:center;font-size:clamp(16px,1.5vw,20px);font-weight:600;color:#ffe3b4}
@media (max-width:1100px){.dgrid{grid-template-columns:1fr 1fr}}@media (max-width:760px){.chead{grid-template-columns:1fr;gap:22px}.chead figure img{aspect-ratio:1/1;object-position:50% 10%}#camp h2{font-size:clamp(54px,18.6vw,120px)}}@media (max-width:560px){.dgrid{grid-template-columns:1fr}.dv{aspect-ratio:16/9}#camp .row .btn{width:100%;padding:0 12px;letter-spacing:.03em;text-indent:0;font-size:clamp(14px,4vw,17px)}}
</style>
</head>""")
s = s.replace('/dominoes/training-camp/', '/dominoes/academy/')   # the Academy's own address; the earlier one leads there
for w in ('legends', 'LEGENDS', 'Legends', 'discover', 'DISCOVER', 'legfilm', 'lClose', '#w6'):
    for m_ in list(re.finditer(re.escape(w), s))[:4]: print('LEGENDS LEFT', w, '|', s[max(0, m_.start() - 50):m_.end() + 40].replace('\n', ' '))
for w in ('THE FOUR', 'hooporia.mobi', 'HOOPORIA.MOBI', 'Four premium', 'FOUR PREMIUM', 'Cuatro juegos premium', 'CUATRO JUEGOS PREMIUM', 'oPres', 'oLogo', '#compete', '#play'):
    for m in list(re.finditer(re.escape(w), s))[:3]: print('LEFT', w, '|', s[max(0, m.start() - 60):m.end() + 30].replace('\n', ' '))
(R / 'home.html').write_bytes(s.encode('utf-8')); print('home', len(s) // 1024, 'KB')

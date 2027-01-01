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
/* ═════ OPENING (once per visit; skippable) ═════ */
var op=$('open'),oV=$('oV'),ending=false,F=innerHeight>innerWidth?'PORTRAIT':'LANDSCAPE';
function enter(){if(ending)return;ending=true;try{sessionStorage.setItem('hooporia-film','1')}catch(e){}op.classList.add('dark');$('oSnd').hidden=$('oGo').hidden=true;var a=oV.volume,t0=performance.now();(function f(){var k=Math.min(1,(performance.now()-t0)/750);try{oV.volume=a*(1-k)}catch(e){}if(k<1)requestAnimationFrame(f)})();
  setTimeout(function(){try{oV.pause()}catch(e){}rest(false);op.classList.add('gone');setTimeout(function(){op.remove()},1300)},RM?100:780)}
var seen=false;try{seen=sessionStorage.getItem('hooporia-film')==='1'}catch(e){}
if(seen||location.hash||/store_(paid|cancel)=/.test(location.search)){op.remove()}else{
  /* the film starts by itself; where no sound is allowed before a touch it starts silent at once, and one touch begins it again with its soundtrack */
  var set=function(at){oV.poster='/dominoes/media/GRAND-OPENING-'+F+'.jpg';op.firstElementChild.style.backgroundImage='url('+oV.poster.replace('.jpg','-GLOW.jpg')+')';oV.src='/dominoes/media/GRAND-OPENING-'+F+'.mp4'+(at?'#t='+at.toFixed(2):'')},go=function(q){oV.muted=q;$('oSnd').hidden=!q;$('oGo').hidden=true;var p=oV.play();if(p)p.catch(function(e){if(ending||e.name!=='NotAllowedError')return;if(q){$('oSnd').hidden=true;$('oGo').hidden=false}else go(true)})},loud=function(){try{oV.currentTime=0}catch(e){}go(false)};
  oV.onended=enter;oV.onerror=enter;$('oSkip').onclick=function(e){e.stopPropagation();enter()};op.onclick=function(){if(!ending&&(oV.muted||oV.paused))loud()};addEventListener('resize',function(){var n=innerHeight>innerWidth?'PORTRAIT':'LANDSCAPE';if(ending||n===F||!op.isConnected)return;F=n;var at=oV.currentTime,q=oV.muted;set(at);go(q)});rest(true);set(0);go(false);guard(oV,function(){return !ending},enter,8000,2500)}

/* ═════ THEATER ═════ */
var v=$('video'),th=$('theater'),qT=0,back=null,PORT=matchMedia('(orientation:portrait)');
var REEL='journey';function edition(){return th.dataset.dir+'hooporia-'+'journey-film'+'-'+(PORT.matches?'portrait':'landscape')+'.mp4'}
function load(at){v.poster='';v.src=edition();if(at)v.addEventListener('loadedmetadata',function f(){v.removeEventListener('loadedmetadata',f);v.currentTime=at})}
function quiet(){th.classList.remove('quiet');clearTimeout(qT);qT=setTimeout(function(){if(!v.paused)th.classList.add('quiet')},2200)}
function playT(){back=document.activeElement;th.classList.remove('done','held');th.classList.add('on');document.documentElement.style.overflow='hidden';rest(true);load(0);if(REEL==='journey'&&!v._g){v._g=1;guard(v,function(){return v._g=th.classList.contains('on')&&REEL==='journey'?1:0},closeT,15000,8000)}
  var p=v.play();if(p)p.catch(function(){th.classList.add('held')});try{var r=th.requestFullscreen&&th.requestFullscreen();if(r&&r.catch)r.catch(function(){})}catch(e){}$('tClose').focus({preventScroll:true});quiet()}
function closeT(){if(!th.classList.contains('on'))return;rest(false);v.pause();v.removeAttribute('src');v.load();th.classList.remove('on','done','held','quiet');document.documentElement.style.overflow='';if(document.fullscreenElement)document.exitFullscreen().catch(function(){});if(back&&back.focus)back.focus({preventScroll:true})}
function turn(){if(!th.classList.contains('on'))return;var at=v.currentTime,run=!v.paused,done=th.classList.contains('done');load(done?52.2:at);if(run)v.play().catch(function(){th.classList.add('held')})}
if(PORT.addEventListener)PORT.addEventListener('change',turn);else PORT.addListener(turn);
v.addEventListener('ended',function(){th.classList.remove('quiet','held');th.classList.add('done')});
v.addEventListener('timeupdate',function(){if(v.duration)$('tProg').style.width=v.currentTime/v.duration*100+'%'});
v.addEventListener('play',function(){th.classList.remove('held');quiet()});
v.onclick=function(){if(th.classList.contains('done'))return;if(v.paused)v.play().catch(function(){});else{v.pause();th.classList.add('held');th.classList.remove('quiet')}};th.addEventListener('pointermove',quiet);
$('tClose').onclick=closeT;addEventListener('keydown',function(e){if(e.key==='Escape')closeT()});
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&th.classList.contains('on')&&!th.classList.contains('done')&&th._fs)closeT();th._fs=!!document.fullscreenElement});
$('fullJ').onclick=playT;

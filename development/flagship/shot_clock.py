"""SHOT CLOCK (John Burgos, 31 Dec 2026, 14:38): the approved timed Basketball Dominoes game under its own name and address, /shot-clock/. python3 development/flagship/shot_clock.py
Reads timed-game-approved.html, the game exactly as it was live until today, and changes only: the name, the opening film (removed: it belongs to the flagship), CAPICÚ -> HOOPORIA in its words, the five-game pass, and the address of its pictures.
Gameplay, THE FINAL SHOT, records (same memory of the device), rankings and private championships are untouched."""
import pathlib, re
H = pathlib.Path(__file__).resolve().parent; R = H.parent.parent; s = (H / 'timed-game-approved.html').read_bytes().decode('utf-8'); s0 = s
def r(a, b, n=1):
    global s; assert s.count(a) == n, (a[:100], s.count(a)); s = s.replace(a, b)
r('<div class="logo bebas">HOOPORIA™<small>BASKETBALL DOMINOES</small></div>', '<div class="logo bebas">HOOPORIA™<small>SHOT CLOCK</small></div>')
# the pictures and recordings stay where they are
s = re.sub(r"(?<![/\w])media/", "/dominoes/media/", s)
# no film: the page opens on the game selection
i = s.index('const CEREMONY=(()=>{'); j = s.index("\n return{start,end,state:", i); j = s.index('\n', j + 1)
s = s[:i] + """const TUTLANG=(()=>{const tl2=doc.createElement('button');tl2.id='tutLang';tl2.type='button';$('tutHome').before(tl2);tl2.onclick=()=>{const to=lang==='es'?'en':'es';clearInterval(TEMPO_T);lang=to;try{localStorage.setItem('rp-lang',lang)}catch{}apply();tutorial()};   // BRUNO in the other language, from the first line
 const words=()=>{tl2.textContent=lang==='es'?'ENGLISH':'ESPAÑOL';tl2.lang=lang==='es'?'en':'es'};const ap=apply;apply=function(){ap();words()};words();return{words}})();""" + s[j:]
i = s.index('<div id="go" hidden>'); s = s[:i] + s[s.index('</button></div>', i) + len('</button></div>'):]; assert 'CEREMONY' not in s and 'OPENING-' not in s
# HOOPORIA! where it said CAPICÚ
n = s.count('¡CAPICÚ!'); s = s.replace("sm.textContent='¡CAPICÚ!'", "sm.textContent=lang==='es'?'¡HOOPORIA!':'HOOPORIA!'").replace("'<div class=\"big\">¡CAPICÚ!</div>'", "'<div class=\"big\">'+(lang==='es'?'¡HOOPORIA!':'HOOPORIA!')+'</div>'")
a, b = s.index('const I18N={"en"'), s.index('"es":{"ui"'); assert a < b; s = s[:a] + s[a:b].replace('¡CAPICÚ!', 'HOOPORIA!').replace('CAPICÚ!', 'HOOPORIA!') + s[b:].replace('¡CAPICÚ!', 'HOOPORIA!').replace('conquiste el capicú!', 'conquiste HOOPORIA!')
assert not re.search('CAPICÚ|capicú', s), re.findall('.{30}(?:CAPICÚ|capicú).{20}', s)
# two of BRUNO's recordings still say the old word: those two screens are read, not heard, until they are recorded again
r("CZA[L][k]=VOICE+k.toLowerCase()+'-'+L+'.mp3'", "CZA[L][k]=/^im_(conquer|done)$/.test(k)?'data:,':VOICE+k.toLowerCase()+'-'+L+'.mp3'")
# the pass: five premium games
r('Four premium games. 90 days.', 'Five premium games. 90 days.'); r('Cuatro juegos premium. 90 días.', 'Cinco juegos premium. 90 días.'); r("GRATIS: la ceremonia, la lección", "GRATIS: la lección"); r("FREE: the ceremony, BRUNO", "FREE: BRUNO")
r('data-api="gostar-store" data-legal="/cinematic/"></script>', 'data-api="gostar-store" data-legal="/cinematic/" data-dominoes="SHOT CLOCK"></script>')
(R / 'shot-clock').mkdir(exist_ok=True); (R / 'shot-clock/index.html').write_bytes(s.encode('utf-8')); print('SHOT CLOCK', len(s0) // 1024, '->', len(s) // 1024, 'KB')

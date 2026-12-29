"""HOOPORIA™ BASKETBALL DOMINOES: derive.py <edominos repository> [eval]
An independent copy of the approved eDOMINOS™ arena. eDOMINOS™ is only read, never written. Everything that differs is listed here: the art (numbered basketballs, night arena), the words, the names and where records are kept.
No rule, speed, position, penalty, sound or timing is touched: tests/same-game.py proves it. BRUNO™ teaches with prerecorded narration only: no live conversation, microphone or AI (John Burgos, 2026-12-28 23:18)."""
import base64, hashlib, json, pathlib, re, shutil, sys
H = pathlib.Path(__file__).resolve().parent; E = pathlib.Path(sys.argv[1]); EVAL = 'eval' in sys.argv; rd = lambda p: p.read_text(encoding='utf-8')
s = rd(E / 'speed/speed.src.html')
def sub(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:100]); s = s.replace(a, b)
def cut(a, b, new):
    global s; i = s.index(a); s = s[:i] + new + s[s.index(b, i):]
assert not re.search(r'getUserMedia|SpeechRecognition|speechSynthesis|MediaRecorder|askBegin', s), 'live conversation code'
# ---- names and places
sub('<title>eDOMINOS™</title>', '<title>HOOPORIA™ BASKETBALL DOMINOES</title>__META__'); sub('<div class="logo bebas"><span class="lce">e</span>DOMINOS™</div>', '<div class="logo bebas">HOOPORIA™<small>BASKETBALL DOMINOES</small></div>')
sub('<div class="brandline">eDOMINOS™ <b', '<div class="brandline">HOOPORIA™ <b'); s = s.replace('/media/bruno/bruno-edominos-portrait.jpg', 'media/bruno.jpg'); s = s.replace("'rxcards.", "'hoopdom."); s = s.replace("'ft-lang'", "'rp-lang'")
sub('data-t="tagline" data-tf="1">REIMAGINE DOMINOES.', 'data-t="tagline" data-tf="1">BASKETBALL BEYOND THE COURT.')
s = re.sub(r'<option value="(?!en"|es")\w+">[^<]*</option>', '', s); assert s.count('<option value="') >= 2                       # English and Puerto Rican Spanish
sub('placeholder="ED-XXXX-XX"', 'placeholder="HB-XXXX-XX"'); sub("replace(/^ED(?=.{6}$)/,'')", "replace(/^HB(?=.{6}$)/,'')"); sub("'ED-'+x.slice(0,4)", "'HB-'+x.slice(0,4)", 2)
h = 2166136261
for ch in 'EDOMINOS-TUTORIAL': h = ((h ^ ord(ch)) * 16777619) & 0xffffffff
sub("hash('EDOMINOS-TUTORIAL')", str(h)); sub("'EDOMINOS-DEAL-DAILY-'", "'HOOPORIA-DEAL-DAILY-'"); sub("'EDOMINOS-DEAL-CHAMP-'", "'HOOPORIA-DEAL-CHAMP-'"); sub("'EDOMINOS-DAILY-'", "'HOOPORIA-DAILY-'"); sub("'EDOMINOS-CHAMP-'", "'HOOPORIA-CHAMP-'")   # the lesson plays exactly the approved deal; daily and shared deals are HOOPORIA's own
sub("const API='https://edominos-championships.onrender.com/';", "const API=" + json.dumps('' if EVAL else 'https://reaxific-championships-c814.onrender.com/hooporia') + ";")   # the live championship service; HOOPORIA has its own schema, players and records there (directive 29 Dec 2026, 06:52)
# ---- BRUNO™: his recordings, one file per line, recorded once, copied into voice/ and served by the game itself
cut("const LESSON_API=", "\n", "const VOICE=" + json.dumps('media/voice/') + ";") if 'const LESSON_API=' in s else None
i = s.index("const keys=TSTEPS.map(s=>s.k).concat(['im_done']);"); j = s.index("\nlet TUT=null;", i); s = s[:i] + "for(const k of TSTEPS.map(s=>s.k).concat(['im_done']))CZA[L][k]=VOICE+k.toLowerCase()+'-'+L+'.mp3'}" + s[j:]; sub("if(!tutAudioOn()||!tutVoice())return;", "if(!VOICE||!tutAudioOn()||!tutVoice())return;"); assert 'LESSON_API' not in s
sub("TA.onended=TA.onerror=()=>tutHeard(n);tutPlay()", "TA.muted=false;TA.onended=()=>tutHeard(n);TA.onerror=()=>{$('tutHear').hidden=true;tutReadLater(n)};tutPlay()")   # a recording that cannot load leaves time to read
sub("penalty('shot');render();if(G.tut)tutEvent('shot')}", "penalty('shot');render();if(G.tut){const g=G,w=()=>{if(G!==g)return;if(tutAudioOn()&&TA.src&&!TA.paused&&!TA.ended&&!TA.error)return requestAnimationFrame(w);tutEvent('shot')};w()}}")   # lesson only: the shot clock is exactly as approved; BRUNO finishes his sentence before the next screen
sub("if(st.on==='unlock'){const w=()=>{if(!G||!G.tut)return;if(locked()||", "if(st.on==='unlock'){const t0=performance.now(),w=()=>{if(!G||!G.tut)return;if(locked()||(tutAudioOn()&&performance.now()-t0<2000)||")   # the penalty may already be over when this screen opens: BRUNO's recording is given time to begin
# ---- the basketball: ONE design and ONE palette for every number, so only the number tells
cut("function domMed(n,cx,cy,r){", "const DOM_DEFS=", r"""function domMed(n,cx,cy,r){const [p,x0,y0,x1,y1]=DIG[n],h=r*1.26,s=h/(y1-y0),f=x=>x.toFixed(1);
 return '<g data-v="'+n+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#bb)"/><path d="M'+f(cx-r)+' '+cy+'H'+f(cx+r)+'M'+cx+' '+f(cy-r)+'V'+f(cy+r)+'M'+f(cx-r*.68)+' '+f(cy-r*.73)+'Q'+f(cx-r*.1)+' '+cy+' '+f(cx-r*.68)+' '+f(cy+r*.73)+'M'+f(cx+r*.68)+' '+f(cy-r*.73)+'Q'+f(cx+r*.1)+' '+cy+' '+f(cx+r*.68)+' '+f(cy+r*.73)+'" fill="none" stroke="#2b0e02" stroke-opacity=".85" stroke-width="'+f(r*.05)+'"/>'+
  '<circle cx="'+cx+'" cy="'+cy+'" r="'+f(r*.985)+'" fill="none" stroke="#ffd9a0" stroke-opacity=".6" stroke-width="'+f(r*.03)+'"/><ellipse cx="'+f(cx-r*.3)+'" cy="'+f(cy-r*.6)+'" rx="'+f(r*.34)+'" ry="'+f(r*.17)+'" transform="rotate(-28 '+f(cx-r*.3)+' '+f(cy-r*.6)+')" fill="#fff" opacity=".28"/>'+
  '<path transform="translate('+f(cx-(x0+x1)/2*s)+' '+f(cy+h/2+y0*s)+') scale('+s.toFixed(4)+' '+(-s).toFixed(4)+')" d="'+p+'" fill="#fff" stroke="#160700" stroke-width="'+f(r*.25/s)+'" stroke-linejoin="round" paint-order="stroke"/></g>'}
""")
i = s.index("  '<radialGradient id=\"jw\""); j = s.index("</defs>';", i); s = s[:i] + "  '<radialGradient id=\"bb\" cx=\"38%\" cy=\"30%\" r=\"78%\"><stop offset=\"0\" stop-color=\"#ffb066\"/><stop offset=\".34\" stop-color=\"#f0822b\"/><stop offset=\".72\" stop-color=\"#cd5a12\"/><stop offset=\"1\" stop-color=\"#7c2f06\"/></radialGradient>" + s[j:]
sub('<stop offset="0" stop-color="#101715"/><stop offset=".5" stop-color="#070b0a"/><stop offset="1" stop-color="#010202"/>', '<stop offset="0" stop-color="#1b2d68"/><stop offset=".5" stop-color="#0f1a40"/><stop offset="1" stop-color="#070c20"/>')
sub('stroke="#16c48a" stroke-opacity=".38"', 'stroke="#8fb4ff" stroke-opacity=".3"'); sub("domMed(a,100,104,81)", "domMed(a,100,103,84)"); sub("domMed(b,100,296,81)", "domMed(b,100,297,84)")
# ---- the arena at night: HOOPORIA's navy, light blue and gold in place of emerald
for a, b in {'#2fe3a0': '#8fb4ff', '#1fb87f': '#5b86ea', '#0f3d2f': '#14265c', '#020807': '#03050f', '#02130c': '#040a1e', '#e8fff6': '#f4f7ff', '#8fb8a8': '#a5b4da', '#cfeee2': '#dbe5fb', '#dff5ec': '#e4ebfc', '#4dffc0': '#e2ecff', '#2ff0b0': '#b9d0ff', '#06140f': '#081026', '#e2b94e': '#f0b545', '#f6d878': '#ffd27a', '#ffb547': '#ffb547'}.items(): s = s.replace(a, b)
for a, b in {'47,227,160': '143,180,255', '2,8,7': '3,5,15', '15,61,47': '24,42,102', '143,184,168': '165,180,218', '16,78,57': '26,46,112', '4,26,19': '10,18,48', '2,10,8': '4,8,24', '22,196,138': '70,120,240', '16,120,80': '34,70,170', '226,185,78': '240,181,69', '246,216,120': '255,210,122', '60,45,8': '78,40,8', '84,62,8': '96,50,8'}.items(): s = s.replace('rgba(' + a, 'rgba(' + b)
sub('.logo .lce{', '.logo small{display:block;font-size:.4em;letter-spacing:.075em;line-height:1.1;color:#fff}.logo .lce{'); sub('.logo{font-size:clamp(52px,17vw,104px)', '.logo{font-size:clamp(52px,18vw,112px)')
sub('body{background:radial-gradient(120% 70% at 50% 50%,', 'body{background:linear-gradient(100deg,transparent 0 8%,rgba(126,160,255,.09) 13%,transparent 26%),linear-gradient(260deg,transparent 0 8%,rgba(126,160,255,.09) 13%,transparent 26%),radial-gradient(120% 70% at 50% 50%,')
# ---- words
I = json.loads(rd(E / 'speed/i18n-imperial.json')); W = json.loads(rd(H / 'words.json')); I = {l: I[l] for l in ('en', 'es')}
for l in I:
    for k in ('ui', 'tut'):
        assert set(W[l][k]) <= set(I[l][k]), set(W[l][k]) - set(I[l][k]); I[l][k].update(W[l][k])
    t = json.dumps(I[l], ensure_ascii=False); m = re.search(r'.{0,40}(eDOMINOS|IMPERIAL|emerald|esmeralda|medal|14 (lang|idiomas)|(either|other|both|one|an) ends?\b|\bextremos?\b|REIMAGIN|WALL OF|ASK BRUNO).{0,30}', t, re.I); assert not m, m.group(0)
I = json.loads(re.sub(r'<b>(\d[–-]\d)</b>', r"<b class='ph'>\1</b>", json.dumps(I, ensure_ascii=False)))   # 3–5 is never split between two lines
# ---- MY PERSONAL BEST™, the universal standard, with HOOPORIA's own records
B = rd(E / 'site-imperial/park/best.js').replace("'gs.best.edominos'", "'gs.best.hoopdom'").replace('^rxcards', '^hoopdom'); b = json.loads(rd(E / 'site-imperial/park/best-i18n.json')); B = B.replace('__BEST__', json.dumps({l: b[l] for l in ('en', 'es')}, ensure_ascii=False))
for a, c in (('226,185,78', '240,181,69'), ('47,227,160', '143,180,255'), ('2,8,7', '3,5,15'), ('58,43,12', '78,40,8'), ('159,196,182', '165,180,218')): B = B.replace('rgba(' + a, 'rgba(' + c)
assert 'EDS.' in B; i = s.rindex('</script>'); s = s[:i] + 'const EDS={push(){},on(){}};\n' + B + '\n' + rd(H / 'opening.js') + ('' if EVAL else rd(H / 'pass.js')) + s[i:]
sub('<!-- START -->', rd(H / 'opening.html') + '<!-- START -->')
sub("return T[l]?l:'en'}", "return T[l]?l:(navigator.language||'en').toLowerCase().startsWith('es')?'es':'en'}")   # a first visit begins in the visitor's language
if EVAL: s = re.sub(r' <a class="link" id="hubLink".*?</a>\n', ' <a id="hubLink" hidden></a>\n', s)
# ---- one page
a, z = s.index("<script>\n'use strict';"), s.rindex('</script>'); head, js, tail = s[:a], s[a:z], s[z:]   # the comments of the original are not published
head = re.sub(r'<!--.*?-->\n?', '', re.sub(r'/\*.*?\*/', '', head, flags=re.S), flags=re.S); js = re.sub(r'(?m)^\s*//.*\n', '', js); js = re.sub(r'(?m)[ \t]{2,}//(?![^\n]*(?:\'\)|"\))).*$', '', js); js = re.sub(r'(?ms)^\s*/\*.*?\*/\n?', '', js); js = re.sub(r'(?m)[ \t]{2,}//.*$', '', js); s = head + js + tail
fonts = ''.join(m for m in re.findall(r"@font-face\{[^}]*\}", rd(E / 'site/index.html')) if "'Bebas Neue'" in m or "'Outfit'" in m)
D = 'HOOPORIA basketball dominoes: 28 dominoes, each with two numbered basketballs from 0 to 6. Match a number with one of the two center basketballs, to the beat at 60, 90 or 120 BPM. English and Puerto Rican Spanish.'
meta = f'<meta name="claude:search" content="{D} A dark navy basketball arena with orange balls and large white numbers. Evaluation copy.">' if EVAL else f'<link rel="canonical" href="https://hooporia.com/dominoes/"><link rel="icon" href="/brand/hooporia-icon.svg" type="image/svg+xml"><meta name="description" content="{D}">'
sub('__META__', meta); EVAL or sub("<script>\n'use strict';", "<script src=\"/store/store.js\" data-brand=\"hooporia\" data-mode=\"live\" data-api=\"gostar-store\" data-legal=\"/cinematic/\"></script>\n<script>\n'use strict';"); sub('__FONTS__', fonts); sub('__I18N__', json.dumps(I, ensure_ascii=False, separators=(',', ':'))); sub('__SIGNAL__', 'data:audio/mpeg;base64,' + base64.b64encode((E / 'speed/sounds/REAXIFIC-VELOCITY-FINAL-SIGNAL.mp3').read_bytes()).decode())
t = re.sub(r'base64,[A-Za-z0-9+/=]+', '', s); m = re.search(r'.{40}(eDOMINOS|edominos|CINCAZO|REAXIFIC|IMPERIAL|ASK BRUNO|getUserMedia|speechSynthesis|rxcards|LEGENDS).{40}', t); assert not m, m.group(0)
O = pathlib.Path('/tmp/dominoes-eval') if EVAL else H.parent.parent / 'dominoes'; shutil.rmtree(O, ignore_errors=True); (O / 'media').mkdir(parents=True); [shutil.copyfile(f, O / 'media' / f.name) for f in [H / 'media/bruno.jpg', *sorted((H / 'film').glob('OPENING-*'))]]; shutil.copytree(H / 'voice', O / 'media/voice', ignore=shutil.ignore_patterns('*.txt', 'SHA256SUMS')); (O / 'index.html').write_text(s, encoding='utf-8')
if not EVAL: (O / 'review').mkdir(); (O / 'review/index.html').write_text(rd(H / 'review.html').replace('__API__', 'https://reaxific-championships-c814.onrender.com/hooporia'), encoding='utf-8')   # the executive's review screen: not linked, not indexed, closed to every phone he has not approved
print(O, len(s.encode()) // 1024, 'KB', hashlib.sha256(s.encode()).hexdigest()[:16])

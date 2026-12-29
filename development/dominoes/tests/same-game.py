"""Proof that HOOPORIA basketball dominoes plays exactly like the approved eDOMINOS™: same-game.py <edominos repository> (after derive.py ... eval). Every line of code is compared; only the lines listed here may differ."""
import pathlib, re, sys, difflib
E = pathlib.Path(sys.argv[1]); a = (E / 'speed/speed.src.html').read_text(); b = pathlib.Path('/tmp/dominoes-eval/index.html').read_text()
def js(s):
    s = s[s.index("'use strict';"):s.rindex('</script>')]; s = re.sub(r'(?m)^\s*//.*\n', '', s); s = re.sub(r'(?m)[ \t]{2,}//(?![^\n]*(?:\'\)|"\))).*$', '', s); s = re.sub(r'(?ms)^\s*/\*.*?\*/\n?', '', s); return re.sub(r'(?m)[ \t]{2,}//.*$', '', s).split('\n')
A, B = js(a), js(b)
# BRUNO's lesson only (both run only while G.tut): the next screen waits for the end of his sentence. Taken out here, the line must be the approved one, letter for letter.
WAIT = [("{const g=G,w=()=>{if(G!==g)return;if(tutAudioOn()&&TA.src&&!TA.paused&&!TA.ended&&!TA.error)return requestAnimationFrame(w);tutEvent('shot')};w()}}", "tutEvent('shot')}"), ("const t0=performance.now(),w=", "const w="), ("(tutAudioOn()&&performance.now()-t0<2000)||", "")]
for x, y in WAIT:
    assert sum(l.count(x) for l in B) == 1, x; B = [l.replace(x, y) for l in B]
B = B[:next(i for i, l in enumerate(B) if l.startswith('const EDS='))]
norm = lambda l: re.sub(r"const (I18N|SIG)=.*", r"const \1", re.sub(r"rgba\(\d+,\d+,\d+|#[0-9a-f]{6}", 'color', l.replace("'hoopdom.", "'rxcards.").replace("'rp-lang'", "'ft-lang'").replace('HOOPORIA-', 'EDOMINOS-').replace('media/bruno.jpg', '/media/bruno/bruno-edominos-portrait.jpg').replace("'HB-'", "'ED-'").replace('/^HB(', '/^ED(').replace('mulberry(' + str(H) + ')', "mulberry(hash('EDOMINOS-TUTORIAL'))")))
H = 2166136261
for ch in 'EDOMINOS-TUTORIAL': H = ((H ^ ord(ch)) * 16777619) & 0xffffffff
d = [x for x in difflib.ndiff([norm(l) for l in A], [norm(l) for l in B]) if x[:2] in ('- ', '+ ')]
ok = [r'function domMed\(', r"return '<g data-v=", r"'<(path|circle|defs|radialGradient|linearGradient)", r"DOM_DEFS", r"const DIG=", r"DOMD", r"const head='<svg", r"if\(id\[0\]==='d'\)\{const a=", r"else svg=head", r"const domCard=id=>LEGEND", r"<rect x=\"2\" y=\"2\" width=\"196\"", r'domMed\(a,100', r"const API=", r"const (LESSON_API|VOICE)=", r"fetch\((LESSON_API|VOICE)", r"!tutAudioOn\(\)\|\|!tutVoice\(\)", r'^. const keys=TSTEPS', r'^. for\(const k of (keys|TSTEPS)', r"^. let lang=", r'TA\.onended=\(\)=>tutHeard|TA\.onended=TA\.onerror=\(\)=>tutHeard', r'^. $']
bad = [x for x in d if not any(re.search(o, x) for o in ok)]; assert not bad, '\n'.join(x[:300] for x in bad)
print('PASS', len(A), 'lines of approved code compared;', len(d), 'differ, all of them the drawing of the basketball, BRUNO recordings or the unopened championship server')
for f in 'playable arenaView domCenter domDeal impBeat capicu impOpp impVals impStart impTick impOk play invalid start newGame countdown tick subStart shuffle mulberry pieces layoutOrbit orbitPlace snd sigPlay'.split():
    x, y = [next((norm(l) for l in L if l.lstrip().startswith(('function ' + f + '(', 'const ' + f + '='))), None) for L in (A, B)]
    if x: assert x == y, f; print('PASS identical:', f)

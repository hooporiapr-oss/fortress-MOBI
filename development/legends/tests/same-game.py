"""Proof that LEGENDS plays exactly like the approved nine-card game: same-game.py <plena/parejas/src>. Rules byte for byte; every gameplay function identical once the listed artistic and commercial changes are undone."""
import sys, pathlib, hashlib, re
P = pathlib.Path(sys.argv[1]); L = pathlib.Path(__file__).resolve().parent.parent / 'src'
h = lambda p: hashlib.sha256(p.read_bytes()).hexdigest(); assert h(P / 'engine.js') == h(L / 'engine.js'); print('PASS rules file identical', h(L / 'engine.js'))
a, b = (P / 'app.js').read_text(), (L / 'app.js').read_text()
fn = lambda s, x: next(l for l in s.split('\n') if l.lstrip().startswith(x))
body = lambda s, x, y: s[s.index(x):s.index(y, s.index(x))]
for x, y, un in (("function tone(", "// ---- text", []), ("function draw(only)", "let callT", []), ("let callT", "function begin", []), ("function begin()", "function frame()", [("if (!PASS.active()) return sheet('offer'); ", "")]), ("function frame()", "function tap(", []), ("function tap(", "function finish(", []), ("function finish(", "function pause()", [("{ LS.set('best.' + G.bpm, ms); PASS.push(); }", "LS.set('best.' + G.bpm, ms);")]), ("function layout()", "addEventListener('resize'", [("cw * 1.5", "cw * 1.4"), ("/ 1.5 *", "/ 1.4 *"), ("mw * 1.5", "mw * 1.4")])):
    A, B = body(a, x, y), body(b, x, y)
    for p, q in un: assert p in A, p; A = A.replace(p, q)
    assert A == B, x; print('PASS identical:', x.strip('('), '' if not un else '(after the listed change)')

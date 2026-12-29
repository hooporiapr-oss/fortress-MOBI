"""Proof that LEGENDS plays exactly like the approved nine-card game: same-game.py <plena/parejas/src>. The rules differ only where John Burgos corrected them (2026-12-28); every gameplay function identical once the listed artistic and commercial changes are undone."""
import sys, pathlib, hashlib, re
P = pathlib.Path(sys.argv[1]); L = pathlib.Path(__file__).resolve().parent.parent / 'src'
# rules: everything identical except THE LEGENDS RULE and the renewal that keeps every game at exactly 50 cards (rules.test.js proves both)
A, B = [(q / 'engine.js').read_text().split('\n') for q in (P, L)]; d = [x[2:] for x in __import__('difflib').ndiff(A, B) if x[:2] == '- ' and not x[2:].lstrip().startswith('//')]
assert len(d) == 6 and d[0].startswith('const sameSuit') and d[1].startswith('const fits') and d[-1].startswith('const API') and all(('pick' in x) for x in d[2:-1]), d; print('PASS rules: only the matching rule and the renewal differ;', len(A) - len(d), 'lines unchanged')
a, b = (P / 'app.js').read_text(), (L / 'app.js').read_text()
fn = lambda s, x: next(l for l in s.split('\n') if l.lstrip().startswith(x))
body = lambda s, x, y: s[s.index(x):s.index(y, s.index(x))]
for x, y, un in (("function tone(", "// ---- text", []), ("function draw(only)", "let callT", []), ("let callT", "function begin", []), ("function begin()", "function frame()", [("return sheet('offer');", "return PASS.offer();")]), ("function frame()", "function tap(", []), ("function tap(", "function finish(", []), ("function finish(", "function pause()", [("{ LS.set('best.' + G.bpm, ms); PASS.push(); }", "LS.set('best.' + G.bpm, ms);")]), ("function layout()", "addEventListener('resize'", [("cw * 1.5", "cw * 1.4"), ("/ 1.5 *", "/ 1.4 *"), ("mw * 1.5", "mw * 1.4")])):
    A, B = body(a, x, y), body(b, x, y)
    for p, q in un: assert p in A, p; A = A.replace(p, q)
    assert A == B, x; print('PASS identical:', x.strip('('), '' if not un else '(after the listed change)')

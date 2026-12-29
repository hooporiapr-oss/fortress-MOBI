"""LEGENDS, single center: derives src/single/app.js from the two-center src/app.js. Everything not listed here (beats, sound, penalties, clock, records, screens) is the same code."""
import pathlib
O = pathlib.Path(__file__).parent / 'src'; s = (O / 'app.js').read_text()
def sub(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
def cut(a, b, new):
    global s; i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
sub("'hooporia-legends.'", "'hooporia-legends-single.'", 2)   # its own records: times are not comparable with the two-center game
# words
sub("than either center card. Suit and color do not matter.", "than the center card. Suit and color do not matter."); sub("al de cualquiera de las dos cartas centrales. El palo", "al de la carta central. El palo")
sub("['ONE CARD. ONE BEAT.', 'Two center cards. Nine cards within reach. Every beat brings a new opportunity.', 'On each beat one card changes. The positions never move.']", "['A NEW TARGET', 'The card you play takes the center at once. Find the next match against its number.', 'On a ten, play a nine or a jack.'], ['ONE CARD. ONE BEAT.', 'Nine cards surround the target. On every beat one of them changes.', 'There is always at least one card to play. The positions never move.']")
sub("['UNA CARTA. UN PULSO.', 'Dos cartas en el centro. Nueve cartas a su alcance. Cada pulso trae una nueva oportunidad.', 'En cada pulso cambia una carta. Las posiciones nunca se mueven.']", "['UN NUEVO OBJETIVO', 'La carta que juega pasa al centro al instante. Busque la próxima jugada según su número.', 'Sobre un diez, juegue un nueve o una jota.'], ['UNA CARTA. UN PULSO.', 'Nueve cartas rodean el objetivo. En cada pulso cambia una de ellas.', 'Siempre hay al menos una carta que puede jugar. Las posiciones nunca se mueven.']")
sub("'Play all 50 cards. A wrong card stops you for 3 seconds, then 4, then 5. If no card can be played, the center changes for you.'", "'Make 50 plays. A wrong card stops you for 3 seconds, then 4, then 5.'")
sub("'Juegue las 50 cartas. Una carta equivocada lo detiene 3 segundos, luego 4 y luego 5. Si ninguna carta se puede jugar, el centro cambia por usted.'", "'Complete 50 jugadas. Una carta equivocada lo detiene 3 segundos, luego 4 y luego 5.'")
sub("left: 'cards left'", "left: 'plays left'"); sub("left: 'cartas por jugar'", "left: 'jugadas por hacer'"); sub("done: 'DECK COMPLETE!'", "done: '50 PLAYS COMPLETE!'"); sub("done: '¡BARAJA COMPLETA!'", "done: '¡50 JUGADAS COMPLETAS!'"); sub("fresh: 'New center cards', ", ""); sub("fresh: 'Cartas nuevas al centro', ", "")
sub("{ m: ['7H', '2C'], c: ['JH', '6S', '9C'], ok: '6S' }", "{ m: ['7H'], c: ['JH', '6S', '9C'], ok: '6S' }"); sub("{ m: ['QD'], beat:", "{ m: ['10C'], c: ['10D', 'JD', '4C'], ok: 'JD' }, { m: ['QD'], beat:")
# one target
sub("for (const k of [0, 1]) { const d", "for (const k of [0]) { const d")
cut("function layout()", "addEventListener('resize', layout)", """function layout() { const r = $('table').getBoundingClientRect(), W = r.width, H = r.height; if (!W || !H) return; const s = $('table').style, wide = H < 440 && W > H * 1.7, g = .085, q = 1.4;
 // the nine surround the target. Upright: two above, two at each side, three below. Wide and low screens: four at the left, five at the right
 const cw = wide ? Math.min((W - 8) / (7.05 + 7 * g), (H - 4) / (2 * q + g), 150) : Math.min((W - 4) / (4.05 + 5 * g), (H - 4) / (4 * q + 5 * g), 160), ch = cw * q, gap = cw * g, mh = 2 * ch + gap, mw = mh / q, X = W / 2, Y = H / 2, sx = mw / 2 + gap * 1.7 + cw / 2, sy = (ch + gap) / 2, ty = mh / 2 + gap * 1.7 + ch / 2, st = cw + gap;
 s.setProperty('--cw', cw + 'px'); s.setProperty('--mw', mw + 'px'); s.setProperty('--rad', cw * .07 + 'px');
 const at = wide ? [[-sx - st, -sy], [-sx, -sy], [sx, -sy], [sx + st, -sy], [-sx - st, sy], [-sx, sy], [sx, sy], [sx + st, sy], [sx + 2 * st, 0]] : [[-st / 2, -ty], [st / 2, -ty], [-sx, -sy], [sx, -sy], [-sx, sy], [sx, sy], [-st, ty], [0, ty], [st, ty]], dx = wide ? -st / 2 : 0;
 pos.forEach((d, i) => { d.style.left = X + dx + at[i][0] - cw / 2 + 'px'; d.style.top = Y + at[i][1] - ch / 2 + 'px'; }); $('c0').style.left = X + dx - mw / 2 + 'px'; $('c0').style.top = Y - mh / 2 + 'px'; $('table').style.setProperty('--dx', dx + 'px'); }
""")
cut("\n if (!E.anyPlay(G) && E.left(G)) { if (!G.stuck)", "\nfunction tap(", " }")      # a match is always there: no waiting, no renewal
cut(" const r = pos[i].getBoundingClientRect(), side", " draw(); tone(392", " const was = G.table.slice(), v = G.table[i].v; for (const k of E.play(G, i)) { G.changed[k] = c; G.was[k] = was[k]; }")   # both changed positions get the same protection a beat gives: a card that changed under the finger is never punished
sub("|| G.lock || G.stuck || !G.table[i]", "|| G.lock || !G.table[i]"); sub(", stuck: 0 });", " });")
assert 'stuck' not in s and 'renew' not in s and 'either' not in s and 'dos cartas' not in s, 'two-center code left'
(O / 'single/app.js').write_text(s)

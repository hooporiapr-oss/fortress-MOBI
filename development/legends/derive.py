"""Derives LEGENDS from the approved NAIPES BORICUAS™ nine-card game: derive.py <plena/parejas/src>. engine.js changes one rule and app.js only what is listed here."""
import sys, pathlib, shutil
P = pathlib.Path(sys.argv[1]); O = pathlib.Path(__file__).parent / 'src'; s = (P / 'engine.js').read_text()
def sub(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
def cut(a, b, new):
    global s; i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
# THE LEGENDS RULE (John Burgos, 2026-12-28): the numbers decide. One rank higher or one rank lower, any suit; a suit or a color alone is never a play. Only here: NAIPES BORICUAS keeps its own rule.
sub("// NAIPES BORICUAS™ — PAREJAS™ · the rules", "// HOOPORIA™ LEGENDS · the rules")
sub("// Three valid plays: SAME SUIT. ONE HIGHER. ONE LOWER. King and Ace connect both ways.", "// Two valid plays: ONE RANK HIGHER. ONE RANK LOWER. Suit and color never matter. King and Ace connect both ways.")
sub("const sameSuit = (c, t) => c.s === t.s;\n", ""); sub("sameSuit(c, t) || higher", "higher"); sub("PENALTY, sameSuit, higher", "PENALTY, higher")
# with fewer valid plays the center is renewed more often. When no played card fits, the reserve lends ONE and takes a played one back, so every game is exactly 50 cards
cut("  const from = g.played, pick", "  g.renewals++;", """  const fit = c => hand.some(h => fits(h, c)), take = (from, ok) => { const o = from.map((c, x) => x).filter(x => ok(from[x])); return from.splice(o[Math.floor(g.rnd() * o.length)], 1)[0]; };
  // center cards come from those already played; when none of them fits, the reserve lends one and takes a played card in exchange: always 50 cards to play
  const lend = !g.played.some(fit), a = take(lend ? g.reserve : g.played, fit); if (lend) g.reserve.push(take(g.played, () => true));
  const b = take(g.played, () => true), k = g.rnd() < .5 ? 0 : 1; g.center[k] = a; g.center[1 - k] = b;
""")
(O / 'engine.js').write_text(s); s = (P / 'app.js').read_text()
sub(""", IMG = __IMAGES__, QUEEN = '__QUEEN__', queen = (cls, alt) => `<div class="${cls}"><img src="${QUEEN}" alt="${alt || ''}"></div>`;""", ", IMG = __IMAGES__;")
# words: no ambassador; basketball language around the same rules
sub("['VALENTINA™', 'Welcome to PAREJAS. I’m Valentina, the Queen of Cards, and I’ll be your guide. Three simple rules. One extraordinary challenge.']", "['ONE WORLD. ONE PASSION.', '52 legends. Four collections. One simple rule.', 'Celestial, Crimson, Sapphire and Emerald.']")
sub("['VALENTINA™', 'Le doy la bienvenida a PAREJAS. Soy Valentina, la Reina de las Cartas, y seré su guía. Tres reglas sencillas. Un reto extraordinario.']", "['UN MUNDO. UNA PASIÓN.', '52 leyendas. Cuatro colecciones. Una regla sencilla.', 'Celestial, Carmesí, Zafiro y Esmeralda.']")
sub("en: { rule:", "en: { tag: 'ONE WORLD. ONE PASSION.', rule:"); sub("es: { rule:", "es: { tag: 'UN MUNDO. UNA PASIÓN.', rule:")
# the new rule in every word and every lesson
sub("rule: 'Same suit. One higher. One lower.'", "rule: 'One rank higher. One rank lower. Any suit.'"); sub("rule: 'Mismo palo. Un valor más alto. Un valor más bajo.'", "rule: 'Un valor más alto. Un valor más bajo. Cualquier palo.'")
sub("['SAME SUIT', 'Match a heart with a heart.']", "['THE NUMBERS DECIDE', 'Select a card exactly one rank higher or one rank lower than either center card. Suit and color do not matter.']")
sub("['MISMO PALO', 'Juegue un corazón sobre otro corazón.']", "['LOS NÚMEROS DECIDEN', 'Seleccione una carta de valor inmediatamente superior o inferior al de cualquiera de las dos cartas centrales. El palo y el color no importan.']")
sub("'Any suit.'", "'Any suit. Any color.'", 2); sub("'De cualquier palo.'", "'De cualquier palo y color.'", 2)
sub("no: 'Not that one. Try another card.'", "no: 'Not that one. Look at the numbers.'"); sub("no: 'Esa no. Pruebe con otra carta.'", "no: 'Esa no. Fíjese en los números.'")
sub("{ m: ['9H'], c: ['3S', '5H', '6C'], ok: '5H' }", "{ m: ['7H', '2C'], c: ['JH', '6S', '9C'], ok: '6S' }")   # each lesson offers the same suit as a tempting wrong answer
sub("c: ['QC', '2S', '8S'], ok: '8S'", "c: ['QD', '2S', '8S'], ok: '8S'"); sub("c: ['10H', '4D', 'AS'], ok: '10H'", "c: ['10H', '4C', 'AS'], ok: '10H'"); sub("c: ['9D', 'AH', '5C'], ok: 'AH'", "c: ['9S', 'AH', '5C'], ok: 'AH'")
# its own records, apart from every other property; the language follows HOOPORIA's
sub("'parejas.'", "'hooporia-legends.'", 2)
sub("LS.get('lang', (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en')", "(() => { try { return localStorage.getItem('rp-lang'); } catch {} })() || LS.get('lang', (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en')")
sub('"ix ${\'HD\'.includes(c.s) ? \'red\' : \'blk\'}"', '"ix s${c.s}"')
# the pass keeps the same place it had: checked before a game starts, never during one. No voice, no film.
sub("{ if (id !== 'how') VOICE.stop(); showOnly(id); }", "showOnly(id)"); sub("document.querySelectorAll('.qimg').forEach(i => i.src = QUEEN);\n", "")
sub("if (!sound) VOICE.stop(); ", ""); sub("if (!PASS.active()) return sheet('offer'); ", "if (!PASS.active()) return PASS.offer(); "); sub("{ LS.set('best.' + G.bpm, ms); PASS.push(); }", "LS.set('best.' + G.bpm, ms);"); sub("{ VOICE.stop(); pause(); }", "pause();")
sub("VOICE.say([n + 1]); ", ""); sub("s.queen ? queen('qcard', 'VALENTINA™') : ", ""); sub("{ m: [], queen: 1 }", "{ m: ['AS', 'AH', 'AD', 'AC'] }"); sub("if (!VOICE.on()) beatSound(k + 1);", "beatSound(k + 1);")
sub(" && PASS.active() ? t().start", " ? t().start"); sub("if (PASS.active()) begin(); else sheet('offer', { learned: 1 });", "begin();"); sub("$('howBtn').onclick = $('howGuest').onclick = openHow", "$('howBtn').onclick = openHow"); sub("/*VOICE*/\n/*SHOP*/\n/*FILM*/\n", "")
cut("words(); shopStart();", "\n" if s.endswith("\n") else "@@END", "") if False else None
i = s.index("words(); shopStart();"); s = s[:i] + "if (window.LEGENDS_TEST) { Object.defineProperty(window.LEGENDS_TEST, 'G', { get: () => G }); Object.assign(window.LEGENDS_TEST, { E, tap, clock }); }\n"
# the arena's cards load when the arena is opened, not while visitors admire the gallery
sub("const LOADED = Promise.all(Object.values(IMG).map(s => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; }))); let loaded = false; LOADED.then(() => loaded = true);", "let loaded = false, loading; const loadCards = () => loading = loading || Promise.all(Object.values(IMG).map(s => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; }))).then(() => loaded = true);")
# the LEGENDS cards keep their own proportions, 5 : 7
sub("ch = cw * 1.5, mw = Math.min((H - 2 * ch) / 1.5 * .86", "ch = cw * 1.4, mw = Math.min((H - 2 * ch) / 1.4 * .86"); sub("mh = mw * 1.5", "mh = mw * 1.4")
for w in ('VOICE', 'QUEEN', 'sheet(', 'Valentina', 'VALENTINA', 'PAREJAS', 'parejas'): assert w not in s, (w, s[max(0, s.find(w) - 60):s.find(w) + 40])
(O / 'app.js').write_text(s)

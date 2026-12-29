"""Derives LEGENDS from the approved NAIPES BORICUAS™ nine-card game: derive.py <plena/parejas/src>. engine.js is copied byte for byte; app.js changes only what is listed here."""
import sys, pathlib, shutil
P = pathlib.Path(sys.argv[1]); O = pathlib.Path(__file__).parent / 'src'; shutil.copyfile(P / 'engine.js', O / 'engine.js'); s = (P / 'app.js').read_text()
def sub(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
def cut(a, b, new):
    global s; i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
sub(""", IMG = __IMAGES__, QUEEN = '__QUEEN__', queen = (cls, alt) => `<div class="${cls}"><img src="${QUEEN}" alt="${alt || ''}"></div>`;""", ", IMG = __IMAGES__;")
# words: no ambassador; basketball language around the same rules
sub("['VALENTINA™', 'Welcome to PAREJAS. I’m Valentina, the Queen of Cards, and I’ll be your guide. Three simple rules. One extraordinary challenge.']", "['ONE WORLD. ONE PASSION.', '52 legends. Four collections. Three simple rules.', 'Celestial, Crimson, Sapphire and Emerald.']")
sub("['VALENTINA™', 'Le doy la bienvenida a PAREJAS. Soy Valentina, la Reina de las Cartas, y seré su guía. Tres reglas sencillas. Un reto extraordinario.']", "['UN MUNDO. UNA PASIÓN.', '52 leyendas. Cuatro colecciones. Tres reglas sencillas.', 'Celestial, Carmesí, Zafiro y Esmeralda.']")
sub("en: { rule:", "en: { tag: 'ONE WORLD. ONE PASSION.', back0: 'Back to HOOPORIA', rule:"); sub("es: { rule:", "es: { tag: 'UN MUNDO. UNA PASIÓN.', back0: 'Volver a HOOPORIA', rule:")
# its own records, apart from every other property; the language follows HOOPORIA's
sub("'parejas.'", "'hooporia-legends.'", 2)
sub("LS.get('lang', (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en')", "LS.get('lang', (() => { try { return localStorage.getItem('rp-lang'); } catch {} })() || ((navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'))")
sub('"ix ${\'HD\'.includes(c.s) ? \'red\' : \'blk\'}"', '"ix s${c.s}"')
# no shop, no voice, no film
sub(" shopWords(); }", " }"); sub("{ if (id !== 'how') VOICE.stop(); showOnly(id); }", "showOnly(id)"); sub("document.querySelectorAll('.qimg').forEach(i => i.src = QUEEN);\n", "")
sub("if (!sound) VOICE.stop(); ", ""); sub("if (!PASS.active()) return sheet('offer'); ", ""); sub("{ LS.set('best.' + G.bpm, ms); PASS.push(); }", "LS.set('best.' + G.bpm, ms);"); sub("{ VOICE.stop(); pause(); }", "pause();")
sub("VOICE.say([n + 1]); ", ""); sub("s.queen ? queen('qcard', 'VALENTINA™') : ", ""); sub("{ m: [], queen: 1 }", "{ m: ['AS', 'AH', 'AD', 'AC'] }"); sub("if (!VOICE.on()) beatSound(k + 1);", "beatSound(k + 1);")
sub(" && PASS.active() ? t().start", " ? t().start"); sub("if (PASS.active()) begin(); else sheet('offer', { learned: 1 });", "begin();"); sub("$('howBtn').onclick = $('howGuest').onclick = openHow", "$('howBtn').onclick = openHow"); sub("/*VOICE*/\n/*SHOP*/\n/*FILM*/\n", "")
cut("words(); shopStart();", "\n" if s.endswith("\n") else "@@END", "") if False else None
i = s.index("words(); shopStart();"); s = s[:i] + "words(); if (window.LEGENDS_TEST) { Object.defineProperty(window.LEGENDS_TEST, 'G', { get: () => G }); Object.assign(window.LEGENDS_TEST, { E, tap, clock }); }\n"
# the LEGENDS cards keep their own proportions, 5 : 7
sub("ch = cw * 1.5, mw = Math.min((H - 2 * ch) / 1.5 * .86", "ch = cw * 1.4, mw = Math.min((H - 2 * ch) / 1.4 * .86"); sub("mh = mw * 1.5", "mh = mw * 1.4")
for w in ('VOICE', 'PASS.', 'QUEEN', 'shop', 'Valentina', 'VALENTINA', 'PAREJAS', 'parejas'): assert w not in s, (w, s[max(0, s.find(w) - 60):s.find(w) + 40])
(O / 'app.js').write_text(s)

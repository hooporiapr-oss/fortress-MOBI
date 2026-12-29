'use strict';
// THE GALLERY and THE ARENA: one page, two experiences. The game itself is in app.js and is not touched here.
const FULL = __FULL__, THUMB = __THUMB__, COLL = [['S', 'KS'], ['H', 'KH'], ['D', 'KD'], ['C', 'KC']], GLOW = { S: '#24448f', H: '#8c1414', D: '#1c55dc', C: '#0d7a35' };
Object.assign(T.en, { navG: 'Gallery', navA: 'Arena', camp: '52 MASTERPIECES. ONE PASSION.', camp2: 'ADMIRE THE ART. EXPERIENCE THE COMPETITION.', ctaG: 'THE GALLERY', ctaA: 'THE ARENA', coll: { S: 'CELESTIAL', H: 'CRIMSON', D: 'SAPPHIRE', C: 'EMERALD' }, coll2: { S: 'Celestial Collection', H: 'Crimson Collection', D: 'Sapphire Collection', C: 'Emerald Collection' },
 arH: 'THE ARENA', arP: 'Nine cards within reach. Two center cards. Play all 50 against the beat, at 60, 90 or 120 BPM, and surpass your personal best.', pz: '90 days\nof unlimited play', once: 'One payment. No subscription. No automatic renewal.', howFree: 'LEARN TO PLAY, FREE', restore: 'Restore purchase', backH: 'HOOPORIA.COM', terms: 'Terms', privacy: 'Privacy', get: 'GET MY PASS · $1.99', until: 'Access until {d}', passIs: '90 days. One payment. No subscription. No automatic renewal.', view: 'Full screen', close: 'Close', prev: 'Previous card', next1: 'Next card', of2: 'of' });
Object.assign(T.es, { navG: 'Galería', navA: 'Arena', camp: '52 OBRAS MAESTRAS. UNA PASIÓN.', camp2: 'ADMIRE EL ARTE. VIVA LA COMPETENCIA.', ctaG: 'LA GALERÍA', ctaA: 'LA ARENA', coll: { S: 'CELESTIAL', H: 'CARMESÍ', D: 'ZAFIRO', C: 'ESMERALDA' }, coll2: { S: 'Colección Celestial', H: 'Colección Carmesí', D: 'Colección Zafiro', C: 'Colección Esmeralda' },
 arH: 'LA ARENA', arP: 'Nueve cartas a su alcance. Dos cartas en el centro. Juegue las 50 al compás, a 60, 90 o 120 BPM, y supere su mejor marca.', pz: '90 días\nde juego ilimitado', once: 'Un solo pago. Sin suscripción. Sin renovación automática.', howFree: 'APRENDA A JUGAR, GRATIS', restore: 'Restaurar compra', backH: 'HOOPORIA.COM', terms: 'Términos', privacy: 'Privacidad', get: 'OBTENER MI PASE · $1.99', until: 'Acceso hasta el {d}', passIs: '90 días. Un solo pago. Sin suscripción. Sin renovación automática.', view: 'Pantalla completa', close: 'Cerrar', prev: 'Carta anterior', next1: 'Carta siguiente', of2: 'de' });
// ---- the pass: the arena asks for it before a game, never during one ----
const PASS = { active: () => GostarStore.owns('arena'), offer: () => GostarStore.open('arena') };
const icon = s => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[s]}"/></svg>`, root = document.documentElement;
// ---- gallery ----
const ALL = COLL.flatMap(([s]) => E.DECK.filter(c => c.s === s).sort((a, b) => a.v - b.v));
$('gallery').innerHTML = COLL.map(([s, f]) => `<section class="col4 g${s}" id="${{ S: 'celestial', H: 'crimson', D: 'sapphire', C: 'emerald' }[s]}"><div><h2>${icon(s)}<span data-c="${s}"></span></h2><div class="wall">${[f, ...ALL.filter(c => c.s === s && c.id !== f).map(c => c.id)].map((id, i) => `<button type="button" data-v="${id}"${i ? '' : ' class="f"'}><img src="${i ? THUMB[id] : IMG[id]}" alt="" loading="lazy" decoding="async" width="320" height="448"></button>`).join('')}</div></div></section>`).join('');
// ---- opening: the four Queens, one after another ----
const Q = ['QS', 'QH', 'QD', 'QC']; let q0 = 0, qT = 0;
$('stage').innerHTML = Q.map((id, i) => `<button type="button" data-v="${id}"><img src="${i ? IMG[id] : FULL[id]}" alt=""></button>`).join('');
function queens(n) { q0 = n; [...$('stage').children].forEach((b, i) => { let o = (i - n + 4) % 4; if (o === 3) o = -1; b.style.setProperty('--o', o === 2 ? 0 : o); b.style.setProperty('--b', Math.abs(o) === 2 ? 2.7 : Math.abs(o)); b.tabIndex = o ? -1 : 0; if (!o) { const m = b.firstChild; if (m.getAttribute('src') !== FULL[Q[i]]) { const x = new Image(); x.onload = () => m.src = x.src; x.src = FULL[Q[i]]; } } }); document.querySelector('.hero').style.setProperty('--g', GLOW[Q[n][1]]); }
queens(0); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) qT = setInterval(() => { if (!document.hidden && !root.classList.contains('arena') && $('view').hidden && scrollY < innerHeight) queens((q0 + 1) % 4); }, 4500);
// ---- the arena, shown with its own cards ----
const small = id => `<span class="m">${face(card(id)).replace(IMG[id], THUMB[id]).replace('<img', '<img loading="lazy"')}</span>`;
$('mini').innerHTML = [['3C', 'KD', '8H', '5S'], ['7H', 'JS'], ['QC', '2D', '10H', '9S', 'AC']].map(r => '<div>' + r.map(small).join('') + '</div>').join('');
// ---- one masterpiece at a time, full screen ----
let vi = -1, back = null; const slides = [];
$('vr').innerHTML = ALL.map(() => '<div><div class="fr"></div></div>').join(''); [...$('vr').children].forEach(d => slides.push(d.firstChild));
$('vs').innerHTML = COLL.map(([s]) => `<button type="button" data-s="${s}" class="${'HD'.includes(s) ? 'r' : ''}">${icon(s)}</button>`).join('');
function paint(i) { slides.forEach((d, k) => { const n = Math.abs(k - i), id = ALL[k].id; if (n > 3) { if (d.firstChild) d.textContent = ''; return; } if (!d.firstChild) d.innerHTML = `<img src="${THUMB[id]}" alt="${name(ALL[k])}" draggable="false">`; if (n > 1 || d.children[1]) return; const f = new Image(); f.alt = ''; f.draggable = false; f.onload = () => { if (d.firstChild && !d.children[1]) d.append(f); }; f.src = FULL[id]; }); }
function at(i) { if (i === vi) return; vi = i; const c = ALL[i]; paint(i); $('view').style.setProperty('--vh', GLOW[c.s]); $('vn1').textContent = name(c).replace(/^./, x => x.toUpperCase()); $('vn2').textContent = `${t().coll2[c.s]}, ${c.v} ${t().of2} 13`; [...$('vs').children].forEach(b => { const on = b.dataset.s === c.s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('vp').style.visibility = i ? '' : 'hidden'; $('vn').style.visibility = i < 51 ? '' : 'hidden'; if (location.hash !== '#' + c.id) try { history.replaceState(history.state, '', '#' + c.id); } catch {} }
const jump = (i, soft) => $('vr').scrollTo({ left: i * $('vr').clientWidth, behavior: soft ? 'smooth' : 'instant' });
function openCard(i) { if ($('view').hidden) { back = document.activeElement; $('view').hidden = false; root.classList.add('viewing'); vi = -1; } at(i); jump(i); $('vr').focus({ preventScroll: true }); }
function closeCard() { if ($('view').hidden) return; $('view').hidden = true; root.classList.remove('viewing'); vi = -1; slides.forEach(d => d.textContent = ''); if (back && back.focus) back.focus({ preventScroll: true }); }
$('vr').addEventListener('scroll', () => { const w = $('vr').clientWidth; if (!w || $('view').hidden || sizing) return; at(Math.max(0, Math.min(51, Math.round($('vr').scrollLeft / w)))); }, { passive: true });
let sizing = 0; addEventListener('resize', () => { if ($('view').hidden) return; const i = vi; clearTimeout(sizing); jump(i); sizing = setTimeout(() => { jump(i); sizing = 0; }, 250); });
const go2 = d => { const i = Math.max(0, Math.min(51, vi + d)); if (i !== vi) jump(i, !matchMedia('(prefers-reduced-motion:reduce)').matches); };
$('vp').onclick = () => go2(-1); $('vn').onclick = () => go2(1); $('vs').onclick = e => { const b = e.target.closest('button'); if (b) { const i = ALL.findIndex(c => c.s === b.dataset.s); at(i); jump(i); } };
addEventListener('keydown', e => { if ($('view').hidden) return; if (e.key === 'Escape') leave(); else if (e.key === 'ArrowRight') { e.preventDefault(); go2(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go2(-1); } });
// ---- moving between them; the phone's Back button works ----
let keep = 0, depth = 0; const goTo = h => { depth++; location.hash = h; };
function leave() { if (depth > 0) { depth--; history.back(); } else { try { history.replaceState(history.state, '', location.pathname + location.search); } catch { location.hash = ''; } route(); } }
function route() { const h = location.hash.slice(1), i = ALL.findIndex(c => c.id === h), arena = h === 'arena', was = root.classList.contains('arena');
 if (arena && !was) { closeCard(); keep = scrollY; root.classList.add('arena'); loadCards(); home(); }
 if (!arena && was) { if (G) { pause(); G.over = true; } clearInterval(beatI); ['home', 'game', 'pause', 'end', 'how'].forEach(s => $(s).hidden = true); root.classList.remove('arena'); scrollTo({ top: keep, behavior: 'instant' }); }
 if (i >= 0) { if ($('view').hidden || i !== vi) openCard(i); } else closeCard();
 if (!h) depth = 0; }
addEventListener('hashchange', route); $('vx').onclick = $('toLand').onclick = leave;
document.addEventListener('click', e => { const c = e.target.closest('[data-v]'), a = e.target.closest('[data-arena]'); if (c) goTo(c.dataset.v); else if (a) goTo('arena'); });
document.querySelectorAll('a[href="#gallery"]').forEach(a => a.onclick = e => { e.preventDefault(); $('gallery').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); });
$('how2').onclick = () => { goTo('arena'); route(); openHow(); }; $('lang2').onclick = () => $('lang').onclick(); $('rest2').onclick = () => GostarStore.restore();
// ---- words (called by words() in app.js) ----
function shopWords() { const own = PASS.active(), end = own && GostarStore.expires('arena'); $('go').textContent = own ? t().play : t().get; $('passLine').textContent = end ? t().until.replace('{d}', GostarStore.date(end)) : own ? '' : t().passIs;
 $('lang2').textContent = t().other; $('lang2').lang = $('lang').lang; document.querySelectorAll('[data-c]').forEach(e => { if (t().coll[e.dataset.c] && !e.closest('#how')) e.textContent = t().coll[e.dataset.c]; }); document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-label', name(card(b.dataset.v)) + '. ' + t().view)); $('vx').setAttribute('aria-label', t().close); $('vp').setAttribute('aria-label', t().prev); $('vn').setAttribute('aria-label', t().next1); [...$('vs').children].forEach(b => b.setAttribute('aria-label', t().coll2[b.dataset.s])); $('view').setAttribute('aria-label', t().navG); try { localStorage.setItem('rp-lang', lang); } catch {} }
GostarStore.onChange(shopWords); words();
if (/[?&]store_(paid|cancel)=/.test(location.search)) try { history.replaceState(history.state, '', location.pathname + location.search + '#arena'); } catch {}   // back from the checkout: straight to the arena
route();

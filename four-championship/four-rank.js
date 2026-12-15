/* THE FOUR · TIER 1 · PUBLIC ARENA — practice rankings, the game side.

   The championship shell calls four hooks (each guarded, so the game runs the same
   without this file):
     FOUR_RANK.start()            START CHAMPIONSHIP pressed
     FOUR_RANK.station(n, score)  station n (1-4) handed off with its 60-second score
     FOUR_RANK.stop()             championship left part-way
     FOUR_RANK.finish(el)         the trophy screen: show the arena result in el

   It never touches gameplay, timing or scoring. It only REPORTS the scores the
   stations already produced, in order, to the gym server, which records them and
   calculates the total itself. If the server cannot be reached, nothing waits:
   the championship plays on and the result is shown as NOT RANKED.
   Practice rankings are not verified championship results. */
(function () {
  'use strict';
  var API = 'https://cognitivo-gym-server.onrender.com';
  var L = (function () { try { return localStorage.getItem('rp-lang') === 'en' ? 'en' : 'es'; } catch (e) { return 'es'; } })();
  var TX = {
    en: { k: 'PRACTICE ARENA', rec: 'TOTAL RECORDED', review: 'Recorded. Under review before it can appear in the practice rankings.',
          off: 'NOT RANKED — the arena could not be reached. Your total is saved on this device.',
          nick: 'Name on the rankings (optional)', ph: '3–16 characters', save: 'SAVE', saved: 'Saved: ', board: '◴ PRACTICE RANKINGS',
          note: 'Practice rankings · not official championship results',
          err: { format: 'Use 3–16 letters, numbers, spaces, . _ -', reserved: 'That name is reserved. Try another.', set: 'A name is already saved for this run.', blocked: 'That name breaks the PURE PLAY Code. Choose a respectful name.', removed: 'Names for this run are closed.', any: 'Could not save right now.' }, rules: 'PURE PLAY Code · rules' },
    es: { k: 'ARENA DE PRÁCTICA', rec: 'TOTAL REGISTRADO', review: 'Registrado. En revisión antes de aparecer en el ranking de práctica.',
          off: 'SIN RANKING — no se pudo conectar con la arena. Tu total quedó guardado en este dispositivo.',
          nick: 'Nombre en el ranking (opcional)', ph: '3–16 caracteres', save: 'GUARDAR', saved: 'Guardado: ', board: '◴ RANKING DE PRÁCTICA',
          note: 'Ranking de práctica · no son resultados oficiales de campeonato',
          err: { format: 'Usa 3–16 letras, números, espacios, . _ -', reserved: 'Ese nombre está reservado. Prueba otro.', set: 'Ya hay un nombre guardado para esta corrida.', blocked: 'Ese nombre rompe el Código PURE PLAY. Escoge un nombre respetuoso.', removed: 'Los nombres para esta corrida están cerrados.', any: 'No se pudo guardar ahora.' }, rules: 'Código PURE PLAY · reglas' }
  };
  function t(k) { return TX[L][k]; }

  function device() {
    var id = null;
    try { id = localStorage.getItem('gostar-device-id'); } catch (e) {}
    if (!id || !/^[A-Za-z0-9_-]{8,80}$/.test(id)) {
      id = 'd-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      try { localStorage.setItem('gostar-device-id', id); } catch (e) {}
    }
    return id;
  }
  function post(path, body) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
                               signal: ctl ? ctl.signal : undefined, keepalive: true })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .catch(function () { return { ok: false, error: 'network' }; })
      .then(function (j) { clearTimeout(to); return j || { ok: false }; });
  }

  var S = { status: 'idle', run: null, token: null, last: null, q: Promise.resolve(), gen: 0 };

  window.FOUR_RANK = {
    start: function () {
      var g = ++S.gen;
      S.status = 'starting'; S.run = S.token = S.last = null;
      S.q = post('/four/start', { device: device(), client: 'the-four-web' }).then(function (j) {
        if (g !== S.gen) return;
        if (j && j.ok && j.run && j.token) { S.run = j.run; S.token = j.token; S.status = 'on'; }
        else S.status = 'off';
      });
    },
    station: function (n, score) {
      var g = S.gen;
      S.q = S.q.then(function () {
        if (g !== S.gen || S.status !== 'on') return;
        var body = { run: S.run, token: S.token, device: device(), station: n, score: Math.max(0, Math.round(+score || 0)) };
        return post('/four/station', body).then(function (j) {
          if (j && j.error === 'network') return post('/four/station', body);   // one retry; a resend is a duplicate, never double
          return j;
        }).then(function (j) {
          if (g !== S.gen) return;
          if (j && j.ok) S.last = j; else S.status = 'off';
        });
      });
    },
    stop: function () { S.gen++; S.status = 'idle'; },
    finish: function (el) {
      if (!el) return;
      el.innerHTML = ''; el.className = 'fin-arena';
      var g = S.gen;
      S.q.then(function () { if (g === S.gen) paint(el); });
    }
  };

  function node(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function paint(el) {
    el.innerHTML = '';
    el.appendChild(node('div', 'fa-k', t('k')));
    var done = S.status === 'on' && S.last && S.last.station === 4;
    if (!done) {
      el.appendChild(node('div', 'fa-off', t('off')));
    } else if (S.last.status === 'complete') {
      var r = node('div', 'fa-rec'); r.appendChild(node('span', null, t('rec') + ' ')); r.appendChild(node('b', null, String(S.last.total))); el.appendChild(r);
    } else {
      el.appendChild(node('div', 'fa-off', t('review')));
    }
    /* Name registration is switched off (Dec 2026): rankings show PLAYER codes only. */
    var NAME_REG = false;
    if (done && NAME_REG) {
      var f = node('form', 'fa-nick'); f.setAttribute('autocomplete', 'off');
      var lab = node('label', null, t('nick')); var inp = node('input'); inp.maxLength = 16; inp.placeholder = t('ph'); inp.setAttribute('aria-label', t('nick'));
      var btn = node('button', null, t('save')); btn.type = 'submit'; var msg = node('div', 'fa-msg');
      lab.appendChild(inp); f.appendChild(lab); f.appendChild(btn); f.appendChild(msg); el.appendChild(f);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault(); btn.disabled = true; msg.textContent = '';
        post('/four/nickname', { run: S.run, token: S.token, device: device(), nickname: inp.value }).then(function (j) {
          if (j && j.ok) { f.innerHTML = ''; f.appendChild(node('div', 'fa-msg', t('saved') + j.nickname)); }
          else { btn.disabled = false; msg.textContent = (j && TX[L].err[j.error]) || TX[L].err.any; }
        });
      });
    }
    var a = node('a', 'fa-board', t('board')); a.href = 'four-leaderboard.html'; el.appendChild(a);
    el.appendChild(node('div', 'fa-note', t('note')));
    var r = node('a', 'fa-note', t('rules')); r.href = 'four-rules.html'; r.style.display = 'block'; el.appendChild(r);
  }
})();

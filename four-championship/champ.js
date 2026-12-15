/* THE FOUR — CHAMPIONSHIP EDITION · the championship shell.

   WHAT THIS IS. A page that hosts the four approved games, one after
   another, in a full-screen frame, and presents the championship around
   them: the start screen, the opening film, the gold strip with the
   total, the station entrances, the hand-offs, the final score and the
   trophy. The four game files, their arena layers and the original
   final-score page are loaded exactly as they are; nothing in them is
   changed, replaced or re-timed.

   WHAT IT NEVER DOES.
   - It never starts, stops, pauses or re-times a station. Each station
     runs its own 3-2-1 count-in and its own 60-second clock, keeps its
     own best attempt, writes its own score and hands off on its own
     button, as THE FOUR always has.
   - It never sends anything anywhere. Scores reach the coach's board
     only the way they always did: once per station, from the station.
   - It never plays sound while a station's clock is running, or over a
     count-in. Its stings play only on the hand-off card, after the
     station has stopped, and are cut the moment the player moves on.
   - It never resumes a championship. If the frame shows anything other
     than the station the championship is waiting for (the Back gesture,
     a reload of a finished station), the run is stopped there, before
     that page's count-in can finish, so no score can be sent twice.

   THE CHAMPIONSHIP RECORD (Option B). The best completed championship
   total is kept on this device only, under its own key, apart from the
   game records. It is written only when all four stations have been
   completed in this run, a tie is not a record, and the first completed
   championship is shown as the first total, not as a broken record. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var ST = [
    { file: '002-recall.html',      key: 'recall',      name: 'THE RECALL',      sub: 'PLAY CALL',    a: '#FF7A1A', b: '#FFC233', sting: null },
    { file: '003-recognition.html', key: 'recognition', name: 'THE RECOGNITION', sub: 'FILM ROOM',    a: '#22E5FF', b: '#8B5CFF', sting: 'sting-fsm' },
    { file: '004-replay.html',      key: 'replay',      name: 'THE REPLAY',      sub: 'THE MIXTAPE',  a: '#B6FF3B', b: '#FF2E93', sting: 'sting-c' },
    { file: '001-fortress.html',    key: 'fortress',    name: 'THE FORTRESS',    sub: 'GOLD ARENA',   a: '#FFD700', b: '#FFB000', sting: 'sting-am' }
  ];
  var HOW = { en: {"recall": ["<b>Watch</b> the grid: numbered cells light up", "<b>Remember</b> which cell had which number", "<b>Tap</b> them back in order: 1, 2, 3…"], "recognition": ["<b>Watch</b> the original pattern, one spot per beat", "<b>Watch</b> the echo: the same pattern, but ONE spot moved", "<b>Tap</b> the spot that moved within 6 seconds"], "replay": ["<b>Watch</b> the chain: one cell lights at a time, each with a note", "<b>Listen</b> as well as look: the tune climbs as the chain grows", "<b>Replay it</b> in the same order within 6 seconds; every round adds one more"], "fortress": ["<b>Watch</b> the balls light up one at a time", "When you see <b>YOUR TURN</b>, <b>repeat</b> the exact order", "Every round adds <b>one more tap</b> to the chain"]},
    es: {"recall": ["<b>Observa</b> la cuadrícula: se iluminan celdas numeradas", "<b>Recuerda</b> qué número tenía cada celda", "<b>Tócalas</b> en orden: 1, 2, 3…"], "recognition": ["<b>Observa</b> el patrón original, un punto por pulso", "<b>Observa</b> el eco: el mismo patrón, pero UN punto se movió", "<b>Toca</b> el punto que se movió en 6 segundos"], "replay": ["<b>Observa</b> la cadena: una celda se enciende a la vez, cada una con su nota", "<b>Escucha</b> además de mirar: la melodía sube según crece la cadena", "<b>Repítela</b> en el mismo orden en 6 segundos; cada ronda añade una más"], "fortress": ["<b>Mira</b> cómo se iluminan los balones uno a uno", "Cuando veas <b>TU TURNO</b>, <b>repite</b> el orden exacto", "Cada ronda añade <b>un toque más</b> a la cadena"]} };
  var FINAL = 'warmup-final.html';
  var KEY_ON = 'cg-warm-active', KEY_SC = 'cg-warm-scores';
  var KEY_BEST = 'hooporia-four-championship-best';
  var KEY_SEEN = 'hooporia-four-intro-seen';
  var KEY_VIEW = 'hooporia-arena-view', KEY_SOUND = 'hooporia-arena-sound';

  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
             del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };

  var compatible = !((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 1));
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SEG = (function () { var s = 0; try { s = parseInt(new URLSearchParams(location.search).get('seg'), 10); } catch (e) {} return (s > 0 && s <= 600) ? s : 0; })();

  /* ── words ───────────────────────────────────────── */
  var L = LS.get('rp-lang', 'es') === 'en' ? 'en' : 'es';
  var W = {
    en: { back: '← HOOPORIA', edition: 'CHAMPIONSHIP EDITION', rules: '📖 THE RULES', go: '▶ START CHAMPIONSHIP', skip: 'SKIP ›',
      cine: '🎬 CINEMATIC', classic: 'CLASSIC', soundOff: '🔇 SOUND OFF', soundOn: '🔊 SOUND ON', intro: '▶ INTRO',
      secs: '60 SECONDS', howT: 'HOW TO PLAY', startSt: '▶ START', gtBack: '← THE FOUR', foot: 'Powered by <b>GOSTAR DIGITAL</b>',
      best: 'YOUR BEST CHAMPIONSHIP', noBest: 'NO CHAMPIONSHIP TOTAL YET — PLAY ALL FOUR',
      rulesBody: '<p><b>Four stations, one after another:</b> The Recall, The Recognition, The Replay and The Fortress.</p>' +
        '<p>Every station counts you in <b>3-2-1</b>, then gives you <b>60 seconds</b>. The clock starts on GO!.</p>' +
        '<p>Miss, and a new attempt starts inside the same minute. <b>Each station keeps your best attempt.</b></p>' +
        '<p>Your <b>championship total</b> is the four station scores added together.</p>' +
        '<p>Between stations the championship waits for you: tap <b>START STATION</b> when you are ready.</p>' +
        '<p>Leaving part-way ends the championship. It never resumes, and nothing more is recorded.</p>',
      stationOf: 'STATION {n} OF 4', bestAttempt: '60 SECONDS · BEST ATTEMPT COUNTS', total: 'TOTAL',
      champTotal: 'CHAMPIONSHIP TOTAL', pr: 'PERSONAL RECORD',
      complete: 'CHAMPIONSHIP COMPLETE', final: 'FINAL SCORE', line: 'FOUR GAMES · FOUR WORLDS · ONE CHAMPIONSHIP',
      again: '↻ PLAY AGAIN', board: '◴ SEE YOUR BOARD', home: '← RETURN TO HOOPORIA',
      backPub: '← THE FOUR', boardPub: '◴ PRACTICE RANKINGS', homePub: '← RETURN TO THE FOUR',
      newRec: '★ NEW PERSONAL RECORD ★', firstRec: 'FIRST CHAMPIONSHIP TOTAL', yourBest: 'YOUR BEST',
      endK: 'THE FOUR', endT: 'CHAMPIONSHIP STOPPED',
      endP: 'The championship was left part-way, so it ended there. Championships never resume, and nothing more from this run was recorded. Start a new one whenever you are ready.' },
    es: { back: '← HOOPORIA', edition: 'EDICIÓN CAMPEONATO', rules: '📖 LAS REGLAS', go: '▶ EMPEZAR CAMPEONATO', skip: 'SALTAR ›',
      cine: '🎬 CINEMATIC', classic: 'CLASSIC', soundOff: '🔇 SONIDO OFF', soundOn: '🔊 SONIDO ON', intro: '▶ INTRO',
      secs: '60 SEGUNDOS', howT: 'CÓMO SE JUEGA', startSt: '▶ EMPEZAR', gtBack: '← THE FOUR', foot: 'Impulsado por <b>GOSTAR DIGITAL</b>',
      best: 'TU MEJOR CAMPEONATO', noBest: 'AÚN NO HAY TOTAL — JUEGA LOS CUATRO',
      rulesBody: '<p><b>Cuatro estaciones, una tras otra:</b> The Recall, The Recognition, The Replay y The Fortress.</p>' +
        '<p>Cada estación cuenta <b>3-2-1</b> y te da <b>60 segundos</b>. El reloj arranca en GO!.</p>' +
        '<p>Si fallas, empiezas un intento nuevo dentro del mismo minuto. <b>Cada estación guarda tu mejor intento.</b></p>' +
        '<p>Tu <b>total del campeonato</b> es la suma de las cuatro estaciones.</p>' +
        '<p>Entre estaciones el campeonato te espera: toca <b>START STATION</b> cuando estés listo.</p>' +
        '<p>Salir a mitad termina el campeonato. Nunca se reanuda y no se registra nada más.</p>',
      stationOf: 'ESTACIÓN {n} DE 4', bestAttempt: '60 SEGUNDOS · CUENTA TU MEJOR INTENTO', total: 'TOTAL',
      champTotal: 'TOTAL DEL CAMPEONATO', pr: 'RÉCORD PERSONAL',
      complete: 'CAMPEONATO COMPLETADO', final: 'PUNTUACIÓN FINAL', line: 'CUATRO JUEGOS · CUATRO MUNDOS · UN CAMPEONATO',
      again: '↻ JUGAR OTRA VEZ', board: '◴ VER TU TABLERO', home: '← VOLVER A HOOPORIA',
      backPub: '← THE FOUR', boardPub: '◴ RANKING DE PRÁCTICA', homePub: '← VOLVER A THE FOUR',
      newRec: '★ NUEVO RÉCORD PERSONAL ★', firstRec: 'PRIMER TOTAL DE CAMPEONATO', yourBest: 'TU MEJOR',
      endK: 'THE FOUR', endT: 'CAMPEONATO DETENIDO',
      endP: 'Saliste del campeonato a mitad, así que terminó ahí. Un campeonato nunca se reanuda y no se registró nada más de esta corrida. Empieza otro cuando quieras.' }
  };
  function t(k) { return W[L][k]; }

  /* ── preferences (the same keys the four games use) ───────────────── */
  function cine() { return LS.get(KEY_VIEW, compatible ? 'arena' : 'classic') !== 'classic'; }
  function soundOn() { return LS.get(KEY_SOUND, '0') === '1'; }

  /* ── the championship record (Option B) ───────────────── */
  function readBest() {
    try { var o = JSON.parse(localStorage.getItem(KEY_BEST) || 'null'); if (o && isFinite(o.best)) return o; } catch (e) {}
    return null;
  }
  function readRecords() { try { return JSON.parse(localStorage.getItem('hm-records-v1') || '{}') || {}; } catch (e) { return {}; } }
  function readScores() {
    var out = [0, 0, 0, 0];
    try { var g = JSON.parse(SS.get(KEY_SC) || '{}'); for (var i = 0; i < 4; i++) out[i] = parseInt(g['s' + (i + 1)], 10) || 0; } catch (e) {}
    return out;
  }

  /* ── audio: stings and the finale, only outside competitive time ───────────────── */
  var AU = { ctx: null, bufs: {}, cur: null };
  function audioUnlock() {
    if (!soundOn()) return;
    try {
      if (!AU.ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; AU.ctx = new C(); }
      if (AU.ctx.state === 'suspended') AU.ctx.resume();
      var b = AU.ctx.createBuffer(1, 1, 22050), s = AU.ctx.createBufferSource(); s.buffer = b; s.connect(AU.ctx.destination); s.start(0);
      ['sting-fsm', 'sting-c', 'sting-am', 'finale'].forEach(load);
    } catch (e) {}
  }
  function load(name) {
    if (!AU.ctx || AU.bufs[name]) return;
    AU.bufs[name] = 'loading';
    fetch('four-championship/' + name + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res, rej) { AU.ctx.decodeAudioData(ab, res, rej); });
    }).then(function (buf) { AU.bufs[name] = buf; }, function () { AU.bufs[name] = null; });
  }
  function play(name, gain) {
    if (!soundOn() || !cine() || !AU.ctx || !(AU.bufs[name] && AU.bufs[name].length)) return;
    stopAudio();
    try {
      var g = AU.ctx.createGain(), s = AU.ctx.createBufferSource();
      g.gain.value = gain || 0.8; s.buffer = AU.bufs[name]; s.connect(g); g.connect(AU.ctx.destination); s.start(0);
      AU.cur = { s: s, g: g };
      s.onended = function () { if (AU.cur && AU.cur.s === s) { try { g.disconnect(); } catch (e) {} AU.cur = null; } };
    } catch (e) {}
  }
  /* Cut at once: the player is moving on, and the next count-in is the game's. */
  function stopAudio() {
    var c = AU.cur; AU.cur = null; if (!c) return;
    try { var n = AU.ctx.currentTime; c.g.gain.cancelScheduledValues(n); c.g.gain.setValueAtTime(c.g.gain.value, n); c.g.gain.linearRampToValueAtTime(0, n + 0.04); c.s.stop(n + 0.05); } catch (e) {}
    setTimeout(function () { try { c.g.disconnect(); } catch (e) {} }, 120);
  }
  window.__fcState = function () { return RUN ? { state: RUN.state, expect: RUN.expect, done: RUN.done.slice(), scores: RUN.scores.slice() } : null; };
  window.__fcAudio = function () { return { playing: !!AU.cur, state: AU.ctx ? AU.ctx.state : 'none' }; };

  /* ── screens ───────────────────────────────── */
  function show(id) {
    ['start', 'film', 'gate', 'stage', 'ended', 'fin'].forEach(function (s) { $(s).classList.toggle('on', s === id); });
    if (id !== 'start') heroStop(); else heroStart();
    if (id !== 'fin') finStop();
  }

  /* ── the start screen ───────────────────────────────── */
  function paintStart() {
    document.documentElement.lang = L;
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      var k = el.getAttribute('data-t');
      if (PUB && (k === 'back' || k === 'home' || k === 'board')) { el.setAttribute('href', k === 'board' ? 'four-leaderboard.html' : 'index.html'); k += 'Pub'; }
      if (W[L][k] === undefined) return;
      if (k === 'foot') el.innerHTML = W[L][k]; else el.textContent = W[L][k];
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === L)); });
    var html = '';
    ST.forEach(function (s, i) {
      html += '<li style="--c:' + s.a + ';--c2:' + s.b + '"><span class="n">' + (i + 1) + '</span><span class="t"><b>' + s.name + '</b><small>' + s.sub + ' · ' + t('secs') + '</small></span></li>';
    });
    $('stList').innerHTML = html;
    $('stRulesBody').innerHTML = t('rulesBody');
    var b = readBest();
    $('stBest').innerHTML = b ? (t('best') + '<b>' + b.best + '</b>') : t('noBest');
    var c = cine();
    $('chView').textContent = t('cine'); $('chView').setAttribute('aria-pressed', String(c));
    $('chClassic').textContent = t('classic'); $('chClassic').setAttribute('aria-pressed', String(!c));
    $('chSound').textContent = soundOn() ? t('soundOn') : t('soundOff'); $('chSound').setAttribute('aria-pressed', String(soundOn()));
    $('chIntro').textContent = t('intro');
    document.body.classList.toggle('cine', c); document.body.classList.toggle('rm', still);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-l]'), function (b) {
    b.addEventListener('click', function () { L = b.getAttribute('data-l'); LS.set('rp-lang', L); paintStart(); });
  });
  $('chView').addEventListener('click', function () { LS.set(KEY_VIEW, 'arena'); paintStart(); });
  $('chClassic').addEventListener('click', function () { LS.set(KEY_VIEW, 'classic'); paintStart(); });
  $('chSound').addEventListener('click', function () { LS.set(KEY_SOUND, soundOn() ? '0' : '1'); if (soundOn()) audioUnlock(); else stopAudio(); paintStart(); });
  $('chIntro').addEventListener('click', function () { audioUnlock(); playFilm(function () { show('start'); }); });
  $('stGo').addEventListener('click', function () {
    audioUnlock();
    var seen = SS.get(KEY_SEEN) === '1';
    if (cine() && !still && !seen) playFilm(startRun); else startRun();
  });

  /* The hero on the start screen: the four beams and the trophy, quietly alive. */
  var hero = { raf: 0, t0: 0 };
  function heroFrame(now) {
    var cv = $('stHero'), x = cv.getContext('2d'), W2 = cv.width, H2 = cv.height;
    var tt = (now - hero.t0) / 1000, moving = cine() && !still;
    if (!moving) tt = 2.4;
    CHAMP.stage(x, W2, H2, tt, { crowd: 0.55, floor: 0.9, beams: [1, 1, 1, 1], gold: 0.25 });
    CHAMP.rays(x, W2 / 2, H2 * 0.48, 420, tt, 0.55);
    CHAMP.trophy(x, W2 / 2, H2 * 0.86, 300, tt, { glow: 0.9 });
    hero.raf = moving ? requestAnimationFrame(heroFrame) : 0;
  }
  function heroStart() { if (hero.raf) return; hero.t0 = performance.now(); hero.raf = requestAnimationFrame(heroFrame); }
  function heroStop() { if (hero.raf) cancelAnimationFrame(hero.raf); hero.raf = 0; }

  /* ── the opening film: before any clock, skippable ───────────────── */
  var film = { done: null };
  function playFilm(after) {
    var v = $('filmV'), ended = false;
    function finish() {
      if (ended) return; ended = true;
      v.onended = v.onerror = null; try { v.pause(); } catch (e) {}
      SS.set(KEY_SEEN, '1'); film.done = null; after();
    }
    film.done = finish;
    show('film');
    v.muted = !soundOn(); v.volume = 1;
    if (!v.getAttribute('src')) v.setAttribute('src', 'four-championship/champ-intro.mp4');
    try { v.currentTime = 0; } catch (e) {}
    v.onended = finish; v.onerror = finish;
    var p; try { p = v.play(); } catch (e) { finish(); return; }
    if (p && p.catch) p.catch(function () { v.muted = true; v.play().catch(finish); });
  }
  $('filmSkip').addEventListener('click', function () { if (film.done) film.done(); });

  /* ── the run ───────────────────────────────── */
  var RUN = null;

  /* The gate: how to play, and START, before the first station. The station
     itself is not loaded until START, so its own count-in and 60 seconds
     begin exactly as before. Stations 2-4 show the same how-to on the
     hand-off card, which already waits for START STATION. */
  function startRun() {
    stopAudio();
    var s0 = ST[0];
    $('gate').style.setProperty('--c', s0.a); $('gate').style.setProperty('--c2', s0.b);
    $('gtK').textContent = t('stationOf').replace('{n}', 1);
    $('gtName').textContent = s0.name; $('gtSub').textContent = s0.sub;
    $('gtSteps').innerHTML = HOW[L][s0.key].map(function (x, n) { return '<li><i>' + (n + 1) + '</i><span>' + x + '</span></li>'; }).join('');
    Array.prototype.forEach.call($('gate').querySelectorAll('[data-t]'), function (el) { el.innerHTML = t(el.getAttribute('data-t')); });
    show('gate');
  }
  $('gtBack').addEventListener('click', function () { show('start'); });
  $('gtGo').addEventListener('click', function () { audioUnlock(); beginRun(); });
  function beginRun() {
    stopAudio();
    /* The page already in the frame (the final page after PLAY AGAIN)
       belongs to the run that just ended: it is noted as seen, so only
       the new run's first station is judged. */
    var prevDoc = null; try { prevDoc = $('frame').contentDocument; } catch (e) {}
    RUN = { state: 'running', expect: 0, done: [false, false, false, false], scores: [0, 0, 0, 0],
            base: readRecords(), prevBest: readBest(), doc: prevDoc, skinned: false, entranceAt: 0, recorded: false, pr: [false, false, false, false] };
    SS.set(KEY_ON, '1'); SS.del(KEY_SC);
    if (window.FOUR_RANK) FOUR_RANK.start();   // Tier 1 practice arena (four-rank.js): reports only
    show('stage');
    nav(ST[0].file + '?warm=1' + (SEG ? '&seg=' + SEG : ''));
  }
  /* Navigate the frame without adding a history entry of the shell's own. */
  function nav(url) {
    var f = $('frame');
    try { if (f.contentWindow && f.contentWindow.location.href !== 'about:blank') { f.contentWindow.location.replace(url); return; } } catch (e) {}
    f.src = url;
  }
  function blank() { try { $('frame').contentWindow.location.replace('about:blank'); } catch (e) { $('frame').src = 'about:blank'; } }

  /* Stopped part-way: the frame is emptied before the page that is not
     ours can finish its count-in, and the run's flags are cleared, so a
     station can neither resume nor send a second score. */
  function abandon() {
    stopAudio();
    if (RUN) RUN.state = 'stopped';
    if (window.FOUR_RANK) FOUR_RANK.stop();
    SS.del(KEY_ON); SS.del(KEY_SC);
    blank();
    paintStart();
    show('ended');
  }

  /* Pages the championship hands back to the whole screen (the lobby,
     the access page, the board, anything else that is not a station). */
  /* PUBLIC PLAY (Dec 2026): THE FOUR is its own experience. A public visitor (no program
     sign-in) never leaves it for the training platform: everything but THE FOUR's own pages
     goes back to THE FOUR's entrance (index.html). Licensed programs are unchanged. */
  var PUB = (function () { try { return sessionStorage.getItem('hooporia-public') === '1' && sessionStorage.getItem('fortress-mobile-gate-pass') !== '1'; } catch (e) { return false; } })();
  var PUB_PAGES = ['index.html', 'four-championship.html', 'four-leaderboard.html', 'four-rules.html', 'terms.html', 'privacy.html'];
  function breakOut(file, href) {
    if (PUB && PUB_PAGES.indexOf(file) < 0) href = 'index.html';
    stopAudio();
    if (RUN && RUN.state === 'running') { RUN.state = 'stopped'; SS.del(KEY_ON); SS.del(KEY_SC); }
    location.href = href || file;
  }

  /* ── watching the frame (read only) ───────────────────────────────── */
  function watch() {
    var f = $('frame'), w, d;
    try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }
    if (!w || !d) return;
    var href = ''; try { href = w.location.href; } catch (e) { return; }
    if (href === 'about:blank' || !href) return;
    if (d !== (RUN && RUN.doc)) onNewDoc(w, d, href);
    if (RUN && RUN.state === 'running' && RUN.doc === d) tick(w, d);
  }

  function onNewDoc(w, d, href) {
    var file = (w.location.pathname.split('/').pop() || '');
    var idx = -1; ST.forEach(function (s, i) { if (s.file === file) idx = i; });
    if (!RUN || RUN.state !== 'running') {
      /* Nothing is running: a station showing up here can only be the
         Back gesture walking through old pages. It never resumes. */
      if (idx >= 0) { if (RUN) RUN.doc = d; blank(); return; }
      if (file === FINAL) { if (RUN) RUN.doc = d; return; }
      if (RUN) RUN.doc = d; breakOut(file, href); return;
    }
    RUN.doc = d; RUN.skinned = false; RUN.cur = -1;
    stopAudio();
    if (idx >= 0) {
      if (idx !== RUN.expect || RUN.done[idx]) { abandon(); return; }
      RUN.cur = idx; RUN.entranceAt = performance.now(); RUN.cdSeen = false; RUN.entDone = false;
      return;
    }
    if (file === FINAL) {
      if (RUN.expect === 4) { finale(); return; }
      abandon(); return;
    }
    breakOut(file, href);
  }

  function tick(w, d) {
    var i = RUN.cur; if (!(i >= 0 && i <= 3)) return;
    var bar = d.getElementById('warmBar'), next = d.getElementById('warmNext'), row = d.getElementById('warmRow');
    if (!bar || !next || !d.body) return;
    if (!RUN.skinned) skin(w, d, i);
    /* The strip shows the total of the stations already completed. The
       shell reads only the page's own elements and the run's session
       scores; it never reaches into a game's code. */
    var done = 0; for (var k = 0; k < i; k++) done += RUN.scores[k];
    var tot = d.getElementById('fcTotalN'); if (tot) { var v = String(done); if (tot.textContent !== v) tot.textContent = v; }
    /* The entrance shows only while the station's own count-in is on
       screen, and goes the moment it does — it is never over play. */
    entranceCheck(w, d);
    if (next.classList.contains('show') && !RUN.done[i] && i === RUN.expect) stationEnd(w, d, i);
  }

  /* The entrance shows only while the station's own count-in is on
     screen, and goes the moment it does — it is never over play. Checked
     on every change to the count-in element (before the next paint) and
     on the shell's own 50 ms watch. */
  function entranceCheck(w, d) {
    if (!RUN || RUN.entDone || RUN.doc !== d) return;
    var ent = d.getElementById('fcEntrance'); if (!ent) return;
    var cd = d.getElementById('countdownOverlay') || d.getElementById('countdown'), vis = false;
    try { vis = !!cd && w.getComputedStyle(cd).display !== 'none'; } catch (e) {}
    if (vis && !RUN.cdSeen) { RUN.cdSeen = true; ent.classList.add('on'); }
    if ((RUN.cdSeen && !vis) || performance.now() - RUN.entranceAt > 3600) { ent.classList.remove('on'); RUN.entDone = true; }
  }

  var SKIN_CSS = null;
  fetch('four-championship/champ-skin.css').then(function (r) { return r.text(); }).then(function (s) { SKIN_CSS = s; }, function () {});

  function skin(w, d, i) {
    RUN.skinned = true;
    var s = ST[i], nx = ST[i + 1] || { a: '#FFD700', b: '#FFD700' };
    if (SKIN_CSS) { var st = d.createElement('style'); st.id = 'fcSkin'; st.textContent = SKIN_CSS; d.head.appendChild(st); }
    else { var ln = d.createElement('link'); ln.rel = 'stylesheet'; ln.href = 'four-championship/champ-skin.css'; d.head.appendChild(ln); }
    var b = d.body; b.classList.add('fc-champ'); if (cine()) b.classList.add('fc-cine'); if (still) b.classList.add('fc-rm');
    b.style.setProperty('--fc-a', s.a); b.style.setProperty('--fc-b', nx.a);
    var row = d.getElementById('warmRow'), clock = d.getElementById('warmClock');
    if (row && clock && !d.getElementById('fcTotal')) {
      var tl = d.createElement('span'); tl.id = 'fcTotal'; tl.innerHTML = t('total') + '<b id="fcTotalN">0</b>';
      row.insertBefore(tl, clock);
    }
    if (!d.getElementById('fcEntrance')) {
      var e = d.createElement('div'); e.id = 'fcEntrance'; e.setAttribute('aria-hidden', 'true');
      e.innerHTML = '<div class="fe-card"><div class="fe-k">' + t('stationOf').replace('{n}', i + 1) + '</div><div class="fe-n">' + s.name + '</div><div class="fe-s">' + t('bestAttempt') + '</div></div>';
      b.appendChild(e);
      var cd = d.getElementById('countdownOverlay') || d.getElementById('countdown');
      if (cd && w.MutationObserver) new w.MutationObserver(function () { entranceCheck(w, d); }).observe(cd, { attributes: true, attributeFilter: ['style', 'class'] });
      entranceCheck(w, d);
    }
    var next = d.getElementById('warmNext'), sc = d.getElementById('wnScore');
    if (next && sc && !d.getElementById('fcSweep')) {
      var sw = d.createElement('div'); sw.id = 'fcSweep'; next.insertBefore(sw, next.firstChild);
      var pr = d.createElement('div'); pr.id = 'fcPr'; pr.textContent = '★ ' + t('pr') + ' ★';
      var tt = d.createElement('div'); tt.id = 'fcTot'; tt.innerHTML = t('champTotal') + '<b id="fcTotV">0</b>';
      sc.parentNode.insertBefore(tt, sc.nextSibling); sc.parentNode.insertBefore(pr, tt);
      var nmEl = d.getElementById('wnName');
      if (nmEl && i < 3) { var hw = d.createElement('ul'); hw.id = 'fcHow'; nmEl.parentNode.insertBefore(hw, nmEl.nextSibling); }
    }
    var go2 = d.getElementById('wnGo');
    if (go2) go2.addEventListener('pointerdown', stopAudio, { passive: true });
  }

  function stationEnd(w, d, i) {
    RUN.done[i] = true;
    var sc = readScores();
    RUN.scores[i] = sc[i];
    if (window.FOUR_RANK) FOUR_RANK.station(i + 1, sc[i]);
    RUN.expect = i + 1;
    var prev = RUN.base[ST[i].key];
    RUN.pr[i] = !!(prev && prev.plays > 0 && sc[i] > (prev.best || 0));
    var total = 0; for (var k = 0; k <= i; k++) total += RUN.scores[k];
    var tv = d.getElementById('fcTotV'); if (tv) tv.textContent = total;
    var tl = d.getElementById('fcTotalN'); if (tl) tl.textContent = total;
    var pr = d.getElementById('fcPr'); if (pr) pr.classList.toggle('on', RUN.pr[i]);
    var hwEl = d.getElementById('fcHow');
    if (hwEl && i < 3) hwEl.innerHTML = HOW[L][ST[i + 1].key].map(function (x) { return '<li>' + x + '</li>'; }).join('');
    var e = d.getElementById('fcEntrance'); if (e) e.classList.remove('on');
    if (i < 3 && ST[i + 1].sting) { var nm = ST[i + 1].sting; setTimeout(function () { if (RUN && RUN.state === 'running' && RUN.doc === d && RUN.expect === i + 1) play(nm, 0.75); }, 350); }
  }

  /* ── the finale ───────────────────────────────── */
  var fin = { raf: 0, t0: 0, parts: null, count: 0 };
  function finale() {
    RUN.state = 'complete';
    stopAudio();
    var sc = RUN.scores, total = sc[0] + sc[1] + sc[2] + sc[3];
    var check = readScores(), checkTotal = check[0] + check[1] + check[2] + check[3];
    if (checkTotal !== total) { total = checkTotal; sc = check; RUN.scores = check; }
    var prev = RUN.prevBest, kind;
    if (!RUN.recorded) {
      RUN.recorded = true;
      if (!prev) { kind = 'first'; LS.set(KEY_BEST, JSON.stringify({ best: total, at: Date.now(), runs: 1 })); }
      else if (total > prev.best) { kind = 'new'; LS.set(KEY_BEST, JSON.stringify({ best: total, at: Date.now(), runs: (prev.runs || 1) + 1 })); }
      else { kind = 'kept'; LS.set(KEY_BEST, JSON.stringify({ best: prev.best, at: prev.at, runs: (prev.runs || 1) + 1 })); }
      RUN.kind = kind;
    }
    window.__fcResult = { total: total, scores: sc.slice(), kind: RUN.kind, prevBest: prev ? prev.best : null, pr: RUN.pr.slice() };
    paintStart();
    var rows = '';
    ST.forEach(function (s, i) {
      rows += '<div class="fin-row" style="--c:' + s.a + '"><span class="nm">' + (i + 1) + ' · ' + s.name.replace('THE ', '') + '</span><span class="sc">' + sc[i] + '</span>' +
        (RUN.pr[i] ? '<span class="pr">' + t('pr') + '</span>' : '') + '</div>';
    });
    $('finRows').innerHTML = rows;
    $('finTotal').textContent = '0';
    $('finRec').innerHTML = '';
    if (window.FOUR_RANK) FOUR_RANK.finish($('finArena'));
    var recHtml = RUN.kind === 'new' ? '<span class="rib">' + t('newRec') + '</span>' :
                  RUN.kind === 'first' ? '<span class="note">' + t('firstRec') + '</span>' :
                  '<span class="note">' + t('yourBest') + '<b>' + Math.max(prev ? prev.best : 0, total) + '</b></span>';
    $('finAgain').disabled = true; setTimeout(function () { $('finAgain').disabled = false; }, 1000);
    show('fin');
    $('fin').scrollTop = 0;
    var moving = cine() && !still, rowsEl = $('finRows').children;
    function reveal() {
      for (var i = 0; i < rowsEl.length; i++) rowsEl[i].classList.add('on');
      $('finTotal').textContent = total; $('finRec').innerHTML = recHtml;
    }
    if (!moving) { reveal(); finDraw(2.5); return; }
    play('finale', 0.85);
    fin.parts = CHAMP.confetti(91, 150); fin.t0 = performance.now(); fin.total = total; fin.recHtml = recHtml;
    for (var r = 0; r < rowsEl.length; r++) (function (r) { setTimeout(function () { rowsEl[r].classList.add('on'); }, 350 + r * 420); })(r);
    var c0 = performance.now() + 2000;
    (function count(now) {
      if (!$('fin').classList.contains('on')) return;
      var p = Math.min(1, Math.max(0, (now - c0) / 1100));
      $('finTotal').textContent = Math.round(total * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(count); else { $('finTotal').textContent = total; $('finRec').innerHTML = recHtml; }
    })(performance.now());
    $('fin').onclick = function (ev) { if (ev.target.closest('a,button')) return; reveal(); };
    fin.raf = requestAnimationFrame(finFrame);
  }
  function sizeFin() {
    var cv = $('finBg'), r = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    return { cv: cv, r: r, w: w, h: h };
  }
  function finDraw(tt) {
    var S = sizeFin(), x = S.cv.getContext('2d');
    x.setTransform(S.r, 0, 0, S.r, 0, 0);
    var W2 = S.w, H2 = S.h, sp = (document.querySelector('.fin-space') || {}).offsetHeight || H2 * 0.3;
    var base = sp - 10, sz = Math.min(W2 * 0.55, (base - 14) / 1.02);
    CHAMP.stage(x, W2, H2, tt, { crowd: 0.7, floor: 0, beams: [1, 1, 1, 1], gold: 0.45 });
    CHAMP.rays(x, W2 / 2, base - sz * 0.6, Math.max(W2, H2) * 0.7, tt, 0.85);
    CHAMP.trophy(x, W2 / 2, base, sz, tt, { glow: 1 });
    if (fin.parts && cine() && !still) CHAMP.drawConfetti(x, W2, H2, tt - 0.3, fin.parts, 1);
    var g = x.createLinearGradient(0, base, 0, H2); g.addColorStop(0, 'rgba(5,4,2,0)'); g.addColorStop(0.2, 'rgba(5,4,2,.72)'); g.addColorStop(1, 'rgba(5,4,2,.9)');
    x.fillStyle = g; x.fillRect(0, base, W2, H2 - base);
  }
  function finFrame(now) { finDraw((now - fin.t0) / 1000); fin.raf = requestAnimationFrame(finFrame); }
  function finStop() { if (fin.raf) cancelAnimationFrame(fin.raf); fin.raf = 0; }

  /* PLAY AGAIN goes back to the championship start screen; a new
     championship begins only when START CHAMPIONSHIP is pressed. */
  function toStart() { stopAudio(); blank(); paintStart(); show('start'); }
  $('finAgain').addEventListener('click', function () { if ($('finAgain').disabled) return; toStart(); });
  $('enAgain').addEventListener('click', toStart);

  /* The shell itself restored by the Back gesture: a run never resumes. */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (RUN && RUN.state === 'running') abandon();
  });

  paintStart();
  show('start');
  setInterval(watch, 50);
})();

/* ═══════════════════════════════════════════════════════════════════
   THE REPLAY — ARENA EDITION · THE MIXTAPE (cinematic layer)
   Gostar Cinematic Standard v1 (same architecture as The Fortress,
   The Recall and The Recognition)

   THE ONE RULE: this file WATCHES the game and never touches it. It reads
   what The Replay already puts on screen — the chain lighting spot by spot,
   the player's correct and wrong taps, the turn clock, the countdown, the
   end card and THE FOUR station card — and dresses it. It calls no game
   function, sets no game variable, adds no game timer and sends nothing.

   THE GAME'S NOTES COME FIRST. Every spot of the chain has its own note;
   they are part of how the game is played. This layer's music and sound
   go fully silent (a hard gate on its own output) from the moment a chain
   is announced until the player's turn is over, so nothing it plays can
   cover, blend with or change the game's notes.

   ENCORE! NEVER SHOWS POSITIONS. The next round keeps the same chain, so
   the celebration never redraws, replays or marks a spot. It lives on the
   jumbotron and the stage, and it is over before the next chain plays.

   CLASSIC (one tap on the start screen) is the game exactly as it was.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('court') || !$('screen-game') || window.RITNOME_INST) return;

  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  /* One choice for the whole platform: the same keys the other three games use. */
  var KEY = { view: 'hooporia-arena-view', sound: 'hooporia-arena-sound', diag: 'hooporia-arena-diag', seen: 'hooporia-replay-intro-seen' };
  var compatible = !((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 1));
  var arenaOn = LS.get(KEY.view, compatible ? 'arena' : 'classic') !== 'classic';
  var soundOn = LS.get(KEY.sound, '0') === '1';
  var diagOn = LS.get(KEY.diag, '0') === '1';
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var warm = (function () { try { return sessionStorage.getItem('cg-warm-active') === '1' || /[?&]warm=1/.test(location.search); } catch (e) { return false; } })();
  var FXR = (function () { var x = (Date.now() ^ 0x5A17C3E1) >>> 0 || 3; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; })();
  var STEP = 700, TURN = 6000, NEXT = 1250;   // the game's own figures (read-only): 520 ms lit + 180 ms gap per note, 10 beats at 100 BPM, chain done → next chain's first note

  var W = {
    en: { mix: 'THE MIXTAPE', note: 'NOTE {k} OF {n}', listen: 'LISTEN UP', drop: 'DROP IT', notes: '{n} NOTES', locked: 'CHAIN {n} · LOCKED IN', encore: 'ENCORE!',
      miss: 'WRONG NOTE', time: 'SHOT CLOCK VIOLATION', ready: 'GET READY', track: 'TRACK {n}',
      or: 'ON REPEAT', hl: 'HEADLINER', hf: 'HALL OF FAME', lvl: 'LEVEL {n}', fin: 'THE SETLIST · FINAL LEVEL', record: 'NEW PERSONAL RECORD',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SOUND', diag: '⏱ TIMING CHECK', intro: '▶ INTRO', skip: 'SKIP ›', edition: 'ARENA EDITION',
      dVer: 'Timing', ok: 'EXACT', chk: 'CHECK', dStep: 'Note step (0.70 s)', dTurn: 'Turn clock (6.00 s)', dNext: 'Chain done → next chain (1.25 s)', dClock: 'THE FOUR clock (60.00 s)',
      dQuiet: 'Arena sound during notes', dQuietOk: 'SILENT', dFps: 'Smoothness', dJank: 'Longest frame', dView: 'View', four: 'THE FOUR' },
    es: { mix: 'THE MIXTAPE', note: 'NOTA {k} DE {n}', listen: 'ESCUCHA', drop: 'DROP IT', notes: '{n} NOTAS', locked: 'CADENA {n} · ASEGURADA', encore: 'ENCORE!',
      miss: 'NOTA EQUIVOCADA', time: 'VIOLACIÓN DE TIEMPO', ready: 'PREPÁRATE', track: 'PISTA {n}',
      or: 'ON REPEAT', hl: 'HEADLINER', hf: 'HALL OF FAME', lvl: 'NIVEL {n}', fin: 'THE SETLIST · NIVEL FINAL', record: 'NUEVO RÉCORD PERSONAL',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SONIDO', diag: '⏱ PRUEBA DE TIEMPO', intro: '▶ INTRO', skip: 'SALTAR ›', edition: 'EDICIÓN ARENA',
      dVer: 'Tiempo', ok: 'EXACTO', chk: 'REVISAR', dStep: 'Paso de nota (0.70 s)', dTurn: 'Reloj de turno (6.00 s)', dNext: 'Cadena lista → siguiente (1.25 s)', dClock: 'Reloj THE FOUR (60.00 s)',
      dQuiet: 'Sonido arena durante notas', dQuietOk: 'SILENCIO', dFps: 'Fluidez', dJank: 'Cuadro más largo', dView: 'Vista', four: 'THE FOUR' }
  };
  function lang() { return (document.documentElement.lang || 'es').slice(0, 2) === 'en' ? 'en' : 'es'; }
  function T(k, v) { var s = W[lang()][k] || W.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ── the layer's own elements ── */
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (html != null) e.innerHTML = html; return e; }
  var bg = el('canvas', { id: 'afxBg', 'aria-hidden': 'true' }), fx = el('canvas', { id: 'afxFx', 'aria-hidden': 'true' });
  document.body.insertBefore(bg, document.body.firstChild); document.body.appendChild(fx);
  var jumbo = el('div', { id: 'afxJumbo', 'aria-hidden': 'true' },
    '<div class="afx-jl" id="afxJStatus"><div id="afxJSmall"></div><div id="afxJBig">THE REPLAY</div><div id="afxEq"></div></div>');
  document.body.appendChild(jumbo);
  var stamp = el('div', { id: 'afxStamp', 'aria-hidden': 'true' }); document.body.appendChild(stamp);
  var mile = el('div', { id: 'afxMile', 'aria-hidden': 'true' }, '<div id="afxMileWord"></div><div id="afxMileSub"></div>');
  document.body.appendChild(mile);
  var intro = el('div', { id: 'afxIntro' }, '<video id="afxIntroV" playsinline webkit-playsinline muted preload="none" poster="arena-replay/replay-poster.jpg"></video><button id="afxUnmute" type="button">🔊</button><button id="afxSkip" type="button"></button>');
  document.body.appendChild(intro);
  var title = document.querySelector('.vrr-title');
  if (title) title.parentNode.insertBefore(el('div', { 'class': 'afx-edition', id: 'afxEdition' }), title.nextSibling);
  var startBtn = $('bigStart');
  var chips = el('div', { 'class': 'afx-chips', id: 'afxChips' },
    '<button type="button" class="afx-chip" id="afxArena"></button><button type="button" class="afx-chip" id="afxClassic"></button>' +
    '<button type="button" class="afx-chip" id="afxSound"></button><button type="button" class="afx-chip" id="afxDiag"></button>' +
    '<button type="button" class="afx-chip" id="afxIntroBtn"></button>');
  if (startBtn) startBtn.parentNode.insertBefore(chips, startBtn);
  document.body.appendChild(el('button', { type: 'button', id: 'afxHeaderSound', 'aria-label': 'Sound' }));
  var wn = $('warmNext'); if (wn) wn.appendChild(el('div', { 'class': 'afx-diag', id: 'afxDiagWarm' }));

  function paint() {
    document.body.classList.toggle('afx-replay', arenaOn);
    document.documentElement.classList.toggle('afx-replay-html', arenaOn);
    document.body.classList.toggle('afx-still', still);
    document.body.classList.toggle('afx-diag-on', diagOn);
    $('afxArena').textContent = T('arena') + (arenaOn ? ' ✓' : ''); $('afxArena').classList.toggle('on', arenaOn);
    $('afxClassic').textContent = T('classic') + (!arenaOn ? ' ✓' : ''); $('afxClassic').classList.toggle('on', !arenaOn);
    $('afxSound').textContent = (soundOn ? '🔊 ' : '🔇 ') + T('snd') + (soundOn ? ' ON' : ' OFF'); $('afxSound').classList.toggle('on', soundOn);
    $('afxSound').style.display = arenaOn ? '' : 'none';
    $('afxDiag').textContent = T('diag') + (diagOn ? ' ✓' : ''); $('afxDiag').classList.toggle('on', diagOn);
    $('afxIntroBtn').textContent = T('intro'); $('afxIntroBtn').style.display = arenaOn ? '' : 'none';
    $('afxHeaderSound').textContent = soundOn ? '🔊' : '🔇';
    var ed = $('afxEdition'); if (ed) ed.textContent = T('edition');
    $('afxSkip').textContent = T('skip');
    layout();
  }

  /* ═══════════ SOUND — the arena's own, behind a hard gate ═══════════
     Everything this layer plays goes through one gain node, GATE. GATE is
     closed (silent) from the moment a chain is announced until the player's
     turn ends, so the game's own notes are always heard alone. */
  var DIAG;
  var AUD = (function () {
    var ctx = null, out = null, gate = null, noise = null, bufs = {}, loaded = false, open = true;
    function unlock() {
      if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gate = ctx.createGain(); gate.gain.value = open ? 1 : 0; out = ctx.createGain(); out.gain.value = soundOn ? 1 : 0; out.connect(gate); gate.connect(ctx.destination); } catch (e) { ctx = null; return; } }
      if (ctx.state === 'suspended') ctx.resume();
      if (!noise) { var n = ctx.sampleRate * 1.5; noise = ctx.createBuffer(1, n, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < n; i++) d[i] = FXR() * 2 - 1; }
      if (!loaded && soundOn) { loaded = true; ['victory', 'milestone'].forEach(function (k) { fetch('arena/' + k + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (a) { ctx.decodeAudioData(a, function (b) { bufs[k] = b; }, function () {}); }).catch(function () {}); }); }
    }
    function ok(name) { if (!open) { DIAG.mark('blocked', name); return false; } if (ctx && soundOn && arenaOn) { DIAG.mark('sound', name); return true; } return false; }
    function osc(type, f0, f1, dur, vol, t0, dest) { var t = t0 || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + dur + 0.03); }
    function nz(type, f, q, dur, vol, t0, attack, dest) { var t = t0 || ctx.currentTime, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(fl); fl.connect(g); g.connect(dest || out); s.start(t, FXR() * 0.5); s.stop(t + dur + 0.05); return fl; }
    return {
      unlock: unlock, ctx: function () { return ctx; }, out: function () { return out; }, osc: osc, nz: nz, isOpen: function () { return open; },
      musicOk: function () { return open && ctx && soundOn && arenaOn; },
      master: function (v) { if (out) out.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.03); },
      /* closed: silent within ~15 ms; nothing the layer schedules can sound */
      gate: function (o) { open = o; DIAG.mark(o ? 'gateOpen' : 'gateClosed'); if (gate) { var t = ctx.currentTime; gate.gain.cancelScheduledValues(t); gate.gain.setValueAtTime(gate.gain.value, t); gate.gain.linearRampToValueAtTime(o ? 1 : 0, t + 0.015); } },
      needle: function () { if (!ok('needle')) return; var t = ctx.currentTime; nz('bandpass', 2400, 1.5, 0.09, 0.08, t, 0.002); nz('lowpass', 300, 0.7, 0.25, 0.05, t + 0.02, 0.01); },
      bassDrop: function () { if (!ok('bassDrop')) return; var t = ctx.currentTime; osc('sine', 120, 38, 0.6, 0.55, t); osc('triangle', 240, 60, 0.35, 0.12, t); nz('highpass', 6000, 0.7, 0.25, 0.10, t, 0.002); },
      crowd: function (a) { if (!ok('crowd')) return; var t = ctx.currentTime; nz('bandpass', 900, 0.6, 0.55 + a * 0.15, 0.10 * a + 0.04, t, 0.12); nz('bandpass', 1900, 0.8, 0.5 + a * 0.15, 0.06 * a + 0.02, t + 0.05, 0.15);
        for (var i = 0; i < 4 + a * 6; i++) osc('triangle', 600 + FXR() * 900, 0, 0.08, 0.012, t + FXR() * 0.5); },
      buzzer: function () { if (!ok('buzzer')) return; var t = ctx.currentTime; osc('square', 220, 0, 0.9, 0.09, t); osc('square', 233, 0, 0.9, 0.07, t); },
      sting: function (k) { if (!ok('sting-' + k) || !bufs[k]) return; var s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.9; s.buffer = bufs[k]; s.connect(g); g.connect(out); s.start(); }
    };
  })();
  /* Original groove at 100 BPM in C major — the key of the game's own notes. It
     plays only while no note is in play: the count-in, the beat drop, the setlist. */
  var MUSIC = (function () {
    var timer = null, next = 0, step = 0, bus = null, lvl = {}, SPB = 60 / 100 / 4;
    var prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], roots = [36, 33, 29, 31];
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function sched() { var c = AUD.ctx(); if (!c) return; if (!AUD.musicOk()) { stop(); return; }
      while (next < c.currentTime + 0.12) { var bar = Math.floor(step / 16) % 4, ch = prog[bar], rt = roots[bar], s = step % 16;
        if (lvl.bass && (s === 0 || s === 3 || s === 8 || s === 11)) AUD.osc('triangle', mtof(rt), 0, 0.26, (s === 0 ? 0.2 : 0.12) * lvl.bass, next, bus);
        if (lvl.drums) { if (s === 0 || s === 8) AUD.osc('sine', 110, 42, 0.28, 0.42 * lvl.drums, next, bus); if (s === 4 || s === 12) AUD.nz('bandpass', 1800, 1.1, 0.14, 0.13 * lvl.drums, next, 0.002, bus); if (s % 2 === 1) AUD.nz('highpass', 8000, 0.7, 0.03, 0.04 * lvl.drums, next, 0.001, bus); }
        if (lvl.keys && (s === 0 || s === 6 || s === 10)) ch.forEach(function (m) { AUD.osc('square', mtof(m), 0, 0.18, 0.012 * lvl.keys, next, bus); });
        next += SPB; step++; } }
    /* stopping also cuts the bus loose, so nothing already queued can sound */
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (bus) { try { bus.disconnect(); } catch (e) {} bus = null; } }
    function state(s) { if (s === 'off' || !AUD.musicOk()) { stop(); return; } var c = AUD.ctx();
      if (!bus) { bus = c.createGain(); bus.gain.value = 0.5; bus.connect(AUD.out()); }
      lvl = { ready: { bass: 1, drums: 1 }, drop: { bass: 1, drums: 1, keys: 1 }, setlist: { bass: 0.8, drums: 0.5, keys: 1 } }[s] || {};
      if (!timer) { next = c.currentTime + 0.05; step = 0; timer = setInterval(sched, 40); } }
    return { state: state, stop: stop };
  })();
  document.addEventListener('touchstart', function () { AUD.unlock(); }, { capture: true, passive: true });
  document.addEventListener('mousedown', function () { AUD.unlock(); }, { capture: true, passive: true });

  /* ═══════════ PICTURE ═══════════ */
  DIAG = {
    log: [], frames: 0, since: performance.now(), worst: 0, lastF: 0,
    mark: function (ev, d) { if (this.log.length < 8000) this.log.push({ t: performance.now(), ev: ev, d: d }); },
    frame: function (now) { this.frames++; if (this.lastF) this.worst = Math.max(this.worst, now - this.lastF); this.lastF = now; },
    reset: function () { this.log = []; this.frames = 0; this.since = performance.now(); this.worst = 0; this.lastF = 0; },
    rows: function () {
      function med(a) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
      var steps = [], turns = [], nexts = [], last = null, lastDone = null, turnOn = null, go = null, end = null, leaks = 0, gated = false;
      this.log.forEach(function (e) {
        if (e.ev === 'note') { if (last !== null && e.d > 1) steps.push(e.t - last); last = e.t; if (e.d === 1 && lastDone !== null) { nexts.push(e.t - lastDone); lastDone = null; } }
        if (e.ev === 'done') lastDone = e.t;
        if (e.ev === 'miss') lastDone = null;
        if (e.ev === 'turnOn') turnOn = e.t;
        if (e.ev === 'timeout' && turnOn !== null) turns.push(e.t - turnOn);
        if (e.ev === 'gateClosed') gated = true; if (e.ev === 'gateOpen') gated = false;
        if (e.ev === 'sound' && gated) leaks++;
        if (e.ev === 'go') go = e.t; if (e.ev === 'stationEnd') end = e.t;
      });
      var out = [], good = true;
      function add(label, txt, ok) { good = good && ok; out.push([label, txt + (ok ? ' ✓' : ' ⚠')]); }
      var s = med(steps); if (s !== null) add(T('dStep'), (s / 1000).toFixed(3) + ' s', Math.abs(s - STEP) <= 20);
      var tn = med(turns); if (tn !== null) add(T('dTurn'), (tn / 1000).toFixed(2) + ' s', Math.abs(tn - TURN) <= 40);
      var nx = med(nexts); if (nx !== null) add(T('dNext'), (nx / 1000).toFixed(2) + ' s', Math.abs(nx - NEXT) <= 60);
      add(T('dQuiet'), leaks ? String(leaks) : T('dQuietOk'), leaks === 0);
      if (warm && go !== null && end !== null) add(T('dClock'), ((end - go) / 1000).toFixed(2) + ' s', Math.abs(end - go - 60000) <= 80);
      var secs = (performance.now() - this.since) / 1000;
      out.push([T('dFps'), Math.round(this.frames / Math.max(1, secs)) + ' fps'], [T('dJank'), Math.round(this.worst) + ' ms'], [T('dView'), arenaOn ? 'CINEMATIC' : 'CLASSIC']);
      out.unshift([T('dVer'), good ? T('ok') : T('chk')]);
      return out;
    },
    render: function (box) { if (!box) return; box.innerHTML = this.rows().map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''); }
  };
  window.__AFX_DIAG = DIAG;

  var FX = (function () {
    var ctx = fx.getContext('2d'), parts = [], lastT = performance.now(), dirty = false;
    function fit() { var d = Math.min(1.5, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    fit(); addEventListener('resize', fit);
    return {
      burst: function (x, y, n, cols, spread, kind) { if (still || !arenaOn) return;
        for (var i = 0; i < n; i++) { var a = FXR() * 6.283, s = (0.3 + FXR()) * spread;
          parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spread * 0.4, life: 1, decay: 0.9 + FXR() * 0.7, c: cols[i % cols.length], w: kind === 'conf' ? 5 + FXR() * 6 : 2 + FXR() * 3, h: kind === 'conf' ? 8 + FXR() * 10 : 0, r: FXR() * 6, vr: (FXR() - 0.5) * 12, g: kind === 'ember' ? -40 : 260 }); } },
      draw: function (now) { var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        if (!parts.length) { if (dirty) { ctx.clearRect(0, 0, fx.width, fx.height); dirty = false; } return; }
        ctx.clearRect(0, 0, fx.width, fx.height); dirty = true; ctx.globalCompositeOperation = 'lighter';
        for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt; p.r += p.vr * dt;
          if (p.life <= 0) { parts.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, p.life * 1.4); ctx.fillStyle = p.c;
          if (p.h) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.w, 0, 6.283); ctx.fill(); } }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
      clear: function () { parts = []; }
    };
  })();
  var CONF = ['#B6FF3B', '#DAFF9A', '#FF2E93', '#FF8CC6', '#ffffff'];
  var BG = (function () {
    var ctx = bg.getContext('2d'), w = 0, h = 0, raf = null, last = 0, t0 = performance.now(), slow = false;
    var o = { beams: 0.8, crowd: 0.5, floor: 1, tint: null, pools: [], pulse: 0 }, target = { crowd: 0.5, beams: 0.8 };
    function resize() { w = innerWidth; h = innerHeight; var d = Math.min(1.5, devicePixelRatio || 1); bg.width = Math.round(w * d); bg.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); o.scale = d; draw(performance.now(), true); }
    function draw(now, force) { DIAG.frame(now);
      if (!arenaOn) { raf = requestAnimationFrame(draw); return; }
      if (!force && now - last < (slow ? 50 : 33)) { raf = requestAnimationFrame(draw); return; }
      last = now; o.crowd += (target.crowd - o.crowd) * 0.08; o.beams += (target.beams - o.beams) * 0.08; o.pulse *= 0.82; o.still = still;
      try { window.ARENA.draw(ctx, w, h, (now - t0) / 1000, o); } catch (e) {}
      FX.draw(now); raf = requestAnimationFrame(draw); }
    return { resize: resize, o: o, target: target, start: function () { if (!raf) raf = requestAnimationFrame(draw); }, pulse: function (v) { o.pulse = Math.max(o.pulse, v); }, slow: function (v) { slow = v; } };
  })();

  /* ═══════════ JUMBOTRON + LAYOUT ═══════════ */
  function jb(small, big, isClock) { $('afxJSmall').textContent = small || ''; var b = $('afxJBig'); b.textContent = big; b.classList.toggle('clock', !!isClock); }
  /* the equalizer counts notes, never positions */
  function eq(n, k, mode) { var e = $('afxEq'); if (!n) { e.innerHTML = ''; return; } var h = '';
    for (var i = 1; i <= n; i++) { var c = mode === 'turn' ? (i <= k ? 'hit' : '') : mode === 'full' ? 'hit' : (i < k ? 'on' : i === k ? 'now' : '');
      h += '<b class="' + c + '" style="height:' + Math.round(30 + 70 * i / n) + '%"></b>'; } e.innerHTML = h; }
  var J = 0;
  function layout() {
    var root = document.documentElement;
    if (!arenaOn) { root.style.setProperty('--afx-j', '0px'); BG.resize(); return; }
    var nav = document.querySelector('#screen-game .mini-nav'), top = nav ? nav.getBoundingClientRect().bottom : 50, wb = $('warmBar');
    if (!top || top < 20) top = 50;
    if (wb && document.body.classList.contains('warm')) top = Math.max(top, wb.getBoundingClientRect().bottom);
    root.style.setProperty('--afx-j', '0px');
    var info = document.querySelector('#screen-game .play-info') || $('court'), bottom = info.getBoundingClientRect().bottom;
    var hh = Math.min(112, innerHeight - bottom - 30);
    J = hh >= 56 ? hh : 0;
    root.style.setProperty('--afx-j', (J ? J + 14 : 0) + 'px');
    jumbo.style.top = (top + 7) + 'px'; jumbo.style.height = J + 'px'; jumbo.style.visibility = J ? 'visible' : 'hidden';
    jumbo.classList.toggle('compact', J < 80);
    mile.style.top = (top + 2) + 'px'; mile.style.height = Math.max(100, J + 20) + 'px';
    stamp.style.top = (top + 7 + Math.max(J, 60) / 2) + 'px';
    BG.resize();
  }
  addEventListener('resize', function () { setTimeout(layout, 60); });

  /* ═══════════ FOLLOW THE GAME ═══════════ */
  var court = $('court'), timerWrap = $('timerWrap'), msg = $('msg'), game = $('screen-game');
  var S = { phase: 'idle', n: 0, note: 0, hits: 0, done: false, missed: false, miles: {}, bestAtStart: 0, clockRAF: null, t: [] };
  var MILES = { 6: ['or', [182, 255, 59, 0.5]], 8: ['hl', [255, 46, 147, 0.55]], 10: ['hf', [255, 240, 200, 0.6]] };
  function readBest() { try { var r = JSON.parse(localStorage.getItem('hm-records-v1') || '{}'); return (r.replay && r.replay.best) || 0; } catch (e) { return 0; } }
  function pop(id) { var e = $(id); if (!e || still || !arenaOn) return; e.classList.remove('afx-pop'); void e.offsetWidth; e.classList.add('afx-pop'); }
  function chainLen() { var n = parseInt(($('hLevel') || {}).textContent, 10); return n > 0 ? n : 0; }
  function clearT() { S.t.forEach(clearTimeout); S.t = []; stamp.classList.remove('show'); mile.classList.remove('show'); document.body.classList.remove('afx-mile'); }

  function onCourt() {
    if (S.phase === 'watch') {
      var lit = court.querySelector('.cell.lit'); if (!lit) return;
      var k = parseInt(lit.textContent, 10) || 0;
      if (k && k !== S.note) { S.note = k; DIAG.mark('note', k); if (arenaOn) { jb(T('mix') + ' · ' + T('note', { k: k, n: S.n }), T('listen')); eq(S.n, k, 'watch'); BG.pulse(0.2); } }
      return;
    }
    if (S.phase === 'turn') {
      var top = 0; Array.prototype.forEach.call(court.querySelectorAll('.cell.correct'), function (c) { var v = parseInt(c.textContent, 10) || 0; if (v > top) top = v; });
      if (top > S.hits) { S.hits = top; if (arenaOn) eq(S.n, top, 'turn'); }
      if (!S.missed && court.querySelector('.cell.wrong')) { S.missed = true; }
    }
  }
  function onMessage() {
    var c = msg.className, txt = msg.textContent || '';
    if (/\bwatch\b/.test(c) && game.style.display !== 'none') {                 // a chain is announced: the arena goes silent
      clearT(); S.phase = 'watch'; S.n = chainLen(); S.note = 0; S.hits = 0; S.done = false; S.missed = false;
      AUD.gate(false); MUSIC.state('off');
      if (S.n === 2 || S.n === 1) { S.miles = {}; S.bestAtStart = readBest(); BG.o.tint = null; BG.target.crowd = 0.5; BG.target.beams = 0.8; DIAG.mark('attempt'); }
      DIAG.mark('chain', S.n);
      if (arenaOn) { jb(T('track', { n: S.n }), T('listen')); eq(S.n, 0, 'watch'); BG.slow(true); }
      return;
    }
    if (/\bgo\b/.test(c) && txt.indexOf('✅') === 0 && S.phase === 'turn' && !S.done) { S.done = true; onEncore(); return; }
    if (/\bmiss\b/.test(c) && (S.phase === 'turn' || S.phase === 'watch')) {
      var wasTurn = timerWrap.classList.contains('active') || S.phase === 'turn';
      S.phase = 'done';
      var timedOut = !court.querySelector('.cell.wrong');
      DIAG.mark(timedOut ? 'timeout' : 'miss');
      setTimeout(function () { AUD.gate(true); if (arenaOn && wasTurn) { jb('', timedOut ? T('time') : T('miss')); BG.target.crowd = 0.3; AUD.buzzer(); } }, 160);   // after any note of the game has finished
    }
  }
  function onEncore() {
    var level = S.n; S.phase = 'done'; DIAG.mark('done', level);
    AUD.gate(true);
    if (!arenaOn) return;
    var m = MILES[level] && !S.miles[level] ? MILES[level] : null; if (m) S.miles[level] = 1;
    jb(T('locked', { n: level }), T('encore')); eq(level, level, 'full');
    BG.target.crowd = Math.min(1, 0.45 + level * 0.06); BG.target.beams = 1.15; BG.pulse(0.9);
    S.t.push(setTimeout(function () { AUD.bassDrop(); MUSIC.state('drop'); }, 160));   // after the game's last note (0.13 s) has finished
    S.t.push(setTimeout(function () { AUD.crowd(m ? 1 : Math.min(1, (level - 1) / 6)); }, 200));
    pop('hLevel'); pop('hPoints');
    FX.burst(innerWidth * 0.2, innerHeight * 0.18, 26, CONF, 260, 'conf'); FX.burst(innerWidth * 0.8, innerHeight * 0.18, 26, CONF, 260, 'conf');
    if (m) {
      $('afxMileWord').textContent = T(m[0]); $('afxMileSub').textContent = T('lvl', { n: level });
      mile.classList.remove('show'); void mile.offsetWidth; mile.classList.add('show'); document.body.classList.add('afx-mile');
      S.t.push(setTimeout(function () { mile.classList.remove('show'); document.body.classList.remove('afx-mile'); }, 1000));
      BG.o.tint = m[1]; BG.target.crowd = 1;
      S.t.push(setTimeout(function () { AUD.sting('milestone'); }, 160));
    } else {
      stamp.textContent = T('encore'); stamp.classList.remove('show'); void stamp.offsetWidth; stamp.classList.add('show'); document.body.classList.add('afx-mile');
      S.t.push(setTimeout(function () { stamp.classList.remove('show'); document.body.classList.remove('afx-mile'); }, 1000));
    }
  }
  function onTurn(on) {
    if (on) {
      S.phase = 'turn'; S.hits = 0; DIAG.mark('turnOn');
      if (!arenaOn) return;
      BG.slow(false); eq(S.n, 0, 'turn');
      var bar = $('timerBar');
      cancelAnimationFrame(S.clockRAF);
      (function tick() {
        if (!timerWrap.classList.contains('active')) return;
        var pct = parseFloat(bar.style.width) || 0;                    // the game's own turn bar
        jb(T('drop') + ' · ' + T('notes', { n: S.n }), (pct / 100 * TURN / 1000).toFixed(1), true);
        S.clockRAF = requestAnimationFrame(tick);
      })();
    } else { DIAG.mark('turnOff'); cancelAnimationFrame(S.clockRAF); }
  }
  function onCountdown(showing) {
    if (!showing) { DIAG.mark('go'); return; }
    DIAG.reset(); DIAG.mark('countdown'); clearT(); AUD.gate(true);
    if (arenaOn) { BG.pulse(0.6); MUSIC.state('ready'); jb(warm ? T('four') : '', T('ready')); eq(0); }
  }
  function decorateFinal(card, lvl) {
    DIAG.mark('final', lvl);
    if (diagOn && !card.querySelector('.afx-diag')) { var d = el('div', { 'class': 'afx-diag' }); card.appendChild(d); DIAG.render(d); }
    if (!arenaOn || card.querySelector('.afx-final')) return;
    AUD.gate(true); MUSIC.state('setlist'); BG.slow(false); clearT();
    var block = el('div', { 'class': 'afx-final' }, '<div class="afx-final-label"></div><div class="afx-final-num">0</div><div class="afx-ribbon"></div>');
    card.insertBefore(block, card.firstChild);
    block.children[0].textContent = T('fin'); block.children[2].textContent = T('record');
    block.children[2].classList.toggle('show', lvl > 0 && lvl > S.bestAtStart);
    var n = block.children[1];
    if (lvl > 0) AUD.sting('victory');
    setTimeout(function () { MUSIC.state('off'); }, 2400);
    if (still || lvl === 0) { n.textContent = lvl; return; }
    var t0 = performance.now();
    (function up() { var p = Math.min(1, (performance.now() - t0) / 900); n.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(up); else { AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.3, 90, CONF, 420, 'conf'); } })();
  }
  function onHmFin(card) { var s = card.querySelector('.s'); decorateFinal(card, parseInt(((s && s.textContent) || '').replace(/\D+/g, ' ').trim().split(' ')[0], 10) || 0); }
  function onStationEnd() {
    DIAG.mark('stationEnd'); AUD.gate(true); clearT();
    if (diagOn) DIAG.render($('afxDiagWarm'));
    if (!arenaOn) return;
    MUSIC.state('off'); AUD.buzzer(); BG.o.tint = null;
    setTimeout(function () { pop('wnScore'); AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.35, 80, CONF, 400, 'conf'); }, 400);
  }
  function onScreens() {
    var playing = game.style.display && game.style.display !== 'none';
    document.body.classList.toggle('afx-playing', !!playing);
    if (playing) setTimeout(layout, 30); else { MUSIC.state('off'); BG.slow(false); clearT(); S.phase = 'idle'; AUD.gate(true); }
    var end = $('screen-end'); if (end && end.style.display === 'flex') decorateFinal(end, parseInt(($('endNum') || {}).textContent, 10) || 0);
  }

  function watchClass(node, fn) { if (!node) return; var was = node.className; new MutationObserver(function () { var now = node.className; if (now !== was) { var old = was; was = now; fn(now, old); } }).observe(node, { attributes: true, attributeFilter: ['class'] }); }
  function has(c, k) { return (' ' + c + ' ').indexOf(' ' + k + ' ') >= 0; }
  new MutationObserver(onCourt).observe(court, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
  watchClass(timerWrap, function (now, old) { var a = has(now, 'active'), z = has(old, 'active'); if (a !== z) onTurn(a); });
  var cd = $('countdown'), cdWas = false;
  if (cd) new MutationObserver(function () { var on = cd.style.display === 'flex'; if (on !== cdWas) { cdWas = on; onCountdown(on); } }).observe(cd, { attributes: true, attributeFilter: ['style'] });
  watchClass(wn, function (now, old) { if (has(now, 'show') && !has(old, 'show')) onStationEnd(); });
  ['screen-game', 'screen-intro', 'screen-end'].forEach(function (id) { var e = $(id); if (e) new MutationObserver(onScreens).observe(e, { attributes: true, attributeFilter: ['style'] }); });
  new MutationObserver(onMessage).observe(msg, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });
  new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.id === 'hm-fin') onHmFin(n); }); }); }).observe(document.body, { childList: true });
  var strobe = $('fsStrobe');
  if (strobe) new MutationObserver(function () { if (arenaOn && parseFloat(strobe.style.opacity) > 0.2) BG.pulse(0.7); }).observe(strobe, { attributes: true, attributeFilter: ['style'] });

  /* ═══════════ THE OPENING FILM (individual play only, never THE FOUR) ═══════════ */
  function playIntro(withSound) {
    if (!arenaOn || still || saveData) return;
    var v = $('afxIntroV'), done = false;
    try { sessionStorage.setItem(KEY.seen, '1'); } catch (e) {}
    if (!v.getAttribute('src')) v.src = 'arena-replay/replay-intro.mp4';
    intro.classList.add('show'); v.muted = !withSound; try { v.currentTime = 0; } catch (e) {}
    var lastT = -1, lastMove = performance.now(), began = performance.now();
    function finish() { if (done) return; done = true; clearInterval(dog); try { v.pause(); } catch (e) {} intro.classList.remove('show'); }
    var dog = setInterval(function () { if (v.currentTime !== lastT) { lastT = v.currentTime; lastMove = performance.now(); }
      if (performance.now() - lastMove > 2500 || performance.now() - began > 10000) finish(); }, 250);
    v.onended = finish; v.onerror = finish;
    var p = v.play(); if (p && p.catch) p.catch(finish);
    $('afxSkip').onclick = finish;
    $('afxUnmute').style.display = withSound ? 'none' : '';
    $('afxUnmute').onclick = function () { v.muted = false; $('afxUnmute').style.display = 'none'; };
  }

  /* ═══════════ BUTTONS ═══════════ */
  $('afxArena').onclick = function () { arenaOn = true; LS.set(KEY.view, 'arena'); paint(); };
  $('afxClassic').onclick = function () { arenaOn = false; LS.set(KEY.view, 'classic'); MUSIC.state('off'); FX.clear(); clearT(); paint(); };
  function toggleSound() { soundOn = !soundOn; LS.set(KEY.sound, soundOn ? '1' : '0'); AUD.unlock(); AUD.master(soundOn); if (!soundOn) MUSIC.state('off'); paint(); }
  $('afxSound').onclick = toggleSound;
  $('afxHeaderSound').onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleSound(); };
  $('afxDiag').onclick = function () { diagOn = !diagOn; LS.set(KEY.diag, diagOn ? '1' : '0'); paint(); };
  $('afxIntroBtn').onclick = function () { AUD.unlock(); playIntro(soundOn); };
  var lb = $('langBtn'); if (lb) lb.addEventListener('click', function () { setTimeout(paint, 0); });

  /* Standard v1, requirement 12: a page restored by the Back gesture starts over
     on its start screen (THE FOUR stations excepted). */
  window.addEventListener('pageshow', function (e) {
    var inFour = false; try { inFour = sessionStorage.getItem('cg-warm-active') === '1'; } catch (x) {}
    if (e.persisted && !warm && !inFour) location.reload();
  });

  paint(); BG.start(); onScreens();
  var seen = false; try { seen = sessionStorage.getItem(KEY.seen) === '1'; } catch (e) {}
  if (arenaOn && !warm && !seen) playIntro(false);
})();

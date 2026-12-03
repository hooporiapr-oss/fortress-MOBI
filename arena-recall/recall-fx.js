/* ═══════════════════════════════════════════════════════════════════
   THE RECALL — ARENA EDITION · the cinematic layer
   Gostar Cinematic Standard v1 (same architecture as The Fortress)

   THE ONE RULE: this file WATCHES the game and never touches it. It
   reads what The Recall already puts on screen — the numbered cells of
   the play call, correct and wrong taps, the turn-clock bar, the
   countdown, the end card, THE FOUR station card — and dresses it:
   orange arena, jumbotron (PLAY CALL · RUN THE PLAY shot clock),
   instant replay, SWISH, milestones, music, crowd, final presentation.
   It calls no game function, sets no game variable, adds no game timer
   and sends nothing anywhere.

   CLASSIC (one tap on the start screen) is the game exactly as it was.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('playCourt') || window.RITNOME_INST) return;

  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  /* One choice for the whole platform: the same keys The Fortress uses. */
  var KEY = { view: 'hooporia-arena-view', sound: 'hooporia-arena-sound', diag: 'hooporia-arena-diag', seen: 'hooporia-recall-intro-seen' };
  var compatible = !((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 1));
  var arenaOn = LS.get(KEY.view, compatible ? 'arena' : 'classic') !== 'classic';
  var soundOn = LS.get(KEY.sound, '0') === '1';
  var diagOn = LS.get(KEY.diag, '0') === '1';
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var warm = (function () { try { return sessionStorage.getItem('cg-warm-active') === '1' || /[?&]warm=1/.test(location.search); } catch (e) { return false; } })();
  var FXR = (function () { var x = (Date.now() ^ 0x1B873593) >>> 0 || 9; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; })();
  var BEAT = 600, TURN = 6000;           // the game's own 100 BPM and 10-beat turn (read-only figures for the shot clock and timing check)

  var W = {
    en: { call: 'PLAY CALL', spots: '{n} SPOTS', run: 'RUN THE PLAY', clock: 'SHOT CLOCK', exec: 'PLAY EXECUTED', close: 'WRONG ORDER', time: 'SHOT CLOCK VIOLATION',
      ready: 'GET READY', pm: 'PLAYMAKER', fg: 'FLOOR GENERAL', cv: 'COURT VISION', lvl: 'LEVEL {n}', fin: 'FINAL LEVEL', record: 'NEW PERSONAL RECORD',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SOUND', diag: '⏱ TIMING CHECK', intro: '▶ INTRO', skip: 'SKIP ›', edition: 'ARENA EDITION',
      dVer: 'Timing', ok: 'EXACT', chk: 'CHECK', dCall: 'Play call shown', dTurn: 'Turn clock (6.00 s)', dNext: 'Clear → next play (1.4 s)', dClock: 'THE FOUR clock (60.00 s)',
      dFps: 'Smoothness', dJank: 'Longest frame', dView: 'View', four: 'THE FOUR' },
    es: { call: 'PLAY CALL', spots: '{n} PUNTOS', run: 'CORRE LA JUGADA', clock: 'RELOJ DE TIRO', exec: 'JUGADA EJECUTADA', close: 'ORDEN INCORRECTO', time: 'VIOLACIÓN DE TIEMPO',
      ready: 'PREPÁRATE', pm: 'PLAYMAKER', fg: 'FLOOR GENERAL', cv: 'COURT VISION', lvl: 'NIVEL {n}', fin: 'NIVEL FINAL', record: 'NUEVO RÉCORD PERSONAL',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SONIDO', diag: '⏱ PRUEBA DE TIEMPO', intro: '▶ INTRO', skip: 'SALTAR ›', edition: 'EDICIÓN ARENA',
      dVer: 'Tiempo', ok: 'EXACTO', chk: 'REVISAR', dCall: 'Jugada mostrada', dTurn: 'Reloj de turno (6.00 s)', dNext: 'Lista → siguiente (1.4 s)', dClock: 'Reloj THE FOUR (60.00 s)',
      dFps: 'Fluidez', dJank: 'Cuadro más largo', dView: 'Vista', four: 'THE FOUR' }
  };
  function lang() { var en = $('langEN'); return en && en.classList.contains('active') ? 'en' : 'es'; }
  function T(k, v) { var s = W[lang()][k] || W.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ── the layer's own elements ── */
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (html != null) e.innerHTML = html; return e; }
  var bg = el('canvas', { id: 'afxBg', 'aria-hidden': 'true' }), fx = el('canvas', { id: 'afxFx', 'aria-hidden': 'true' });
  document.body.insertBefore(bg, document.body.firstChild); document.body.appendChild(fx);
  var jumbo = el('div', { id: 'afxJumbo', 'aria-hidden': 'true' },
    '<div class="afx-jl" id="afxJStatus"><div id="afxJSmall"></div><div id="afxJBig">THE RECALL</div></div>' +
    '<div class="afx-jl" id="afxJVid"><video id="afxSwish" muted playsinline webkit-playsinline preload="auto" src="arena/swish.mp4"></video>' +
    '<img id="afxSwishStill" src="arena/swish-still.jpg" alt="" style="display:none"><div id="afxJCap"></div></div>');
  document.body.appendChild(jumbo);
  var replay = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); replay.setAttribute('id', 'afxReplay'); replay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(replay);
  var mile = el('div', { id: 'afxMile', 'aria-hidden': 'true' }, '<div id="afxMileWord"></div><div id="afxMileSub"></div>');
  document.body.appendChild(mile);
  var intro = el('div', { id: 'afxIntro' }, '<video id="afxIntroV" playsinline webkit-playsinline muted preload="none" poster="arena-recall/recall-poster.jpg"></video><button id="afxUnmute" type="button">🔊</button><button id="afxSkip" type="button"></button>');
  document.body.appendChild(intro);
  var title = document.querySelector('.demo-title');
  if (title) title.parentNode.insertBefore(el('div', { 'class': 'afx-edition', id: 'afxEdition' }), title.nextSibling);
  var cta = document.querySelector('.demo-cta');
  var chips = el('div', { 'class': 'afx-chips', id: 'afxChips' },
    '<button type="button" class="afx-chip" id="afxArena"></button><button type="button" class="afx-chip" id="afxClassic"></button>' +
    '<button type="button" class="afx-chip" id="afxSound"></button><button type="button" class="afx-chip" id="afxDiag"></button>' +
    '<button type="button" class="afx-chip" id="afxIntroBtn"></button>');
  if (cta) cta.parentNode.insertBefore(chips, cta);
  document.body.appendChild(el('button', { type: 'button', id: 'afxHeaderSound', 'aria-label': 'Sound' }));
  var wn = $('warmNext'); if (wn) wn.appendChild(el('div', { 'class': 'afx-diag', id: 'afxDiagWarm' }));

  function paint() {
    document.body.classList.toggle('afx-recall', arenaOn);
    document.documentElement.classList.toggle('afx-recall-html', arenaOn);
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

  /* ═══════════ SOUND (arena extras only; the game's own sounds untouched) ═══════════ */
  var AUD = (function () {
    var ctx = null, out = null, noise = null, bufs = {}, loaded = false;
    function unlock() {
      if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = soundOn ? 1 : 0; out.connect(ctx.destination); } catch (e) { ctx = null; return; } }
      if (ctx.state === 'suspended') ctx.resume();
      if (!noise) { var n = ctx.sampleRate * 1.5; noise = ctx.createBuffer(1, n, ctx.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < n; i++) d[i] = FXR() * 2 - 1; }
      if (!loaded && soundOn) { loaded = true; ['victory', 'milestone'].forEach(function (k) { fetch('arena/' + k + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (a) { ctx.decodeAudioData(a, function (b) { bufs[k] = b; }, function () {}); }).catch(function () {}); }); }
    }
    function ok() { return ctx && soundOn && arenaOn; }
    function osc(type, f0, f1, dur, vol, t0, dest) { var t = t0 || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + dur + 0.03); }
    function nz(type, f, q, dur, vol, t0, attack, dest) { var t = t0 || ctx.currentTime, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(fl); fl.connect(g); g.connect(dest || out); s.start(t, FXR() * 0.5); s.stop(t + dur + 0.05); return fl; }
    return {
      unlock: unlock, ctx: function () { return ctx; }, out: function () { return out; }, osc: osc, nz: nz, ok: ok,
      master: function (v) { if (out) out.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.03); },
      shutter: function () { if (!ok()) return; var t = ctx.currentTime; nz('highpass', 3000, 0.8, 0.05, 0.12, t, 0.001); nz('bandpass', 1500, 1.2, 0.08, 0.08, t + 0.06, 0.001); },
      chalk: function () { if (!ok()) return; var t = ctx.currentTime, f = nz('bandpass', 2600, 2.2, 0.6, 0.06, t, 0.05); f.frequency.linearRampToValueAtTime(3600, t + 0.6); },
      swish: function () { if (!ok()) return; var t = ctx.currentTime, f = nz('bandpass', 1800, 0.9, 0.55, 0.22, t, 0.12); f.frequency.exponentialRampToValueAtTime(5200, t + 0.45); },
      crowd: function (a) { if (!ok()) return; var t = ctx.currentTime; nz('bandpass', 900, 0.6, 1.4 + a, 0.10 * a + 0.04, t, 0.18); nz('bandpass', 1900, 0.8, 1.2 + a, 0.06 * a + 0.02, t + 0.05, 0.22);
        for (var i = 0; i < 4 + a * 6; i++) osc('triangle', 600 + FXR() * 900, 0, 0.09, 0.012, t + FXR() * 0.8); },
      buzzer: function () { if (!ok()) return; var t = ctx.currentTime; osc('square', 220, 0, 1.1, 0.10, t); osc('square', 233, 0, 1.1, 0.08, t); },
      sting: function (k) { if (!ok() || !bufs[k]) return; var s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.9; s.buffer = bufs[k]; s.connect(g); g.connect(out); s.start(); }
    };
  })();
  /* Original score at the game's own 100 BPM, D minor (The Fortress plays in A minor at 120). */
  var MUSIC = (function () {
    var timer = null, next = 0, step = 0, cur = 'off', bus = null, filt = null, lvl = {}, SPB = 60 / 100 / 4;
    var prog = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]], roots = [38, 34, 36, 33], arp = [0, 2, 1, 2, 0, 2, 1, 2];
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function pad(f, t, d, v) { var c = AUD.ctx(); [0.996, 1.004].forEach(function (k) { var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f * k; lp.type = 'lowpass'; lp.frequency.value = 820;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.7); g.gain.setValueAtTime(v, t + d - 0.9); g.gain.linearRampToValueAtTime(0, t + d); o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05); }); }
    function sched() { var c = AUD.ctx(); if (!c) return;
      while (next < c.currentTime + 0.15) { var bar = Math.floor(step / 16) % 8, ch = prog[bar >> 1], rt = roots[bar >> 1], s = step % 16;
        if (lvl.pad && s === 0 && bar % 2 === 0) ch.forEach(function (m) { pad(mtof(m), next, 4.6, 0.033 * lvl.pad); });
        if (lvl.bass && (s === 0 || s === 6 || s === 10)) AUD.osc('triangle', mtof(rt), 0, 0.3, (s === 0 ? 0.17 : 0.1) * lvl.bass, next, bus);
        if (lvl.drums) { if (s === 0 || s === 10) AUD.osc('sine', 115, 42, 0.32, 0.42 * lvl.drums, next, bus); if (s === 8) AUD.nz('highpass', 1500, 0.7, 0.16, 0.16 * lvl.drums, next, 0.002, bus); if (s % 2 === 0) AUD.nz('highpass', 7200, 0.7, 0.035, 0.045 * lvl.drums, next, 0.001, bus); }
        if (lvl.pluck && s % 4 === 2) AUD.osc('square', mtof(ch[arp[(s >> 1) % 8]] + 12), 0, 0.16, 0.02 * lvl.pluck, next, bus);
        next += SPB; step++; } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function state(s) { cur = s; if (!AUD.ok()) { stop(); return; } var c = AUD.ctx();
      if (!bus) { bus = c.createGain(); bus.gain.value = 0.5; filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2400; bus.connect(filt); filt.connect(AUD.out()); }
      lvl = { call: { pad: 1, bass: 0.7 }, turn: { pad: 0.9 }, hype: { pad: 1, bass: 1, drums: 0.6, pluck: 0.8 }, ready: { pad: 1, bass: 1, drums: 1, pluck: 1 } }[s] || {};
      if (s === 'off') { stop(); return; }
      filt.frequency.setTargetAtTime(s === 'turn' ? 700 : 2400, c.currentTime, 0.2);
      if (!timer) { next = c.currentTime + 0.06; step = 0; timer = setInterval(sched, 40); } }
    function tension(p) { if (filt && cur === 'turn' && AUD.ctx()) filt.frequency.setTargetAtTime(700 + 2600 * p, AUD.ctx().currentTime, 0.05); }
    return { state: state, stop: stop, tension: tension };
  })();
  document.addEventListener('touchstart', function () { AUD.unlock(); }, { capture: true, passive: true });
  document.addEventListener('mousedown', function () { AUD.unlock(); }, { capture: true, passive: true });

  /* ═══════════ PICTURE ═══════════ */
  var DIAG = {
    log: [], frames: 0, since: performance.now(), worst: 0, lastF: 0,
    mark: function (ev, d) { if (this.log.length < 6000) this.log.push({ t: performance.now(), ev: ev, d: d }); },
    frame: function (now) { this.frames++; if (this.lastF) this.worst = Math.max(this.worst, now - this.lastF); this.lastF = now; },
    reset: function () { this.log = []; this.frames = 0; this.since = performance.now(); this.worst = 0; this.lastF = 0; },
    rows: function () {
      function med(a) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
      var callErr = [], turns = [], nexts = [], on = null, onN = 0, lastClear = null, turnOn = null, go = null, end = null;
      this.log.forEach(function (e) {
        if (e.ev === 'callOn') { on = e.t; onN = e.d; if (lastClear !== null) { nexts.push(e.t - lastClear); lastClear = null; } }
        if (e.ev === 'callOff' && on !== null) { callErr.push((e.t - on) - (BEAT + 120 * (onN - 1))); on = null; }
        if (e.ev === 'clear') lastClear = e.t;
        if (e.ev === 'miss') lastClear = null;
        if (e.ev === 'turnOn') turnOn = e.t;
        if (e.ev === 'timeout' && turnOn !== null) turns.push(e.t - turnOn);
        if (e.ev === 'go') go = e.t; if (e.ev === 'stationEnd') end = e.t;
      });
      var out = [], good = true;
      function add(label, txt, ok) { good = good && ok; out.push([label, txt + (ok ? ' ✓' : ' ⚠')]); }
      var ce = med(callErr); if (ce !== null) add(T('dCall'), (ce >= 0 ? '+' : '') + Math.round(ce) + ' ms', Math.abs(ce) <= 20);
      var tn = med(turns); if (tn !== null) add(T('dTurn'), (tn / 1000).toFixed(2) + ' s', Math.abs(tn - TURN) <= 40);
      var nx = med(nexts); if (nx !== null) add(T('dNext'), Math.round(nx) + ' ms', Math.abs(nx - 1400) <= 40);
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
          parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spread * 0.4, life: 1, decay: 0.6 + FXR() * 0.7, c: cols[i % cols.length], w: kind === 'conf' ? 5 + FXR() * 6 : 2 + FXR() * 3, h: kind === 'conf' ? 8 + FXR() * 10 : 0, r: FXR() * 6, vr: (FXR() - 0.5) * 12, g: kind === 'ember' ? -40 : 260 }); } },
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
  var BG = (function () {
    var ctx = bg.getContext('2d'), w = 0, h = 0, raf = null, last = 0, t0 = performance.now(), slow = false;
    var o = { beams: 0.85, crowd: 0.55, floor: 1, tint: null, pools: [], pulse: 0 }, target = { crowd: 0.55, beams: 0.85 };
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
  var vidOK = true; $('afxSwish').addEventListener('error', function () { vidOK = false; });
  var vidTimer = null;
  function swish(cap) {
    if (!arenaOn) return;
    var v = $('afxSwish'), s = $('afxSwishStill'), box = $('afxJVid'), useV = vidOK && !still && !saveData;
    $('afxJCap').textContent = cap; box.classList.add('on'); v.style.display = useV ? '' : 'none'; s.style.display = useV ? 'none' : '';
    if (useV) { try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () { v.style.display = 'none'; s.style.display = ''; }); } catch (e) {} }
    clearTimeout(vidTimer);
    vidTimer = setTimeout(function () { box.classList.remove('on'); try { v.pause(); } catch (e) {} }, 1150);   // the game's gap before the next play is 1.4 s
  }
  var J = 0;
  function layout() {
    var root = document.documentElement;
    if (!arenaOn) { root.style.setProperty('--afx-j', '0px'); BG.resize(); return; }
    var nav = document.querySelector('.mini-nav'), top = nav ? nav.getBoundingClientRect().bottom : 50, wb = $('warmBar');
    if (wb && document.body.classList.contains('warm')) top = Math.max(top, wb.getBoundingClientRect().bottom);
    root.style.setProperty('--afx-j', '0px');
    var info = document.querySelector('.play-info') || $('playCourt'), bottom = info.getBoundingClientRect().bottom;
    var room = innerHeight - bottom - 18, h = Math.min(112, room - 12);
    if (!document.body.classList.contains('afx-playing')) h = Math.min(112, Math.max(h, 0));
    J = h >= 56 ? h : 0;
    root.style.setProperty('--afx-j', (J ? J + 14 : 0) + 'px');
    jumbo.style.top = (top + 7) + 'px'; jumbo.style.height = J + 'px'; jumbo.style.visibility = J ? 'visible' : 'hidden';
    jumbo.classList.toggle('compact', J < 80);
    mile.style.top = (top + 2) + 'px'; mile.style.height = Math.max(100, J + 20) + 'px';
    BG.resize();
  }
  addEventListener('resize', function () { setTimeout(layout, 60); });

  /* ═══════════ FOLLOW THE GAME ═══════════ */
  var court = $('playCourt'), timerWrap = $('timerWrap'), msg = $('playMessage');
  var S = { callN: 0, calling: false, cleared: false, missed: false, miles: {}, bestAtStart: 0, clockRAF: null };
  var MILES = { 6: ['pm', [255, 110, 20, 0.55]], 8: ['fg', [255, 150, 60, 0.6]], 10: ['cv', [255, 220, 170, 0.6]] };
  function readBest() { try { var r = JSON.parse(localStorage.getItem('hm-records-v1') || '{}'); return (r.recall && r.recall.best) || 0; } catch (e) { return 0; } }
  function pop(id) { var e = $(id); if (!e || still || !arenaOn) return; e.classList.remove('afx-pop'); void e.offsetWidth; e.classList.add('afx-pop'); }
  function cells() { return court ? court.querySelectorAll('.play-cell') : []; }
  function count(cls) { return court ? court.querySelectorAll('.play-cell.' + cls).length : 0; }

  function onCourt() {
    var lit = count('lit'), cor = count('correct'), bad = count('wrong');
    // PLAY CALL: the pattern lights all at once (and is not the reveal after a miss)
    if (!S.calling && lit > 0 && !bad && !cor) {
      S.calling = true; S.callN = lit; S.cleared = false; S.missed = false;
      if (lit === 3) { S.miles = {}; S.bestAtStart = readBest(); BG.o.tint = null; BG.target.crowd = 0.55; BG.target.beams = 0.85; DIAG.mark('attempt'); }
      DIAG.mark('callOn', lit);
      if (arenaOn) { jb(T('call'), T('spots', { n: lit })); AUD.shutter(); MUSIC.state('call'); BG.slow(true); BG.pulse(0.5); }
      return;
    }
    if (S.calling && lit === 0 && !bad) { S.calling = false; DIAG.mark('callOff', S.callN); return; }
    if (bad && !S.missed) { S.missed = true; S.calling = false; DIAG.mark('miss'); if (arenaOn) { jb('', T('close')); BG.target.crowd = 0.35; BG.o.tint = null; MUSIC.state('call'); } return; }
    if (S.callN && cor === S.callN && !S.cleared && !bad) { S.cleared = true; onClear(S.callN); }
  }
  function onClear(level) {
    DIAG.mark('clear', level);
    if (!arenaOn) return;
    var m = MILES[level] && !S.miles[level] ? MILES[level] : null;
    if (m) S.miles[level] = 1;
    drawReplay();
    swish(m ? '' : T('exec'));
    AUD.swish(); setTimeout(function () { AUD.crowd(m ? 1 : Math.min(1, (level - 2) / 6)); }, 120);
    BG.target.crowd = Math.min(1, 0.5 + level * 0.05); BG.pulse(0.8);
    var r = court.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height * 0.4, level >= 5 ? 40 : 20, ['#FF7A1A', '#FFB15C', '#FFC233', '#fff0d8'], 300, 'conf');
    pop('playRound'); pop('playTier');
    if (m) {
      $('afxMileWord').textContent = T(m[0]); $('afxMileSub').textContent = T('lvl', { n: level });
      mile.classList.remove('show'); void mile.offsetWidth; mile.classList.add('show'); setTimeout(function () { mile.classList.remove('show'); }, 1120);
      BG.o.tint = m[1]; BG.target.beams = 1.2; BG.target.crowd = 1;
      FX.burst(innerWidth * 0.15, innerHeight * 0.12, 30, ['#FF5A0A', '#FF9A3C', '#FFC233'], 220, 'ember');
      FX.burst(innerWidth * 0.85, innerHeight * 0.12, 30, ['#FF5A0A', '#FF9A3C', '#FFC233'], 220, 'ember');
      AUD.sting('milestone');
    } else MUSIC.state('hype');
  }
  /* THE INSTANT REPLAY — only the play just completed, in its own order.
     Every Recall round deals a brand-new random play, so this shows nothing
     about the next one; it is gone before the next play is called (1.1 s of
     the game's 1.4 s). */
  function drawReplay() {
    var pts = [];
    Array.prototype.forEach.call(cells(), function (c) {
      if (!c.classList.contains('correct')) return;
      var n = parseInt((c.querySelector('.cell-num') || {}).textContent, 10); if (!n) return;
      var r = c.getBoundingClientRect(); pts.push([n, r.left + r.width / 2, r.top + r.height / 2]);
    });
    if (pts.length < 2) return;
    pts.sort(function (a, b) { return a[0] - b[0]; });
    var d = 'M' + pts.map(function (p) { return p[1].toFixed(1) + ' ' + p[2].toFixed(1); }).join(' L');
    replay.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight);
    replay.innerHTML = '<path d="' + d + '" stroke="rgba(255,190,120,.35)" stroke-width="16" style="filter:blur(4px)"/>' +
      '<path id="afxChalk" d="' + d + '" stroke="#FFF0DC" stroke-width="4.5" stroke-dasharray="12 8"/>';
    var path = $('afxChalk'), len = 0; try { len = path.getTotalLength(); } catch (e) {}
    if (!still && len && path.animate) {
      var mask = document.createElementNS('http://www.w3.org/2000/svg', 'path'); mask.setAttribute('d', d);
      // reveal the dashed line by drawing a solid copy underneath, then fade both
      path.style.opacity = '0';
      var pen = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pen.setAttribute('d', d); pen.setAttribute('stroke', '#FFF0DC'); pen.setAttribute('stroke-width', '4.5');
      pen.setAttribute('stroke-dasharray', len + ' ' + len); pen.setAttribute('stroke-dashoffset', String(len)); replay.appendChild(pen);
      pen.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      setTimeout(function () { path.style.opacity = '1'; pen.remove(); }, 540);
    }
    AUD.chalk();
    replay.style.opacity = '1'; replay.style.transition = 'none';
    setTimeout(function () { replay.style.transition = 'opacity .25s'; replay.style.opacity = '0'; }, 820);
    setTimeout(function () { replay.innerHTML = ''; }, 1100);
  }
  function onTurn(on) {
    if (on) {
      DIAG.mark('turnOn');
      if (!arenaOn) return;
      BG.slow(false); MUSIC.state('turn');
      var bar = $('timerBar');
      cancelAnimationFrame(S.clockRAF);
      (function tick() {
        if (!timerWrap.classList.contains('active')) return;
        var pct = parseFloat(bar.style.width) || 0;                    // the game's own turn bar
        jb(T('run') + ' · ' + T('spots', { n: S.callN }), (pct / 100 * TURN / 1000).toFixed(1), true);
        MUSIC.tension(1 - pct / 100);
        S.clockRAF = requestAnimationFrame(tick);
      })();
    } else { DIAG.mark('turnOff'); cancelAnimationFrame(S.clockRAF); }
  }
  var MSG_TIMEOUT = ['WRONG ORDER!', '¡ORDEN INCORRECTO!'];
  function onMessage() {
    var t = msg ? msg.textContent : '';
    if (MSG_TIMEOUT.indexOf(t) >= 0 && !count('wrong') && !S.missed && S.callN && !S.cleared) {
      S.missed = true; DIAG.mark('timeout');
      if (arenaOn) { jb('', T('time')); BG.target.crowd = 0.35; AUD.buzzer(); }
    }
  }
  function onCountdown(showing) {
    if (!showing) { DIAG.mark('go'); return; }
    DIAG.reset(); DIAG.mark('countdown');
    if (arenaOn) { BG.pulse(0.6); MUSIC.state('ready'); jb(warm ? T('four') : '', T('ready')); }
  }
  function onFinal(card) {
    var s = card.querySelector('.s'), lvl = parseInt(((s && s.textContent) || '').replace(/\D+/g, ' ').trim().split(' ')[0], 10) || 0;
    DIAG.mark('final', lvl);
    if (diagOn) { var d = el('div', { 'class': 'afx-diag' }); card.appendChild(d); DIAG.render(d); }
    if (!arenaOn) return;
    MUSIC.state('off'); BG.slow(false);
    var block = el('div', { 'class': 'afx-final' }, '<div class="afx-final-label"></div><div class="afx-final-num">0</div><div class="afx-ribbon"></div>');
    card.insertBefore(block, card.firstChild);
    block.children[0].textContent = T('fin'); block.children[2].textContent = T('record');
    block.children[2].classList.toggle('show', lvl > 0 && lvl > S.bestAtStart);
    var n = block.children[1];
    if (lvl > 0) AUD.sting('victory');
    if (still || lvl === 0) { n.textContent = lvl; return; }
    var t0 = performance.now();
    (function up() { var p = Math.min(1, (performance.now() - t0) / 900); n.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(up); else { AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.3, 90, ['#FF7A1A', '#FFB15C', '#FFC233', '#ffffff'], 420, 'conf'); } })();
  }
  function onStationEnd() {
    DIAG.mark('stationEnd');
    if (diagOn) DIAG.render($('afxDiagWarm'));
    if (!arenaOn) return;
    MUSIC.state('off'); AUD.buzzer(); BG.o.tint = null;
    setTimeout(function () { pop('wnScore'); AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.35, 80, ['#FF7A1A', '#FFB15C', '#FFC233', '#ffffff'], 400, 'conf'); }, 400);
  }
  function onScreens() {
    var sp = $('screen-play'), playing = sp && sp.classList.contains('active');
    document.body.classList.toggle('afx-playing', !!playing);
    if (playing) setTimeout(layout, 30); else { MUSIC.state('off'); BG.slow(false); }
  }

  function watchClass(node, fn) { if (!node) return; var was = node.className; new MutationObserver(function () { var now = node.className; if (now !== was) { var old = was; was = now; fn(now, old); } }).observe(node, { attributes: true, attributeFilter: ['class'] }); }
  function has(c, k) { return (' ' + c + ' ').indexOf(' ' + k + ' ') >= 0; }
  if (court) new MutationObserver(onCourt).observe(court, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  watchClass(timerWrap, function (now, old) { var a = has(now, 'active'), z = has(old, 'active'); if (a !== z) onTurn(a); });
  watchClass($('countdownOverlay'), function (now, old) { var a = has(now, 'show'), z = has(old, 'show'); if (a !== z) onCountdown(a); });
  watchClass(wn, function (now, old) { if (has(now, 'show') && !has(old, 'show')) onStationEnd(); });
  watchClass($('screen-play'), onScreens);
  if (msg) new MutationObserver(onMessage).observe(msg, { childList: true, characterData: true, subtree: true });
  new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.id === 'hm-fin') onFinal(n); }); }); }).observe(document.body, { childList: true });
  var strobe = $('fsStrobe');
  if (strobe) new MutationObserver(function () { if (arenaOn && parseFloat(strobe.style.opacity) > 0.2) BG.pulse(1); }).observe(strobe, { attributes: true, attributeFilter: ['style'] });

  /* ═══════════ THE OPENING FILM (individual play only, never THE FOUR) ═══════════ */
  function playIntro(withSound) {
    if (!arenaOn || still || saveData) return;
    var v = $('afxIntroV'), done = false;
    try { sessionStorage.setItem(KEY.seen, '1'); } catch (e) {}
    if (!v.getAttribute('src')) v.src = 'arena-recall/recall-intro.mp4';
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
  $('afxClassic').onclick = function () { arenaOn = false; LS.set(KEY.view, 'classic'); MUSIC.state('off'); FX.clear(); paint(); };
  function toggleSound() { soundOn = !soundOn; LS.set(KEY.sound, soundOn ? '1' : '0'); AUD.unlock(); AUD.master(soundOn); if (!soundOn) MUSIC.state('off'); paint(); }
  $('afxSound').onclick = toggleSound;
  $('afxHeaderSound').onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleSound(); };
  $('afxDiag').onclick = function () { diagOn = !diagOn; LS.set(KEY.diag, diagOn ? '1' : '0'); paint(); };
  $('afxIntroBtn').onclick = function () { AUD.unlock(); playIntro(soundOn); };
  ['langEN', 'langES'].forEach(function (id) { var b = $(id); if (b) b.addEventListener('click', function () { setTimeout(paint, 0); }); });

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

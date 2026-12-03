/* ═══════════════════════════════════════════════════════════════════
   THE FORTRESS — ARENA EDITION · the cinematic layer (test build)
   Gostar Cinematic Standard v1

   THE ONE RULE: this file WATCHES the game and never touches it.
   It reads what the game already puts on screen — which ball is lit,
   the round dots, the turn-clock bar, the countdown, the level, the
   end card — and dresses it: arena, jumbotron, SWISH replays, music,
   crowd, milestones, the final presentation. It calls no game
   function, sets no game variable, adds no timer to the game and sends
   nothing anywhere. Scoring, timing, THE FOUR, licensing, records and
   Coach View run exactly as before, because nothing here is in their
   path.

   CLASSIC VIEW is the game exactly as it was: switch it on and this
   layer draws nothing and plays nothing (only its two buttons remain,
   so the player can come back).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('congaRow') || window.RITNOME_INST) return;      // only on the Fortress page, never in an institutional session

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var KEY = { view: 'hooporia-arena-view', sound: 'hooporia-arena-sound', diag: 'hooporia-arena-diag', seen: 'hooporia-arena-intro-seen' };
  /* HOOPORIA CINEMATIC is the default on compatible devices; HOOPORIA CLASSIC
     on phones that ask to save data or are very low on memory. A choice
     the player made is always kept. */
  /* (Core count is not used: iPhone Safari always reports 2, whatever the phone.) */
  var compatible = !((navigator.connection && navigator.connection.saveData) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 1));
  var arenaOn = LS.get(KEY.view, compatible ? 'arena' : 'classic') !== 'classic';
  var soundOn = LS.get(KEY.sound, '0') === '1';            // arena sound OFF by default
  var diagOn = LS.get(KEY.diag, '0') === '1';
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var warm = (function () { try { return sessionStorage.getItem('cg-warm-active') === '1' || /[?&]warm=1/.test(location.search); } catch (e) { return false; } })();
  // effects use their own random source: nothing here can touch the game's
  var FXR = (function () { var x = (Date.now() ^ 0x2545F491) >>> 0 || 7; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; })();

  /* ── words ─────────────────────────────────────────────────────── */
  var W = {
    en: { watch: 'WATCH', round: 'ROUND {n}', turn: 'YOUR TURN', taps: '{n} TAPS', tap1: '1 TAP', clear: 'ROUND {n} CLEAR', close: 'SO CLOSE!', time: 'OUT OF TIME!',
      center: 'TAP THE CENTER', centerS: 'TO START', fire: 'ON FIRE', clutch: 'CLUTCH', dom: 'DOMINATION', chain: 'CHAIN {n}', fin: 'FINAL LEVEL', record: 'NEW PERSONAL RECORD',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', sndOn: '🔊 SOUND', sndOff: '🔇 SOUND', diag: '⏱ TIMING CHECK', intro: '▶ INTRO', skip: 'SKIP ›', unmute: '🔊',
      edition: 'ARENA EDITION', dVer: 'Timing', ok: 'EXACT', chk: 'CHECK', dLit: 'Ball lit (250 ms)', dStep: 'Ball to ball (375 ms)', dClear: 'Clear → next (1.2 s)',
      dTurn: 'Turn clock (5.00 s)', dClock: 'THE FOUR clock (60.00 s)', dFps: 'Smoothness', dJank: 'Longest frame', dView: 'View', four: 'THE FOUR' },
    es: { watch: 'MIRA', round: 'RONDA {n}', turn: 'TU TURNO', taps: '{n} TOQUES', tap1: '1 TOQUE', clear: 'RONDA {n} LISTA', close: '¡CASI!', time: '¡SE ACABÓ EL TIEMPO!',
      center: 'TOCA EL CENTRO', centerS: 'PARA EMPEZAR', fire: 'EN FUEGO', clutch: 'CLUTCH', dom: 'DOMINIO', chain: 'CADENA {n}', fin: 'NIVEL FINAL', record: 'NUEVO RÉCORD PERSONAL',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', sndOn: '🔊 SONIDO', sndOff: '🔇 SONIDO', diag: '⏱ PRUEBA DE TIEMPO', intro: '▶ INTRO', skip: 'SALTAR ›', unmute: '🔊',
      edition: 'EDICIÓN ARENA', dVer: 'Tiempo', ok: 'EXACTO', chk: 'REVISAR', dLit: 'Balón encendido (250 ms)', dStep: 'Balón a balón (375 ms)', dClear: 'Lista → siguiente (1.2 s)',
      dTurn: 'Reloj de turno (5.00 s)', dClock: 'Reloj THE FOUR (60.00 s)', dFps: 'Fluidez', dJank: 'Cuadro más largo', dView: 'Vista', four: 'THE FOUR' }
  };
  function lang() { try { return (window.FT && FT.lang && FT.lang() === 'es') ? 'es' : 'en'; } catch (e) { return 'en'; } }
  function T(k, v) { var s = W[lang()][k] || W.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ── build the layer's own elements ────────────────────────────── */
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (html != null) e.innerHTML = html; return e; }
  var bg = el('canvas', { id: 'afxBg', 'aria-hidden': 'true' }), fx = el('canvas', { id: 'afxFx', 'aria-hidden': 'true' });
  document.body.insertBefore(bg, document.body.firstChild); document.body.appendChild(fx);
  var jumbo = el('div', { id: 'afxJumbo', 'aria-hidden': 'true' },
    '<div class="afx-jl" id="afxJStatus"><div id="afxJBig">THE FORTRESS</div><div id="afxJSmall"></div></div>' +
    '<div class="afx-jl" id="afxJVid"><video id="afxSwish" muted playsinline webkit-playsinline preload="auto" src="arena/swish.mp4"></video>' +
    '<img id="afxSwishStill" src="arena/swish-still.jpg" alt="" style="display:none"><div id="afxJCap"></div></div>');
  document.body.appendChild(jumbo);
  var mile = el('div', { id: 'afxMile', 'aria-hidden': 'true' }, '<div id="afxMileWord"></div><div id="afxMileSub"></div>');
  document.body.appendChild(mile);
  var intro = el('div', { id: 'afxIntro' }, '<video id="afxIntroV" playsinline webkit-playsinline muted preload="none" poster="arena/arena-poster.jpg"></video><button id="afxUnmute" type="button"></button><button id="afxSkip" type="button"></button>');
  document.body.appendChild(intro);
  // setup screen: edition line + the chips
  var title = document.querySelector('.fx-title');
  if (title) title.parentNode.insertBefore(el('div', { 'class': 'afx-edition', id: 'afxEdition' }), title.nextSibling);
  var start = $('startFullGameBtn');
  var chips = el('div', { 'class': 'afx-chips', id: 'afxChips' },
    '<button type="button" class="afx-chip" id="afxArena"></button><button type="button" class="afx-chip" id="afxClassic"></button>' +
    '<button type="button" class="afx-chip" id="afxSound"></button><button type="button" class="afx-chip" id="afxDiag"></button>' +
    '<button type="button" class="afx-chip" id="afxIntroBtn"></button>');
  if (start) start.parentNode.insertBefore(chips, start);
  var hdr = document.querySelector('.play-header');
  if (hdr) hdr.appendChild(el('button', { type: 'button', id: 'afxHeaderSound', 'aria-label': 'Arena sound' }));
  // final card: the big level, the ribbon, the timing check
  var cc = $('challengeComplete');
  if (cc) {
    cc.insertBefore(el('div', { 'class': 'afx-final', id: 'afxFinal' }, '<div class="afx-final-label" id="afxFinLabel"></div><div class="afx-final-num" id="afxFinNum">0</div><div class="afx-ribbon" id="afxRibbon"></div>'), cc.firstChild);
    cc.appendChild(el('div', { 'class': 'afx-diag', id: 'afxDiagFinal' }));
  }
  var wn = $('warmNext');
  if (wn) wn.appendChild(el('div', { 'class': 'afx-diag', id: 'afxDiagWarm' }));

  function paint() {
    document.body.classList.toggle('afx-arena', arenaOn);
    document.documentElement.classList.toggle('afx-arena-html', arenaOn);
    document.body.classList.toggle('afx-still', still);
    document.body.classList.toggle('afx-diag-on', diagOn);
    $('afxArena').textContent = T('arena') + (arenaOn ? ' ✓' : ''); $('afxArena').classList.toggle('on', arenaOn);
    $('afxClassic').textContent = T('classic') + (!arenaOn ? ' ✓' : ''); $('afxClassic').classList.toggle('on', !arenaOn);
    $('afxSound').textContent = (soundOn ? T('sndOn') + ' ON' : T('sndOff') + ' OFF'); $('afxSound').classList.toggle('on', soundOn);
    $('afxSound').style.display = arenaOn ? '' : 'none';
    $('afxDiag').textContent = T('diag') + (diagOn ? ' ✓' : ''); $('afxDiag').classList.toggle('on', diagOn);
    $('afxIntroBtn').textContent = T('intro'); $('afxIntroBtn').style.display = arenaOn ? '' : 'none';
    var hs = $('afxHeaderSound'); if (hs) hs.textContent = soundOn ? '🔊' : '🔇';
    var ed = $('afxEdition'); if (ed) ed.textContent = T('edition');
    $('afxSkip').textContent = T('skip'); $('afxUnmute').textContent = T('unmute');
  }

  /* ═══════════════════ SOUND (arena extras only) ═══════════════════
     The game's own sounds are untouched. This adds the music, the
     crowd, the swish, the buzzer and the two stings — and only when the
     player turns ARENA SOUND on. */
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
      swish: function () { if (!ok()) return; var t = ctx.currentTime, f = nz('bandpass', 1800, 0.9, 0.55, 0.22, t, 0.12); f.frequency.exponentialRampToValueAtTime(5200, t + 0.45); },
      crowd: function (a) { if (!ok()) return; var t = ctx.currentTime; nz('bandpass', 900, 0.6, 1.4 + a, 0.10 * a + 0.04, t, 0.18); nz('bandpass', 1900, 0.8, 1.2 + a, 0.06 * a + 0.02, t + 0.05, 0.22);
        for (var i = 0; i < 4 + a * 6; i++) osc('triangle', 600 + FXR() * 900, 0, 0.09, 0.012, t + FXR() * 0.8); },
      buzzer: function () { if (!ok()) return; var t = ctx.currentTime; osc('square', 220, 0, 1.1, 0.10, t); osc('square', 233, 0, 1.1, 0.08, t); },
      sting: function (k) { if (!ok() || !bufs[k]) return; var s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.9; s.buffer = bufs[k]; s.connect(g); g.connect(out); s.start(); }
    };
  })();
  var MUSIC = (function () {   // 120 BPM (the game's own pulse), A minor (the promo's key)
    var timer = null, next = 0, step = 0, cur = 'off', bus = null, filt = null, lvl = {}, SPB = 0.125;
    var prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], roots = [45, 41, 36, 43], arp = [0, 1, 2, 1, 2, 0, 1, 2];
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function pad(f, t, d, v) { var c = AUD.ctx(); [0.997, 1.003].forEach(function (k) { var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f * k; lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.6); g.gain.setValueAtTime(v, t + d - 0.8); g.gain.linearRampToValueAtTime(0, t + d); o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05); }); }
    function sched() { var c = AUD.ctx(); if (!c) return;
      while (next < c.currentTime + 0.15) { var bar = Math.floor(step / 16) % 8, ch = prog[bar >> 1], rt = roots[bar >> 1], s = step % 16;
        if (lvl.pad && s === 0 && bar % 2 === 0) ch.forEach(function (m) { pad(mtof(m), next, 3.9, 0.035 * lvl.pad); });
        if (lvl.bass && s % 2 === 0) AUD.osc('triangle', mtof(rt), 0, 0.22, (s % 8 === 0 ? 0.16 : 0.09) * lvl.bass, next, bus);
        if (lvl.drums) { if (s % 4 === 0) AUD.osc('sine', 120, 45, 0.3, 0.42 * lvl.drums, next, bus); if (s === 4 || s === 12) AUD.nz('highpass', 1600, 0.7, 0.14, 0.16 * lvl.drums, next, 0.002, bus); if (s % 2 === 0) AUD.nz('highpass', 7000, 0.7, 0.04, 0.05 * lvl.drums, next, 0.001, bus); }
        if (lvl.pluck && s % 2 === 0) AUD.osc('square', mtof(ch[arp[(s / 2) % 8]] + 12), 0, 0.14, 0.022 * lvl.pluck, next, bus);
        next += SPB; step++; } }
    function state(s) { cur = s; if (!AUD.ok()) { stop(); return; } var c = AUD.ctx();
      if (!bus) { bus = c.createGain(); bus.gain.value = 0.5; filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2400; bus.connect(filt); filt.connect(AUD.out()); }
      lvl = { watch: { pad: 1, bass: 0.8 }, turn: { pad: 0.9 }, hype: { pad: 1, bass: 1, drums: 0.6, pluck: 0.8 }, ready: { pad: 1, bass: 1, drums: 1, pluck: 1 } }[s] || {};
      filt.frequency.setTargetAtTime(s === 'turn' ? 700 : 2400, c.currentTime, 0.2);
      if (s === 'off') { stop(); return; }
      if (!timer) { next = c.currentTime + 0.06; step = 0; timer = setInterval(sched, 40); } }
    function tension(p) { if (filt && cur === 'turn' && AUD.ctx()) filt.frequency.setTargetAtTime(700 + 2600 * p, AUD.ctx().currentTime, 0.05); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    return { state: state, stop: stop, tension: tension, get cur() { return cur; } };
  })();
  document.addEventListener('touchstart', function () { AUD.unlock(); }, { capture: true, passive: true });
  document.addEventListener('mousedown', function () { AUD.unlock(); }, { capture: true, passive: true });

  /* ═══════════════════ PICTURE ═══════════════════ */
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

  /* ═══════════════════ TIMING CHECK (measures the real game) ═══════════════════ */
  var DIAG = {
    log: [], frames: 0, since: performance.now(), worst: 0, lastF: 0,
    mark: function (ev, d) { if (this.log.length < 6000) this.log.push({ t: performance.now(), ev: ev, d: d }); },
    frame: function (now) { this.frames++; if (this.lastF) this.worst = Math.max(this.worst, now - this.lastF); this.lastF = now; },
    reset: function () { this.log = []; this.frames = 0; this.since = performance.now(); this.worst = 0; this.lastF = 0; },
    rows: function () {
      function med(a) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[b.length >> 1]; }
      var lit = [], step = [], clr = [], turns = [], on = {}, prev = null, lastClear = null, go = null, end = null, turnOn = null;
      this.log.forEach(function (e) {
        if (e.ev === 'round') prev = null;
        if (e.ev === 'lit') { on[e.d] = e.t; if (prev !== null) step.push(e.t - prev); prev = e.t; if (lastClear !== null) { clr.push(e.t - lastClear); lastClear = null; } }
        if (e.ev === 'unlit' && on[e.d] != null) { lit.push(e.t - on[e.d]); on[e.d] = null; }
        if (e.ev === 'clear') lastClear = e.t;
        if (e.ev === 'miss') lastClear = null;
        if (e.ev === 'turnOn') turnOn = e.t;
        if (e.ev === 'timeout' && turnOn !== null) turns.push(e.t - turnOn);
        if (e.ev === 'go') go = e.t; if (e.ev === 'stationEnd') end = e.t;
      });
      var out = [], good = true;
      function add(k, v, target, tol, unit) { if (v == null) return; var ok = Math.abs(v - target) <= tol; good = good && ok; out.push([T(k), (unit === 's' ? (v / 1000).toFixed(2) + ' s' : Math.round(v) + ' ms') + (ok ? ' ✓' : ' ⚠')]); }
      add('dLit', med(lit), 250, 15); add('dStep', med(step), 375, 15); add('dClear', med(clr), 1200, 30);
      if (turns.length) add('dTurn', med(turns), 5000, 40, 's');
      if (warm && go !== null && end !== null) add('dClock', end - go, 60000, 80, 's');
      var secs = (performance.now() - this.since) / 1000;
      out.push([T('dFps'), Math.round(this.frames / Math.max(1, secs)) + ' fps'], [T('dJank'), Math.round(this.worst) + ' ms'], [T('dView'), arenaOn ? 'CINEMATIC' : 'CLASSIC']);
      out.unshift([T('dVer'), good ? T('ok') : T('chk')]);
      return out;
    },
    render: function (id) { var box = $(id); if (!box) return; box.innerHTML = this.rows().map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''); }
  };
  window.__AFX_DIAG = DIAG;   // read-only window for the automated tests

  /* ═══════════════════ JUMBOTRON ═══════════════════ */
  function jb(big, small) { $('afxJBig').textContent = big; $('afxJSmall').textContent = small || ''; }
  var vidOK = true; $('afxSwish').addEventListener('error', function () { vidOK = false; });
  var vidTimer = null;
  function swish(cap) {
    if (!arenaOn) return;
    var v = $('afxSwish'), s = $('afxSwishStill'), box = $('afxJVid'), useV = vidOK && !still && !saveData;
    $('afxJCap').textContent = cap; box.classList.add('on'); v.style.display = useV ? '' : 'none'; s.style.display = useV ? 'none' : '';
    if (useV) { try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () { v.style.display = 'none'; s.style.display = ''; }); } catch (e) {} }
    clearTimeout(vidTimer);
    // gone before the next chain can light: the clip is 1.15 s, the game's gap is 1.2 s
    vidTimer = setTimeout(function () { box.classList.remove('on'); try { v.pause(); } catch (e) {} }, 1100);
  }
  function layout() {
    var hdrB = hdr ? hdr.getBoundingClientRect().bottom : 60, wb = $('warmBar');
    if (wb && document.body.classList.contains('warm')) hdrB = Math.max(hdrB, wb.getBoundingClientRect().bottom);
    var cs = $('courtSlot'), courtTop = cs ? cs.getBoundingClientRect().top : hdrB + 140;
    var tm = $('timerWrap'); if (tm) courtTop = Math.min(courtTop, tm.getBoundingClientRect().top);
    var avail = courtTop - hdrB - 14, hgt = Math.min(128, avail), compact = hgt < 72;
    if (compact) hgt = Math.min(avail, 46);
    jumbo.style.top = (hdrB + 7) + 'px'; jumbo.style.height = Math.max(0, hgt) + 'px';
    jumbo.style.visibility = hgt < 32 ? 'hidden' : 'visible'; jumbo.classList.toggle('compact', compact);
    mile.style.top = (hdrB + 4) + 'px'; mile.style.height = Math.max(110, hgt + 20) + 'px';
    BG.resize();
  }
  addEventListener('resize', function () { setTimeout(layout, 60); });

  /* ═══════════════════ FOLLOW THE GAME ═══════════════════ */
  var balls = [0, 1, 2, 3, 4].map(function (i) { return $('conga' + i); });
  var prog = $('repiteloProgress'), streak = $('streak'), timerWrap = $('timerWrap'), ind = $('repiteloIndicator');
  var S = { round: 0, len: 0, clearedLen: 0, miles: {}, bestAtStart: 0, roundMissed: false, playing: false };
  var MILES = { 5: ['fire', [255, 110, 20, 0.55]], 8: ['clutch', [255, 194, 51, 0.6]], 10: ['dom', [255, 240, 200, 0.6]] };
  function readBest() { return parseInt(LS.get('rct-mobile-handle-rep-best', '0'), 10) || 0; }
  function num(id) { var e = $(id); return e ? (parseInt(e.textContent, 10) || 0) : 0; }
  function pop(id) { var e = $(id); if (!e || still || !arenaOn) return; e.classList.remove('afx-pop'); void e.offsetWidth; e.classList.add('afx-pop'); }

  function onRound(len) {
    S.len = len; S.round = num('streak') || len; S.roundMissed = false; S.clearedLen = -1;
    if (len === 1) {                     // a new attempt: chain of one (the game always opens at level 1)
      S.miles = {}; S.bestAtStart = readBest(); BG.o.tint = null; BG.target.crowd = 0.55; BG.target.beams = 0.85;
      DIAG.mark('attempt');
    }
    DIAG.mark('round', len);
    if (!arenaOn) return;
    jb(T('watch'), T('round', { n: S.round })); MUSIC.state('watch'); BG.slow(true);
  }
  function onLit(i, on) {
    if (on) {
      var reveal = !!(prog && prog.querySelector('.rep-dot.wrong'));
      if (!reveal) DIAG.mark('lit', i);
    } else DIAG.mark('unlit', i);
  }
  function onTurn(on) {
    if (on) { DIAG.mark('turnOn'); if (!arenaOn) return; BG.slow(false); jb(T('turn'), S.len === 1 ? T('tap1') : T('taps', { n: S.len })); MUSIC.state('turn'); turnTension(); }
    else DIAG.mark('turnOff');
  }
  var tensionRAF = null;
  function turnTension() { cancelAnimationFrame(tensionRAF); var t0 = performance.now();
    (function k() { if (!timerWrap.classList.contains('active')) return; MUSIC.tension(Math.min(1, (performance.now() - t0) / 5000)); tensionRAF = requestAnimationFrame(k); })(); }
  function onDots() {
    if (!prog) return;
    var dots = prog.querySelectorAll('.rep-dot'), n = dots.length, ok = prog.querySelectorAll('.rep-dot.correct').length, bad = prog.querySelectorAll('.rep-dot.wrong').length;
    if (bad && !S.roundMissed) { S.roundMissed = true; onMiss(); return; }
    if (n && ok === n && S.clearedLen !== S.round) { S.clearedLen = S.round; onClear(S.round); }
  }
  function onClear(level) {
    DIAG.mark('clear', level);
    if (!arenaOn) return;
    var m = MILES[level] && !S.miles[level] ? MILES[level] : null;
    if (m) S.miles[level] = 1;
    swish(m ? '' : T('clear', { n: level }));
    AUD.swish(); setTimeout(function () { AUD.crowd(m ? 1 : Math.min(1, level / 8)); }, 120);
    BG.target.crowd = Math.min(1, 0.55 + level * 0.05); BG.pulse(0.8);
    FX.burst(innerWidth / 2, innerHeight * 0.18, level >= 3 ? 40 : 18, ['#FFC233', '#FFE27A', '#FF7A1A', '#fff4d0'], 300, 'conf');
    pop('scoreVal');
    if (m) {
      $('afxMileWord').textContent = T(m[0]); $('afxMileSub').textContent = T('chain', { n: level });
      mile.classList.remove('show'); void mile.offsetWidth; mile.classList.add('show'); setTimeout(function () { mile.classList.remove('show'); }, 1120);
      BG.o.tint = m[1]; BG.target.beams = 1.2; BG.target.crowd = 1;
      FX.burst(innerWidth * 0.15, innerHeight * 0.12, 30, ['#FF7A1A', '#FFC233', '#FFE27A'], 220, 'ember');
      FX.burst(innerWidth * 0.85, innerHeight * 0.12, 30, ['#FF7A1A', '#FFC233', '#FFE27A'], 220, 'ember');
      FX.burst(innerWidth / 2, innerHeight * 0.18, 70, ['#FFC233', '#FFE27A', '#FF7A1A', '#ffffff'], 380, 'conf');
      AUD.sting('milestone');
    } else MUSIC.state('hype');
  }
  function onMiss() { DIAG.mark('miss'); if (!arenaOn) return; jb(T('close'), ''); BG.target.crowd = 0.35; BG.o.tint = null; MUSIC.state('watch'); }
  function onIndicator() {
    var txt = ind ? ind.textContent : '';
    var tOut = '', tCen = ''; try { tOut = FT.t('outOfTime'); tCen = FT.t('tapCenter'); } catch (e) {}
    if (tOut && txt === tOut) { DIAG.mark('timeout'); if (arenaOn) { jb(T('time'), ''); BG.target.crowd = 0.35; } }
    else if (tCen && txt === tCen && arenaOn) { jb(T('center'), T('centerS')); MUSIC.state('ready'); }
  }
  function onCountdown(showing) {
    if (!showing) { DIAG.mark('go'); return; }
    DIAG.reset(); DIAG.mark('countdown');
    if (!arenaOn) return; BG.pulse(0.6); MUSIC.state('ready'); jb('THE FORTRESS', warm ? T('four') : '');
  }
  function onFinal() {
    var lvl = 0; try { lvl = parseInt(($('challengeStats').textContent.match(/\d+/) || ['0'])[0], 10) || 0; } catch (e) {}
    DIAG.mark('final', lvl);
    if (diagOn) DIAG.render('afxDiagFinal');
    if (!arenaOn) return;
    MUSIC.state('off'); BG.slow(false);
    var record = lvl > 0 && lvl > S.bestAtStart;
    $('afxFinLabel').textContent = T('fin'); $('afxRibbon').textContent = T('record'); $('afxRibbon').classList.toggle('show', record);
    var n = $('afxFinNum');
    if (lvl > 0) AUD.sting('victory');
    if (still || lvl === 0) { n.textContent = lvl; return; }
    var t0 = performance.now();
    (function up() { var p = Math.min(1, (performance.now() - t0) / 900); n.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(up); else { AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.3, 90, ['#FFC233', '#FFE27A', '#FF7A1A', '#ffffff'], 420, 'conf'); } })();
  }
  function onStationEnd() {
    DIAG.mark('stationEnd');
    if (diagOn) DIAG.render('afxDiagWarm');
    if (!arenaOn) return;
    MUSIC.state('off'); AUD.buzzer(); BG.o.tint = null;
    setTimeout(function () { pop('wnScore'); AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.35, 80, ['#FFC233', '#FFE27A', '#FF7A1A', '#ffffff'], 400, 'conf'); }, 400);
  }
  function onPlayScreen() {
    var ps = $('playScreen'), playing = ps && !ps.classList.contains('hidden');
    document.body.classList.toggle('afx-playing', !!playing);
    if (playing) setTimeout(layout, 30); else { MUSIC.state('off'); BG.slow(false); }
  }

  // the observers: they fire after the game has done its work, never inside it
  function watchClass(node, fn) { if (!node) return; var was = node.className; new MutationObserver(function () { var now = node.className; if (now !== was) { var old = was; was = now; fn(now, old); } }).observe(node, { attributes: true, attributeFilter: ['class'] }); }
  function has(c, k) { return (' ' + c + ' ').indexOf(' ' + k + ' ') >= 0; }
  balls.forEach(function (b, i) { watchClass(b, function (now, old) { var a = has(now, 'lit'), z = has(old, 'lit'); if (a !== z) onLit(i, a); }); });
  if (prog) {
    new MutationObserver(function (ms) {
      var rebuilt = ms.some(function (m) { return m.type === 'childList' && m.addedNodes.length; });
      if (rebuilt) { var n = prog.querySelectorAll('.rep-dot').length; if (n) onRound(n); }
      if (ms.some(function (m) { return m.type === 'attributes'; })) onDots();
    }).observe(prog, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  watchClass(timerWrap, function (now, old) { var a = has(now, 'active'), z = has(old, 'active'); if (a !== z) onTurn(a); });
  watchClass($('countdownOverlay'), function (now, old) { var a = has(now, 'show'), z = has(old, 'show'); if (a !== z) onCountdown(a); });
  watchClass(cc, function (now, old) { if (has(now, 'show') && !has(old, 'show')) onFinal(); });
  watchClass(wn, function (now, old) { if (has(now, 'show') && !has(old, 'show')) onStationEnd(); });
  watchClass($('playScreen'), onPlayScreen);
  if (ind) new MutationObserver(onIndicator).observe(ind, { childList: true, characterData: true, subtree: true });
  var strobe = $('fsStrobe');
  if (strobe) new MutationObserver(function () { if (arenaOn && parseFloat(strobe.style.opacity) > 0.2) BG.pulse(1); }).observe(strobe, { attributes: true, attributeFilter: ['style'] });

  /* ═══════════════════ THE OPENING FILM ═══════════════════ */
  function playIntro(withSound) {
    if (!arenaOn || still || saveData) return;
    var v = $('afxIntroV'), done = false;
    try { sessionStorage.setItem(KEY.seen, '1'); } catch (e) {}
    if (!v.src) v.src = 'arena/arena-intro.mp4';
    intro.classList.add('show'); v.muted = !withSound; v.currentTime = 0;
    var lastT = -1, lastMove = performance.now(), began = performance.now();
    function finish() { if (done) return; done = true; clearInterval(dog); try { v.pause(); } catch (e) {} intro.classList.remove('show'); }
    var dog = setInterval(function () { if (v.currentTime !== lastT) { lastT = v.currentTime; lastMove = performance.now(); }
      if (performance.now() - lastMove > 2500 || performance.now() - began > 10000) finish(); }, 250);   // never holds anyone up
    v.onended = finish; v.onerror = finish;
    var p = v.play(); if (p && p.catch) p.catch(finish);
    $('afxSkip').onclick = finish;
    $('afxUnmute').style.display = withSound ? 'none' : '';
    $('afxUnmute').onclick = function () { v.muted = false; $('afxUnmute').style.display = 'none'; };
  }

  /* ═══════════════════ BUTTONS ═══════════════════ */
  $('afxArena').onclick = function () { arenaOn = true; LS.set(KEY.view, 'arena'); paint(); layout(); };
  $('afxClassic').onclick = function () { arenaOn = false; LS.set(KEY.view, 'classic'); MUSIC.state('off'); FX.clear(); paint(); };
  function toggleSound() { soundOn = !soundOn; LS.set(KEY.sound, soundOn ? '1' : '0'); AUD.unlock(); AUD.master(soundOn); if (!soundOn) MUSIC.state('off'); paint(); }
  $('afxSound').onclick = toggleSound;
  var hs = $('afxHeaderSound'); if (hs) hs.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleSound(); };
  $('afxDiag').onclick = function () { diagOn = !diagOn; LS.set(KEY.diag, diagOn ? '1' : '0'); paint(); };
  $('afxIntroBtn').onclick = function () { AUD.unlock(); playIntro(soundOn); };
  ['ftEN', 'ftES'].forEach(function (id) { var b = $(id); if (b) b.addEventListener('click', function () { setTimeout(paint, 0); }); });

  /* A PAGE BROUGHT BACK BY THE BACK GESTURE STARTS OVER. Safari can restore
     this page exactly as it was left (mid-countdown, mid-game) from its
     memory. Outside THE FOUR the game must always open on its start
     screen, so a restored page reloads itself: a fresh start screen, and
     nothing about the game itself is touched. THE FOUR keeps its own
     station behaviour. */
  window.addEventListener('pageshow', function (e) {
    var inFour = false; try { inFour = sessionStorage.getItem('cg-warm-active') === '1'; } catch (x) {}
    if (e.persisted && !warm && !inFour) location.reload();
  });

  paint(); BG.start(); layout(); onPlayScreen();
  var seen = false; try { seen = sessionStorage.getItem(KEY.seen) === '1'; } catch (e) {}
  if (arenaOn && !warm && !seen) playIntro(false);
})();

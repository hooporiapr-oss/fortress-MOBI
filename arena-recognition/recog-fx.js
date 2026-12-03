/* ═══════════════════════════════════════════════════════════════════
   THE RECOGNITION — ARENA EDITION · THE FILM ROOM (cinematic layer)
   Gostar Cinematic Standard v1 (same architecture as The Fortress and The Recall)

   THE ONE RULE: this file WATCHES the game and never touches it. It reads
   what The Recognition already puts on screen — THE TAPE (the original
   play, one spot per beat), THE ECHO (the play again with one spot moved),
   the find step, correct and wrong calls, the find timer, the countdown,
   the end card and THE FOUR station card — and dresses it. It calls no
   game function, sets no game variable, adds no game timer and sends
   nothing anywhere.

   IT NEVER KNOWS WHICH SPOT MOVED until the player has answered: it only
   sees what the game shows, and during THE ECHO and CALL THE SWITCH every
   spot looks the same. The SCOUTED! telestrator is drawn only after a
   correct call, from the game's own reveal, and is gone before the next
   tape rolls.

   CLASSIC (one tap on the start screen) is the game exactly as it was.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('playCourt') || window.RITNOME_INST) return;

  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  /* One choice for the whole platform: the same keys The Fortress and The Recall use. */
  var KEY = { view: 'hooporia-arena-view', sound: 'hooporia-arena-sound', diag: 'hooporia-arena-diag', seen: 'hooporia-recognition-intro-seen' };
  var compatible = !((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 1));
  var arenaOn = LS.get(KEY.view, compatible ? 'arena' : 'classic') !== 'classic';
  var soundOn = LS.get(KEY.sound, '0') === '1';
  var diagOn = LS.get(KEY.diag, '0') === '1';
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var warm = (function () { try { return sessionStorage.getItem('cg-warm-active') === '1' || /[?&]warm=1/.test(location.search); } catch (e) { return false; } })();
  var FXR = (function () { var x = (Date.now() ^ 0x2C1B3C6D) >>> 0 || 7; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; })();
  var BEAT = 600, TURN = 6000, NEXT = 2600;   // the game's own 100 BPM beat, its 10-beat find timer, and correct call → next tape (read-only figures)

  var W = {
    en: { tape: 'THE TAPE', echo: 'THE ECHO', beat: 'BEAT {k} OF {n}', watch: 'WATCH IT', spot: 'SPOT THE SWITCH', rewind: 'REWIND',
      call: 'CALL THE SWITCH', spots: '{n} SPOTS', scouted: 'SCOUTED!', switchAt: 'THE SWITCH · SPOT {k}', miss: 'MISSED IT', time: 'SHOT CLOCK VIOLATION',
      ready: 'GET READY', se: 'SHARP EYE', es: 'ELITE SCOUT', iq: 'BASKETBALL IQ', lvl: 'LEVEL {n}', fin: 'SCOUTING REPORT · FINAL LEVEL', record: 'NEW PERSONAL RECORD',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SOUND', diag: '⏱ TIMING CHECK', intro: '▶ INTRO', skip: 'SKIP ›', edition: 'ARENA EDITION', freeze: 'FREEZE FRAME',
      dVer: 'Timing', ok: 'EXACT', chk: 'CHECK', dBeat: 'Beat (0.60 s)', dTurn: 'Find clock (6.00 s)', dNext: 'Call → next tape (2.6 s)', dClock: 'THE FOUR clock (60.00 s)',
      dFps: 'Smoothness', dJank: 'Longest frame', dView: 'View', four: 'THE FOUR' },
    es: { tape: 'THE TAPE', echo: 'THE ECHO', beat: 'PULSO {k} DE {n}', watch: 'OBSÉRVALA', spot: 'BUSCA EL CAMBIO', rewind: 'REWIND',
      call: 'CALL THE SWITCH', spots: '{n} PUNTOS', scouted: 'SCOUTED!', switchAt: 'EL CAMBIO · PUNTO {k}', miss: 'SE ESCAPÓ', time: 'VIOLACIÓN DE TIEMPO',
      ready: 'PREPÁRATE', se: 'SHARP EYE', es: 'ELITE SCOUT', iq: 'BASKETBALL IQ', lvl: 'NIVEL {n}', fin: 'SCOUTING REPORT · NIVEL FINAL', record: 'NUEVO RÉCORD PERSONAL',
      arena: '🎬 CINEMATIC', classic: 'CLASSIC', snd: 'SONIDO', diag: '⏱ PRUEBA DE TIEMPO', intro: '▶ INTRO', skip: 'SALTAR ›', edition: 'EDICIÓN ARENA', freeze: 'FREEZE FRAME',
      dVer: 'Tiempo', ok: 'EXACTO', chk: 'REVISAR', dBeat: 'Pulso (0.60 s)', dTurn: 'Reloj de búsqueda (6.00 s)', dNext: 'Acierto → siguiente (2.6 s)', dClock: 'Reloj THE FOUR (60.00 s)',
      dFps: 'Fluidez', dJank: 'Cuadro más largo', dView: 'Vista', four: 'THE FOUR' }
  };
  function lang() { var en = $('langEN'); return en && en.classList.contains('active') ? 'en' : 'es'; }
  function T(k, v) { var s = W[lang()][k] || W.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ── the layer's own elements ── */
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var a in attrs) e.setAttribute(a, attrs[a]); if (html != null) e.innerHTML = html; return e; }
  var bg = el('canvas', { id: 'afxBg', 'aria-hidden': 'true' }), fx = el('canvas', { id: 'afxFx', 'aria-hidden': 'true' });
  document.body.insertBefore(bg, document.body.firstChild); document.body.appendChild(fx);
  var jumbo = el('div', { id: 'afxJumbo', 'aria-hidden': 'true' },
    '<div id="afxRec"></div><div class="afx-jl" id="afxJStatus"><div id="afxJSmall"></div><div id="afxJBig">THE RECOGNITION</div><div id="afxStrip"></div></div>');
  document.body.appendChild(jumbo);
  var SVGNS = 'http://www.w3.org/2000/svg';
  var tele = document.createElementNS(SVGNS, 'svg'); tele.setAttribute('id', 'afxTele'); tele.setAttribute('aria-hidden', 'true'); document.body.appendChild(tele);
  var freeze = el('div', { id: 'afxFreeze', 'aria-hidden': 'true' }, '<span></span>'); document.body.appendChild(freeze);
  var stamp = el('div', { id: 'afxStamp', 'aria-hidden': 'true' }); document.body.appendChild(stamp);
  var mile = el('div', { id: 'afxMile', 'aria-hidden': 'true' }, '<div id="afxMileWord"></div><div id="afxMileSub"></div>');
  document.body.appendChild(mile);
  var intro = el('div', { id: 'afxIntro' }, '<video id="afxIntroV" playsinline webkit-playsinline muted preload="none" poster="arena-recognition/recog-poster.jpg"></video><button id="afxUnmute" type="button">🔊</button><button id="afxSkip" type="button"></button>');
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
    document.body.classList.toggle('afx-recog', arenaOn);
    document.documentElement.classList.toggle('afx-recog-html', arenaOn);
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
    freeze.firstChild.textContent = T('freeze');
    manualColors();
    layout();
  }

  /* El Manual names the colours of the tape and the echo. In Cinematic they are
     cyan and violet, so the two lines say so; Classic gets its own words back. */
  var SWAP = [['(gold)', '(cyan)'], ['(dorado)', '(cian)'], ['(lime)', '(violet)'], ['(verde)', '(violeta)']];
  function manualColors() {
    ['step1', 'step2'].forEach(function (id) { var e = $(id); if (!e) return; var h = e.innerHTML;
      SWAP.forEach(function (p) { h = arenaOn ? h.split(p[0]).join(p[1]) : h.split(p[1]).join(p[0]); }); if (h !== e.innerHTML) e.innerHTML = h; });
  }

  /* ═══════════ SOUND (film-room extras only; the game's own sounds untouched) ═══════════ */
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
      projector: function () { if (!ok()) return; var t = ctx.currentTime; nz('highpass', 3200, 0.9, 0.035, 0.10, t, 0.001); osc('square', 1900, 0, 0.02, 0.012, t + 0.004); },
      echoTick: function () { if (!ok()) return; var t = ctx.currentTime; nz('bandpass', 5200, 3, 0.18, 0.05, t, 0.02); osc('sine', 1320, 990, 0.16, 0.025, t); },
      rewind: function () { if (!ok()) return; var t = ctx.currentTime, f = nz('bandpass', 600, 2.5, 0.5, 0.08, t, 0.05); f.frequency.exponentialRampToValueAtTime(4200, t + 0.45); osc('sawtooth', 220, 880, 0.42, 0.012, t); },
      chalk: function () { if (!ok()) return; var t = ctx.currentTime, f = nz('bandpass', 2600, 2.2, 0.55, 0.07, t, 0.04); f.frequency.linearRampToValueAtTime(3800, t + 0.5); },
      crowd: function (a) { if (!ok()) return; var t = ctx.currentTime; nz('bandpass', 900, 0.6, 1.3 + a, 0.10 * a + 0.04, t, 0.18); nz('bandpass', 1900, 0.8, 1.1 + a, 0.06 * a + 0.02, t + 0.05, 0.22);
        for (var i = 0; i < 4 + a * 6; i++) osc('triangle', 600 + FXR() * 900, 0, 0.09, 0.012, t + FXR() * 0.8); },
      buzzer: function () { if (!ok()) return; var t = ctx.currentTime; osc('square', 220, 0, 1.0, 0.10, t); osc('square', 233, 0, 1.0, 0.08, t); },
      sting: function (k) { if (!ok() || !bufs[k]) return; var s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.9; s.buffer = bufs[k]; s.connect(g); g.connect(out); s.start(); }
    };
  })();
  /* Original score at the game's own 100 BPM, in F-sharp minor — cooler and more
     investigative than The Fortress (A minor, 120) and The Recall (D minor). */
  var MUSIC = (function () {
    var timer = null, next = 0, step = 0, cur = 'off', bus = null, filt = null, lvl = {}, SPB = 60 / 100 / 4;
    var prog = [[66, 69, 73], [62, 66, 69], [64, 68, 71], [61, 64, 68]], roots = [42, 38, 40, 37], arp = [0, 2, 1, 2, 0, 1, 2, 1];
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function pad(f, t, d, v) { var c = AUD.ctx(); [0.995, 1.005].forEach(function (k) { var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f * k; lp.type = 'lowpass'; lp.frequency.value = 1400;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.9); g.gain.setValueAtTime(v, t + d - 0.9); g.gain.linearRampToValueAtTime(0, t + d); o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05); }); }
    function sched() { var c = AUD.ctx(); if (!c) return;
      while (next < c.currentTime + 0.15) { var bar = Math.floor(step / 16) % 8, ch = prog[bar >> 1], rt = roots[bar >> 1], s = step % 16;
        if (lvl.pad && s === 0 && bar % 2 === 0) ch.forEach(function (m) { pad(mtof(m), next, 4.6, 0.04 * lvl.pad); });
        if (lvl.bass && (s === 0 || s === 7 || s === 11)) AUD.osc('sine', mtof(rt), 0, 0.34, (s === 0 ? 0.2 : 0.12) * lvl.bass, next, bus);
        if (lvl.drums) { if (s === 0 || s === 11) AUD.osc('sine', 100, 40, 0.3, 0.38 * lvl.drums, next, bus); if (s === 8) AUD.nz('bandpass', 1800, 1.2, 0.12, 0.12 * lvl.drums, next, 0.002, bus); if (s % 4 === 2) AUD.nz('highpass', 8000, 0.7, 0.03, 0.04 * lvl.drums, next, 0.001, bus); }
        if (lvl.pluck && s % 2 === 0) AUD.osc('sine', mtof(ch[arp[(s >> 1) % 8]] + 24), 0, 0.12, 0.016 * lvl.pluck, next, bus);
        next += SPB; step++; } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function state(s) { cur = s; if (!AUD.ok()) { stop(); return; } var c = AUD.ctx();
      if (!bus) { bus = c.createGain(); bus.gain.value = 0.5; filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2600; bus.connect(filt); filt.connect(AUD.out()); }
      lvl = { tape: { pad: 1, bass: 0.7 }, echo: { pad: 0.8 }, find: { pad: 0.9, pluck: 0.5 }, hype: { pad: 1, bass: 1, drums: 0.7, pluck: 1 }, ready: { pad: 1, bass: 1, drums: 1 } }[s] || {};
      if (s === 'off') { stop(); return; }
      filt.frequency.setTargetAtTime(s === 'find' ? 800 : s === 'echo' ? 1500 : 2600, c.currentTime, 0.2);
      if (!timer) { next = c.currentTime + 0.06; step = 0; timer = setInterval(sched, 40); } }
    function tension(p) { if (filt && cur === 'find' && AUD.ctx()) filt.frequency.setTargetAtTime(800 + 2600 * p, AUD.ctx().currentTime, 0.05); }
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
      var beats = [], turns = [], nexts = [], lastBeat = null, lastCall = null, turnOn = null, go = null, end = null;
      this.log.forEach(function (e) {
        if (e.ev === 'beat') { if (lastBeat !== null && e.d > 1) beats.push(e.t - lastBeat); lastBeat = e.t; if (e.d === 1 && lastCall !== null) { nexts.push(e.t - lastCall); lastCall = null; } }
        if (e.ev === 'scouted') lastCall = e.t;
        if (e.ev === 'miss') lastCall = null;
        if (e.ev === 'turnOn') turnOn = e.t;
        if (e.ev === 'timeout' && turnOn !== null) turns.push(e.t - turnOn);
        if (e.ev === 'go') go = e.t; if (e.ev === 'stationEnd') end = e.t;
      });
      var out = [], good = true;
      function add(label, txt, ok) { good = good && ok; out.push([label, txt + (ok ? ' ✓' : ' ⚠')]); }
      var b = med(beats); if (b !== null) add(T('dBeat'), (b / 1000).toFixed(3) + ' s', Math.abs(b - BEAT) <= 20);
      var tn = med(turns); if (tn !== null) add(T('dTurn'), (tn / 1000).toFixed(2) + ' s', Math.abs(tn - TURN) <= 40);
      var nx = med(nexts); if (nx !== null) add(T('dNext'), (nx / 1000).toFixed(2) + ' s', Math.abs(nx - NEXT) <= 60);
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
  var CONF = ['#22E5FF', '#8FF3FF', '#8B5CFF', '#B9A0FF', '#ffffff'];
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
  function rec(mode) { var r = $('afxRec'); r.className = mode ? 'on' + (mode === 'echo' ? ' echo' : '') : ''; r.textContent = mode === 'echo' ? 'ECHO' : mode ? 'TAPE' : ''; }
  function strip(n, k, echo) { var s = $('afxStrip'); s.className = echo ? 'echo' : ''; if (!n) { s.innerHTML = ''; return; }
    var h = ''; for (var i = 1; i <= n; i++) h += '<b class="' + (i < k ? 'done' : i === k ? 'on' : '') + '"></b>'; s.innerHTML = h; }
  var J = 0;
  function layout() {
    var root = document.documentElement;
    if (!arenaOn) { root.style.setProperty('--afx-j', '0px'); BG.resize(); return; }
    var nav = document.querySelector('.mini-nav'), top = nav ? nav.getBoundingClientRect().bottom : 50, wb = $('warmBar');
    if (wb && document.body.classList.contains('warm')) top = Math.max(top, wb.getBoundingClientRect().bottom);
    root.style.setProperty('--afx-j', '0px');
    var info = document.querySelector('.play-info') || $('playCourt'), bottom = info.getBoundingClientRect().bottom;
    var room = innerHeight - bottom - 18, hh = Math.min(112, room - 12);
    if (!document.body.classList.contains('afx-playing')) hh = Math.min(112, Math.max(hh, 0));
    J = hh >= 56 ? hh : 0;
    root.style.setProperty('--afx-j', (J ? J + 14 : 0) + 'px');
    jumbo.style.top = (top + 7) + 'px'; jumbo.style.height = J + 'px'; jumbo.style.visibility = J ? 'visible' : 'hidden';
    jumbo.classList.toggle('compact', J < 80);
    mile.style.top = (top + 2) + 'px'; mile.style.height = Math.max(100, J + 20) + 'px';
    BG.resize();
  }
  addEventListener('resize', function () { setTimeout(layout, 60); });

  /* ═══════════ FOLLOW THE GAME ═══════════ */
  var court = $('playCourt'), timerWrap = $('timerWrap'), msg = $('playMessage');
  var S = { phase: 'idle', n: 0, beat: 0, scouted: false, missed: false, miles: {}, bestAtStart: 0, clockRAF: null, teleT: [] };
  var MILES = { 6: ['se', [34, 229, 255, 0.5]], 8: ['es', [139, 92, 255, 0.55]], 10: ['iq', [200, 250, 255, 0.6]] };
  function readBest() { try { var r = JSON.parse(localStorage.getItem('hm-records-v1') || '{}'); return (r.recognition && r.recognition.best) || 0; } catch (e) { return 0; } }
  function pop(id) { var e = $(id); if (!e || still || !arenaOn) return; e.classList.remove('afx-pop'); void e.offsetWidth; e.classList.add('afx-pop'); }
  function q(cls) { return court ? court.querySelector('.play-cell.' + cls) : null; }
  function count(cls) { return court ? court.querySelectorAll('.play-cell.' + cls).length : 0; }
  function numOf(c) { return parseInt(((c && c.querySelector('.cell-num')) || {}).textContent, 10) || 0; }
  function setPhase(p) { S.phase = p; document.body.classList.toggle('afx-tape', p === 'tape'); document.body.classList.toggle('afx-echo', p === 'echo'); }
  function patternSize() { var n = parseInt((($('playLevel') || {}).textContent || ''), 10); return n > 0 ? n : 0; }

  function onCourt() {
    var lit = q('lit'), echo = q('echo-lit');
    if (lit && !count('correct') && !count('wrong') && !count('find-target')) {          // THE TAPE: one spot per beat
      var k = numOf(lit);
      if (k && k !== S.beat || S.phase !== 'tape') {
        if (k === 1) newTape();
        S.beat = k; DIAG.mark('beat', k);
        if (arenaOn) { jb(T('tape') + ' · ' + T('beat', { k: k, n: S.n }), T('watch')); strip(S.n, k, false); AUD.projector(); BG.pulse(0.25); }
      }
      return;
    }
    if (echo) {                                                                            // THE ECHO: the play again, in violet
      var e = numOf(echo);
      if (S.phase !== 'echo' || e !== S.beat) {
        if (S.phase !== 'echo') { setPhase('echo'); rec('echo'); if (arenaOn) MUSIC.state('echo'); }
        S.beat = e; DIAG.mark('echoBeat', e);
        if (arenaOn) { jb(T('echo') + ' · ' + T('beat', { k: e, n: S.n }), T('spot')); strip(S.n, e, true); AUD.echoTick(); }
      }
      return;
    }
    if (S.phase !== 'find' && S.phase !== 'done' && count('find-target') === S.n && S.n) { setPhase('find'); rec(''); strip(0); return; }   // CALL THE SWITCH (the clock starts with the game's timer)
    if (!S.scouted && q('correct')) { S.scouted = true; onScouted(); return; }
    if (!S.missed && q('wrong')) { S.missed = true; setPhase('done'); DIAG.mark('miss'); if (arenaOn) { jb('', T('miss')); BG.target.crowd = 0.3; MUSIC.state('tape'); } }
  }
  function newTape() {
    S.n = patternSize(); S.scouted = false; S.missed = false; clearTele();
    setPhase('tape'); rec('tape');
    if (S.n === 3) { S.miles = {}; S.bestAtStart = readBest(); BG.o.tint = null; BG.target.crowd = 0.5; BG.target.beams = 0.8; DIAG.mark('attempt'); }
    if (arenaOn) { MUSIC.state('tape'); BG.slow(true); }
  }
  function onScouted() {
    var level = S.n; setPhase('done'); DIAG.mark('scouted', level);
    if (!arenaOn) return;
    var m = MILES[level] && !S.miles[level] ? MILES[level] : null; if (m) S.miles[level] = 1;
    var cor = q('correct'), k = numOf(cor);
    jb(T('switchAt', { k: k || '' }), T('scouted'));
    AUD.crowd(m ? 1 : Math.min(1, (level - 2) / 6)); BG.target.crowd = Math.min(1, 0.45 + level * 0.05); BG.pulse(0.7);
    pop('playRound'); pop('playLevel');
    drawTele(cor);
    if (m) {
      S.teleT.push(setTimeout(function () {
        $('afxMileWord').textContent = T(m[0]); $('afxMileSub').textContent = T('lvl', { n: level });
        mile.classList.remove('show'); void mile.offsetWidth; mile.classList.add('show'); document.body.classList.add('afx-mile'); setTimeout(function () { mile.classList.remove('show'); document.body.classList.remove('afx-mile'); }, 1120);
        BG.o.tint = m[1]; BG.target.beams = 1.2; BG.target.crowd = 1;
        FX.burst(innerWidth * 0.15, innerHeight * 0.12, 30, CONF, 220, 'ember'); FX.burst(innerWidth * 0.85, innerHeight * 0.12, 30, CONF, 220, 'ember');
        AUD.sting('milestone');
      }, 320));
    } else MUSIC.state('hype');
  }
  /* SCOUTED! — the telestrator. Drawn from what the game itself shows after a
     correct call (the spot called, then its old place 0.3 s later), over the
     play just finished only, and gone 1.5 s after the call: the next tape
     starts 2.6 s after it. */
  function clearTele() { S.teleT.forEach(clearTimeout); S.teleT = []; tele.innerHTML = ''; tele.style.opacity = '0'; freeze.classList.remove('on'); stamp.classList.remove('show'); }
  function centre(c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }
  function drawTele(cor) {
    if (!cor) return;
    var cr = court.getBoundingClientRect();
    freeze.style.left = (cr.left - 6) + 'px'; freeze.style.top = (cr.top - 6) + 'px'; freeze.style.width = (cr.width + 12) + 'px'; freeze.style.height = (cr.height + 12) + 'px';
    freeze.classList.add('on');
    stamp.textContent = T('scouted'); stamp.style.top = (cr.top + cr.height * 0.18) + 'px';
    stamp.classList.remove('show'); void stamp.offsetWidth; stamp.classList.add('show');
    var p = centre(cor), r = p[2] * 0.78;
    tele.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight); tele.style.transition = 'none'; tele.style.opacity = '1';
    tele.innerHTML = '<ellipse id="afxRing" cx="' + p[0] + '" cy="' + p[1] + '" rx="' + r + '" ry="' + (r * 0.92) + '" transform="rotate(-12 ' + p[0] + ' ' + p[1] + ')" stroke="#fff" stroke-width="4" style="filter:drop-shadow(0 0 8px #22E5FF)"/>';
    animDraw($('afxRing'), 260);
    AUD.chalk();
    FX.burst(p[0], p[1], 26, CONF, 260, 'conf');
    S.teleT.push(setTimeout(function () {                // the game marks the old spot 0.3 s after the call
      var o = q('reveal-original'); if (!o || !arenaOn) return;
      var a = centre(o), dx = p[0] - a[0], dy = p[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
      var ex = p[0] - dx / d * r * 0.95, ey = p[1] - dy / d * r * 0.95, mx = (a[0] + ex) / 2 - dy / d * 26, my = (a[1] + ey) / 2 + dx / d * 26;
      var path = document.createElementNS(SVGNS, 'path');
      path.setAttribute('d', 'M' + a[0] + ' ' + a[1] + ' Q' + mx + ' ' + my + ' ' + ex + ' ' + ey);
      path.setAttribute('stroke', '#EDE6FF'); path.setAttribute('stroke-width', '3.5'); path.setAttribute('style', 'filter:drop-shadow(0 0 6px #8B5CFF)');
      var ang = Math.atan2(ey - my, ex - mx), hl = 11, head = document.createElementNS(SVGNS, 'path');
      head.setAttribute('d', 'M' + (ex - hl * Math.cos(ang - 0.5)) + ' ' + (ey - hl * Math.sin(ang - 0.5)) + ' L' + ex + ' ' + ey + ' L' + (ex - hl * Math.cos(ang + 0.5)) + ' ' + (ey - hl * Math.sin(ang + 0.5)));
      head.setAttribute('stroke', '#EDE6FF'); head.setAttribute('stroke-width', '3.5');
      tele.appendChild(path); tele.appendChild(head);
      animDraw(path, 320, function () { path.setAttribute('stroke-dasharray', '9 7'); });
      AUD.chalk();
    }, 330));
    S.teleT.push(setTimeout(function () { tele.style.transition = 'opacity .22s'; tele.style.opacity = '0'; freeze.classList.remove('on'); }, 1250));
    S.teleT.push(setTimeout(function () { tele.innerHTML = ''; }, 1500));
  }
  function animDraw(node, ms, done) {
    var len = 0; try { len = node.getTotalLength(); } catch (e) {}
    if (still || !len || !node.animate) { if (done) done(); return; }
    node.setAttribute('stroke-dasharray', len + ' ' + len); node.setAttribute('stroke-dashoffset', String(len));
    var a = node.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = function () { node.removeAttribute('stroke-dashoffset'); node.removeAttribute('stroke-dasharray'); if (done) done(); };
  }
  function onTurn(on) {
    if (on) {
      DIAG.mark('turnOn');
      if (!arenaOn) return;
      BG.slow(false); MUSIC.state('find');
      var bar = $('timerBar');
      cancelAnimationFrame(S.clockRAF);
      (function tick() {
        if (!timerWrap.classList.contains('active')) return;
        var pct = parseFloat(bar.style.width) || 0;                    // the game's own find bar
        jb(T('call') + ' · ' + T('spots', { n: S.n }), (pct / 100 * TURN / 1000).toFixed(1), true);
        MUSIC.tension(1 - pct / 100);
        S.clockRAF = requestAnimationFrame(tick);
      })();
    } else { DIAG.mark('turnOff'); cancelAnimationFrame(S.clockRAF); }
  }
  var lastMsgClass = '';
  function onMessage() {
    var c = msg ? msg.className : '';
    if (c === lastMsgClass) return; lastMsgClass = c;
    if (/\becho\b/.test(c) && S.phase === 'tape') { DIAG.mark('rewind'); if (arenaOn) { jb(T('echo'), T('rewind')); strip(0); AUD.rewind(); BG.pulse(0.35); } }
    if (/\btimeout\b/.test(c) && !S.missed && !S.scouted) {
      S.missed = true; setPhase('done'); DIAG.mark('timeout');
      if (arenaOn) { jb('', T('time')); BG.target.crowd = 0.3; AUD.buzzer(); }
    }
  }
  function onCountdown(showing) {
    if (!showing) { DIAG.mark('go'); return; }
    DIAG.reset(); DIAG.mark('countdown');
    if (arenaOn) { BG.pulse(0.6); MUSIC.state('ready'); jb(warm ? T('four') : '', T('ready')); rec(''); strip(0); }
  }
  function onFinal(card) {
    var s = card.querySelector('.s'), lvl = parseInt(((s && s.textContent) || '').replace(/\D+/g, ' ').trim().split(' ')[0], 10) || 0;
    DIAG.mark('final', lvl);
    if (diagOn) { var d = el('div', { 'class': 'afx-diag' }); card.appendChild(d); DIAG.render(d); }
    if (!arenaOn) return;
    MUSIC.state('off'); BG.slow(false); clearTele();
    var block = el('div', { 'class': 'afx-final' }, '<div class="afx-final-label"></div><div class="afx-final-num">0</div><div class="afx-ribbon"></div>');
    card.insertBefore(block, card.firstChild);
    block.children[0].textContent = T('fin'); block.children[2].textContent = T('record');
    block.children[2].classList.toggle('show', lvl > 0 && lvl > S.bestAtStart);
    var n = block.children[1];
    if (lvl > 0) AUD.sting('victory');
    if (still || lvl === 0) { n.textContent = lvl; return; }
    var t0 = performance.now();
    (function up() { var p = Math.min(1, (performance.now() - t0) / 900); n.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(up); else { AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.3, 90, CONF, 420, 'conf'); } })();
  }
  function onStationEnd() {
    DIAG.mark('stationEnd');
    if (diagOn) DIAG.render($('afxDiagWarm'));
    if (!arenaOn) return;
    MUSIC.state('off'); AUD.buzzer(); BG.o.tint = null; clearTele();
    setTimeout(function () { pop('wnScore'); AUD.crowd(1); FX.burst(innerWidth / 2, innerHeight * 0.35, 80, CONF, 400, 'conf'); }, 400);
  }
  function onScreens() {
    var sp = $('screen-play'), playing = sp && sp.classList.contains('active');
    document.body.classList.toggle('afx-playing', !!playing);
    if (playing) setTimeout(layout, 30); else { MUSIC.state('off'); BG.slow(false); clearTele(); setPhase('idle'); }
  }

  function watchClass(node, fn) { if (!node) return; var was = node.className; new MutationObserver(function () { var now = node.className; if (now !== was) { var old = was; was = now; fn(now, old); } }).observe(node, { attributes: true, attributeFilter: ['class'] }); }
  function has(c, k) { return (' ' + c + ' ').indexOf(' ' + k + ' ') >= 0; }
  if (court) new MutationObserver(onCourt).observe(court, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
  watchClass(timerWrap, function (now, old) { var a = has(now, 'active'), z = has(old, 'active'); if (a !== z) onTurn(a); });
  watchClass($('countdownOverlay'), function (now, old) { var a = has(now, 'show'), z = has(old, 'show'); if (a !== z) onCountdown(a); });
  watchClass(wn, function (now, old) { if (has(now, 'show') && !has(old, 'show')) onStationEnd(); });
  watchClass($('screen-play'), onScreens);
  if (msg) new MutationObserver(onMessage).observe(msg, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.id === 'hm-fin') onFinal(n); }); }); }).observe(document.body, { childList: true });
  var strobe = $('fsStrobe');
  if (strobe) new MutationObserver(function () { if (arenaOn && parseFloat(strobe.style.opacity) > 0.2) BG.pulse(0.8); }).observe(strobe, { attributes: true, attributeFilter: ['style'] });

  /* ═══════════ THE OPENING FILM (individual play only, never THE FOUR) ═══════════ */
  function playIntro(withSound) {
    if (!arenaOn || still || saveData) return;
    var v = $('afxIntroV'), done = false;
    try { sessionStorage.setItem(KEY.seen, '1'); } catch (e) {}
    if (!v.getAttribute('src')) v.src = 'arena-recognition/recog-intro.mp4';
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
  $('afxClassic').onclick = function () { arenaOn = false; LS.set(KEY.view, 'classic'); MUSIC.state('off'); FX.clear(); clearTele(); paint(); };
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

/* THE FOUR — CHAMPIONSHIP EDITION · shared drawing.
   One renderer draws the opening film frames and the live trophy finale,
   so the trophy that rises in the film is the trophy presented at the end.
   Everything is drawn from numbers: no photos, no footage of anyone.
   Presentation only — it never reads or changes a game. */
(function (root) {
  'use strict';

  var ARENAS = [
    { key: 'recall',      a: '#FF7A1A', b: '#FFC233' },   // orange arena
    { key: 'recognition', a: '#22E5FF', b: '#8B5CFF' },   // the Film Room
    { key: 'replay',      a: '#B6FF3B', b: '#FF2E93' },   // the Mixtape
    { key: 'fortress',    a: '#FFD700', b: '#FFB000' }    // gold arena
  ];

  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function cl(v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* The crowd: tiers of points in the stands, built once per size. */
  var crowdCache = {};
  function crowd(W, H) {
    var k = W + 'x' + H; if (crowdCache[k]) return crowdCache[k];
    var r = rng(4004), pts = [], n = Math.round(W * H / 900);
    for (var i = 0; i < n; i++) {
      var y = r() * H * 0.52, depth = y / (H * 0.52);
      pts.push({ x: r() * W, y: y, s: 0.6 + depth * 1.8, p: r() * 6.28, w: r() });
    }
    return (crowdCache[k] = pts);
  }

  /* The stadium: dark stands, a polished floor, and up to four colored
     beams from the roof. o = { crowd 0..1, floor 0..1, beams:[a0,a1,a2,a3],
     gold 0..1 (the gold wash of the championship), flash 0..1 } */
  function stage(x, W, H, t, o) {
    o = o || {};
    x.fillStyle = '#020204'; x.fillRect(0, 0, W, H);
    var horizon = H * 0.58;
    // stands
    var c = crowd(W, H), cr = o.crowd || 0;
    if (cr > 0) {
      for (var i = 0; i < c.length; i++) {
        var q = c[i], tw = 0.55 + 0.45 * Math.sin(t * (2 + q.w * 3) + q.p);
        var a = cr * tw * (0.25 + 0.6 * (q.y / horizon));
        x.fillStyle = q.w < 0.18 ? 'rgba(255,215,0,' + a + ')' : q.w < 0.3 ? 'rgba(255,255,255,' + a * 0.8 + ')' : 'rgba(150,140,170,' + a * 0.55 + ')';
        x.fillRect(q.x, q.y, q.s, q.s);
      }
    }
    // the floor
    var fl = o.floor || 0;
    if (fl > 0) {
      var g = x.createLinearGradient(0, horizon, 0, H);
      g.addColorStop(0, 'rgba(40,26,10,' + 0.9 * fl + ')'); g.addColorStop(1, 'rgba(10,7,3,' + fl + ')');
      x.fillStyle = g; x.fillRect(0, horizon, W, H - horizon);
      x.strokeStyle = 'rgba(255,215,0,' + 0.32 * fl + ')'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, horizon); x.lineTo(W, horizon); x.stroke();
      // center circle in perspective
      x.beginPath(); x.ellipse(W / 2, horizon + (H - horizon) * 0.42, W * 0.36, (H - horizon) * 0.16, 0, 0, 6.29); x.stroke();
      x.beginPath(); x.moveTo(W / 2, horizon); x.lineTo(W / 2, H); x.stroke();
    }
    // the four beams, one per arena, from the roof onto the floor
    var bm = o.beams || [0, 0, 0, 0];
    x.save(); x.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 4; k++) {
      var ba = bm[k]; if (!(ba > 0)) continue;
      var A = ARENAS[k], sx = W * (0.14 + 0.24 * k), sw = Math.sin(t * 0.9 + k * 1.7) * W * 0.06;
      var tx = W * (0.5 + (k - 1.5) * 0.12) + sw, ty = horizon + (H - horizon) * 0.45;
      var bg = x.createLinearGradient(sx, 0, tx, ty);
      bg.addColorStop(0, rgba(A.a, 0.55 * ba)); bg.addColorStop(0.7, rgba(A.b, 0.22 * ba)); bg.addColorStop(1, rgba(A.b, 0));
      x.fillStyle = bg;
      x.beginPath(); x.moveTo(sx - 10, -10); x.lineTo(sx + 10, -10); x.lineTo(tx + W * 0.13, ty); x.lineTo(tx - W * 0.13, ty); x.closePath(); x.fill();
      var pool = x.createRadialGradient(tx, ty, 2, tx, ty, W * 0.2);
      pool.addColorStop(0, rgba(A.a, 0.45 * ba)); pool.addColorStop(1, rgba(A.a, 0));
      x.fillStyle = pool; x.beginPath(); x.ellipse(tx, ty, W * 0.2, W * 0.06, 0, 0, 6.29); x.fill();
    }
    x.restore();
    var gw = o.gold || 0;
    if (gw > 0) {
      var rg = x.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, H * 0.6);
      rg.addColorStop(0, 'rgba(255,200,60,' + 0.35 * gw + ')'); rg.addColorStop(1, 'rgba(255,200,60,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    }
    if (o.flash > 0) { x.fillStyle = 'rgba(255,240,200,' + o.flash + ')'; x.fillRect(0, 0, W, H); }
  }

  /* Rotating rays of light behind the trophy. */
  function rays(x, cx, cy, R, t, a) {
    if (!(a > 0)) return;
    x.save(); x.translate(cx, cy); x.rotate(t * 0.25); x.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 16; i++) {
      x.rotate(Math.PI / 8);
      var g = x.createLinearGradient(0, 0, R, 0);
      g.addColorStop(0, 'rgba(255,215,0,' + 0.28 * a + ')'); g.addColorStop(1, 'rgba(255,215,0,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(R, -R * 0.07); x.lineTo(R, R * 0.07); x.closePath(); x.fill();
    }
    x.restore();
  }

  /* The trophy. Drawn at size s (its height in px) with its base on cy.
     Four gems on the plinth, one in each arena's color. */
  function trophy(x, cx, cy, s, t, o) {
    o = o || {};
    var u = s / 100;
    x.save(); x.translate(cx, cy);
    var glow = o.glow === undefined ? 1 : o.glow;
    // halo
    var hg = x.createRadialGradient(0, -55 * u, 5 * u, 0, -55 * u, 75 * u);
    hg.addColorStop(0, 'rgba(255,215,0,' + 0.45 * glow + ')'); hg.addColorStop(1, 'rgba(255,215,0,0)');
    x.fillStyle = hg; x.beginPath(); x.arc(0, -55 * u, 75 * u, 0, 6.29); x.fill();
    function gold(y0, y1) {
      var g = x.createLinearGradient(-30 * u, y0, 30 * u, y1);
      g.addColorStop(0, '#7A4E00'); g.addColorStop(0.25, '#FFE27A'); g.addColorStop(0.45, '#FFC21A');
      g.addColorStop(0.7, '#B97800'); g.addColorStop(1, '#FFE9A0'); return g;
    }
    // plinth
    x.fillStyle = '#141014'; x.strokeStyle = 'rgba(255,215,0,.75)'; x.lineWidth = 1.4 * u;
    x.beginPath(); x.roundRect(-30 * u, -14 * u, 60 * u, 14 * u, 2 * u); x.fill(); x.stroke();
    x.beginPath(); x.roundRect(-23 * u, -24 * u, 46 * u, 10 * u, 2 * u); x.fill(); x.stroke();
    x.fillStyle = '#FFD700'; x.font = (7 * u) + 'px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('THE FOUR', 0, -18.6 * u);
    for (var k = 0; k < 4; k++) {
      var gx = (-19.5 + k * 13) * u, A = ARENAS[k];
      x.fillStyle = A.a; x.shadowColor = A.a; x.shadowBlur = 8 * u * glow;
      x.beginPath(); x.moveTo(gx, -10.5 * u); x.lineTo(gx + 3 * u, -7 * u); x.lineTo(gx, -3.5 * u); x.lineTo(gx - 3 * u, -7 * u); x.closePath(); x.fill();
    }
    x.shadowBlur = 0;
    // stem and knot
    x.fillStyle = gold(-50 * u, -24 * u);
    x.beginPath(); x.moveTo(-12 * u, -24 * u); x.lineTo(12 * u, -24 * u); x.lineTo(5 * u, -36 * u); x.lineTo(-5 * u, -36 * u); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(0, -38 * u, 8 * u, 3.5 * u, 0, 0, 6.29); x.fill();
    x.fillRect(-3.5 * u, -50 * u, 7 * u, 12 * u);
    // handles
    x.strokeStyle = gold(-90 * u, -55 * u); x.lineWidth = 4.5 * u; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-26 * u, -86 * u); x.bezierCurveTo(-48 * u, -88 * u, -46 * u, -60 * u, -18 * u, -60 * u); x.stroke();
    x.beginPath(); x.moveTo(26 * u, -86 * u); x.bezierCurveTo(48 * u, -88 * u, 46 * u, -60 * u, 18 * u, -60 * u); x.stroke();
    // bowl
    x.fillStyle = gold(-95 * u, -50 * u);
    x.beginPath(); x.moveTo(-30 * u, -95 * u); x.lineTo(30 * u, -95 * u);
    x.bezierCurveTo(30 * u, -64 * u, 16 * u, -51 * u, 0, -50 * u);
    x.bezierCurveTo(-16 * u, -51 * u, -30 * u, -64 * u, -30 * u, -95 * u); x.closePath(); x.fill();
    x.fillStyle = '#FFF1B8'; x.beginPath(); x.ellipse(0, -95 * u, 30 * u, 4 * u, 0, 0, 6.29); x.fill();
    x.fillStyle = '#8A5A00'; x.beginPath(); x.ellipse(0, -95 * u, 26 * u, 2.6 * u, 0, 0, 6.29); x.fill();
    // a ball engraved on the bowl
    x.strokeStyle = 'rgba(90,55,0,.7)'; x.lineWidth = 1.3 * u;
    x.beginPath(); x.arc(0, -74 * u, 10 * u, 0, 6.29); x.stroke();
    x.beginPath(); x.moveTo(-10 * u, -74 * u); x.lineTo(10 * u, -74 * u); x.moveTo(0, -84 * u); x.lineTo(0, -64 * u); x.stroke();
    x.beginPath(); x.arc(-13 * u, -74 * u, 7 * u, -0.9, 0.9); x.stroke(); x.beginPath(); x.arc(13 * u, -74 * u, 7 * u, 2.24, 4.04); x.stroke();
    // a sweep of light across the gold
    var sw = ((t * 0.45) % 1.6) - 0.3;
    if (sw > -0.2 && sw < 1.2) {
      x.save(); x.beginPath(); x.moveTo(-30 * u, -95 * u); x.lineTo(30 * u, -95 * u);
      x.bezierCurveTo(30 * u, -64 * u, 16 * u, -51 * u, 0, -50 * u); x.bezierCurveTo(-16 * u, -51 * u, -30 * u, -64 * u, -30 * u, -95 * u); x.clip();
      var sx = (-40 + sw * 80) * u, sg = x.createLinearGradient(sx - 8 * u, 0, sx + 8 * u, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sg; x.fillRect(-40 * u, -100 * u, 80 * u, 60 * u); x.restore();
    }
    x.restore();
  }

  /* Gold confetti that falls through the frame. Deterministic from the seed. */
  function confetti(seed, n) {
    var r = rng(seed), out = [];
    var cols = ['#FFD700', '#FFE27A', '#FFB000', '#FFF3C4', '#FF7A1A', '#22E5FF', '#B6FF3B', '#FF2E93'];
    for (var i = 0; i < n; i++) out.push({ x: r(), d: r() * 1.4, v: 0.18 + r() * 0.22, w: 5 + r() * 7, h: 3 + r() * 5, sp: 2 + r() * 6, ph: r() * 6.28, c: cols[i % 5 === 4 ? 4 + Math.floor(r() * 4) : Math.floor(r() * 4)] });
    return out;
  }
  function drawConfetti(x, W, H, t, parts, a) {
    if (!(a > 0)) return;
    x.save(); x.globalAlpha = a;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], tt = t - p.d; if (tt < 0) continue;
      var y = ((tt * p.v) % 1.15) * H * 1.05 - H * 0.08, xx = p.x * W + Math.sin(tt * 1.6 + p.ph) * 26;
      x.save(); x.translate(xx, y); x.rotate(tt * p.sp + p.ph); x.scale(1, Math.abs(Math.cos(tt * p.sp * 1.3 + p.ph)) + 0.15);
      x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
    }
    x.restore();
  }

  root.CHAMP = { ARENAS: ARENAS, rng: rng, cl: cl, rgba: rgba, stage: stage, rays: rays, trophy: trophy, confetti: confetti, drawConfetti: drawConfetti };
})(typeof window !== 'undefined' ? window : this);

/* ARENA (RECALL) — The Recall's orange night arena (a copy of The Fortress's renderer, recoloured; The Fortress's file is untouched).
   One renderer draws the opening video frames and the live game
   background, so the arena you enter in the film is the arena you play in.
   Everything is drawn from numbers (no photos, no footage of anyone). */
(function (root) {
  'use strict';

  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  /* The crowd: tiers of warm points in the stands, built once per size. */
  function buildCrowd(W, H, n) {
    var r = rng(11), out = [];
    var top = H * 0.07, bottom = H * 0.46;
    for (var i = 0; i < n; i++) {
      var v = Math.pow(r(), 0.85);                 // more people near the floor
      var y = top + v * (bottom - top);
      var spread = 0.55 + 0.6 * v;                 // stands widen toward the floor
      var x = W / 2 + (r() - 0.5) * W * 1.25 * spread;
      var hue = r();
      out.push({
        x: x, y: y,
        s: (1.2 + r() * 2.6) * (0.6 + v) * (W / 720),
        c: hue < 0.12 ? [143, 243, 255] : hue < 0.55 ? [34, 229, 255] : [170, 150, 255],
        a: 0.18 + r() * 0.5,
        ph: r() * 6.283, sp: 0.6 + r() * 1.8,
        flash: r() < 0.04
      });
    }
    return out;
  }

  var cache = { key: '', crowd: null };

  /* opts:
     beams    0..1  spotlight strength
     crowd    0..1  crowd brightness (swells on celebrations)
     floor    0..1  floor light
     tint     [r,g,b,a] milestone ambiance (edges and sky only)
     flashes  bool  camera flashes in the stands
     still    bool  reduced motion: no sweeping, no twinkle
     pulse    0..1  beat pulse of the arena lights (the turn clock cue) */
  /* PERFORMANCE: everything that does not move is painted once per screen
     size into layers (house + floor + lines, two crowd phases, vignette).
     A frame is then a handful of image copies plus the moving lights, so
     the arena costs the phone almost nothing while the game runs. */
  var L = { key: '', base: null, crowdA: null, crowdB: null, vig: null };
  function layer(W, H) { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function build(W, H, scale) {
    var horizon = H * 0.49;
    var b = layer(W * scale, H * scale), x = b.getContext('2d'); x.scale(scale, scale);
    var g = x.createRadialGradient(W / 2, H * 0.22, 10, W / 2, H * 0.3, H * 0.9);
    g.addColorStop(0, 'rgb(8,24,40)'); g.addColorStop(0.45, '#060b14'); g.addColorStop(1, '#020202');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(34,229,255,0.22)'; x.fillRect(0, H * 0.47, W, Math.max(2, H * 0.004));
    x.save(); x.beginPath(); x.moveTo(-W * 0.1, horizon); x.lineTo(W * 1.1, horizon); x.lineTo(W * 1.45, H); x.lineTo(-W * 0.45, H); x.closePath(); x.clip();
    var fg = x.createLinearGradient(0, horizon, 0, H); fg.addColorStop(0, '#05080f'); fg.addColorStop(0.45, '#121a26'); fg.addColorStop(1, '#1d2836');
    x.fillStyle = fg; x.fillRect(0, horizon, W, H - horizon);
    x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = Math.max(1, W / 720);
    for (var k = -14; k <= 14; k++) { x.beginPath(); x.moveTo(W / 2 + k * W * 0.027, horizon); x.lineTo(W / 2 + k * W * 0.075, H); x.stroke(); }
    var sg = x.createLinearGradient(0, horizon, 0, horizon + (H - horizon) * 0.35); sg.addColorStop(0, 'rgba(160,240,255,0.10)'); sg.addColorStop(1, 'rgba(160,240,255,0)');
    x.fillStyle = sg; x.fillRect(0, horizon, W, H - horizon);
    x.strokeStyle = 'rgba(80,235,255,0.6)'; x.lineWidth = Math.max(2, W / 240);
    function P(u, v) { return [W / 2 + u * W * (0.42 + 0.9 * v), horizon + (H - horizon) * v]; }
    function line(pts) { x.beginPath(); pts.forEach(function (q, j) { var r = P(q[0], q[1]); if (j) x.lineTo(r[0], r[1]); else x.moveTo(r[0], r[1]); }); x.stroke(); }
    line([[-0.96, 0.02], [0.96, 0.02], [0.96, 1], [-0.96, 1], [-0.96, 0.02]]);
    line([[-0.3, 0.02], [-0.3, 0.42], [0.3, 0.42], [0.3, 0.02]]);
    var arc = [], a2 = [], n;
    for (n = 0; n <= 24; n++) arc.push([Math.cos(Math.PI * n / 24) * 0.3, 0.42 + Math.sin(Math.PI * n / 24) * 0.16]);
    for (n = 0; n <= 32; n++) a2.push([Math.cos(Math.PI * n / 32) * 0.82, 0.02 + Math.sin(Math.PI * n / 32) * 0.72]);
    line(arc); line(a2);
    var base = x.createRadialGradient(W / 2, H * 0.74, 10, W / 2, H * 0.74, W * 0.75);
    base.addColorStop(0, 'rgba(34,200,255,0.12)'); base.addColorStop(1, 'rgba(34,200,255,0)');
    x.fillStyle = base; x.fillRect(0, horizon, W, H - horizon);
    x.restore();
    L.base = b;
    var crowd = buildCrowd(W, H, Math.round(620 * Math.min(1.3, W * H / (720 * 1280) + 0.3)));
    [0, 1].forEach(function (ph) {
      var c = layer(W * scale, H * 0.5 * scale), y = c.getContext('2d'); y.scale(scale, scale);
      crowd.forEach(function (p) {
        var tw = 0.65 + 0.35 * Math.sin(p.ph + ph * Math.PI);
        y.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + (p.a * tw).toFixed(3) + ')';
        y.beginPath(); y.arc(p.x, p.y, p.s, 0, 6.283); y.fill();
      });
      if (ph) L.crowdB = c; else L.crowdA = c;
    });
    var v = layer(W * scale, H * scale), z = v.getContext('2d'); z.scale(scale, scale);
    var vg = z.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H * 0.55, H * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
    z.fillStyle = vg; z.fillRect(0, 0, W, H); L.vig = v;
  }

  function draw(ctx, W, H, t, o) {
    o = o || {};
    var beams = o.beams == null ? 1 : o.beams, crowdL = o.crowd == null ? 0.6 : o.crowd;
    var still = !!o.still, tt = still ? 0 : t, pulse = o.pulse || 0, horizon = H * 0.49;
    var scale = o.scale || 1;
    var key = W + 'x' + H + '@' + scale;
    if (L.key !== key) { L.key = key; build(W, H, scale); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(L.base, 0, 0, W, H);
    // the crowd: two pre-painted phases cross-fading = twinkle for two image copies
    var m = still ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 1.3);
    ctx.globalAlpha = Math.min(1, crowdL * 1.4) * m; ctx.drawImage(L.crowdA, 0, 0, W, H * 0.5);
    ctx.globalAlpha = Math.min(1, crowdL * 1.4) * (1 - m); ctx.drawImage(L.crowdB, 0, 0, W, H * 0.5);
    ctx.globalAlpha = 1;
    // ribbon board shimmer
    var rb = ctx.createLinearGradient(0, 0, W, 0), sh = (tt * 0.08) % 1;
    rb.addColorStop(0, 'rgba(139,92,255,0.05)'); rb.addColorStop(Math.max(0, Math.min(1, sh)), 'rgba(80,220,255,' + (0.35 * crowdL + 0.1).toFixed(3) + ')'); rb.addColorStop(1, 'rgba(34,229,255,0.05)');
    ctx.fillStyle = rb; ctx.fillRect(0, H * 0.475, W, H * 0.012);
    ctx.globalCompositeOperation = 'lighter';
    if (pulse > 0.02) { ctx.fillStyle = 'rgba(34,200,255,' + (0.10 * pulse).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    var pools = o.pools || [];
    for (var q = 0; q < pools.length; q++) {
      var pl = pools[q], pg = ctx.createRadialGradient(pl.x, pl.y, 4, pl.x, pl.y, pl.r);
      pg.addColorStop(0, 'rgba(170,245,255,' + pl.a + ')'); pg.addColorStop(1, 'rgba(170,245,255,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.r, pl.r * 0.42, 0, 0, 6.283); ctx.fill();
    }
    if (beams > 0.01) {
      var nb = o.beamCount || 3;
      for (var b = 0; b < nb; b++) {
        var side = nb === 1 ? 0 : (b / (nb - 1)) * 2 - 1, swing = still ? 0 : Math.sin(tt * 0.55 + b * 1.7) * 0.16;
        var ang = side * 0.42 + swing, ox = W / 2 + side * W * 0.42, oy = -H * 0.03, len = H * 1.15, wid = W * 0.20;
        ctx.save(); ctx.translate(ox, oy); ctx.rotate(-ang);
        var bg = ctx.createLinearGradient(0, 0, 0, len), al = 0.20 * beams * (b === 1 && nb === 3 ? 1.15 : 1);
        bg.addColorStop(0, 'rgba(200,250,255,' + al.toFixed(3) + ')'); bg.addColorStop(0.65, 'rgba(100,200,255,' + (al * 0.35).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(100,200,255,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-wid * 0.06, 0); ctx.lineTo(wid * 0.06, 0); ctx.lineTo(wid, len); ctx.lineTo(-wid, len); ctx.closePath(); ctx.fill();
        ctx.restore();
        var lx = ox + Math.sin(ang) * len * 0.78, ly = Math.min(H * 0.96, oy + Math.cos(ang) * len * 0.78);
        if (ly > horizon) {
          var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, W * 0.22);
          lg.addColorStop(0, 'rgba(140,235,255,' + (0.20 * beams).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(140,235,255,0)');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(lx, ly, W * 0.22, W * 0.08, 0, 0, 6.283); ctx.fill();
        }
      }
    }
    if (o.tint && o.tint[3] > 0) {
      var tc = o.tint, rgb = tc[0] + ',' + tc[1] + ',' + tc[2];
      var e1 = ctx.createLinearGradient(0, 0, 0, H * 0.5);
      e1.addColorStop(0, 'rgba(' + rgb + ',' + (tc[3] * 0.55).toFixed(3) + ')'); e1.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = e1; ctx.fillRect(0, 0, W, H * 0.5);
      var wv = still ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 2.2);
      [0, W].forEach(function (ex) {
        var e2 = ctx.createRadialGradient(ex, H * 0.6, 4, ex, H * 0.6, W * 0.45);
        e2.addColorStop(0, 'rgba(' + rgb + ',' + (tc[3] * (0.35 + 0.2 * wv)).toFixed(3) + ')'); e2.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.fillStyle = e2; ctx.fillRect(ex === 0 ? 0 : W * 0.55, H * 0.15, W * 0.45, H * 0.9);
      });
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(L.vig, 0, 0, W, H);
  }

  root.ARENA = { draw: draw };
})(typeof window !== 'undefined' ? window : this);

(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  // ------------------------------------------------------------ 6 · particle burst
  S.burst = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(483);
      ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      ctx.globalCompositeOperation = 'lighter';
      var line = DB.smooth(0, 0.35, t);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (i = 0; i < 150; i++) {
        var lx = i * 5.6, on = DB.hash(i * 1.7) < line;
        if (on) ctx.fillRect(lx, 418 + (DB.hash(i * 3.1 + Math.floor(f / 2)) - 0.5) * 8, 2.6, 2.6);
      }
      var N = 3800, fade = 1 - 0.35 * DB.smooth(1.3, 2.2, t);
      for (i = 0; i < N; i++) {
        var up = r() < 0.5, ang = (up ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 2.9;
        var ox = 420 + (r() + r() + r() - 1.5) * 300, sp = 90 + r() * 560, t0 = r() * 0.6, age = t - t0;
        if (age <= 0) continue;
        var d = sp * (1 - Math.exp(-age * 2.4)) / 2.4 * 2.2;
        var px = ox + Math.cos(ang) * d, py = 420 + Math.sin(ang) * d * 0.92;
        if (px < -4 || px > 844 || py < -4 || py > 844) continue;
        var c = r();
        ctx.fillStyle = c < 0.6 ? 'rgba(255,255,255,' + (0.85 * fade).toFixed(2) + ')' : c < 0.85 ? 'rgba(255,150,60,' + (0.85 * fade).toFixed(2) + ')' : 'rgba(110,170,255,' + (0.85 * fade).toFixed(2) + ')';
        ctx.fillRect(px, py, 2.5, 2.5);
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.05, f, 18);
    }
  };

  // ------------------------------------------------------------ 6 · binary flame
  // glyph atlas: '0' and '1' in the four flame colours, rendered once per device scale and blitted
  var binAtlas = null, binAtlasA = 0, BIN_COL = ['#7c1c12', '#c4431c', '#ea8a2c', '#f6cd52'];
  function binGlyphs(a) {
    if (binAtlas && binAtlasA === a) return binAtlas;
    var tw = Math.max(4, Math.ceil(10 * a)), th = Math.max(6, Math.ceil(16 * a));
    var c = binAtlas = document.createElement('canvas'); c.width = tw * 8; c.height = th; binAtlasA = a;
    var g = c.getContext('2d');
    g.font = '700 ' + (13 * a).toFixed(2) + 'px Consolas, "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var i = 0; i < 8; i++) { g.fillStyle = BIN_COL[i >> 1]; g.fillText(i & 1 ? '1' : '0', (i + 0.5) * tw, th / 2); }
    c.tw = tw; c.th = th;
    return c;
  }
  // the glyph grid changes every 2 frames, so each step is rasterised once and blitted
  var binCache = {}, binOrder = [];
  S.binfire = {
    clip: false,
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 660, step = Math.floor(f / 2), cx, cy;
      var a = ctx.getTransform().a, pw = Math.max(1, Math.ceil(w * a)), ph = Math.max(1, Math.ceil(h * a));
      var id = step + '|' + pw + 'x' + ph, c = binCache[id];
      if (!c) {
        c = binCache[id] = document.createElement('canvas'); c.width = pw; c.height = ph;
        var g = c.getContext('2d'), tq = step * 2 / DB.FPS, at = binGlyphs(a);
        g.setTransform(a, 0, 0, a, 0, 0); g.scale(k, k);
        for (cy = 0; cy < 50; cy++) {
          var v = cy / 49, y = 690 - v * 660, hw = 300 * Math.pow(1 - v, 0.75) * (0.72 + 0.28 * DB.hash2(cy * 1.3, step * 0.7)) + 14;
          var xc = 330 + 70 * Math.sin(v * 5.0 + tq * 2.0) * v;
          for (cx = 0; cx < 66; cx++) {
            var x = cx * 10 + 5, dx = Math.abs(x - xc) / hw;
            if (dx > 1 || DB.hash2(cx * 2.7 + step * 1.9, cy * 3.3) > 1.08 - dx * 0.5) continue;
            var gi = (dx > 0.72 ? 0 : dx > 0.45 ? 2 : dx > 0.22 ? 4 : 6) + (DB.hash2(cx * 5.1 + step * 3.3, cy * 7.7) < 0.5 ? 0 : 1);
            g.drawImage(at, gi * at.tw, 0, at.tw, at.th, x - 5, y - 8, 10, 16);
          }
        }
        binOrder.push(id);
        if (binOrder.length > 3) delete binCache[binOrder.shift()];
      }
      ctx.drawImage(c, 0, 0, w, h);
    }
  };
  // ------------------------------------------------------------ 6 · fireball bokeh
  G.orb = {
    post: [0.5, 0.06],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec2 c = vec2(0.10 + 0.07 * sin(uTime * 0.9), 0.07 + 0.06 * sin(uTime * 1.3 + 1.0));',
      '  vec2 q = (p - c) * vec2(1.0, 1.15);',
      '  float r = length(q);',
      '  float n = fbm(q * 4.0 + vec2(0.0, -uTime * 1.6));',
      '  float g = exp(-r * r * 10.0) * (0.65 + 0.7 * n);',
      '  float g2 = exp(-r * r * 2.4) * 0.34;',
      '  vec3 col = vec3(0.085, 0.012, 0.0) * (1.0 - uv.y * 0.6);',
      '  col += vec3(1.0, 0.26, 0.03) * g2 + vec3(1.0, 0.62, 0.12) * g + vec3(1.0, 0.95, 0.7) * pow(g, 2.4);',
      '  col *= 0.72 + 0.56 * fbm(p * 2.5 + uTime * 0.3);',
      '  return col;',
      '}'
    ].join('\n')
  };
  S.orb = { gl: 'orb' };

  // ------------------------------------------------------------ 6 · beach fire at dusk
  G.beachfire = {
    post: [0.45, 0.06],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float hz = 0.06;',
      '  vec3 sky = mix(vec3(0.27, 0.33, 0.48), vec3(0.80, 0.62, 0.62), smoothstep(-0.5, hz, p.y));',
      '  sky = mix(sky, vec3(0.94, 0.76, 0.68), exp(-pow((p.y - hz + 0.07) / 0.07, 2.0)) * 0.8);',
      '  vec3 sea = mix(vec3(0.10, 0.14, 0.25), vec3(0.045, 0.07, 0.15), smoothstep(hz, 0.5, p.y));',
      '  vec3 c = mix(sky, sea, smoothstep(hz - 0.008, hz + 0.008, p.y));',
      '  float fx = p.x + 0.04;',
      '  float n = fbm(vec2(fx * 5.0, p.y * 4.0 + uTime * 3.2));',
      '  float n2 = fbm(vec2(fx * 11.0 + 3.0, p.y * 8.0 + uTime * 5.0));',
      '  float base = smoothstep(0.16, 0.5, p.y);',
      '  float heat = base * smoothstep(0.4, 0.74, n + base * 0.55) * exp(-fx * fx * 4.5) * (0.7 + 0.6 * n2);',
      '  c += vec3(1.0, 0.3, 0.04) * smoothstep(0.05, 0.4, heat) + vec3(1.0, 0.75, 0.25) * smoothstep(0.35, 0.8, heat) + vec3(1.0, 0.97, 0.85) * smoothstep(0.8, 1.2, heat);',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.beachfire = { gl: 'beachfire' };

  // ------------------------------------------------------------ 6 · sunset
  G.sunset = {
    post: [0.45, 0.06],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 c = mix(vec3(0.88, 0.44, 0.17), vec3(0.60, 0.21, 0.08), smoothstep(-0.5, 0.5, p.y));',
      '  float st = gfbm(vec2(p.x * 0.8 + uTime * 0.02, p.y * 9.0));',
      '  c = mix(c, vec3(0.99, 0.68, 0.30), smoothstep(0.42, 0.74, st) * 0.7);',
      '  c = mix(c, vec3(0.48, 0.15, 0.06), smoothstep(0.55, 0.86, 1.0 - st) * 0.35);',
      '  vec2 q = p - vec2(0.0, -0.15);',
      '  float r = length(q * vec2(0.8, 1.25));',
      '  c += vec3(1.0, 0.74, 0.34) * exp(-r * r * 13.0) * 0.85;',
      '  c += vec3(1.0, 0.98, 0.9) * smoothstep(0.085, 0.068, r);',
      '  c += vec3(1.0, 0.85, 0.5) * exp(-pow(q.y / 0.012, 2.0)) * smoothstep(0.9, 0.1, abs(q.x)) * 0.5;',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.sunset = { gl: 'sunset' };

  // ------------------------------------------------------------ 6 · ring of coloured marks
  // 72 slots clockwise from 9 o'clock; each holds one to three marks (bar, hatched bar, stroke, plus, diamond, dot).
  var RING = (function () {
    var r = DB.rng(606), out = [];
    var COL = ['#f4f4f0', '#f4f4f0', '#f1e6a8', '#f08a3c', '#d8361e', '#7a1612', '#b98a94', '#f4f4f0', '#f1e6a8'];
    for (var i = 0; i < 72; i++) {
      var slot = { a: i / 72 * TAU, marks: [] }, n = 1 + (r() < 0.55 ? 1 : 0) + (r() < 0.2 ? 1 : 0);
      for (var q = 0; q < n; q++) {
        var kind = r();
        var m = { da: (r() - 0.5) * 0.09, dr: (r() - 0.5) * 30, rot: r() * TAU, col: COL[Math.floor(r() * COL.length)],
          kind: kind < 0.34 ? 'bar' : kind < 0.5 ? 'hatch' : kind < 0.68 ? 'line' : kind < 0.82 ? 'plus' : kind < 0.94 ? 'dia' : 'dot' };
        m.w = 12 + r() * 14; m.h = 20 + r() * 16; m.len = 26 + r() * 26; m.lw = 1.6 + r() * 1.6; m.size = 8 + r() * 8;
        if (r() < 0.4) m.rot = Math.round(m.rot / (Math.PI / 2)) * (Math.PI / 2);
        if (m.kind === 'hatch') m.col = '#7a1612';
        if (m.kind === 'dia' && r() < 0.35) m.hollow = true;
        slot.marks.push(m);
      }
      out.push(slot);
    }
    return out;
  })();
  S.ring = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, q;
      ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      ctx.translate(410, 420);
      var N = RING.length, step = Math.floor(f / 2);
      var on = (f - 600) * N / 20, tail = 12 * DB.smooth(608, 622, f), endFade = 1 - DB.smooth(618, 634, f);
      for (i = 0; i < N; i++) {
        if (i > on) continue;
        var a = DB.smooth(tail - 6, tail, i) * (i >= 54 ? endFade : 1) * DB.smooth(0, 1.5, on - i);
        if (DB.hash2(i * 1.3, step) < 0.2) continue;
        a *= 0.5 + 0.5 * DB.hash2(i * 2.1 + 7, step);
        if (a <= 0.01) continue;
        var th = -Math.PI + RING[i].a;
        for (q = 0; q < RING[i].marks.length; q++) {
          var m = RING[i].marks[q], ang = th + m.da, rad = 320 + m.dr;
          ctx.save(); ctx.translate(Math.cos(ang) * rad, Math.sin(ang) * rad); ctx.rotate(m.rot);
          ctx.globalAlpha = a; ctx.fillStyle = m.col; ctx.strokeStyle = m.col;
          if (m.kind === 'bar') ctx.fillRect(-m.w / 2, -m.h / 2, m.w, m.h);
          else if (m.kind === 'hatch') {
            ctx.fillRect(-m.w / 2, -m.h / 2, m.w, m.h);
            ctx.strokeStyle = '#c8361e'; ctx.lineWidth = 1; ctx.beginPath();
            for (var y = -m.h / 2 + 1.5; y < m.h / 2; y += 3) { ctx.moveTo(-m.w / 2, y); ctx.lineTo(m.w / 2, y); }
            ctx.stroke();
          } else if (m.kind === 'line') {
            ctx.lineWidth = m.lw; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-m.len / 2, 0); ctx.lineTo(m.len / 2, 0); ctx.stroke();
          } else if (m.kind === 'plus') {
            ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-m.size, 0); ctx.lineTo(m.size, 0); ctx.moveTo(0, -m.size); ctx.lineTo(0, m.size); ctx.stroke();
          } else if (m.kind === 'dia') {
            ctx.beginPath(); ctx.moveTo(0, -m.size); ctx.lineTo(m.size * 0.72, 0); ctx.lineTo(0, m.size); ctx.lineTo(-m.size * 0.72, 0); ctx.closePath();
            if (m.hollow) { ctx.lineWidth = 1.6; ctx.stroke(); } else ctx.fill();
          } else { ctx.beginPath(); ctx.arc(0, 0, m.size * 0.42, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.05, f, 19);
    }
  };
})();

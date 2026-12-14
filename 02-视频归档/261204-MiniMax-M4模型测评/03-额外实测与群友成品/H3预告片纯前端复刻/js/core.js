(function () {
  'use strict';
  var DB = window.DB = window.DB || {};

  // ------------------------------------------------------------------ constants
  DB.W = 2560; DB.H = 1440; DB.FPS = 25; DB.FRAMES = 1501; DB.DUR = 60.04;
  DB.SLOT = [[0, 300, 840, 840], [860, 300, 840, 840], [1720, 300, 840, 840]];
  DB.RADIUS = 26;

  // ------------------------------------------------------------------ math
  DB.clamp = function (x, a, b) { if (a === undefined) a = 0; if (b === undefined) b = 1; return x < a ? a : x > b ? b : x; };
  DB.lerp = function (a, b, t) { return a + (b - a) * t; };
  DB.smooth = function (a, b, x) { var t = DB.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  DB.ease = {
    lin: function (t) { return t; },
    inQuad: function (t) { return t * t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); },
    inCubic: function (t) { return t * t * t; },
    outCubic: function (t) { var u = 1 - t; return 1 - u * u * u; },
    inOutCubic: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    outQuart: function (t) { var u = 1 - t; return 1 - u * u * u * u; },
    outExpo: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    inOutSine: function (t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); },
    outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1, u = t - 1; return 1 + c3 * u * u * u + c1 * u * u; }
  };

  // ------------------------------------------------------------------ deterministic random
  DB.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  DB.hash = function (n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
  DB.hash2 = function (x, y) { var s = Math.sin(x * 127.1 + y * 311.7 + 74.7) * 43758.5453123; return s - Math.floor(s); };
  DB.noise2 = function (x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = DB.hash2(xi, yi), b = DB.hash2(xi + 1, yi), c = DB.hash2(xi, yi + 1), d = DB.hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  DB.fbm2 = function (x, y, oct) {
    var s = 0, a = 0.5, n = 0;
    for (var i = 0; i < (oct || 4); i++) { s += a * DB.noise2(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; }
    return s / n;
  };

  // ------------------------------------------------------------------ colour
  DB.rgba = function (c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')'; };
  DB.mixc = function (c1, c2, t) { return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; };

  // ------------------------------------------------------------------ keyframes
  // keys: [[frame, v0, v1, ...], ...] sorted by frame. Returns an array of interpolated values.
  DB.key = function (keys, f, ease) {
    var n = keys.length;
    if (f <= keys[0][0]) return keys[0].slice(1);
    if (f >= keys[n - 1][0]) return keys[n - 1].slice(1);
    var i = 0;
    while (i < n - 2 && f > keys[i + 1][0]) i++;
    var a = keys[i], b = keys[i + 1];
    var t = (f - a[0]) / (b[0] - a[0]);
    if (ease) t = DB.ease[ease](t);
    var out = [];
    for (var k = 1; k < a.length; k++) out.push(a[k] + (b[k] - a[k]) * t);
    return out;
  };

  // ------------------------------------------------------------------ canvas helpers
  DB.roundRect = function (ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  };

  var noiseCache = {};
  // Grayscale fbm noise canvas (tileable-ish), cached. kind: 'fine' | 'cloud' | 'fiber'
  DB.noiseCanvas = function (seed, size, cells, oct, contrast) {
    var key = [seed, size, cells, oct, contrast].join('|');
    if (noiseCache[key]) return noiseCache[key];
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        // wrap so the texture tiles
        var u = x / size, v = y / size;
        var n = DB.fbm2(u * cells + seed * 13.7, v * cells + seed * 7.3, oct);
        var n2 = DB.fbm2((u - 1) * cells + seed * 13.7, v * cells + seed * 7.3, oct);
        var n3 = DB.fbm2(u * cells + seed * 13.7, (v - 1) * cells + seed * 7.3, oct);
        var n4 = DB.fbm2((u - 1) * cells + seed * 13.7, (v - 1) * cells + seed * 7.3, oct);
        var wx = u, wy = v;
        n = n * wx * wy + n2 * (1 - wx) * wy + n3 * wx * (1 - wy) + n4 * (1 - wx) * (1 - wy);
        var val = 0.5 + (n - 0.5) * (contrast || 1);
        val = val < 0 ? 0 : val > 1 ? 1 : val;
        var i = (y * size + x) * 4, p = val * 255;
        d[i] = d[i + 1] = d[i + 2] = p; d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    noiseCache[key] = c;
    return c;
  };

  // White-noise grain canvas (tileable), cached.
  DB.grainCanvas = function (seed, size) {
    var key = 'g|' + seed + '|' + size;
    if (noiseCache[key]) return noiseCache[key];
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data, r = DB.rng(seed * 977 + 13);
    for (var i = 0; i < d.length; i += 4) { var p = 128 + (r() - 0.5) * 150; d[i] = d[i + 1] = d[i + 2] = p; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    noiseCache[key] = c;
    return c;
  };

  // Film grain overlay inside the current clip, in local coordinates.
  DB.grain = function (ctx, w, h, alpha, frame, seed) {
    var c = DB.grainCanvas(1 + (seed || 0), 256);
    var ox = Math.floor(DB.hash(frame * 1.37 + (seed || 0) * 11.1) * 256);
    var oy = Math.floor(DB.hash(frame * 2.11 + (seed || 0) * 5.7) * 256);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'overlay';
    ctx.translate(-ox, -oy);
    ctx.fillStyle = ctx.createPattern(c, 'repeat');
    ctx.fillRect(ox, oy, w, h);
    ctx.restore();
  };

  // Soft mottled paper / matte surface: base colour + low-frequency blotches + fine grain.
  DB.paper = function (ctx, w, h, base, seed, o) {
    o = o || {};
    ctx.fillStyle = DB.rgba(base); ctx.fillRect(0, 0, w, h);
    var blot = o.blot === undefined ? 0.1 : o.blot;
    if (blot > 0) {
      var nc = DB.noiseCanvas(3 + (seed || 0), 256, 4, 4, 2.2);
      ctx.save();
      ctx.globalAlpha = blot; ctx.globalCompositeOperation = 'soft-light';
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(nc, 0, 0, w, h);
      ctx.restore();
    }
    var fine = o.fine === undefined ? 0.08 : o.fine;
    if (fine > 0) DB.grain(ctx, w, h, fine, 0, seed || 0);
    if (o.vignette) {
      var g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + o.vignette + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
  };

  // ------------------------------------------------------------------ text
  DB.SERIF = '"DB Serif", "Tinos", "Times New Roman", Times, serif';
  DB.font = function (ctx, size, weight, italic) {
    ctx.font = (italic ? 'italic ' : '') + (weight || 400) + ' ' + size + 'px ' + DB.SERIF;
  };
  DB.textW = function (ctx, str) { return ctx.measureText(str).width; };

  // Draw text with explicit tracking (px). align: 'left' | 'center' | 'right' (x is the anchor).
  DB.tracked = function (ctx, str, x, y, tracking, align) {
    if (!tracking) {
      ctx.textAlign = align || 'left';
      ctx.fillText(str, x, y);
      return;
    }
    var chars = Array.from(str), ws = [], total = 0, i;
    for (i = 0; i < chars.length; i++) { var w = ctx.measureText(chars[i]).width; ws.push(w); total += w + (i < chars.length - 1 ? tracking : 0); }
    var px = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    for (i = 0; i < chars.length; i++) { ctx.fillText(chars[i], px, y); px += ws[i] + tracking; }
    return total;
  };

  // Fit a string into a target ink width: returns the horizontal scale to apply (1 = unscaled).
  DB.fitX = function (ctx, str, targetW) {
    var m = ctx.measureText(str);
    var ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    return targetW / (ink || m.width);
  };

  var SCRAMBLE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789·-°{|[\\©§¶†éüñåø*]"\')^~&=<>?$@#%_/';
  function scrambleChar(seed, i, frame) {
    var h = DB.hash2(i * 7.31 + seed * 3.17, Math.floor(frame * 1.0) * 0.731 + seed);
    return SCRAMBLE.charAt(Math.floor(h * SCRAMBLE.length));
  }

  // Offscreen glyph used for the smeared / striped ghost glyphs of the typing frontier.
  var ghostCv = null, ghostCtx = null;
  function ghostGlyph(size, ch) {
    var pad = Math.ceil(size * 0.3), w = Math.ceil(size * 1.4) + pad * 2, h = Math.ceil(size * 1.5) + pad * 2;
    if (!ghostCv) { ghostCv = document.createElement('canvas'); ghostCtx = ghostCv.getContext('2d'); }
    if (ghostCv.width < w || ghostCv.height < h) { ghostCv.width = Math.max(ghostCv.width, w); ghostCv.height = Math.max(ghostCv.height, h); }
    var g = ghostCtx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ghostCv.width, ghostCv.height);
    DB.font(g, size, 400, false); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    g.fillText(ch, pad, pad + size);
    return { c: ghostCv, pad: pad, w: w, h: h };
  }
  function drawGhost(ctx, ch, x, y, w, size, strength, alpha, striped, seed, i, fr) {
    var gg = ghostGlyph(size, ch), pad = gg.pad;
    var dx = x + (w - ctx.measureText(ch).width) / 2 - pad, dy = y - pad - size;
    ctx.save();
    if (striped) {
      var row = Math.max(2, Math.round(size / 24)), n = Math.ceil(gg.h / row);
      ctx.globalAlpha = alpha;
      for (var r = 0; r < n; r++) {
        if (r % 2) continue;
        var jx = (DB.hash2(r * 1.7 + seed, fr * 0.9 + i) - 0.5) * size * 0.2 * strength;
        ctx.drawImage(gg.c, 0, r * row, gg.w, row, dx + jx - size * 0.04 * strength, dy, gg.w, row);
      }
    } else {
      var K = 6, span = size * 0.12 * strength;
      ctx.globalAlpha = alpha * 0.36;
      if (ctx.filter !== undefined) ctx.filter = 'blur(' + (size * 0.035).toFixed(2) + 'px)';
      for (var k = 0; k < K; k++) ctx.drawImage(gg.c, 0, 0, gg.w, gg.h, dx + (k / (K - 1) - 0.5) * 2 * span, dy, gg.w, gg.h);
    }
    ctx.restore();
  }

  // Caption typed with a decode/scramble front, measured frame by frame from the reference:
  //   frames t0 .. t0+s-1   random glyphs appear left to right (crisp, changing every frame)
  //   frames t0+s .. t1     the text resolves left to right behind a frontier of random glyphs that
  //                         smear out toward the leading edge; complete at t1
  //   erase: [n0, n1, ...]  from frame eraseF on, only that many characters remain (delete from the right)
  // o: { text | lines, cx | left, baseline, leading, size, t0, s, t1, p (resolve curve exponent), erase, eraseF,
  //      color, scrambleColor, fade: [f0, f1, a0], striped, seed, f }
  DB.drawTyped = function (ctx, o) {
    var lines = o.lines || [o.text];
    var f = o.f, t0 = o.t0, t1 = o.t1;
    if (f < t0) return;
    var dur = Math.max(2, t1 - t0);
    var S = o.s === undefined ? Math.max(2, Math.round(dur * 0.42)) : o.s;
    var pw = o.p || 1.1;
    var di = Math.floor(f - t0 + 1e-4), fr = Math.floor(f + 1e-6), seed = o.seed || 1;      // whole frames since the first glyph
    var baseAlpha = o.fade ? DB.lerp(o.fade[2], 1, DB.clamp((f - o.fade[0]) / (o.fade[1] - o.fade[0]))) : 1;
    DB.font(ctx, o.size, 400, false);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    var lh = o.leading || Math.round(o.size * 1.02);
    var chars = [], xs = [], ys = [], ws = [], ls = [], li, i;
    for (li = 0; li < lines.length; li++) {
      var str = lines[li], x0 = o.left !== undefined ? o.left : o.cx - ctx.measureText(str).width / 2, px = x0, y = o.baseline + li * lh;
      for (i = 0; i < str.length; i++) {
        var cw = ctx.measureText(str.charAt(i)).width;
        chars.push(str.charAt(i)); xs.push(px); ys.push(y); ws.push(cw); ls.push(li); px += cw;
      }
    }
    var N = chars.length, vis = N;
    if (o.erase) {
      var ei = fr - o.eraseF;
      vis = ei < 0 ? N : (ei < o.erase.length ? o.erase[ei] : 0);
    }
    if (vis <= 0) return;
    var resolved = 0, m = 0;
    if (di < S) m = Math.min(N, 1 + Math.floor(1.15 * (di + 1)));
    else {
      var u = DB.clamp((di - S + 1) / (dur - S + 1));
      resolved = di >= dur ? N : Math.floor(N * (1 - Math.pow(1 - u, pw)) + 1e-6);
    }
    var F = 8, CRISP = 4, col = o.color || '#fff', scol = o.scrambleColor || col;
    for (i = 0; i < vis; i++) {
      var ch = chars[i];
      if (ch === ' ') continue;
      var x = xs[i], y = ys[i], w = ws[i], sd = seed + ls[i] * 31;
      if (i < resolved) {
        ctx.globalAlpha = baseAlpha; ctx.fillStyle = col;
        if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowBlur || 0; }
        ctx.fillText(ch, x, y);
        if (o.glow) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; }
      } else if (di < S) {
        if (i < m) {
          var g = scrambleChar(sd, i, fr);
          ctx.globalAlpha = baseAlpha; ctx.fillStyle = scol;
          ctx.fillText(g, x + (w - ctx.measureText(g).width) / 2, y);
        } else if (i < m + 3 && DB.hash2(i * 3.7 + seed, fr * 0.37) < 0.45) {
          drawGhost(ctx, scrambleChar(seed + 17, i, fr), x, y, w, o.size, 1, baseAlpha * 0.7, o.striped, seed, i, fr);
        }
      } else if (i < resolved + F) {
        var q = i - resolved, g3 = scrambleChar(sd, i, fr);
        if (q <= CRISP) {
          ctx.globalAlpha = baseAlpha; ctx.fillStyle = scol;
          ctx.fillText(g3, x + (w - ctx.measureText(g3).width) / 2, y);
        } else {
          var tq = (q - CRISP) / (F - CRISP);
          drawGhost(ctx, g3, x, y, w, o.size, 0.7 + 1.5 * tq, baseAlpha * (0.95 - 0.6 * tq), o.striped, seed, i, fr);
        }
      }
    }
    ctx.globalAlpha = 1;
  };
  // ------------------------------------------------------------------ logo (traced from the reference frame)
  DB.logoPaths = (window.DB_LOGO || []).map(function (p) { return p; });
  DB.drawLogo = function (ctx, cx, cy, scale, color) {
    var paths = DB.logoPaths;
    if (!paths.length) return;
    // traced bbox: 207.7 x 183.8, origin at its top-left
    var w = 207.7, h = 183.8;
    ctx.save();
    ctx.translate(cx - w * scale / 2, cy - h * scale / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = color || '#fff';
    ctx.beginPath();
    for (var i = 0; i < paths.length; i++) {
      var p = paths[i];
      ctx.moveTo(p[0][0], p[0][1]);
      for (var k = 1; k < p.length; k++) ctx.lineTo(p[k][0], p[k][1]);
      ctx.closePath();
    }
    ctx.fill('evenodd');
    ctx.restore();
  };
})();

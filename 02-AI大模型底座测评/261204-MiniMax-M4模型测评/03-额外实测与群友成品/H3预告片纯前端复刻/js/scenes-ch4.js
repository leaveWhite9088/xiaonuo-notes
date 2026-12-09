(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  DB.paperCard = function (ctx, key, w, h, base, seed, o) {
    DB.staticLayer(ctx, key, w, h, function (g) { DB.paper(g, w, h, base, seed, o); });
  };
  DB.dots = function (ctx, pts, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { ctx.moveTo(pts[i][0] + r, pts[i][1]); ctx.arc(pts[i][0], pts[i][1], r, 0, TAU); }
    ctx.fill();
  };

  // ------------------------------------------------------------ 4 · water line drawing (dotted, morphing)
  var WATER_SHAPES = [
    [0.36, 0.10, 0.5, 0.06, 1.2, 0.04, 2.0, 0.02, 0.3, 0.012, 4.1],
    [0.30, 0.14, 2.0, 0.08, 0.3, 0.05, 1.0, 0.03, 2.2, 0.02, 0.9],
    [0.24, 0.10, 0.7, 0.07, 2.2, 0.04, 2.6, 0.03, 1.1, 0.015, 3.3]
  ];
  function shapeAt(t) {
    var u = DB.clamp(t / 1.44) * 2, i = Math.min(1, Math.floor(u)), fr = DB.ease.inOutCubic(u - i), a = WATER_SHAPES[i], b = WATER_SHAPES[i + 1], o = [];
    for (var k = 0; k < a.length; k++) o.push(a[k] + (b[k] - a[k]) * fr);
    return o;
  }
  S.waterdraw = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 1136, i, j;
      DB.paperCard(ctx, 'waterdraw', w, h, [238, 240, 243], 51, { blot: 0.05, fine: 0.0 });
      ctx.save(); ctx.scale(k, k);
      ctx.fillStyle = 'rgba(20,24,30,0.13)'; ctx.beginPath();
      for (var gy = 10; gy < 848; gy += 16) for (var gx = 10; gx < 1136; gx += 16) { ctx.moveTo(gx + 1.3, gy); ctx.arc(gx, gy, 1.3, 0, TAU); }
      ctx.fill();
      var s = shapeAt(t), cx = 470, cy = 430, N = 900, pts = [], pts2 = [], pts3 = [];
      for (i = 0; i < N; i++) {
        var th = i / N * TAU, r = s[0] + s[1] * Math.sin(2 * th + s[2]) + s[3] * Math.sin(3 * th + s[4]) + s[5] * Math.sin(5 * th + s[6]) + s[7] * Math.sin(7 * th + s[8]) + s[9] * Math.sin(11 * th + s[10]);
        var px = cx + Math.cos(th) * r * 1250, py = cy + Math.sin(th) * r * 1150;
        var hsh = DB.hash(i * 0.37);
        if (hsh < 0.9) pts.push([px, py]);
        if (i % 2 === 0 && DB.hash(i * 1.91 + 7) < 0.5) pts2.push([cx + Math.cos(th) * (r * 1250 - 24 - 16 * DB.hash(i)), cy + Math.sin(th) * (r * 1150 - 24 - 16 * DB.hash(i + 3))]);
        if (i % 3 === 0 && DB.hash(i * 2.77 + 13) < 0.3) pts3.push([cx + Math.cos(th) * (r * 1250 - 60 - 30 * DB.hash(i + 9)), cy + Math.sin(th) * (r * 1150 - 60 - 30 * DB.hash(i + 11))]);
      }
      DB.dots(ctx, pts, 3.0, '#14161a');
      DB.dots(ctx, pts2, 2.3, 'rgba(20,22,26,0.8)');
      DB.dots(ctx, pts3, 1.8, 'rgba(20,22,26,0.55)');
      ctx.restore();
      DB.grain(ctx, w, h, 0.06, f, 10);
    }
  };

  // ------------------------------------------------------------ 4 · water surface, then ice cubes
  G.water = {
    post: [0.35, 0.05],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float wl = 0.03 + 0.012 * sin(p.x * 3.0 + uTime * 0.8) + 0.007 * sin(p.x * 8.0 - uTime * 1.3);',
      '  vec3 sky = mix(vec3(0.46, 0.54, 0.58), vec3(0.86, 0.89, 0.90), smoothstep(-0.5, wl - 0.03, p.y));',
      '  vec3 deep = mix(vec3(0.52, 0.66, 0.71), vec3(0.18, 0.34, 0.42), smoothstep(wl, 0.5, p.y));',
      '  vec3 c = mix(sky, deep, smoothstep(wl - 0.004, wl + 0.004, p.y));',
      '  c += vec3(0.26) * exp(-pow((p.y - wl) / 0.02, 2.0));',
      '  float r = gfbm(vec2(p.x * 6.0 + uTime * 0.3, p.y * 14.0 - uTime * 0.5));',
      '  c += vec3(0.10, 0.12, 0.12) * smoothstep(0.52, 0.8, r) * smoothstep(wl, wl + 0.08, p.y) * (1.0 - smoothstep(0.1, 0.5, p.y));',
      '  return c;',
      '}'
    ].join('\n')
  };
  function bubble(ctx, x, y, r, a, squash) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, squash || 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(210,228,232,' + (0.1 * a) + ')'; ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.07); ctx.strokeStyle = 'rgba(245,250,252,' + a + ')'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, -2.5, -1.2); ctx.lineWidth = Math.max(1, r * 0.09); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * a) + ')'; ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.36, -r * 0.42, Math.max(0.8, r * 0.1), 0, TAU); ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fill();
    ctx.restore();
  }
  DB.bubble = bubble;
  function iceCube(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    var g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.96)'); g.addColorStop(0.45, 'rgba(196,222,226,0.92)'); g.addColorStop(1, 'rgba(120,158,166,0.9)');
    DB.roundRect(ctx, -s / 2, -s / 2, s, s, s * 0.13); ctx.fillStyle = g; ctx.fill();
    var g2 = ctx.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.42);
    g2.addColorStop(0, 'rgba(22,52,58,0.86)'); g2.addColorStop(0.7, 'rgba(52,88,96,0.6)'); g2.addColorStop(1, 'rgba(120,160,168,0)');
    DB.roundRect(ctx, -s * 0.34, -s * 0.32, s * 0.68, s * 0.64, s * 0.12); ctx.fillStyle = g2; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = s * 0.035; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.3); ctx.lineTo(-s * 0.42, -s * 0.4); ctx.lineTo(s * 0.2, -s * 0.42); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(s * 0.1, s * 0.1); ctx.lineTo(s * 0.36, -s * 0.12); ctx.stroke();
    ctx.restore();
  }
  S.watersurf = {
    gl: 'water',
    a: function (t, f) { return [f >= 288 ? 1 : 0, 0, 0, 0]; },
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(77);
      ctx.save(); ctx.scale(k, k);
      if (f >= 288) {
        // ice cubes in pale water
        var bg = ctx.createLinearGradient(0, 0, 0, 840);
        bg.addColorStop(0, '#eef6f6'); bg.addColorStop(0.55, '#d6e8ea'); bg.addColorStop(1, '#b4d0d5');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 840, 840);
        var tt = t - (288 - 262) / 25;
        iceCube(ctx, 205 + Math.sin(tt * 1.1) * 8, 560 + Math.cos(tt * 0.9) * 10, 250, -0.28 + Math.sin(tt * 0.7) * 0.04);
        iceCube(ctx, 615 + Math.cos(tt * 1.0) * 8, 262 + Math.sin(tt * 1.2) * 10, 205, 0.22 + Math.cos(tt * 0.6) * 0.04);
        iceCube(ctx, 590 + Math.sin(tt * 0.8 + 1) * 6, 650 + Math.cos(tt * 1.1) * 8, 170, -0.5);
        for (i = 0; i < 26; i++) {
          var bx = 120 + r() * 600, by0 = r() * 840, br = 4 + r() * 16, sp = 30 + r() * 60;
          bubble(ctx, bx + Math.sin(tt * 2 + i) * 5, ((by0 - tt * sp) % 840 + 840) % 840, br, 0.75, 1);
        }
        var fa = DB.smooth(0.5, 1.0, tt);
        if (fa > 0) {
          ctx.save(); ctx.translate(640 + (1 - fa) * 260, 842); ctx.rotate(-0.35);
          ctx.fillStyle = '#c9a184'; DB.roundRect(ctx, -46, -300, 92, 420, 46); ctx.fill();
          ctx.fillStyle = 'rgba(240,214,196,0.7)'; ctx.beginPath(); ctx.ellipse(0, -262, 30, 36, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
      } else {
        var wy = 445;
        for (i = 0; i < 18; i++) {
          var x0 = 20 + r() * 800, rr = 12 + r() * r() * 56, ph = r() * TAU;
          var by = wy + Math.sin(t * 1.4 + ph) * 5 - rr * 0.35 + (r() - 0.5) * 14;
          bubble(ctx, x0 + Math.sin(t * 0.7 + ph) * 6, by, rr, 0.6 + 0.4 * r(), 0.9);
        }
        var d = DB.smooth(0.55, 1.0, t), fall = DB.smooth(0.95, 1.4, t);
        if (d > 0) {
          var dy = wy + 6 + d * 60 + fall * 130, dr = 16 + d * 20;
          ctx.beginPath(); ctx.moveTo(428, dy - dr * 1.9); ctx.bezierCurveTo(428 + dr * 0.5, dy - dr * 0.9, 428 + dr, dy - dr * 0.3, 428 + dr, dy + dr * 0.2);
          ctx.arc(428, dy + dr * 0.2, dr, 0, Math.PI); ctx.bezierCurveTo(428 - dr, dy - dr * 0.3, 428 - dr * 0.5, dy - dr * 0.9, 428, dy - dr * 1.9);
          ctx.fillStyle = 'rgba(206,226,232,0.3)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(246,251,252,0.85)'; ctx.stroke();
          ctx.beginPath(); ctx.arc(428 - dr * 0.35, dy, dr * 0.16, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
        }
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.07, f, 11);
    }
  };

  // ------------------------------------------------------------ 4 · bubbles on black
  S.bubbles = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(288);
      ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      for (i = 0; i < 230; i++) {
        var br = 4 + r() * r() * 40, x0 = r() * 860 - 10, y0 = Math.pow(r(), 0.7) * 900, sp = 14 + r() * 40 + br * 0.5, ph = r() * TAU;
        var y = ((y0 - t * sp) % 900 + 900) % 900 - 30;
        bubble(ctx, x0 + Math.sin(t * 1.1 + ph) * 7, y, br, 0.55 + 0.45 * r(), 0.78 + 0.18 * Math.sin(t * 0.9 + ph));
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.06, f, 12);
    }
  };

  // ------------------------------------------------------------ 4 · BUBBLE foam lettering
  var BL = [['B', 46, 62, -0.06, 1.0], ['U', 212, 70, 0.05, 0.94], ['B', 372, 58, 0.04, 1.0], ['B', 50, 276, 0.07, 0.96], ['L', 222, 286, -0.05, 0.98], ['E', 356, 272, 0.06, 1.0]];
  // letter skeletons as flattened polylines; each is drawn as a chain of puffs
  function flatten(c, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      out.push([u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6], u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7]]);
    }
    return out;
  }
  var SHAPES = {
    B: [[[0, 0], [0, 1.25]], [[0, 0], [0.4, 0]].concat(flatten([0.4, 0, 0.86, 0, 0.86, 0.62, 0.4, 0.62], 10), [[0, 0.62]]), [[0.4, 0.62]].concat(flatten([0.4, 0.62, 0.98, 0.62, 0.98, 1.25, 0.48, 1.25], 10), [[0, 1.25]])],
    U: [[[0, 0], [0, 0.8]].concat(flatten([0, 0.8, 0, 1.4, 0.78, 1.4, 0.78, 0.8], 12), [[0.78, 0]])],
    L: [[[0, 0], [0, 1.25], [0.58, 1.25]]],
    E: [[[0.62, 0], [0, 0], [0, 1.25], [0.62, 1.25]], [[0, 0.62], [0.5, 0.62]]]
  };
  function letterPoints(ch, step) {
    var out = [];
    SHAPES[ch].forEach(function (s) {
      for (var i = 0; i + 1 < s.length; i++) {
        var x0 = s[i][0], y0 = s[i][1], x1 = s[i + 1][0], y1 = s[i + 1][1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step));
        for (var j = (i === 0 ? 0 : 1); j <= n; j++) out.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n]);
      }
    });
    return out;
  }
  var PUFFS = {};
  S.bubbletext = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 540, i, j;
      ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      DB.layer(ctx, 540, 488, 0, function (g) {
        var r = DB.rng(315);
        for (j = 0; j < BL.length; j++) {
          var L = BL[j], pts = PUFFS[L[0]] || (PUFFS[L[0]] = letterPoints(L[0], 0.085));
          g.save(); g.translate(L[1], L[2]); g.rotate(L[3]); g.scale(118 * L[4], 118 * L[4]);
          for (i = 0; i < pts.length; i++) {
            var ox = (r() - 0.5) * 0.03, oy = (r() - 0.5) * 0.03, rad = 0.2 + r() * 0.035;
            g.beginPath(); g.arc(pts[i][0] + ox, pts[i][1] + oy, rad + 0.035, 0, TAU); g.fillStyle = '#5a5884'; g.fill();
          }
          for (i = 0; i < pts.length; i++) {
            var ox2 = (r() - 0.5) * 0.03, oy2 = (r() - 0.5) * 0.03, rad2 = 0.2 + r() * 0.035;
            g.beginPath(); g.arc(pts[i][0] + ox2, pts[i][1] + oy2, rad2, 0, TAU); g.fillStyle = '#e4e2f2'; g.fill();
          }
          g.restore();
        }
        // foam cells inside the letters
        g.globalCompositeOperation = 'source-atop';
        for (j = 0; j < 900; j++) {
          var fx = r() * 540, fy = r() * 488, fr = 2 + r() * r() * 10;
          g.beginPath(); g.arc(fx, fy, fr, 0, TAU); g.fillStyle = 'rgba(52,52,92,' + (0.3 + 0.55 * r()).toFixed(2) + ')'; g.fill();
          g.beginPath(); g.arc(fx - fr * 0.3, fy - fr * 0.3, fr * 0.28, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
        }
        g.globalCompositeOperation = 'source-over';
      });
      var r2 = DB.rng(316);
      for (i = 0; i < 20; i++) {
        var bx = r2() * 540, by = r2() * 488, br = 5 + r2() * 17, ph = r2() * TAU;
        bubble(ctx, bx + Math.sin(t * 0.9 + ph) * 4, by - t * (3 + 6 * r2()), br, 0.85, 1);
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.05, f, 13);
    }
  };

  // ------------------------------------------------------------ 5 · night water with foam
  G.nightwater = {
    post: [0.5, 0.07],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 c = mix(vec3(0.025, 0.04, 0.085), vec3(0.055, 0.085, 0.15), uv.y);',
      '  float w = gfbm(vec2(p.x * 3.0 + uTime * 0.25, p.y * 9.0 - uTime * 0.4));',
      '  c += vec3(0.10, 0.13, 0.18) * smoothstep(0.6, 0.8, w) * 0.7;',
      '  float adv = smoothstep(0.25, 2.1, uTime);',
      '  float front = -0.62 + adv * 0.86 + 0.12 * sin(p.y * 5.0 + uTime * 1.2) + 0.22 * gfbm(vec2(p.y * 5.0, uTime * 0.6));',
      '  float m = smoothstep(front + 0.06, front - 0.06, p.x);',
      '  vec2 pw = p + 0.05 * vec2(gfbm(p * 7.0 + 1.0), gfbm(p * 7.0 + 9.0));',
      '  vec3 v = voro(pw * 34.0 + vec2(uTime * 0.3, 0.0));',
      '  float lace = smoothstep(0.04, 0.34, v.y - v.x);',
      '  float dens = gfbm(p * 6.0 + uTime * 0.35);',
      '  float foam = m * smoothstep(0.12, 0.55, dens + m * 0.5) * (0.35 + 0.65 * lace);',
      '  float fine = gfbm(p * 34.0 + 4.0);',
      '  c = mix(c, vec3(0.30, 0.38, 0.50), m * 0.55 * (1.0 - foam));',
      '  c = mix(c, vec3(0.88, 0.92, 0.96) * (0.8 + 0.32 * fine), foam);',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.nightwater = { gl: 'nightwater' };

  // ------------------------------------------------------------ 5 · wave rendered as blue scan lines
  S.wavelines = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, y, x;
      ctx.fillStyle = '#020306'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      ctx.lineCap = 'round';
      for (y = 92; y < 842; y += 2.6) {
        var u = (y - 92) / 750, xs = 60 + (1 - u) * (1 - u) * 140 + (1 - u) * 310 + 20 * Math.sin(u * 7.0 + t * 0.9), xe = 842;
        var b = Math.pow(1 - u, 1.3);
        var cr = Math.round(64 + 140 * b), cg = Math.round(124 + 110 * b), cb = Math.round(232 + 23 * b);
        var lg = ctx.createLinearGradient(xs, 0, xe, 0);
        lg.addColorStop(0, 'rgba(' + cr + ',' + cg + ',' + cb + ',' + (0.78 + 0.22 * b).toFixed(3) + ')');
        lg.addColorStop(0.55, 'rgba(' + cr + ',' + cg + ',' + cb + ',' + (0.42 + 0.3 * b).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(' + cr + ',' + cg + ',' + cb + ',0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.3 + 1.5 * b;
        ctx.beginPath();
        for (x = xs; x <= xe; x += 12) {
          var yy = y + 2.4 * Math.sin(x * 0.012 + t * 1.6 + u * 5.0) * (0.4 + u);
          if (x === xs) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      // crest: a curl of bright lines at the top
      for (var c = 0; c < 11; c++) {
        ctx.strokeStyle = 'rgba(170,212,255,' + (0.95 - c * 0.07).toFixed(2) + ')'; ctx.lineWidth = 2.8 - c * 0.18;
        ctx.beginPath();
        for (var a = 0; a <= 1.001; a += 0.04) {
          var ang = -2.7 + a * 4.6 + t * 0.5, rad = 66 - c * 5 - a * 16;
          var px = 528 + Math.cos(ang) * rad * 1.3, py = 148 + Math.sin(ang) * rad * 0.6;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.06, f, 14);
    }
  };

  // ------------------------------------------------------------ 5 · underwater surfer
  G.underwater = {
    post: [0.5, 0.06],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 c = mix(vec3(0.17, 0.44, 0.54), vec3(0.07, 0.28, 0.41), smoothstep(-0.5, 0.0, p.y));',
      '  c = mix(c, vec3(0.03, 0.12, 0.25), smoothstep(0.0, 0.5, p.y));',
      '  float s = gfbm(vec2(p.x * 2.0 + uTime * 0.15, p.y * 16.0 + 2.0));',
      '  c = mix(c, vec3(0.48, 0.72, 0.80), smoothstep(0.42, 0.8, s) * smoothstep(-0.12, -0.5, p.y) * 0.85);',
      '  float ray = gfbm(vec2(p.x * 5.0 - p.y * 2.2 + uTime * 0.12, 1.0));',
      '  c += vec3(0.10, 0.16, 0.16) * smoothstep(0.52, 0.85, ray) * smoothstep(0.45, -0.5, p.y);',
      '  float d = gfbm(p * 3.0 + vec2(0.0, uTime * 0.2));',
      '  c *= 0.86 + 0.28 * d;',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.surf = {
    gl: 'underwater',
    draw: function (ctx, w, h, t) {
      var k = w / 840;
      ctx.save(); ctx.scale(k, k);
      DB.layer(ctx, 840, 840, 2.2, function (g) {
        var dx = t * 22, bob = Math.sin(t * 1.3) * 7;
        g.translate(560 + dx, 372 + bob); g.rotate(-0.5 + Math.sin(t * 0.8) * 0.05); g.scale(0.62, 0.62);
        g.fillStyle = 'rgba(5,22,36,0.9)';
        g.beginPath(); g.ellipse(0, 46, 150, 15, 0, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(-40, 36); g.quadraticCurveTo(-70, -10, -34, -58); g.quadraticCurveTo(-8, -92, 22, -74);
        g.quadraticCurveTo(44, -50, 34, -14); g.quadraticCurveTo(48, 10, 40, 38); g.closePath(); g.fill();
        g.beginPath(); g.arc(10, -90, 18, 0, TAU); g.fill();
        g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = 'rgba(5,22,36,0.9)';
        g.beginPath(); g.moveTo(-26, -50); g.lineTo(-92, -22); g.stroke();
        g.beginPath(); g.moveTo(24, -52); g.lineTo(88, -34); g.stroke();
      });
      ctx.restore();
    }
  };
})();

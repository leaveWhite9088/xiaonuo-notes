(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  // ------------------------------------------------------------ offscreen layer with optional blur
  var layers = [];
  DB.layer = function (ctx, w, h, blur, fn) {
    var a = ctx.getTransform().a, pw = Math.max(1, Math.ceil(w * a)), ph = Math.max(1, Math.ceil(h * a));
    var c = layers[DB._li = ((DB._li || 0) + 1) % 6];
    if (!c) c = layers[DB._li] = document.createElement('canvas');
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    var g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph); g.setTransform(a, 0, 0, a, 0, 0);
    fn(g);
    ctx.save();
    if (blur > 0 && ctx.filter !== undefined) ctx.filter = 'blur(' + (blur * a).toFixed(2) + 'px)';
    ctx.drawImage(c, 0, 0, w, h);
    ctx.restore();
  };
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) { return DB.mixc(typeof a === 'string' ? hex(a) : a, typeof b === 'string' ? hex(b) : b, t); }
  function css(c) { return DB.rgba(c); }
  function quad(g, a, b, c, d) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); }

  // ------------------------------------------------------------ 3 · piano close-up
  // Built in 2D from three guide lines (card px): fallboard PL, black-key front ends PB,
  // white-key front edge PF. Keys shrink geometrically toward the far (upper right) end.
  var PL = [-350, 577, 740, 95], PB = [-350, 783, 715, 132], PF = [-350, 800, 900, 300];
  var NW = 18, PQ = 0.89;
  function U(i) { return (1 - Math.pow(PQ, i)) / (1 - Math.pow(PQ, NW)); }
  function onL(L, u) { return [L[0] + (L[2] - L[0]) * u, L[1] + (L[3] - L[1]) * u]; }
  function sg(i) { return Math.pow(PQ, Math.max(0, i)); }
  function isBlack(i) { var m = i % 7; return m === 0 || m === 1 || m === 3 || m === 4 || m === 5; }
  function whiteKey(g, i, press) {
    var u0 = U(i), u1 = U(i + 1), s = sg(i), warm = Math.exp(-(i - 2) / 4.5), dy = 4 * s * press;
    var A = onL(PF, u0), B = onL(PF, u1), C = onL(PL, u1), D = onL(PL, u0), hf = 44 * s + 3;
    A[1] += dy; B[1] += dy;
    var A2 = [A[0], A[1] + hf], B2 = [B[0], B[1] + hf];
    var gf = g.createLinearGradient(0, A[1], 0, A2[1]);
    gf.addColorStop(0, css(mix('#b5a98f', '#f0b06a', warm * 0.9)));
    gf.addColorStop(1, css(mix('#57503f', '#8a5630', warm * 0.7)));
    quad(g, A, B, B2, A2); g.fillStyle = gf; g.fill();
    var gt = g.createLinearGradient(A[0], A[1], D[0], D[1]);
    gt.addColorStop(0, css(mix('#d8ceba', '#f6d6a4', warm * 0.85)));
    gt.addColorStop(0.35, css(mix('#c2b9a5', '#e6bb88', warm * 0.65)));
    gt.addColorStop(0.62, css(mix('#8f887a', '#a9825c', warm * 0.5)));
    gt.addColorStop(1, css(mix('#5d584f', '#6b553d', warm * 0.4)));
    quad(g, A, B, C, D); g.fillStyle = gt; g.fill();
    g.strokeStyle = 'rgba(10,9,8,0.9)'; g.lineWidth = Math.max(0.7, 2.2 * s); g.lineJoin = 'round'; g.stroke();
  }
  function blackKey(g, i) {
    var ub = U(i + 1), s = sg(i + 0.5), hw = 0.27 * (U(i + 2) - U(i + 1)), warm = Math.exp(-(i - 2) / 4.5);
    var f0 = onL(PB, ub - hw), f1 = onL(PB, ub + hw), b0 = onL(PL, ub - hw * 0.92), b1 = onL(PL, ub + hw * 0.92), h = 22 * s + 2;
    var f0b = [f0[0], f0[1] + h], f1b = [f1[0], f1[1] + h], b0b = [b0[0], b0[1] + h];
    quad(g, f0, b0, b0b, f0b); g.fillStyle = css(mix('#161311', '#4a3020', warm * 0.5)); g.fill();
    quad(g, f0, f1, f1b, f0b); g.fillStyle = css(mix('#181513', '#8f552a', warm * 0.75)); g.fill();
    var gt = g.createLinearGradient(f0[0], f0[1], b0[0], b0[1]);
    gt.addColorStop(0, css(mix('#35302d', '#6e4c32', warm * 0.55))); gt.addColorStop(0.2, '#161616'); gt.addColorStop(1, '#070809');
    quad(g, f0, f1, b1, b0); g.fillStyle = gt; g.fill();
    g.strokeStyle = 'rgba(205,205,198,0.36)'; g.lineWidth = Math.max(0.6, 1.9 * s);
    g.beginPath(); g.moveTo(f0[0], f0[1]); g.lineTo(b0[0], b0[1]); g.stroke();
    g.strokeStyle = 'rgba(255,214,170,0.14)'; g.lineWidth = Math.max(0.5, 1.3 * s);
    g.beginPath(); g.moveTo(f1[0], f1[1]); g.lineTo(b1[0], b1[1]); g.stroke();
  }
  function keys(g, i0, i1, press) {
    var i;
    for (i = i1 - 1; i >= i0; i--) whiteKey(g, i, press(i));
    for (i = i1 - 1; i >= i0; i--) if (isBlack(i) && i + 1 < NW) blackKey(g, i);
  }
  function rail(g) {
    var A = onL(PF, 0.26), B = onL(PF, 1.04), A2 = [A[0] - 30, A[1] + 200], B2 = [B[0] + 20, B[1] + 60];
    var gr = g.createLinearGradient(0, A[1], 0, A2[1]);
    gr.addColorStop(0, '#14343a'); gr.addColorStop(0.2, '#0b2024'); gr.addColorStop(1, '#040c0e');
    quad(g, [A[0], A[1] + 10], [B[0], B[1] + 5], B2, A2); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(170,210,208,0.34)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(A[0], A[1] + 12); g.lineTo(B[0], B[1] + 6); g.stroke();
    g.strokeStyle = 'rgba(120,170,170,0.16)'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(A[0] - 10, A[1] + 70); g.lineTo(B[0], B[1] + 30); g.stroke();
  }
  function fallboard(g) {
    var A = onL(PL, 0.2), B = onL(PL, 1.05), C = [B[0] + 40, B[1] - 200], D = [A[0] - 60, A[1] - 330];
    var gf = g.createLinearGradient(0, A[1], 0, D[1]);
    gf.addColorStop(0, '#050d0f'); gf.addColorStop(0.35, '#0b2024'); gf.addColorStop(1, '#153c44');
    quad(g, A, B, C, D); g.fillStyle = gf; g.fill();
    g.strokeStyle = 'rgba(170,205,205,0.2)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
  }
  function capsule(g, a, b, ra, rb, fill) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    g.beginPath();
    g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    g.arc(b[0], b[1], rb, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    g.lineTo(a[0] - nx * ra, a[1] - ny * ra);
    g.arc(a[0], a[1], ra, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
    g.closePath(); g.fillStyle = fill; g.fill();
  }
  function finger2(g, K, T, rk, rt, lit) {
    capsule(g, K, T, rk, rt, '#6f4e3c');
    capsule(g, [K[0] - 1.5, K[1] - 3], [T[0] - 1.5, T[1] - 3], rk * 0.87, rt * 0.87, css(mix('#b4866a', '#dba882', lit)));
    capsule(g, [K[0] - rk * 0.3, K[1] - rk * 0.44], [T[0] - rt * 0.25, T[1] - rt * 0.44], rk * 0.28, rt * 0.28, 'rgba(232,196,166,0.5)');
    var a = Math.atan2(T[1] - K[1], T[0] - K[0]);
    g.save(); g.translate(T[0], T[1]); g.rotate(a);
    g.beginPath(); g.ellipse(rt * 0.22, -rt * 0.12, rt * 0.62, rt * 0.44, 0, 0, TAU); g.fillStyle = 'rgba(244,222,206,0.8)'; g.fill();
    g.restore();
  }
  // left hand reaching in from the right; fingers rest on white keys i0..i0+3 (index on i0+3)
  function hand2(g, i0, t, ph, sc, shadow) {
    var tips = [], kn = [], i, p, a, L;
    var pr = function (i) { return 0.5 + 0.5 * Math.sin(t * TAU * (0.62 + i * 0.07) + ph + i * 1.9); };
    for (i = 0; i < 4; i++) {
      var u = (U(i0 + 3 - i) + U(i0 + 4 - i)) / 2, b = onL(PB, u), f = onL(PF, u);
      p = pr(i);
      var d = 0.3 - 0.1 * p;
      tips.push([b[0] + (f[0] - b[0]) * d, b[1] + (f[1] - b[1]) * d]);
      a = (-24 + (i - 1.5) * 8) * Math.PI / 180; L = (250 - i * 12) * sc;
      kn.push([tips[i][0] + Math.cos(a) * L, tips[i][1] + Math.sin(a) * L]);
    }
    var kc = [(kn[0][0] + kn[1][0] + kn[2][0] + kn[3][0]) / 4, (kn[0][1] + kn[1][1] + kn[2][1] + kn[3][1]) / 4];
    var W = [kc[0] + 190 * sc, kc[1] + 62 * sc], E = [W[0] + 520 * sc, W[1] + 300 * sc];
    if (shadow) {
      for (i = 3; i >= 0; i--) capsule(g, [kn[i][0] + 14 * sc, kn[i][1] + 22 * sc], [tips[i][0] + 12 * sc, tips[i][1] + 18 * sc], 36 * sc, 28 * sc, 'rgba(0,0,0,0.22)');
      capsule(g, [W[0] + 30 * sc, W[1] + 60 * sc], [E[0], E[1] + 60 * sc], 150 * sc, 230 * sc, 'rgba(0,0,0,0.25)');
      return;
    }
    // sleeve
    capsule(g, [W[0] + 24 * sc, W[1] + 26 * sc], E, 138 * sc, 226 * sc, '#857c68');
    capsule(g, [W[0] + 30 * sc, W[1] - 4 * sc], E, 126 * sc, 210 * sc, '#cdc3ae');
    capsule(g, [W[0] + 80 * sc, W[1] - 50 * sc], [E[0], E[1] - 60 * sc], 60 * sc, 120 * sc, 'rgba(238,230,212,0.45)');
    capsule(g, [W[0] - 10 * sc, W[1] + 8 * sc], [W[0] + 52 * sc, W[1] + 34 * sc], 122 * sc, 132 * sc, '#b3a994');
    // back of the hand
    for (i = 3; i >= 0; i--) capsule(g, kn[i], W, 42 * sc, 80 * sc, '#7d5b47');
    for (i = 3; i >= 0; i--) capsule(g, [kn[i][0] - 3 * sc, kn[i][1] - 8 * sc], [W[0] - 6 * sc, W[1] - 16 * sc], 36 * sc, 72 * sc, css(mix('#b4866a', '#cc9c79', 0.5)));
    // thumb (upper side) then fingers, index first
    var tu = (U(i0 + 5) + U(i0 + 6)) / 2, tb = onL(PB, tu), tf = onL(PF, tu);
    var TT = [tb[0] + (tf[0] - tb[0]) * 0.6, tb[1] + (tf[1] - tb[1]) * 0.6];
    finger2(g, [kc[0] + 60 * sc, kc[1] - 50 * sc], TT, 34 * sc, 26 * sc, 0.5);
    for (i = 0; i < 4; i++) finger2(g, kn[i], tips[i], (33 - i * 2) * sc, (25 - i * 1.5) * sc, 0.75 - i * 0.12);
  }
  function glint(g, x, y, r, a) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,196,120,' + a + ')'); gr.addColorStop(0.4, 'rgba(250,140,70,' + a * 0.45 + ')'); gr.addColorStop(1, 'rgba(240,110,50,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  S.piano = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840;
      ctx.save(); ctx.scale(k, k);
      var bg = ctx.createLinearGradient(0, 0, 700, 500);
      bg.addColorStop(0, '#17424a'); bg.addColorStop(0.5, '#0e2a2f'); bg.addColorStop(1, '#060f11');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 840, 840);
      // warm window glow, top left
      var wg = ctx.createRadialGradient(205, 6, 4, 205, 6, 170);
      wg.addColorStop(0, 'rgba(246,200,156,0.95)'); wg.addColorStop(0.3, 'rgba(214,150,100,0.45)'); wg.addColorStop(1, 'rgba(200,130,80,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, 840, 420);
      var np = function (i) { return i >= 3 && i <= 6 ? 0.5 + 0.5 * Math.sin(t * TAU * (0.62 + (i - 3) * 0.07) + 0.3 + (i - 3) * 1.9) : 0; };
      var fp = function (i) { return i >= 9 && i <= 12 ? 0.5 + 0.5 * Math.sin(t * TAU * (0.62 + (i - 9) * 0.07) + 2.1 + (i - 9) * 1.9) : 0; };
      // far layer (soft focus): fallboard, far keys, far hand
      DB.layer(ctx, 840, 840, 2.8, function (g) {
        fallboard(g);
        keys(g, 9, NW, fp);
        hand2(g, 9, t, 2.1, 0.55, false);
      });
      // mid layer (sharp)
      DB.layer(ctx, 840, 840, 0, function (g) {
        keys(g, 3, 9, np);
        rail(g);
        glint(g, 205, 632, 70, 0.8); glint(g, 318, 580, 54, 0.65); glint(g, 96, 676, 60, 0.6); glint(g, 420, 520, 40, 0.4);
        hand2(g, 3, t, 0.3, 1, true);
        hand2(g, 3, t, 0.3, 1, false);
      });
      // near layer (slightly soft)
      DB.layer(ctx, 840, 840, 1.5, function (g) { keys(g, 0, 3, function () { return 0; }); });
      // warm spill from the left, cool falloff to the right
      var sp = ctx.createRadialGradient(40, 660, 20, 40, 660, 560);
      sp.addColorStop(0, 'rgba(255,150,70,0.3)'); sp.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = sp; ctx.fillRect(0, 0, 840, 840);
      var vg = ctx.createRadialGradient(420, 420, 260, 420, 420, 640);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, 840, 840);
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 8);
    }
  };

  // ------------------------------------------------------------ 3 · piano waveform on a stave card
  S.pianowave = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, j;
      DB.paper(ctx, w, h, [106, 114, 102], 41, { blot: 0.2, fine: 0.0 });
      ctx.save(); ctx.scale(k, k);
      ctx.strokeStyle = 'rgba(36,40,34,0.66)'; ctx.lineWidth = 1.7;
      var staves = [[33, 72, 112, 144, 177], [630, 669, 709, 741, 781]];
      for (i = 0; i < 2; i++) for (j = 0; j < 5; j++) {
        var y = staves[i][j];
        ctx.beginPath(); ctx.moveTo(0, y + (DB.hash(j + i * 7) - 0.5) * 2); ctx.lineTo(840, y + (DB.hash(j * 3 + i) - 0.5) * 2); ctx.stroke();
      }
      var cy = 394;
      ctx.strokeStyle = 'rgba(214,236,230,0.4)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(840, cy); ctx.stroke();
      for (i = 0; i < 20; i++) {
        var x = 12 + i * 43, env = 0.45 + 0.55 * DB.smooth(0, 5, i) * (1 - 0.25 * DB.smooth(14, 19, i));
        var hh = (14 + 76 * (0.5 + 0.5 * Math.sin(t * (2.6 + i * 0.17) + i * 1.7)) * env);
        ctx.fillStyle = 'rgba(210,240,232,0.2)'; DB.roundRect(ctx, x - 9, cy - hh - 4, 18, hh * 2 + 8, 6); ctx.fill();
        ctx.fillStyle = '#d9f0ea'; DB.roundRect(ctx, x - 5, cy - hh, 10, hh * 2, 3); ctx.fill();
        var n = Math.round(5 + hh / 6);
        for (j = 1; j <= n; j++) {
          var a = 0.58 * (1 - j / (n + 1));
          ctx.fillStyle = 'rgba(200,228,220,' + a.toFixed(3) + ')';
          ctx.fillRect(x - 2, cy - hh - j * 13 - 2, 4, 4); ctx.fillRect(x - 2, cy + hh + j * 13 - 2, 4, 4);
        }
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.13, f, 9);
    }
  };

  // ------------------------------------------------------------ 3 · PIANO card
  G.rust = {
    post: [0.45, 0.085],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float n = gfbm(p * 2.2 + 3.0);',
      '  vec3 c = mix(vec3(0.50, 0.385, 0.27), vec3(0.63, 0.52, 0.385), n);',
      '  vec2 q1 = (p - vec2(-0.13, 0.02)) * vec2(1.05, 1.25);',
      '  float b1 = exp(-dot(q1, q1) * 2.1);',
      '  c = mix(c, vec3(0.45, 0.20, 0.125), b1 * smoothstep(0.28, 0.68, gfbm(p * 3.0 + 11.0)) * 0.9);',
      '  vec2 q2 = (p - vec2(0.06, -0.3)) * vec2(1.5, 2.1);',
      '  float b2 = exp(-dot(q2, q2) * 2.4);',
      '  c = mix(c, vec3(0.76, 0.71, 0.60), b2 * smoothstep(0.32, 0.68, gfbm(p * 3.5 + 21.0)) * 0.85);',
      '  float e = smoothstep(0.3, 0.72, length(p));',
      '  c = mix(c, vec3(0.49, 0.49, 0.39), e * 0.5 * gfbm(p * 2.0 + 5.0));',
      '  return c;',
      '}'
    ].join('\n')
  };
  var LOREM = 'vitae lectus sed dictum risus aliquam ut cras aenean purus platea ante luctus nunc ornare curae fermentum massa inceptos porta bibendum suscipit mus eros congue per pharetra dictumst himenaeos gravida quisque nostra';
  var PCOLS = [[18, 250, 360], [43, 240, 330], [70, 262, 300], [94, 246, 350], [118, 255, 320], [143, 236, 360], [166, 258, 330], [188, 244, 340], [216, 250, 310], [278, 300, 250], [376, 262, 280], [400, 250, 300], [425, 270, 260], [449, 244, 330], [480, 252, 320], [505, 240, 340], [533, 258, 300], [590, 246, 330], [670, 252, 320], [765, 244, 340], [827, 300, 230]];
  S.pianocard = {
    gl: 'rust',
    draw: function (ctx, w, h) {
      var k = w / 840, i;
      ctx.save(); ctx.scale(k, k);
      for (i = 0; i < PCOLS.length; i++) {
        var c = PCOLS[i], s = LOREM.slice((i * 23) % 120, (i * 23) % 120 + 60);
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.PI / 2);
        DB.font(ctx, 12.5, 400, false); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = 'rgba(222,206,150,' + (0.5 + 0.4 * DB.hash(i * 3.3)).toFixed(2) + ')';
        ctx.fillText(s, 0, 0, c[2]);
        ctx.restore();
      }
      DB.textBox(ctx, 'PIANO', 446, 805, 486, 577, 400, false, '#f5f0e6');
      ctx.restore();
    }
  };
})();

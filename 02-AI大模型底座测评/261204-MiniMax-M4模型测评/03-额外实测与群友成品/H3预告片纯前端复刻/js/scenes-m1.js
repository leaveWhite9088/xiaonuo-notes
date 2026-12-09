(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  function still(ctx, w, h, fn) {
    var k = h / 840, W = w / k;
    ctx.save(); ctx.scale(k, k);
    fn(W, 840, W / 2);
    ctx.restore();
  }
  DB.still = still;
  function bg(ctx, W, c0, c1) {
    var g = ctx.createLinearGradient(0, 0, 0, 840);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 840);
  }
  function vig(ctx, W, a) {
    var g = ctx.createRadialGradient(W / 2, 420, 240, W / 2, 420, Math.max(W, 840) * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 840);
  }

  // m00 · acorn
  S.m00 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#e2d2ac', '#cdb98e'); vig(ctx, W, 0.3);
    ctx.save(); ctx.translate(cx, 440);
    var ng = ctx.createRadialGradient(-50, -20, 20, 0, 30, 210);
    ng.addColorStop(0, '#b98248'); ng.addColorStop(0.6, '#8a5526'); ng.addColorStop(1, '#4e2c12');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(-128, -70); ctx.bezierCurveTo(-150, 60, -80, 190, 0, 232); ctx.bezierCurveTo(80, 190, 150, 60, 128, -70); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 2;
    for (var i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 22, -70); ctx.quadraticCurveTo(i * 26, 60, i * 6, 220); ctx.stroke(); }
    var cg = ctx.createLinearGradient(0, -190, 0, -50);
    cg.addColorStop(0, '#6a4a2a'); cg.addColorStop(1, '#3a2412');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(-150, -62); ctx.bezierCurveTo(-160, -170, -70, -200, 0, -200); ctx.bezierCurveTo(70, -200, 160, -170, 150, -62); ctx.quadraticCurveTo(0, -30, -150, -62); ctx.fill();
    for (var r = 0; r < 6; r++) for (var c = -7; c <= 7; c++) {
      var x = c * 21 + (r % 2) * 10, y = -180 + r * 22 + Math.abs(c) * 2.5;
      if (Math.abs(x) > 150 - r * 2) continue;
      ctx.fillStyle = 'rgba(' + (90 + (r * 7 + c * 13) % 40) + ',' + (62 + (r * 5 + c * 7) % 30) + ',34,0.9)';
      ctx.beginPath(); ctx.arc(x, y, 10, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -196); ctx.quadraticCurveTo(6, -236, 26, -252); ctx.stroke();
    ctx.restore();
  }); } };

  // m01 · hydrangea
  S.m01 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#243a7c', '#12204e'); vig(ctx, W, 0.45);
    var r = DB.rng(1191), i, j;
    for (i = 0; i < 130; i++) {
      var a = r() * TAU, rad = Math.sqrt(r()) * 238, x = cx + Math.cos(a) * rad, y = 420 + Math.sin(a) * rad * 0.96, s = 26 + r() * 14;
      var tone = 0.55 + 0.45 * (1 - (y - 180) / 480) + (r() - 0.5) * 0.2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r() * TAU);
      for (j = 0; j < 4; j++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = 'rgb(' + Math.round(150 * tone + 40) + ',' + Math.round(190 * tone + 40) + ',' + Math.round(230 * tone + 20) + ')';
        ctx.beginPath(); ctx.ellipse(s * 0.55, 0, s * 0.55, s * 0.42, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(30,50,110,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.fillStyle = 'rgba(240,248,255,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }); } };

  // m02 · botanical leaf
  S.m02 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [232, 220, 192], 1210, { blot: 0.14, fine: 0.0 });
    ctx.fillStyle = 'rgba(90,70,40,0.5)'; ctx.font = '400 13px ' + DB.SERIF;
    for (var i = 0; i < 7; i++) ctx.fillText('folium rotundum', W - 150, 60 + i * 17);
    ctx.fillText('Fig. 1.  Tabacum', cx - 46, 800);
    var lg = ctx.createRadialGradient(cx - 60, 330, 30, cx, 420, 300);
    lg.addColorStop(0, '#b9cc7c'); lg.addColorStop(1, '#8ea456');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(cx, 420, 268, 290, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,96,40,0.75)'; ctx.lineWidth = 2;
    for (i = 0; i < 18; i++) {
      var a = -Math.PI / 2 + (i - 8.5) * 0.33;
      ctx.beginPath(); ctx.moveTo(cx, 690); ctx.quadraticCurveTo(cx + Math.cos(a) * 150, 420 + Math.sin(a) * 150 + 60, cx + Math.cos(a) * 262, 420 + Math.sin(a) * 280); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(60,84,34,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, 690); ctx.lineTo(cx, 800); ctx.stroke();
  }); } };

  // m03 · fingerprint
  function ridges(ctx, cx, cy, rx, ry, n, col, seed) {
    var r = DB.rng(seed), i, a;
    for (i = 1; i <= n; i++) {
      var u = i / n, wob = r() * TAU;
      ctx.beginPath();
      for (a = 0; a <= TAU + 0.01; a += 0.06) {
        var k = 1 + 0.05 * Math.sin(a * 3 + wob) + 0.03 * Math.sin(a * 7 + i);
        var x = cx + Math.cos(a) * rx * u * k, y = cy + Math.sin(a) * ry * u * k + 26 * u * u * Math.sin(a);
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col; ctx.lineWidth = 1.6 + 1.2 * u;
      ctx.setLineDash([18 + r() * 40, 4 + r() * 9]); ctx.lineDashOffset = r() * 60;
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  DB.ridges = ridges;
  S.m03 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [236, 228, 212], 1225, { blot: 0.1, fine: 0.0 });
    ridges(ctx, cx, 430, 232, 300, 34, 'rgba(128,108,86,0.8)', 1225);
  }); } };

  // m04 · agate
  G.m04 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float a = atan(p.y, p.x);',
    '  float rr = length(p) + 0.035 * sin(a * 7.0) + 0.02 * sin(a * 13.0 + 1.0) + 0.03 * fbm(p * 4.0);',
    '  float rings = 0.5 + 0.5 * sin(rr * 46.0);',
    '  vec3 c = mix(vec3(0.60, 0.71, 0.75), vec3(0.87, 0.93, 0.94), rings);',
    '  c = mix(c, vec3(0.56, 0.42, 0.34), smoothstep(0.12, 0.0, rr));',
    '  c *= 0.9 + 0.2 * fbm(p * 9.0);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m04 = { gl: 'm04' };

  // m05 · bracelet of leaves
  S.m05 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [112, 80, 50], 1242, { blot: 0.3, fine: 0.16 });
    var r = DB.rng(1242), i;
    for (i = 0; i < 30; i++) {
      var a = i / 30 * TAU + 0.2, rad = 262 + (r() - 0.5) * 12, x = cx + Math.cos(a) * rad, y = 430 + Math.sin(a) * rad;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2 + (r() - 0.5) * 0.5);
      var pod = i % 7 === 3;
      ctx.fillStyle = pod ? '#c9c08a' : 'rgb(' + Math.round(96 + r() * 40) + ',' + Math.round(132 + r() * 40) + ',' + Math.round(60 + r() * 30) + ')';
      ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -15 - r() * 6, 30, 0); ctx.quadraticCurveTo(0, 15 + r() * 6, -30, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(30,50,16,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.stroke();
      ctx.restore();
    }
    for (i = 0; i < 5; i++) {
      ctx.save(); ctx.translate(cx - 300 + i * 26, 250 + i * 46); ctx.rotate(-0.5 + i * 0.2);
      ctx.fillStyle = '#b7a56c'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }); } };

  // m06 · amber
  G.m06 = { post: [0.45, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 bgc = mix(vec3(0.34, 0.23, 0.15), vec3(0.19, 0.12, 0.08), fbm(p * 5.0));',
    '  vec2 q = p * vec2(1.15, 1.0) + 0.03 * vec2(fbm(p * 3.0), fbm(p * 3.0 + 5.0));',
    '  float r = length(q);',
    '  float m = smoothstep(0.43, 0.39, r);',
    '  vec3 am = mix(vec3(0.88, 0.82, 0.38), vec3(0.62, 0.56, 0.20), smoothstep(0.0, 0.4, r));',
    '  am = mix(am, vec3(0.96, 0.93, 0.64), smoothstep(0.5, 0.9, fbm(q * 6.0 + 2.0)) * 0.6);',
    '  float inc = smoothstep(0.6, 0.68, fbm(q * 7.0 + 11.0)) * smoothstep(0.3, 0.1, r);',
    '  am = mix(am, vec3(0.20, 0.12, 0.06), inc);',
    '  am += vec3(0.25) * smoothstep(0.12, 0.0, length(q - vec2(-0.15, -0.18)));',
    '  return mix(bgc, am, m);',
    '}'
  ].join('\n') };
  S.m06 = { gl: 'm06' };

  // m07 · hand on a speaker
  S.m07 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#c4c4c4', '#a9a9a9');
    ctx.save(); ctx.translate(cx, 420);
    for (var i = 0; i < 26; i++) {
      var rad = 62 + i * 11.5;
      ctx.strokeStyle = 'rgba(70,70,72,0.75)'; ctx.lineWidth = 4.2;
      ctx.setLineDash([rad * 0.16, rad * 0.055]); ctx.lineDashOffset = i * 7;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = '#d6d6d6'; ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,90,92,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(cx + 30, 470); ctx.rotate(0.5);
    var sg = ctx.createLinearGradient(-50, 0, 50, 0);
    sg.addColorStop(0, '#e6bda2'); sg.addColorStop(1, '#b98a70');
    ctx.fillStyle = sg; DB.roundRect(ctx, -44, -30, 88, 520, 44); ctx.fill();
    ctx.fillStyle = 'rgba(246,226,212,0.8)'; ctx.beginPath(); ctx.ellipse(0, -2, 28, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8f8f92'; DB.roundRect(ctx, -70, 380, 190, 200, 30); ctx.fill();
    ctx.restore();
  }); } };

  // m08 · red and white marble
  G.m08 = { post: [0.3, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec2 q = p * 1.1;',
    '  vec2 w = q + 0.35 * vec2(fbm(q * 2.0 + 1.0), fbm(q * 2.0 + 7.0));',
    '  float s = sin(w.x * 7.0 + w.y * 5.0 + 3.0 * fbm(w * 2.5));',
    '  float red = smoothstep(0.15, 0.55, s);',
    '  vec3 c = mix(vec3(0.97, 0.95, 0.93), vec3(0.80, 0.06, 0.10), red);',
    '  float d = length(q);',
    '  c = mix(c, vec3(0.93, 0.90, 0.88), smoothstep(0.41, 0.46, d));',
    '  c *= 0.92 + 0.12 * fbm(q * 12.0);',
    '  c += vec3(0.12) * smoothstep(0.1, 0.0, length(q - vec2(-0.16, -0.18)));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m08 = { gl: 'm08' };

  // m09 · photographs scattered on a dark floor
  S.m09 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#3a3026', '#1c1610');
    var g = ctx.createRadialGradient(cx, 430, 10, cx, 430, 520);
    g.addColorStop(0, 'rgba(255,220,170,0.75)'); g.addColorStop(0.4, 'rgba(190,140,90,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 840);
    var r = DB.rng(1267), i;
    for (i = 0; i < 46; i++) {
      var a = r() * TAU, rad = 70 + r() * 380, x = cx + Math.cos(a) * rad * 1.2, y = 440 + Math.sin(a) * rad * 0.8, s = 34 + r() * 34;
      ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 2.4);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-s / 2 + 4, -s * 0.38 + 5, s, s * 0.76);
      ctx.fillStyle = 'rgb(' + Math.round(170 + r() * 70) + ',' + Math.round(160 + r() * 70) + ',' + Math.round(140 + r() * 70) + ')';
      ctx.fillRect(-s / 2, -s * 0.38, s, s * 0.76);
      ctx.fillStyle = 'rgba(40,34,28,0.7)'; ctx.fillRect(-s * 0.3, -s * 0.2, s * 0.26, s * 0.42); ctx.fillRect(s * 0.05, -s * 0.1, s * 0.22, s * 0.34);
      ctx.restore();
    }
    ctx.fillStyle = '#0c0a08'; ctx.beginPath(); ctx.ellipse(cx - 10, 430, 86, 100, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.arc(cx - 10, 400, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c9bfae'; ctx.beginPath(); ctx.arc(W - 150, 110, 60, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.beginPath(); ctx.arc(W - 150, 110, 22, 0, TAU); ctx.fill();
    vig(ctx, W, 0.6);
  }); } };

  // m10 · people in a circle
  S.m10 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#7d8183', '#5e6264');
    var r = DB.rng(1271), i;
    for (i = 0; i < 9; i++) {
      var a = i / 9 * TAU + 0.3, rad = 150;
      ctx.save(); ctx.translate(cx + Math.cos(a) * rad, 420 + Math.sin(a) * rad); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgb(' + Math.round(26 + r() * 30) + ',' + Math.round(28 + r() * 30) + ',' + Math.round(36 + r() * 40) + ')';
      DB.roundRect(ctx, -34, -62, 68, 124, 22); ctx.fill();
      ctx.fillStyle = '#c99a7c'; ctx.beginPath(); ctx.arc(0, -78, 22, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c99a7c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(-66, 20); ctx.moveTo(30, -30); ctx.lineTo(66, 20); ctx.stroke();
      ctx.strokeStyle = 'rgb(' + Math.round(30 + r() * 60) + ',' + Math.round(40 + r() * 60) + ',' + Math.round(60 + r() * 80) + ')'; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(-16, 56); ctx.lineTo(-26, 120); ctx.moveTo(16, 56); ctx.lineTo(26, 120); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = '#f4f4f2'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, 420, 310, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 60); ctx.lineTo(cx, 780); ctx.stroke();
  }); } };

  // m11 · pastel vortex
  G.m11 = { post: [0.3, 0.04], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p), a = atan(p.y, p.x);',
    '  float s = sin(a * 3.0 + r * 9.0 + 2.0 * fbm(p * 2.0));',
    '  vec3 c = mix(vec3(0.80, 0.86, 0.96), vec3(0.62, 0.56, 0.88), 0.5 + 0.5 * s);',
    '  c = mix(c, vec3(0.96, 0.80, 0.88), 0.5 + 0.5 * sin(a * 2.0 - r * 6.0));',
    '  c = mix(c, vec3(0.55, 0.80, 0.93), smoothstep(0.32, 0.0, r) * 0.85);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m11 = { gl: 'm11' };

  // m12 · red disc with blocks
  S.m12 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#d6d6de', '#b9b9c4');
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 16, 446, 300, 290, 0, 0, TAU); ctx.fill();
    var g = ctx.createRadialGradient(cx - 80, 300, 20, cx, 420, 300);
    g.addColorStop(0, '#e8203c'); g.addColorStop(1, '#a80c22');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 420, 290, 0, TAU); ctx.fill();
    function box(x, y, w2, h2, dx, dy, c0, c1, c2) {
      ctx.fillStyle = c0; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w2, y); ctx.lineTo(x + w2 + dx, y + dy); ctx.lineTo(x + dx, y + dy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.lineTo(x + dx, y + dy + h2); ctx.lineTo(x, y + h2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + w2 + dx, y + dy); ctx.lineTo(x + w2 + dx, y + dy + h2); ctx.lineTo(x + dx, y + dy + h2); ctx.closePath(); ctx.fill();
    }
    box(cx - 150, 330, 190, 70, 60, -50, '#f0a040', '#d07a20', '#e89030');
    box(cx - 60, 420, 200, 80, 60, -50, '#2a7fd0', '#1c5a9a', '#2468b0');
    var r = DB.rng(1276), i;
    for (i = 0; i < 9; i++) {
      var a = i / 9 * TAU + 0.4, x = cx + Math.cos(a) * 232, y = 420 + Math.sin(a) * 232;
      var sg = ctx.createRadialGradient(x - 6, y - 7, 2, x, y, 22);
      sg.addColorStop(0, '#ff7a86'); sg.addColorStop(1, '#8a0a1a');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, 20 + r() * 4, 0, TAU); ctx.fill();
    }
  }); } };

  // m13 · blue planet with silhouettes
  G.m13 = { post: [0.5, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p);',
    '  vec3 c = vec3(0.01, 0.03, 0.09);',
    '  float m = smoothstep(0.56, 0.52, r);',
    '  vec3 pl = mix(vec3(0.10, 0.42, 0.78), vec3(0.02, 0.12, 0.36), smoothstep(0.0, 0.56, r));',
    '  pl += vec3(0.25, 0.35, 0.4) * smoothstep(0.55, 0.8, fbm(p * 4.0 + 3.0)) * 0.5;',
    '  float st = step(0.985, hash21(floor(p * 190.0)));',
    '  pl += vec3(0.9) * st * smoothstep(0.2, 0.5, r);',
    '  c = mix(c, pl, m);',
    '  c += vec3(0.1, 0.3, 0.6) * exp(-pow((r - 0.55) / 0.03, 2.0)) * 0.6;',
    '  return c;',
    '}'
  ].join('\n') };
  S.m13 = { gl: 'm13', draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    ctx.fillStyle = '#030812';
    var xs = [-250, -150, -40, 60, 150, 250], hs = [150, 190, 170, 210, 160, 140];
    for (var i = 0; i < xs.length; i++) {
      var x = cx + xs[i], hh = hs[i];
      ctx.beginPath(); ctx.arc(x, 840 - hh, 20, 0, TAU); ctx.fill();
      DB.roundRect(ctx, x - 30, 840 - hh + 16, 60, hh, 18); ctx.fill();
    }
  }); } };

  // m14 · earth in a glass sphere on grass
  G.m14 = { post: [0.45, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float n = fbm(p * 14.0), n2 = fbm(p * 40.0);',
    '  vec3 c = mix(vec3(0.20, 0.36, 0.06), vec3(0.52, 0.68, 0.14), n);',
    '  c *= 0.7 + 0.6 * n2;',
    '  c = mix(c, vec3(0.74, 0.80, 0.22), smoothstep(0.62, 0.8, fbm(p * 6.0 + 9.0)) * 0.6);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m14 = { gl: 'm14', draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx + 20, 660, 290, 40, 0, 0, TAU); ctx.fill();
    var g = ctx.createRadialGradient(cx - 80, 300, 20, cx, 420, 300);
    g.addColorStop(0, '#9cc4e8'); g.addColorStop(0.6, '#3f78b8'); g.addColorStop(1, '#1c3c78');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 420, 286, 0, TAU); ctx.fill();
    var r = DB.rng(1280), i;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, 420, 286, 0, TAU); ctx.clip();
    for (i = 0; i < 26; i++) {
      var x = cx + (r() - 0.5) * 520, y = 420 + (r() - 0.5) * 520, s = 30 + r() * 80;
      ctx.fillStyle = 'rgba(245,248,252,' + (0.5 + 0.4 * r()).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.45, r() * 3, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(235,245,250,0.85)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, 420, 290, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, 420, 258, -2.6, -1.8); ctx.stroke();
  }); } };

  // m15 · birds in a circle
  S.m15 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#eeeeec', '#dcdcd8');
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(cx, 420, 300, 0, TAU); ctx.fill();
    var r = DB.rng(1282), i;
    for (i = 0; i < 13; i++) {
      var a = i / 13 * TAU - 1.3, rad = 232;
      DB.drawBird(ctx, cx + Math.cos(a) * rad, 420 + Math.sin(a) * rad, 0.8 + r() * 0.3, a + Math.PI / 2 + (r() - 0.5) * 0.6, Math.sin(i * 1.7) * 0.9);
    }
  }); } };

  // m16 · cell
  G.m16 = { post: [0.5, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = mix(vec3(0.05, 0.06, 0.06), vec3(0.15, 0.16, 0.15), fbm(p * 4.0));',
    '  float r = length(p);',
    '  float m = smoothstep(0.41, 0.38, r);',
    '  vec3 cell = mix(vec3(0.88, 0.86, 0.80), vec3(0.60, 0.65, 0.68), smoothstep(0.1, 0.4, r));',
    '  float org = smoothstep(0.2, 0.12, length((p - vec2(0.02, 0.0)) * vec2(1.0, 1.5)) + 0.06 * fbm(p * 9.0));',
    '  cell = mix(cell, vec3(0.20, 0.17, 0.12), org);',
    '  vec3 v = voro(p * 14.0);',
    '  cell = mix(cell, vec3(0.45, 0.40, 0.34), smoothstep(0.12, 0.05, v.x) * (1.0 - org) * 0.7);',
    '  cell += vec3(0.2) * smoothstep(0.06, 0.0, length(p - vec2(-0.18, -0.2)));',
    '  return mix(c, cell, m);',
    '}'
  ].join('\n') };
  S.m16 = { gl: 'm16' };

  // m17 · wood rings over a fingerprint
  S.m17 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [236, 226, 204], 1286, { blot: 0.12, fine: 0.0 });
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 412); ctx.clip();
    ctx.fillStyle = '#b08a56'; ctx.fillRect(0, 0, W, 412);
    var i, a;
    for (i = 1; i <= 44; i++) {
      ctx.beginPath();
      for (a = 0; a <= TAU + 0.01; a += 0.05) {
        var k = 1 + 0.03 * Math.sin(a * 4 + i * 0.7);
        var x = cx + Math.cos(a) * i * 15 * k, y = 150 + Math.sin(a) * i * 11.5 * k;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 ? 'rgba(86,56,26,0.75)' : 'rgba(210,170,110,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 412, W, 428); ctx.clip();
    ridges(ctx, cx, 640, 330, 300, 30, 'rgba(70,46,22,0.85)', 1286);
    ctx.restore();
  }); } };

  // m18 · dandelion on warm bokeh
  G.m18 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = mix(vec3(0.93, 0.84, 0.58), vec3(0.80, 0.66, 0.38), smoothstep(-0.5, 0.5, p.y));',
    '  vec3 v = voro(p * 5.0 + 3.0);',
    '  c += vec3(0.16, 0.13, 0.06) * smoothstep(0.3, 0.05, v.x) * (0.4 + 0.6 * v.z);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m18 = { gl: 'm18', draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    var r = DB.rng(1288), i, q;
    ctx.strokeStyle = 'rgba(250,250,244,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, 840); ctx.lineTo(cx, 440); ctx.stroke();
    for (i = 0; i < 170; i++) {
      var a = r() * TAU, rad = 150 * (0.5 + 0.5 * r()), px = cx + Math.cos(a) * rad, py = 420 + Math.sin(a) * rad;
      ctx.strokeStyle = 'rgba(255,255,250,' + (0.4 + 0.5 * r()).toFixed(2) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, 420); ctx.lineTo(px, py); ctx.stroke();
      for (q = 0; q < 5; q++) { var b = a + (q - 2) * 0.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(b) * 10, py + Math.sin(b) * 10); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255,255,250,0.95)'; ctx.beginPath(); ctx.arc(cx, 420, 12, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,250,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, 420, 190, 0, TAU); ctx.stroke();
  }); } };

  // m19 · amber sphere with roots
  S.m19 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#f6f4ee', '#e9e6dc');
    var g = ctx.createRadialGradient(cx - 90, 300, 30, cx, 420, 320);
    g.addColorStop(0, '#e9a23a'); g.addColorStop(0.6, '#b8661a'); g.addColorStop(1, '#6a3208');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 420, 300, 0, TAU); ctx.fill();
    var r = DB.rng(1290), i, j;
    ctx.strokeStyle = 'rgba(60,26,6,0.75)'; ctx.lineCap = 'round';
    function root(x, y, a, len, wd, d) {
      var x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
      ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + 0.4) * len * 0.5, y + Math.sin(a + 0.4) * len * 0.5, x1, y1); ctx.stroke();
      if (d > 0) for (var q = 0; q < 2; q++) root(x1, y1, a + (r() - 0.5) * 1.4, len * 0.68, wd * 0.66, d - 1);
    }
    for (i = 0; i < 7; i++) root(cx - 40 + (r() - 0.5) * 60, 200, Math.PI / 2 + (r() - 0.5) * 1.6, 90 + r() * 40, 5, 4);
    ctx.fillStyle = 'rgba(50,22,6,0.85)'; ctx.beginPath(); ctx.ellipse(cx - 30, 196, 70, 30, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.beginPath(); ctx.ellipse(cx - 110, 300, 60, 30, -0.7, 0, TAU); ctx.fill();
  }); } };
})();

(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;
  function still(ctx, w, h, fn) {
    var k = h / 840, W = w / k;
    ctx.save(); ctx.scale(k, k);
    fn(W, 840, W / 2);
    ctx.restore();
  }
  function bg(ctx, W, c0, c1) {
    var g = ctx.createLinearGradient(0, 0, 0, 840);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 840);
  }

  // m20 · stone sphere
  G.m20 = { post: [0.5, 0.07], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = mix(vec3(0.05, 0.12, 0.09), vec3(0.10, 0.20, 0.16), fbm(p * 3.0));',
    '  vec2 q = p - vec2(0.0, -0.02);',
    '  float r = length(q);',
    '  float m = smoothstep(0.32, 0.31, r);',
    '  float z = sqrt(max(0.0, 0.1 - r * r));',
    '  vec3 n = normalize(vec3(q, z));',
    '  float l = clamp(dot(n, normalize(vec3(-0.5, -0.6, 0.6))), 0.0, 1.0);',
    '  vec3 st = mix(vec3(0.42, 0.42, 0.38), vec3(0.68, 0.68, 0.62), fbm(q * 9.0 + 2.0));',
    '  st *= 0.22 + 0.98 * l;',
    '  c = mix(c, st, m);',
    '  c *= 1.0 - 0.6 * smoothstep(0.5, 0.1, length((p - vec2(0.12, 0.3)) * vec2(0.7, 2.6)));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m20 = { gl: 'm20' };

  // m21 · grass through a round opening
  S.m21 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [204, 132, 88], 1294, { blot: 0.2, fine: 0.1 });
    ctx.fillStyle = '#e2b48e'; ctx.beginPath(); ctx.arc(cx + 14, 432, 300, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, 420, 272, 0, TAU); ctx.clip();
    var sky = ctx.createLinearGradient(0, 150, 0, 700);
    sky.addColorStop(0, '#cfe2ec'); sky.addColorStop(1, '#e9efe8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 840);
    var r = DB.rng(1294), i;
    for (i = 0; i < 260; i++) {
      var x = cx - 280 + r() * 560, y = 700 - r() * 250, len = 60 + r() * 160;
      ctx.strokeStyle = 'rgb(' + Math.round(150 + r() * 80) + ',' + Math.round(110 + r() * 60) + ',' + Math.round(50 + r() * 40) + ')'; ctx.lineWidth = 1.5 + r() * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (r() - 0.5) * 40, y - len * 0.5, x + (r() - 0.5) * 90, y - len); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(120,60,30,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, 420, 272, 0, TAU); ctx.stroke();
  }); } };

  // m22 · concentric rings
  G.m22 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p);',
    '  vec3 c = vec3(0.05, 0.03, 0.12);',
    '  c = mix(c, vec3(0.20, 0.30, 0.62), smoothstep(0.46, 0.40, r));',
    '  c = mix(c, vec3(0.45, 0.12, 0.42), smoothstep(0.32, 0.26, r));',
    '  c = mix(c, vec3(0.74, 0.20, 0.30), smoothstep(0.21, 0.15, r));',
    '  c = mix(c, vec3(0.05, 0.02, 0.08), smoothstep(0.09, 0.06, r));',
    '  c += vec3(0.10, 0.16, 0.30) * smoothstep(0.47, 0.52, r) * (0.5 + 0.5 * sin(atan(p.y, p.x) * 60.0));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m22 = { gl: 'm22' };

  // m23 · glass lens with three arms
  S.m23 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    DB.paper(ctx, W, 840, [238, 240, 242], 1298, { blot: 0.2, fine: 0.05 });
    var arms = [[-430, 40, -0.62], [400, 100, 0.5], [330, 830, 0.95]], i;
    for (i = 0; i < 3; i++) {
      var a = arms[i], x1 = cx + a[0], y1 = a[1], ang = Math.atan2(y1 - 420, x1 - cx), nx = -Math.sin(ang), ny = Math.cos(ang);
      ctx.strokeStyle = 'rgba(24,34,44,0.9)'; ctx.lineWidth = 78; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 150, 420 + Math.sin(ang) * 150); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(206,224,232,0.95)'; ctx.lineWidth = 62;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 150, 420 + Math.sin(ang) * 150); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 170 + nx * 16, 420 + Math.sin(ang) * 170 + ny * 16); ctx.lineTo(x1 + nx * 16, y1 + ny * 16); ctx.stroke();
    }
    var g = ctx.createRadialGradient(cx - 50, 350, 20, cx, 420, 210);
    g.addColorStop(0, 'rgba(240,248,252,0.95)'); g.addColorStop(0.7, 'rgba(180,206,218,0.9)'); g.addColorStop(1, 'rgba(120,150,166,0.95)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 420, 196, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(24,34,44,0.9)'; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, 420, 170, -2.5, -1.3); ctx.stroke();
  }); } };

  // m24 · city roundabout at night
  G.m24 = { post: [0.5, 0.07], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p), a = atan(p.y, p.x);',
    '  vec3 c = vec3(0.05, 0.05, 0.10);',
    '  vec3 v = voro(p * 9.0);',
    '  c = mix(c, vec3(0.17, 0.15, 0.24), smoothstep(0.05, 0.2, v.y - v.x));',
    '  float road = smoothstep(0.03, 0.0, abs(sin(a * 3.0)) * r) + smoothstep(0.02, 0.0, abs(r - 0.31));',
    '  c = mix(c, vec3(0.96, 0.66, 0.30), clamp(road, 0.0, 1.0) * (0.55 + 0.45 * step(0.5, fract(r * 40.0))));',
    '  float ring = smoothstep(0.016, 0.0, abs(r - 0.2)) + smoothstep(0.013, 0.0, abs(r - 0.12));',
    '  c = mix(c, vec3(0.86, 0.91, 0.96), clamp(ring, 0.0, 1.0));',
    '  c += vec3(0.9, 0.8, 0.6) * smoothstep(0.06, 0.0, r);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m24 = { gl: 'm24' };

  // m25 · ferris wheel
  S.m25 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    bg(ctx, W, '#6f9c44', '#4a7a30');
    var r = DB.rng(1302), i;
    for (i = 0; i < 220; i++) {
      var x = r() * W, y = r() * 840, s = 14 + r() * 30;
      ctx.fillStyle = 'rgba(' + Math.round(40 + r() * 50) + ',' + Math.round(90 + r() * 60) + ',' + Math.round(30 + r() * 30) + ',0.55)';
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    }
    var cols = ['#f2c230', '#3a7fd0', '#58b04a', '#e88aa0', '#f4f4f0'];
    ctx.strokeStyle = 'rgba(250,250,246,0.95)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, 420, 262, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2;
    for (i = 0; i < 16; i++) {
      var a = i / 16 * TAU;
      ctx.beginPath(); ctx.moveTo(cx, 420); ctx.lineTo(cx + Math.cos(a) * 262, 420 + Math.sin(a) * 262); ctx.stroke();
    }
    for (i = 0; i < 16; i++) {
      var b = i / 16 * TAU + 0.1, x2 = cx + Math.cos(b) * 262, y2 = 420 + Math.sin(b) * 262;
      ctx.fillStyle = cols[i % 5]; ctx.beginPath(); ctx.arc(x2, y2, 30, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.arc(cx, 420, 20, 0, TAU); ctx.fill();
  }); } };

  // m26 · aerial lake
  G.m26 = { post: [0.5, 0.07], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float n = fbm(p * 4.0 + 2.0);',
    '  vec3 c = mix(vec3(0.10, 0.22, 0.08), vec3(0.27, 0.43, 0.14), n);',
    '  c *= 0.75 + 0.5 * fbm(p * 18.0);',
    '  float lake = smoothstep(0.52, 0.56, fbm(p * 2.2 + 7.0));',
    '  c = mix(c, mix(vec3(0.16, 0.36, 0.42), vec3(0.28, 0.50, 0.52), fbm(p * 6.0)), lake);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m26 = { gl: 'm26' };

  // m27 · forest canopy from above
  G.m27 = { post: [0.5, 0.07], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 v = voro(p * 7.0);',
    '  float crown = smoothstep(0.55, 0.1, v.x);',
    '  vec3 c = mix(vec3(0.08, 0.18, 0.05), vec3(0.34, 0.52, 0.16), crown * (0.6 + 0.4 * v.z));',
    '  c *= 0.8 + 0.4 * fbm(p * 22.0);',
    '  c = mix(c, vec3(0.05, 0.10, 0.03), smoothstep(0.03, 0.0, v.y - v.x) * 0.7);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m27 = { gl: 'm27' };

  // m28 · glass sphere in a forest
  G.m28 = { post: [0.5, 0.07], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float n = fbm(vec2(p.x * 8.0, p.y * 0.8));',
    '  float trunk = smoothstep(0.5, 0.62, n);',
    '  float fol = fbm(p * 3.0 + 2.0);',
    '  vec3 c = mix(vec3(0.07, 0.16, 0.06), vec3(0.24, 0.40, 0.16), fol);',
    '  c = mix(c, vec3(0.04, 0.05, 0.03), trunk * 0.9);',
    '  c = mix(c, vec3(0.80, 0.90, 0.78), smoothstep(0.68, 0.84, fbm(p * 2.0 + 9.0)) * smoothstep(0.1, -0.4, p.y) * 0.7);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m28 = { gl: 'm28', draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    var g = ctx.createRadialGradient(cx - 60, 330, 20, cx, 420, 230);
    g.addColorStop(0, 'rgba(235,248,240,0.35)'); g.addColorStop(0.7, 'rgba(30,70,50,0.45)'); g.addColorStop(1, 'rgba(6,24,16,0.8)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 420, 222, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,238,0.85)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, 420, 190, -2.6, -1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, 420, 150, 0.5, 1.2); ctx.stroke();
  }); } };

  // m29 · tunnel
  G.m29 = { post: [0.5, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p), a = atan(p.y, p.x);',
    '  float z = 0.25 / max(r, 0.02);',
    '  vec2 tuv = vec2(a / 6.2831 * 12.0, z);',
    '  vec3 c = mix(vec3(0.10, 0.11, 0.13), vec3(0.44, 0.47, 0.50), 0.5 + 0.5 * sin(tuv.y * 5.0));',
    '  c *= 0.6 + 0.4 * step(0.1, fract(tuv.x)) * step(0.1, fract(tuv.y * 1.5));',
    '  float lights = smoothstep(0.42, 0.5, fract(tuv.x * 2.0)) * smoothstep(0.5, 0.42, fract(tuv.x * 2.0)) * step(0.6, fract(tuv.y));',
    '  c += vec3(0.8, 0.9, 1.0) * lights;',
    '  c *= smoothstep(0.0, 0.12, r);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m29 = { gl: 'm29' };

  // m30 · blue planet
  G.m30 = { post: [0.35, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = mix(vec3(0.10, 0.22, 0.50), vec3(0.16, 0.34, 0.72), fbm(p * 2.0));',
    '  float land = smoothstep(0.5, 0.56, fbm(p * 2.6 + 4.0));',
    '  c = mix(c, vec3(0.36, 0.62, 0.22), land);',
    '  float cl = smoothstep(0.55, 0.75, fbm(p * 4.0 + vec2(3.0, 9.0)));',
    '  c = mix(c, vec3(0.95, 0.97, 1.0), cl * 0.8);',
    '  float m = smoothstep(0.07, 0.065, length(p - vec2(-0.42, -0.3)));',
    '  c = mix(c, vec3(0.93, 0.86, 0.74), m);',
    '  c = mix(c, vec3(0.96, 0.94, 0.90), smoothstep(0.3, 0.5, p.y) * smoothstep(0.3, 0.6, fbm(p * 3.0 + 1.0)) * 0.9);',
    '  return c;',
    '}'
  ].join('\n') };
  S.m30 = { gl: 'm30' };

  // m31 · wireframe globe
  S.m31 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, 840);
    var r = DB.rng(1314), i;
    for (i = 0; i < 260; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.8 * r()).toFixed(2) + ')'; ctx.fillRect(r() * W, r() * 840, 1 + r() * 2, 1 + r() * 2); }
    var R = 250;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, 420, R, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(0,170,190,0.16)'; ctx.fillRect(cx - R, 420 - R, 2 * R, 2 * R);
    ctx.fillStyle = 'rgba(60,220,230,0.55)';
    [[-90, -80, 90, 60], [40, -150, 110, 50], [-30, 60, 70, 90], [110, 40, 60, 80], [-160, 20, 50, 70]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(cx + b[0], 420 + b[1], b[2], b[3], 0.3, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = 'rgba(90,235,245,0.8)'; ctx.lineWidth = 2;
    for (i = -3; i <= 3; i++) { var dy = i * 66, rx = Math.sqrt(Math.max(0, R * R - dy * dy)); ctx.beginPath(); ctx.ellipse(cx, 420 + dy, rx, rx * 0.22, 0, 0, TAU); ctx.stroke(); }
    for (i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx, 420, R * Math.abs(Math.sin(i * Math.PI / 6)), R, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#5ff0fa'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, 420, R, 0, TAU); ctx.stroke();
    var mg = ctx.createRadialGradient(cx + 330, 300, 2, cx + 330, 300, 46);
    mg.addColorStop(0, 'rgba(255,255,255,0.95)'); mg.addColorStop(0.3, 'rgba(160,240,250,0.5)'); mg.addColorStop(1, 'rgba(160,240,250,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(cx + 330, 300, 46, 0, TAU); ctx.fill();
  }); } };

  // m32 · purple nebula
  G.m32 = { post: [0.5, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float n = fbm(p * 2.5 + 3.0), n2 = fbm(p * 5.0 + 9.0);',
    '  vec3 c = mix(vec3(0.08, 0.06, 0.20), vec3(0.34, 0.26, 0.62), n);',
    '  c = mix(c, vec3(0.55, 0.40, 0.78), smoothstep(0.5, 0.8, n2) * 0.6);',
    '  float r = length(p);',
    '  c += vec3(0.9, 0.85, 1.0) * exp(-r * r * 40.0);',
    '  c += vec3(0.5, 0.4, 0.8) * exp(-r * r * 6.0) * 0.6;',
    '  c += vec3(0.35, 0.3, 0.6) * smoothstep(0.06, 0.0, abs(r - 0.22 - 0.05 * n)) * 0.6;',
    '  c += vec3(0.8) * step(0.992, hash21(floor(p * 160.0)));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m32 = { gl: 'm32' };

  // m33 · circular tunnel
  G.m33 = { post: [0.5, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float r = length(p), a = atan(p.y, p.x);',
    '  float z = 0.3 / max(r, 0.03);',
    '  float seg = a / 6.2831 * 16.0;',
    '  vec3 c = mix(vec3(0.10, 0.16, 0.17), vec3(0.42, 0.52, 0.52), 0.5 + 0.5 * sin(z * 6.0));',
    '  c *= 0.55 + 0.45 * step(0.12, fract(seg)) * step(0.1, fract(z * 1.2));',
    '  float lights = smoothstep(0.4, 0.5, fract(seg * 2.0)) * smoothstep(0.5, 0.4, fract(seg * 2.0)) * step(0.5, fract(z * 0.8));',
    '  c += vec3(0.85, 0.95, 0.95) * lights;',
    '  c = mix(c, vec3(0.03, 0.05, 0.05), smoothstep(0.12, 0.02, r));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m33 = { gl: 'm33' };

  // m34 · copper rings and a red planet
  G.m34 = { post: [0.5, 0.06], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = vec3(0.02, 0.015, 0.012);',
    '  float r = length(p * vec2(1.0, 1.15));',
    '  float rings = smoothstep(0.2, 0.24, r) * smoothstep(0.47, 0.43, r);',
    '  float band = 0.5 + 0.5 * sin(r * 150.0 + 6.0 * fbm(p * 3.0));',
    '  vec3 cu = mix(vec3(0.45, 0.16, 0.06), vec3(0.95, 0.55, 0.30), band);',
    '  cu *= 0.7 + 0.5 * fbm(p * 12.0);',
    '  c = mix(c, cu, rings);',
    '  float pm = smoothstep(0.17, 0.165, length(p * vec2(1.0, 1.25)));',
    '  vec3 pl = mix(vec3(0.80, 0.22, 0.08), vec3(0.40, 0.06, 0.03), smoothstep(-0.1, 0.2, p.y + 0.3 * fbm(p * 8.0)));',
    '  return mix(c, pl, pm);',
    '}'
  ].join('\n') };
  S.m34 = { gl: 'm34' };

  // m35 · fiery ring
  G.m35 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = vec3(0.01, 0.008, 0.006);',
    '  vec2 q = p * vec2(1.0, 1.9);',
    '  float r = length(q), a = atan(q.y, q.x);',
    '  float n = fbm(vec2(a * 3.0, r * 8.0));',
    '  float ring = exp(-pow((r - 0.36 - 0.05 * n) / 0.07, 2.0));',
    '  float core = exp(-r * r * 30.0);',
    '  float heat = ring * (0.6 + 0.8 * n) + core * 1.2;',
    '  c += vec3(1.0, 0.35, 0.05) * heat + vec3(1.0, 0.85, 0.5) * pow(heat, 2.0);',
    '  c += vec3(0.9) * step(0.99, hash21(floor(p * 140.0)));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m35 = { gl: 'm35' };

  // m36 · star cluster
  G.m36 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = vec3(0.012, 0.012, 0.016);',
    '  float st = step(0.988, hash21(floor(p * 150.0)));',
    '  float st2 = step(0.994, hash21(floor(p * 60.0) + 7.0));',
    '  c += vec3(0.8, 0.85, 1.0) * st * (0.4 + 0.6 * hash21(floor(p * 150.0) + 3.0)) + vec3(1.0) * st2;',
    '  float r = length(p);',
    '  float cl = exp(-r * r * 9.0);',
    '  float n = fbm(p * 14.0);',
    '  c += vec3(0.85, 0.88, 1.0) * cl * (0.5 + 0.9 * n) * (0.6 + 0.8 * step(0.5, hash21(floor(p * 90.0))));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m36 = { gl: 'm36' };

  // m37 · particle burst
  S.m37 = { draw: function (ctx, w, h) { still(ctx, w, h, function (W, H, cx) {
    ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, W, 840);
    var r = DB.rng(1326), i;
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < 46; i++) {
      var a = r() * TAU, len = 240 + r() * 520;
      ctx.strokeStyle = 'rgba(' + Math.round(150 + r() * 80) + ',' + Math.round(20 + r() * 40) + ',' + Math.round(160 + r() * 80) + ',' + (0.35 + 0.5 * r()).toFixed(2) + ')';
      ctx.lineWidth = 1 + r() * 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 150, 420 + Math.sin(a) * 150); ctx.lineTo(cx + Math.cos(a) * len, 420 + Math.sin(a) * len); ctx.stroke();
    }
    for (i = 0; i < 1500; i++) {
      var b = r() * TAU, rad = Math.pow(r(), 0.6) * 240, x = cx + Math.cos(b) * rad, y = 420 + Math.sin(b) * rad;
      ctx.fillStyle = r() < 0.8 ? 'rgba(40,200,170,' + (0.4 + 0.6 * r()).toFixed(2) + ')' : 'rgba(210,90,220,0.8)';
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalCompositeOperation = 'source-over';
  }); } };

  // m38 · milky way
  G.m38 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  vec3 c = vec3(0.015, 0.015, 0.02);',
    '  float st = step(0.985, hash21(floor(p * 170.0)));',
    '  c += vec3(0.8, 0.82, 0.9) * st * (0.3 + 0.7 * hash21(floor(p * 170.0) + 5.0));',
    '  vec2 q = p * vec2(1.0, 1.5);',
    '  float r = length(q), a = atan(q.y, q.x);',
    '  float band = exp(-r * r * 5.0) * (0.6 + 0.6 * fbm(vec2(a * 2.0, r * 6.0)));',
    '  float dust = smoothstep(0.45, 0.7, fbm(q * 5.0 + 2.0));',
    '  c += mix(vec3(0.75, 0.70, 0.62), vec3(0.45, 0.50, 0.70), r * 1.5) * band * (1.0 - 0.6 * dust);',
    '  c += vec3(1.0, 0.97, 0.9) * exp(-r * r * 60.0) * 1.4;',
    '  return c;',
    '}'
  ].join('\n') };
  S.m38 = { gl: 'm38' };

  // m39 · violet nebula
  G.m39 = { post: [0.4, 0.05], frag: [
    'vec3 scene(vec2 p, vec2 uv){',
    '  float n = fbm(p * 2.2 + 5.0), n2 = fbm(p * 5.0 + 1.0);',
    '  vec3 c = mix(vec3(0.03, 0.02, 0.08), vec3(0.30, 0.14, 0.48), n);',
    '  c = mix(c, vec3(0.20, 0.42, 0.70), smoothstep(0.5, 0.8, n2) * 0.7);',
    '  float r = length(p);',
    '  c += vec3(0.55, 0.75, 0.95) * exp(-r * r * 7.0) * (0.5 + 0.8 * n2);',
    '  c += vec3(1.0) * exp(-r * r * 50.0);',
    '  c += vec3(0.9) * step(0.99, hash21(floor(p * 150.0)));',
    '  return c;',
    '}'
  ].join('\n') };
  S.m39 = { gl: 'm39' };
})();

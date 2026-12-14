(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  function groove(ctx, pts, wd) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function path(dx, dy) { ctx.beginPath(); ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + dx, pts[i][1] + dy); }
    path(-wd * 0.32, wd * 0.3); ctx.strokeStyle = 'rgba(70,40,22,0.42)'; ctx.lineWidth = wd; ctx.stroke();
    path(wd * 0.3, -wd * 0.28); ctx.strokeStyle = 'rgba(255,236,210,0.5)'; ctx.lineWidth = wd * 0.5; ctx.stroke();
    path(0, 0); ctx.strokeStyle = 'rgba(58,32,18,0.62)'; ctx.lineWidth = wd * 0.42; ctx.stroke();
  }

  // ------------------------------------------------------------ 10 · sand with finger marks
  S.sandmarks = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840;
      DB.paperCard(ctx, 'sand', w, h, [222, 186, 148], 81, { blot: 0.24, fine: 0.22 });
      ctx.save(); ctx.scale(k, k);
      groove(ctx, [[150, 150], [142, 300], [150, 440]], 46);
      groove(ctx, [[300, 120], [292, 280], [300, 470]], 50);
      groove(ctx, [[452, 170], [446, 330], [456, 430]], 44);
      groove(ctx, [[-20, 600], [180, 578], [410, 590]], 52);
      // a dark seed pod
      ctx.save(); ctx.translate(650, 610); ctx.rotate(-0.6);
      ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 20, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,160,120,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke();
      ctx.restore();
      var vg = ctx.createRadialGradient(420, 420, 240, 420, 420, 640);
      vg.addColorStop(0, 'rgba(60,30,10,0)'); vg.addColorStop(1, 'rgba(60,30,10,0.35)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, 840, 840);
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 27);
    }
  };

  // ------------------------------------------------------------ 10 · bark
  G.bark = {
    post: [0.55, 0.08],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float n = fbm(vec2(p.x * 9.0, p.y * 1.6));',
      '  float crack = smoothstep(0.16, 0.0, abs(n - 0.5) * 2.0);',
      '  vec3 c = mix(vec3(0.15, 0.125, 0.085), vec3(0.37, 0.31, 0.20), fbm(vec2(p.x * 5.0 + 3.0, p.y * 2.0)));',
      '  c *= 0.72 + 0.56 * fbm(vec2(p.x * 30.0, p.y * 6.0));',
      '  c = mix(c, vec3(0.035, 0.028, 0.02), crack * 0.92);',
      '  c += vec3(0.26, 0.15, 0.055) * smoothstep(0.25, -0.5, p.x) * 0.65;',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.bark = { gl: 'bark' };

  // ------------------------------------------------------------ 11 · finger drawing in sand
  S.fingersand = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(935);
      DB.paperCard(ctx, 'sand2', w, h, [214, 198, 170], 91, { blot: 0.24, fine: 0.2 });
      ctx.save(); ctx.scale(k, k);
      var cx = 330 + Math.sin(t * 1.4) * 26, cy = 400 + Math.cos(t * 1.1) * 18;
      for (i = 0; i < 24; i++) {
        var rad = 56 + i * 18.5 + (r() - 0.5) * 8, a0 = -1.9 + r() * 0.5, a1 = 1.5 + r() * 0.6, pts = [];
        for (var a = a0; a <= a1; a += 0.12) pts.push([cx + Math.cos(a) * rad * (1 + 0.05 * Math.sin(a * 5 + i)), cy + Math.sin(a) * rad * 1.08]);
        groove(ctx, pts, 8 + r() * 4);
      }
      // finger
      DB.layer(ctx, 840, 840, 0.8, function (g) {
        var tx = cx - 6, ty = cy + 8, bx = -40, by = 760;
        var dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        g.beginPath(); g.moveTo(bx + nx * 62, by + ny * 62); g.lineTo(tx + nx * 44, ty + ny * 44);
        g.arc(tx, ty, 44, Math.atan2(ny, nx), Math.atan2(-ny, -nx)); g.lineTo(bx - nx * 62, by - ny * 62); g.closePath();
        var sg = g.createLinearGradient(tx - nx * 50, ty - ny * 50, tx + nx * 50, ty + ny * 50);
        sg.addColorStop(0, '#e2b594'); sg.addColorStop(0.5, '#c4916f'); sg.addColorStop(1, '#7c5540');
        g.fillStyle = sg; g.fill();
        g.strokeStyle = 'rgba(255,230,210,0.35)'; g.lineWidth = 8; g.beginPath(); g.moveTo(bx + nx * 30, by + ny * 30); g.lineTo(tx + nx * 20, ty + ny * 20); g.stroke();
      });
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 28);
    }
  };

  // ------------------------------------------------------------ 12 · cumulus on pale blue
  G.cloud = {
    post: [0.4, 0.05],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 sky = mix(vec3(0.60, 0.75, 0.84), vec3(0.82, 0.89, 0.92), smoothstep(-0.5, 0.5, p.y));',
      '  vec2 q = (p - vec2(-0.03, 0.03)) * vec2(1.0, 1.3);',
      '  float d = length(q);',
      '  float n = gfbm(q * 3.2 + vec2(uTime * 0.03, 0.0));',
      '  float n2 = gfbm(q * 7.5 + 5.0);',
      '  float m = smoothstep(0.37, 0.21, d + (n - 0.5) * 0.36 + (n2 - 0.5) * 0.1) * smoothstep(0.22, 0.08, q.y);',
      '  float shade = smoothstep(-0.22, 0.24, q.y + (n - 0.5) * 0.34);',
      '  vec3 cl = mix(vec3(0.68, 0.72, 0.79), vec3(1.0, 0.99, 0.97), shade) * (0.9 + 0.2 * n2);',
      '  return mix(sky, cl, m);',
      '}'
    ].join('\n')
  };
  S.cloud = { gl: 'cloud' };

  // ------------------------------------------------------------ 12 · lone tree on a hill
  function limb(g, x, y, a, len, wd, depth, r, leaf) {
    var x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    g.strokeStyle = '#1c1d18'; g.lineWidth = wd; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.3) * len * 0.5, y + Math.sin(a + 0.3) * len * 0.5, x1, y1); g.stroke();
    if (depth <= 0) {
      if (leaf) for (var j = 0; j < 7; j++) {
        g.fillStyle = 'rgba(' + Math.round(44 + r() * 30) + ',' + Math.round(54 + r() * 30) + ',' + Math.round(34 + r() * 20) + ',0.85)';
        g.beginPath(); g.arc(x1 + (r() - 0.5) * 46, y1 + (r() - 0.5) * 34, 5 + r() * 9, 0, TAU); g.fill();
      }
      return;
    }
    var n = 2 + (r() < 0.5 ? 1 : 0);
    for (var i = 0; i < n; i++) limb(g, x1, y1, a + (r() - 0.5) * 1.2, len * (0.6 + r() * 0.22), wd * 0.64, depth - 1, r, leaf);
  }
  DB.limb = limb;
  function bez(p0, p1, p2, p3, u) {
    var v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  S.tree = {
    draw: function (ctx, w, h, t, card, f) {
      DB.staticLayer(ctx, 'tree', w, h, function (g) {
        var k = w / 840, i, r = DB.rng(992);
        g.save(); g.scale(k, k);
        var sky = g.createLinearGradient(0, 0, 0, 700);
        sky.addColorStop(0, '#b1b8ba'); sky.addColorStop(0.5, '#cdcdc6'); sky.addColorStop(1, '#c4bdb0');
        g.fillStyle = sky; g.fillRect(0, 0, 840, 840);
        DB.layer(g, 840, 840, 16, function (c) {
          for (i = 0; i < 22; i++) {
            var cx = r() * 840, cy = 30 + r() * 540, rx = 110 + r() * 280, ry = 12 + r() * 38;
            c.fillStyle = r() < 0.5 ? 'rgba(240,240,234,' + (0.3 + 0.4 * r()).toFixed(2) + ')' : 'rgba(128,134,138,' + (0.12 + 0.2 * r()).toFixed(2) + ')';
            c.beginPath(); c.ellipse(cx, cy, rx, ry, (r() - 0.5) * 0.3, 0, TAU); c.fill();
          }
        });
        // hill
        g.fillStyle = '#34372c'; g.beginPath(); g.moveTo(0, 660); g.quadraticCurveTo(380, 622, 840, 676); g.lineTo(840, 840); g.lineTo(0, 840); g.closePath(); g.fill();
        for (i = 0; i < 1500; i++) {
          var gx = r() * 840, gu = gx / 840, gy0 = (1 - gu) * (1 - gu) * 660 + 2 * gu * (1 - gu) * 622 + gu * gu * 676;
          var gy = gy0 - 3 + Math.pow(r(), 0.8) * 188, v = 40 + r() * 52;
          g.strokeStyle = 'rgba(' + Math.round(v + 10) + ',' + Math.round(v + 14) + ',' + Math.round(v - 8) + ',' + (0.3 + 0.55 * r()).toFixed(2) + ')';
          g.lineWidth = 1 + r() * 1.3;
          g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + (r() - 0.5) * 8, gy - 5 - r() * 11); g.stroke();
        }
        // tree: leaning trunk, wide flat-topped crown
        DB.layer(g, 840, 840, 0.8, function (c) {
          var rr = DB.rng(993), j;
          c.lineCap = 'round'; c.strokeStyle = '#22231d'; c.fillStyle = '#22231d';
          c.beginPath(); c.moveTo(498, 690); c.bezierCurveTo(484, 610, 428, 570, 408, 500); c.lineTo(438, 498); c.bezierCurveTo(454, 560, 522, 600, 550, 690); c.closePath(); c.fill();
          var LIMBS = [
            [[422, 502], [330, 452], [236, 440], [140, 458], 18],
            [[422, 502], [392, 424], [344, 356], [296, 300], 15],
            [[424, 500], [452, 420], [508, 342], [566, 292], 15],
            [[426, 502], [522, 452], [652, 424], [776, 456], 17],
            [[424, 500], [428, 420], [420, 350], [432, 282], 13]
          ];
          var tips = [];
          LIMBS.forEach(function (L) {
            var n = 14;
            for (var s = 0; s < n; s++) {
              var u0 = s / n, u1 = (s + 1) / n, a = bez(L[0], L[1], L[2], L[3], u0), b = bez(L[0], L[1], L[2], L[3], u1);
              c.lineWidth = L[4] * (1 - 0.7 * u0) + 1.5;
              c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
              if (u0 > 0.25) tips.push([b[0], b[1], u0]);
            }
            for (var q = 0; q < 11; q++) {
              var u = 0.25 + 0.75 * rr(), p = bez(L[0], L[1], L[2], L[3], u);
              var ang = Math.atan2(L[3][1] - L[0][1], L[3][0] - L[0][0]) + (rr() < 0.5 ? -1 : 1) * (0.45 + rr() * 0.75), len = 30 + rr() * 64;
              c.lineWidth = 1.2 + 2.6 * (1 - u);
              c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + Math.cos(ang) * len * 0.5, p[1] + Math.sin(ang) * len * 0.5 - 6, p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len); c.stroke();
              tips.push([p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len, 1]);
            }
          });
          // soft mass, then stippled leaves
          for (i = 0; i < tips.length; i++) {
            for (j = 0; j < 3; j++) {
              var ma = rr() * TAU, mr = rr() * 30;
              c.fillStyle = 'rgba(40,48,38,' + (0.07 + 0.08 * rr()).toFixed(2) + ')';
              c.beginPath(); c.arc(tips[i][0] + Math.cos(ma) * mr * 1.3, tips[i][1] + Math.sin(ma) * mr * 0.7 - 6, 10 + rr() * 10, 0, TAU); c.fill();
            }
          }
          for (i = 0; i < tips.length; i++) {
            var tp = tips[i], cnt = 30 + Math.floor(tp[2] * 40);
            for (j = 0; j < cnt; j++) {
              var a2 = rr() * TAU, rad = Math.sqrt(rr()) * (28 + 32 * tp[2]);
              var fx = tp[0] + Math.cos(a2) * rad * 1.3, fy = tp[1] + Math.sin(a2) * rad * 0.72 - 6;
              if (fy > 524 || fy < 232) continue;
              var v2 = 30 + rr() * 36;
              c.fillStyle = 'rgba(' + Math.round(v2) + ',' + Math.round(v2 + 8) + ',' + Math.round(v2 - 6) + ',' + (0.5 + 0.45 * rr()).toFixed(2) + ')';
              c.beginPath(); c.arc(fx, fy, 1.8 + rr() * 3.4, 0, TAU); c.fill();
            }
          }
        });
        g.restore();
      });
      DB.grain(ctx, w, h, 0.09, f, 29);
    }
  };

  // ------------------------------------------------------------ 13 · cloud mound with a tiny tree on top
  G.cloudtree = {
    post: [0.4, 0.05],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 sky = mix(vec3(0.22, 0.42, 0.70), vec3(0.60, 0.76, 0.89), smoothstep(-0.5, 0.25, p.y));',
      '  float w = gfbm(vec2(p.x * 1.4 + uTime * 0.02, p.y * 4.0 + 3.0));',
      '  sky = mix(sky, vec3(0.84, 0.89, 0.94), smoothstep(0.55, 0.8, w) * 0.3);',
      '  float ax = abs(p.x) / 0.5;',
      '  float top0 = 0.13 + 0.2 * pow(ax, 1.8) + 0.02 * (gfbm(vec2(p.x * 9.0 + uTime * 0.01, 2.0)) - 0.5);',
      '  float qy = p.y - top0;',
      '  float h = 0.0, inside = -1.0;',
      '  for (int i = 0; i < 6; i++) {',
      '    float fi = float(i);',
      '    float cx = -0.42 + fi * 0.168 + 0.03 * sin(fi * 2.4);',
      '    float r = 0.135 + 0.03 * sin(fi * 1.7 + 1.0), hg = 0.085 + 0.025 * sin(fi * 2.9 + 0.5);',
      '    float dx = (p.x - cx) / r, dy = qy / hg;',
      '    float d = 1.0 - dx * dx - dy * dy;',
      '    inside = max(inside, d); h = max(h, sqrt(max(0.0, d)) * hg);',
      '  }',
      '  for (int i = 0; i < 5; i++) {',
      '    float fi = float(i);',
      '    float cx = -0.36 + fi * 0.18 + 0.04 * sin(fi * 3.1 + 2.0);',
      '    float r = 0.17 + 0.03 * sin(fi * 2.2), hg = 0.11 + 0.02 * sin(fi * 1.3 + 4.0);',
      '    float dx = (p.x - cx) / r, dy = (qy - 0.11) / hg;',
      '    float d = 1.0 - dx * dx - dy * dy;',
      '    inside = max(inside, d); h = max(h, sqrt(max(0.0, d)) * hg * 0.8);',
      '  }',
      '  float m = max(smoothstep(-0.03, 0.03, inside + 0.035 * (gfbm(p * 9.0 + 3.0) - 0.5)), smoothstep(-0.01, 0.01, qy));',
      '  float n = gfbm(p * 5.0 + 7.0), n2 = gfbm(p * 11.0 + 2.0);',
      '  float depth = smoothstep(-0.1, 0.5, qy + (n - 0.5) * 0.25);',
      '  float light = 0.76 + 0.24 * smoothstep(0.0, 0.09, h) + 0.1 * (n2 - 0.5);',
      '  vec3 cl = mix(vec3(1.0, 0.995, 0.98), vec3(0.68, 0.74, 0.84), depth) * light;',
      '  cl += vec3(0.04) * (1.0 - smoothstep(0.0, 0.1, qy));',
      '  return mix(sky, cl, m);',
      '}'
    ].join('\n')
  };
  S.cloudtree = {
    gl: 'cloudtree',
    draw: function (ctx, w, h, t) {
      var k = w / 840, rr = DB.rng(1022);
      ctx.save(); ctx.scale(k, k);
      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = '#4a4c3c'; ctx.lineCap = 'round';
      ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(432, 466); ctx.lineTo(433, 448); ctx.stroke();
      limb(ctx, 433, 450, -2.3, 13, 2.2, 2, rr, true);
      limb(ctx, 433, 450, -1.35, 15, 2.2, 2, rr, true);
      limb(ctx, 433, 450, -0.6, 14, 2.1, 2, rr, true);
      ctx.restore();
    }
  };

  // ------------------------------------------------------------ 14 · soil with bean sprouts
  function sprout(ctx, o) {
    var g = o.g;
    if (g <= 0) return;
    var r = DB.rng(o.seed * 977 + 5);
    var hgt = o.hmax * g, lean = o.lean * g + Math.sin(o.sway) * 5 * g;
    var x0 = o.x, y0 = o.y, x1 = x0 + lean, y1 = y0 - hgt;
    var bend = (r() - 0.5) * 110 * g;
    var cx1 = x0 + lean * 0.5 + bend, cy1 = y0 - hgt * 0.35, cx2 = x1 - lean * 0.3 - bend * 0.8, cy2 = y0 - hgt * 0.75;
    var wd = 11 + 19 * g;
    function stem(ww, c) { ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 + 16); ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1); ctx.stroke(); }
    stem(wd + 3, 'rgba(34,46,26,0.92)');
    var sg = ctx.createLinearGradient(0, y0, 0, y1);
    sg.addColorStop(0, '#5f7449'); sg.addColorStop(0.45, '#9dbb82'); sg.addColorStop(1, '#cfe2b6');
    stem(wd, sg);
    ctx.save(); ctx.translate(-wd * 0.22, 0); stem(wd * 0.38, 'rgba(236,246,220,0.7)'); ctx.restore();
    var open = DB.smooth(0.4, 1.0, g), L = (22 + 0.3 * o.hmax * g) * (0.85 + 0.3 * r()), Wd = L * 0.46;
    for (var n = 0; n < 2; n++) {
      var s = n === 0 ? 1 : -1, far = s > 0;
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(s * (0.2 + 0.85 * open) + Math.sin(o.sway + s) * 0.03);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-Wd * 0.9, -L * 0.1, -Wd * 0.95, -L * 0.82, -Wd * 0.05, -L);
      ctx.bezierCurveTo(Wd * 0.85, -L * 0.94, Wd * 0.95, -L * 0.22, 0, 0); ctx.closePath();
      var lg = ctx.createLinearGradient(-Wd, -L, Wd, 0);
      if (far) { lg.addColorStop(0, '#8fae78'); lg.addColorStop(1, '#587848'); }
      else { lg.addColorStop(0, '#d6e8be'); lg.addColorStop(0.55, '#b1cf98'); lg.addColorStop(1, '#86a970'); }
      ctx.fillStyle = lg; ctx.fill();
      ctx.strokeStyle = 'rgba(40,60,30,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(70,100,50,0.45)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-Wd * 0.1, -L * 0.5, -Wd * 0.04, -L * 0.94); ctx.stroke();
      if (!far && o.coat && g < 0.85) {
        ctx.fillStyle = 'rgba(104,78,48,0.95)';
        ctx.beginPath(); ctx.ellipse(-Wd * 0.02, -L * 0.9, Wd * 0.34, L * 0.13, 0.25, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(150,120,80,0.5)';
        ctx.beginPath(); ctx.ellipse(-Wd * 0.1, -L * 0.93, Wd * 0.12, L * 0.04, 0.25, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    var tg = DB.smooth(0.62, 1.0, g);
    if (tg > 0) for (var q = -1; q <= 1; q += 2) {
      ctx.save(); ctx.translate(x1, y1 - 4); ctx.rotate(q * (0.25 + 0.5 * tg) + Math.sin(o.sway * 1.3 + q) * 0.04);
      var tl = L * 0.62 * tg, tw = tl * 0.42;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-tw, -tl * 0.3, -tw * 0.7, -tl * 0.85, 0, -tl); ctx.bezierCurveTo(tw * 0.7, -tl * 0.85, tw, -tl * 0.3, 0, 0); ctx.closePath();
      ctx.fillStyle = '#7fa862'; ctx.fill(); ctx.strokeStyle = 'rgba(40,64,28,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
  }
  S.soil = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(1075);
      DB.staticLayer(ctx, 'soilbg', w, h, function (g) {
        g.save(); g.scale(k, k);
        var bg = g.createRadialGradient(300, 380, 40, 420, 420, 640);
        bg.addColorStop(0, '#12150e'); bg.addColorStop(0.6, '#0b0c08'); bg.addColorStop(1, '#060605');
        g.fillStyle = bg; g.fillRect(0, 0, 840, 840);
        var sg = g.createLinearGradient(0, 640, 0, 840);
        sg.addColorStop(0, 'rgba(20,15,10,0)'); sg.addColorStop(0.25, 'rgba(20,15,10,0.92)'); sg.addColorStop(1, 'rgba(10,7,5,1)');
        g.fillStyle = sg; g.fillRect(0, 640, 840, 200);
        for (i = 0; i < 1500; i++) {
          var x = r() * 840, y = 668 + Math.pow(r(), 0.7) * 172, s = 0.8 + r() * 2.6, v = 30 + r() * 70;
          g.fillStyle = 'rgba(' + Math.round(v + 14) + ',' + Math.round(v + 4) + ',' + Math.round(v - 8) + ',' + (0.25 + 0.6 * r()).toFixed(2) + ')';
          g.fillRect(x, y, s, s);
        }
        g.restore();
      });
      ctx.save(); ctx.scale(k, k);
      var SP = [
        { x: 440, y: 742, hmax: 560, lean: 26, seed: 3, s0: 0.45, coat: true },
        { x: 650, y: 730, hmax: 470, lean: 46, seed: 5, s0: 0.55, coat: false },
        { x: 36, y: 748, hmax: 540, lean: 34, seed: 7, s0: 0.72, coat: true },
        { x: 168, y: 786, hmax: 300, lean: -18, seed: 9, s0: 1.0, coat: false },
        { x: 792, y: 796, hmax: 170, lean: -30, seed: 11, s0: 2.1, coat: false }
      ];
      for (i = 0; i < SP.length; i++) {
        var sp = SP[i], gg = Math.pow(DB.smooth(sp.s0, sp.s0 + 2.5, t), 0.8);
        sprout(ctx, { x: sp.x, y: sp.y, g: gg, hmax: sp.hmax, lean: sp.lean, seed: sp.seed, sway: t * 1.2 + i * 1.7, coat: sp.coat });
      }
      var vg = ctx.createRadialGradient(260, 380, 120, 420, 420, 700);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, 840, 840);
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 30);
    }
  };

  // ------------------------------------------------------------ 14 · dandelion seed head opening upward
  S.seedhead = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(1097);
      ctx.fillStyle = '#1b1b1b'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      var open = DB.smooth(0.45, 1.6, t);
      var R = t < 0.45 ? 0 : 450 * (1 - Math.exp(-(t - 0.45) / 0.95));
      var cx = 430, cy = DB.lerp(800, 612, DB.smooth(0.1, 1.7, t));
      var DR = [];
      for (i = 0; i < 12; i++) DR.push([(r() - 0.5) * 2.6, 0.8 + 0.2 * r(), 16 + 26 * r(), 8 + 14 * r()]);
      if (t < 0.45) {
        ctx.fillStyle = 'rgba(250,250,246,0.95)';
        ctx.beginPath(); ctx.ellipse(cx, cy, 7, 10, 0, 0, TAU); ctx.fill();
      }
      if (t > 0.45) {
        var sl = 840 - cy, sg = ctx.createLinearGradient(0, cy, 0, 840);
        sg.addColorStop(0, 'rgba(252,252,248,0.98)'); sg.addColorStop(1, 'rgba(235,235,230,0.85)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.moveTo(cx - 11 * open - 3, cy + 4); ctx.quadraticCurveTo(cx - 4, cy + sl * 0.5, cx - 1.5, 840); ctx.lineTo(cx + 1.5, 840);
        ctx.quadraticCurveTo(cx + 4, cy + sl * 0.5, cx + 11 * open + 3, cy + 4); ctx.closePath(); ctx.fill();
      }
      if (R > 4) {
        var N = 320, spread = 0.12 + 0.88 * open;
        ctx.lineCap = 'round';
        for (i = 0; i < N; i++) {
          var a0 = -Math.PI / 2 + (r() - 0.5) * 3.24;
          var rho = 0.5 + 0.5 * Math.sqrt(r());
          var a = -Math.PI / 2 + (a0 + Math.PI / 2) * spread;
          var rad = R * rho * (0.94 + 0.12 * r());
          var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
          var near = Math.pow(rho, 4), bow = (r() - 0.5) * rad * 0.22;
          var mx = (cx + px) / 2 - Math.sin(a) * bow, my = (cy + py) / 2 + Math.cos(a) * bow;
          ctx.strokeStyle = 'rgba(244,244,240,' + (0.07 + 0.24 * near + 0.09 * r()).toFixed(2) + ')'; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10); ctx.quadraticCurveTo(mx, my, px, py); ctx.stroke();
          var br = 5 + 4.5 * r();
          ctx.strokeStyle = 'rgba(250,250,246,' + (0.3 + 0.35 * r()).toFixed(2) + ')'; ctx.lineWidth = 0.8;
          ctx.beginPath();
          for (var q = -2; q <= 2; q++) {
            var b = a + q * 0.36 + (r() - 0.5) * 0.14;
            ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(b) * br, py + Math.sin(b) * br);
          }
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,252,0.92)'; ctx.beginPath(); ctx.arc(px, py, 1.2 + r() * 1.1, 0, TAU); ctx.fill();
        }
        var cg = ctx.createRadialGradient(cx, cy - 4, 2, cx, cy - 4, 26 + 24 * open);
        cg.addColorStop(0, 'rgba(255,255,252,0.98)'); cg.addColorStop(0.5, 'rgba(250,250,246,0.5)'); cg.addColorStop(1, 'rgba(250,250,246,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy - 4, 26 + 24 * open, 0, TAU); ctx.fill();
        if (t > 1.9) for (i = 0; i < 12; i++) {
          var dt = t - 1.9 - i * 0.12;
          if (dt <= 0) continue;
          var da = -Math.PI / 2 + DR[i][0], dr = R * DR[i][1] + dt * DR[i][2];
          var sx = cx + Math.cos(da) * dr, sy = cy + Math.sin(da) * dr - dt * DR[i][3];
          var al = DB.clamp(dt * 3) * (1 - DB.clamp(dt / 2.6) * 0.5);
          ctx.strokeStyle = 'rgba(246,246,242,' + (0.6 * al).toFixed(2) + ')'; ctx.lineWidth = 0.9;
          ctx.beginPath();
          for (var q2 = -3; q2 <= 3; q2++) { ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(da + q2 * 0.3) * 10, sy + Math.sin(da + q2 * 0.3) * 10); }
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,252,' + (0.85 * al).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(sx, sy, 1.6, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.06, f, 31);
    }
  };
})();

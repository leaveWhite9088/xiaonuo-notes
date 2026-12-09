(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes;

  // ------------------------------------------------------------ 2 · poppy
  // A wide, ruffled cup seen from the side: back petals show their inner faces (in shade),
  // front petals their outer faces (lit). Each petal is a fan sector from the base.
  function fanPetal(ctx, th, ph, R, seed, wave, tone, vein, edge) {
    var n = 18, pts = [], i, a, rr;
    for (i = 0; i <= n; i++) {
      a = th - ph + 2 * ph * i / n;
      rr = R * (1 + wave * (0.6 * Math.sin(a * 9.0 + seed) + 0.4 * Math.sin(a * 17.0 + seed * 2.3)) + 0.05 * Math.cos((i / n - 0.5) * Math.PI));
      pts.push([Math.sin(a) * rr, -Math.cos(a) * rr]);
    }
    var e0 = th - ph * 1.22, e1 = th + ph * 1.22;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(e0) * R * 0.52, -Math.cos(e0) * R * 0.52, pts[0][0], pts[0][1]);
    for (i = 1; i <= n; i++) {
      var p0 = pts[i - 1], p1 = pts[i];
      ctx.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - wave * R * 0.05 * (0.6 + 0.4 * Math.sin(i * 2.7 + seed)), p1[0], p1[1]);
    }
    ctx.quadraticCurveTo(Math.sin(e1) * R * 0.52, -Math.cos(e1) * R * 0.52, 0, 0);
    ctx.closePath();
    var ax = Math.sin(th) * R, ay = -Math.cos(th) * R;
    var g = ctx.createLinearGradient(0, 0, ax, ay);
    for (i = 0; i < tone.length; i++) g.addColorStop(tone[i][0], tone[i][1]);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    // curvature: darker toward both edges of the petal
    var nx = Math.cos(th), ny = Math.sin(th), w = R * ph * 1.05;
    var g2 = ctx.createLinearGradient(ax - nx * w, ay - ny * w, ax + nx * w, ay + ny * w);
    g2.addColorStop(0, 'rgba(46,41,34,0.34)'); g2.addColorStop(0.28, 'rgba(46,41,34,0)'); g2.addColorStop(0.74, 'rgba(46,41,34,0)'); g2.addColorStop(1, 'rgba(46,41,34,0.26)');
    ctx.fillStyle = g2; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.lineWidth = 1.15; ctx.strokeStyle = vein;
    var nv = Math.max(6, Math.round(ph * 46));
    for (i = 0; i < nv; i++) {
      var u = (i + 0.5) / nv, f = u * n, k = Math.min(n - 1, Math.floor(f)), q = pts[k], q2 = pts[k + 1], fr = f - k;
      var tx = q[0] + (q2[0] - q[0]) * fr, ty = q[1] + (q2[1] - q[1]) * fr;
      ctx.beginPath(); ctx.moveTo(tx * 0.05, ty * 0.05);
      ctx.quadraticCurveTo(tx * 0.5 + nx * 4, ty * 0.5 + ny * 4, tx, ty + 5); ctx.stroke();
    }
    ctx.restore();
    if (edge) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineWidth = 1.8; ctx.strokeStyle = edge; ctx.lineJoin = 'round'; ctx.stroke();
    }
  }
  function tones(base, mid, top, rim, k) {
    function m(c) { return DB.rgba([Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]); }
    return [[0, m(base)], [0.32, m(mid)], [0.74, m(top)], [1, m(rim)]];
  }
  S.poppy = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i;
      ctx.save(); ctx.scale(k, k);
      var g = ctx.createRadialGradient(170, 110, 30, 420, 440, 780);
      g.addColorStop(0, '#263a4d'); g.addColorStop(0.45, '#1c2a39'); g.addColorStop(1, '#141c27');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 840, 840);
      // stem + leaf
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(418, 470); ctx.quadraticCurveTo(428, 640, 404, 860);
      ctx.lineWidth = 8; ctx.strokeStyle = '#3d4530'; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#66704a'; ctx.stroke();
      ctx.save(); ctx.translate(421, 668); ctx.rotate(-0.5);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -40, 62, -58); ctx.quadraticCurveTo(34, -18, 0, 0);
      ctx.fillStyle = '#4a5636'; ctx.fill(); ctx.restore();
      // flower
      var open = 0.86 + 0.14 * DB.smooth(0, 2.3, t), wave = 0.045 + 0.01 * Math.sin(t * 1.3);
      ctx.translate(418, 486); ctx.rotate(Math.sin(t * 1.15 + 0.4) * 0.014 - 0.025); ctx.scale(open, 0.95 + 0.05 * open);
      var B = [74, 69, 60], BM = [127, 120, 106], BT = [172, 164, 146], BR = [200, 192, 172];
      var F = [127, 120, 106], FM = [186, 178, 158], FT = [226, 215, 193], FR = [239, 230, 212];
      var back = [[-0.74, 0.27, 322, 1.3, 0.94], [-0.3, 0.3, 350, 2.9, 1.0], [0.1, 0.32, 356, 4.4, 0.97], [0.44, 0.28, 346, 6.1, 1.03], [0.8, 0.24, 318, 7.7, 0.92]];
      for (i = 0; i < back.length; i++) fanPetal(ctx, back[i][0], back[i][1], back[i][2], back[i][3], wave, tones(B, BM, BT, BR, back[i][4]), 'rgba(26,23,18,0.24)', 'rgba(232,224,206,0.4)');
      // deep throat shadow between the rims
      var gt = ctx.createRadialGradient(0, -120, 10, 0, -120, 210);
      gt.addColorStop(0, 'rgba(34,30,24,0.9)'); gt.addColorStop(0.5, 'rgba(46,41,33,0.5)'); gt.addColorStop(1, 'rgba(46,41,33,0)');
      ctx.fillStyle = gt; ctx.beginPath(); ctx.ellipse(0, -130, 230, 130, 0, 0, TAU); ctx.fill();
      var front = [[-0.8, 0.3, 300, 11.2, 0.95], [0.8, 0.3, 296, 12.6, 0.97], [-0.44, 0.36, 238, 14.1, 1.03], [0.46, 0.36, 234, 15.7, 1.0], [-0.02, 0.42, 202, 17.3, 1.05]];
      for (i = 0; i < front.length; i++) fanPetal(ctx, front[i][0], front[i][1], front[i][2], front[i][3], wave * 1.25, tones(F, FM, FT, FR, front[i][4]), 'rgba(98,90,76,0.24)', 'rgba(255,251,240,0.55)');
      // sepal shadow at the base
      var gse = ctx.createRadialGradient(0, 4, 4, 0, 4, 76);
      gse.addColorStop(0, 'rgba(58,64,40,0.92)'); gse.addColorStop(1, 'rgba(58,64,40,0)');
      ctx.fillStyle = gse; ctx.beginPath(); ctx.ellipse(0, 4, 66, 30, 0, 0, TAU); ctx.fill();
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 5);
    }
  };

  // ------------------------------------------------------------ 2 · flock (dot-matrix ring)
  S.flock = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, cx = w / 2, cy = h / 2;
      DB.paper(ctx, w, h, [179, 168, 152], 21, { blot: 0.12, fine: 0.0 });
      ctx.save();
      ctx.globalAlpha = 0.05; ctx.fillStyle = '#000';
      for (var y = 0; y < h; y += 4 * k) ctx.fillRect(0, y, w, 1);
      for (var x = 0; x < w; x += 4 * k) ctx.fillRect(x, 0, 1, h);
      ctx.restore();
      var R = (112 + 83 * t) * k, sp = 12.5 * k, step = Math.floor(f / 2);
      var thick = (46 + 20 * t) * k;
      for (var gy = -33; gy <= 33; gy++) {
        for (var gx = -33; gx <= 33; gx++) {
          var px = cx + gx * sp, py = cy + gy * sp * 0.94;
          var dx = px - cx, dy = py - cy, r = Math.sqrt(dx * dx + dy * dy);
          var ring = Math.exp(-Math.pow((r - R) / thick, 2));
          var nz = DB.fbm2(px / k * 0.0075 + t * 0.35 + 3.1, py / k * 0.021 - t * 0.7, 3);
          var inner = Math.exp(-Math.pow(r / (R * 0.55 + 1), 2)) * 0.16 * DB.smooth(0.5, 0.8, nz);
          var dens = ring * (0.02 + 0.5 * DB.smooth(0.46, 0.8, nz)) + inner;
          var hsh = DB.hash2(gx * 3.17 + step * 0.61, gy * 5.31 + step * 0.13);
          if (hsh > dens) continue;
          var b = 0.4 + 0.6 * DB.hash2(gx * 1.7 + 3, gy * 2.3 + step * 0.29);
          ctx.fillStyle = 'rgba(255,252,244,' + b.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(px, py, 3.3 * k, 0, TAU); ctx.fill();
        }
      }
      DB.grain(ctx, w, h, 0.07, f, 6);
    }
  };

  // ------------------------------------------------------------ 2 · ON FLOWERS card
  var FLOWER_TEXT = ['Every flower is a small', 'argument for staying. it', 'opens knowing it will close,', 'and blooms anyway.', 'What follows is an expan-', 'sion of that single thought:', 'a closer look'];
  function chalk(ctx, path, width, alpha) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,246,226,0.55)'; ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(246,238,220,' + alpha + ')'; ctx.lineWidth = width; ctx.stroke(path);
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,250,238,' + (alpha * 0.55) + ')'; ctx.lineWidth = width * 0.45; ctx.stroke(path);
    ctx.restore();
  }
  function chalkPetal(ctx, x, y, ang, len, wid, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var p = new Path2D();
    p.moveTo(0, 0); p.bezierCurveTo(len * 0.25, -wid, len * 0.8, -wid * 0.8, len, 0); p.bezierCurveTo(len * 0.8, wid * 0.7, len * 0.25, wid * 0.7, 0, 0);
    ctx.shadowColor = 'rgba(255,246,226,0.5)'; ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(244,236,218,' + alpha + ')'; ctx.fill(p);
    ctx.restore();
  }
  S.flowerscard = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840;
      // static: paper, chalk flowers, title, date line
      DB.staticLayer(ctx, 'flowerscard', w, h, function (g) {
        var i;
        DB.paper(g, w, h, [168, 148, 120], 31, { blot: 0.2, fine: 0.0, vignette: 0.16 });
        g.scale(k, k);
        var stem = new Path2D();
        stem.moveTo(396, 850); stem.bezierCurveTo(372, 640, 300, 470, 300, 330); stem.bezierCurveTo(300, 250, 286, 190, 270, 128);
        chalk(g, stem, 5.5, 0.9);
        var petals = [[-2.75, 128, 34], [-2.2, 104, 30], [-1.25, 92, 30], [-0.45, 118, 32], [0.12, 132, 34], [0.75, 96, 28]];
        for (i = 0; i < petals.length; i++) chalkPetal(g, 270, 118, petals[i][0], petals[i][1], petals[i][2], 0.82);
        var cup = new Path2D(); cup.moveTo(252, 118); cup.quadraticCurveTo(270, 160, 290, 118);
        chalk(g, cup, 7, 0.92);
        // small flower: head above the first paragraph line, stem running down behind the text
        var stem2 = new Path2D(); stem2.moveTo(636, 850); stem2.quadraticCurveTo(650, 660, 668, 470);
        chalk(g, stem2, 3.4, 0.78);
        var p2 = [[-2.95, 56, 17], [-2.05, 50, 16], [-1.15, 44, 16], [-0.25, 54, 17], [0.55, 46, 15]];
        for (i = 0; i < p2.length; i++) chalkPetal(g, 668, 446, p2[i][0], p2[i][1], p2[i][2], 0.7);
        var ink = 'rgb(40,31,22)';
        DB.textBox(g, 'ON FLOWERS', 341, 799, 306, 356, 400, false, ink);
        DB.textAt(g, 'MCMXLVII · 1947', 343, 496, 24, 400, false, ink);
      });
      // dynamic: typed paragraph
      ctx.save(); ctx.scale(k, k);
      var ink2 = 'rgb(40,31,22)', total = 0, li, left, n;
      for (li = 0; li < FLOWER_TEXT.length; li++) total += FLOWER_TEXT[li].length;
      n = Math.floor(total * DB.clamp((f - 156) / 12));
      left = n;
      var baseY = [496, 518, 541, 562, 583, 612, 630];
      for (li = 0; li < FLOWER_TEXT.length && left > 0; li++) {
        var s = FLOWER_TEXT[li].slice(0, left);
        DB.textAt(ctx, s, 565, baseY[li], 22, 400, false, ink2);
        left -= s.length;
        if (left <= 0) {
          var mw = DB.measure(s, 400, false).W / 100 * 22;
          ctx.fillStyle = ink2; ctx.fillRect(565 + mw + 3, baseY[li] - 17, 1.6, 21);
        }
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.12, f, 7);
    }
  };
})();

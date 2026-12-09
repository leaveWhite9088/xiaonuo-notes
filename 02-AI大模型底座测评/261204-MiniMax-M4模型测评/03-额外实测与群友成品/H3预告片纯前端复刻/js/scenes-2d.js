(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2;
  DB.scenes = DB.scenes || {};

  // ------------------------------------------------------------ text fitting helpers
  var fitCache = {};
  DB.measure = function (str, weight, italic) {
    var key = str + '|' + (weight || 400) + '|' + (italic ? 1 : 0);
    if (fitCache[key]) return fitCache[key];
    var c = DB._mc || (DB._mc = document.createElement('canvas').getContext('2d'));
    DB.font(c, 100, weight || 400, italic);
    var m = c.measureText(str);
    var r = { L: m.actualBoundingBoxLeft, R: m.actualBoundingBoxRight, A: m.actualBoundingBoxAscent, D: m.actualBoundingBoxDescent, W: m.width };
    fitCache[key] = r;
    return r;
  };
  // Draw str so its ink box spans x0..x1, with the ascender top at top and the given baseline.
  DB.textBox = function (ctx, str, x0, x1, top, baseline, weight, italic, color) {
    var m = DB.measure(str, weight, italic);
    var size = (baseline - top) / (m.A / 100);
    var sx = (x1 - x0) / ((m.L + m.R) / 100 * size);
    ctx.save();
    DB.font(ctx, size, weight, italic);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color || '#000';
    ctx.translate(x0 + m.L / 100 * size * sx, baseline);
    ctx.scale(sx, 1);
    ctx.fillText(str, 0, 0);
    ctx.restore();
    return { size: size, sx: sx };
  };
  // Draw str with its ink left edge at x0 and the given baseline and size; fitW optionally fixes the ink width.
  DB.textAt = function (ctx, str, x0, y, size, weight, italic, color, fitW) {
    var m = DB.measure(str, weight, italic);
    var sx = fitW ? fitW / ((m.L + m.R) / 100 * size) : 1;
    ctx.save();
    DB.font(ctx, size, weight, italic);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color || '#000';
    ctx.translate(x0 + m.L / 100 * size * sx, y);
    ctx.scale(sx, 1);
    ctx.fillText(str, 0, 0);
    ctx.restore();
  };

  // ------------------------------------------------------------ 1 · birds
  // x, y at t = 0.2 s (card px), vx, vy (px/s), size, flap Hz, phase
  var BIRDS = [
    [52, 92, 640, 70, 1.05, 3.1, 0.2], [348, 150, 540, -40, 1.25, 2.7, 1.3], [310, 372, 450, 30, 0.62, 4.2, 2.1],
    [50, 385, 580, -70, 0.9, 3.4, 0.7], [255, 395, 500, -90, 0.8, 3.8, 3.0], [318, 590, 560, -30, 1.3, 2.9, 4.1],
    [735, 100, 720, 20, 0.85, 3.6, 5.2], [760, 62, 780, -30, 0.6, 4.4, 1.9], [722, 205, 660, -60, 1.0, 3.2, 2.6],
    [748, 285, 700, 40, 0.9, 3.5, 0.4], [600, 205, 540, -80, 0.7, 4.0, 3.6], [782, 440, 740, 10, 1.1, 3.0, 4.8]
  ];
  function drawBird(ctx, x, y, s, heading, flap) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(heading); ctx.scale(s, s);
    ctx.fillStyle = '#0b0908';
    var L = 60 * (0.7 + 0.3 * Math.cos(flap * 1.15));
    var sweep = -7 + 11 * flap;
    for (var side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(10, side * 2);
      ctx.quadraticCurveTo(15 + sweep * 0.3, side * L * 0.55, sweep - 7, side * L);
      ctx.quadraticCurveTo(-13 + sweep * 0.5, side * L * 0.5, -14, side * 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 6.2, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -1.2, 5.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -2.8); ctx.lineTo(26.5, -1); ctx.lineTo(20, 0.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, -3.5); ctx.lineTo(-31, -8.5); ctx.lineTo(-27, -1); ctx.lineTo(-32, 6.5); ctx.lineTo(-13, 3.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  DB.drawBird = drawBird;
  DB.scenes.birds = {
    gl: 'sky',
    draw: function (ctx, w, h, t) {
      var k = w / 840;
      ctx.save();
      if (ctx.filter !== undefined) ctx.filter = 'blur(' + (1.3 * k).toFixed(2) + 'px)';
      for (var i = 0; i < BIRDS.length; i++) {
        var b = BIRDS[i], tt = t - 0.2;
        var bx = b[0] + b[2] * tt, by = b[1] + b[3] * tt + Math.sin(t * 2.3 + b[6]) * 7;
        if (bx < -130 || bx > w + 130 || by < -130 || by > h + 130) continue;
        var heading = Math.atan2(b[3], b[2]) + Math.sin(t * 1.7 + b[6] * 2.0) * 0.14 - 0.12;
        drawBird(ctx, bx * k, by * k, b[4] * k, heading, Math.sin(t * TAU * b[5] + b[6]));
      }
      ctx.restore();
    }
  };

  // ------------------------------------------------------------ 1 · bird waveform (dot matrix)
  var WCOLS = [55, 110, 152, 215, 260, 308, 361, 412, 463, 514, 565, 616, 667, 718, 769, 820];
  var WAMPS = [105, 165, 62, 112, 42, 124, 100, 58, 150, 84, 36, 128, 70, 160, 92, 48];
  DB.scenes.birdwave = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, cy = h * 0.5, i, j, x;
      ctx.fillStyle = '#161412'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f6f6f4';
      var step = Math.floor(f / 2);                       // the reference updates every 2 frames
      var xBase = (240 + 1150 * t) * k;                   // fast baseline frontier
      var xPh = (89 + 19.8 * (f - 98)) * k;                   // slow playhead (left of the card before f98)
      var dot = 5 * k, gap = 16 * k;
      var xSolid = Math.max(0, Math.min(w, xPh + 70 * k));
      for (x = 4 * k; x < Math.min(w, xSolid); x += 9 * k) ctx.fillRect(x - dot / 2, cy - dot / 2, dot, dot);
      if (xSolid < w && xBase > xSolid) ctx.fillRect(xSolid, cy - 1.6 * k, Math.min(w, xBase) - xSolid, 3.2 * k);
      for (i = 0; i < WCOLS.length; i++) {
        var bx = WCOLS[i] * k;
        if (xPh < bx) continue;
        var tau = (xPh - bx) / (19.8 * 25 * k);
        var amp = WAMPS[i] * k * (1 - Math.exp(-tau * 7)) * (0.6 + 0.4 * Math.min(1, t / 1.6));
        var n = Math.floor(amp / gap);
        for (j = -n; j <= n; j++) ctx.fillRect(bx - dot / 2, cy + j * gap - dot / 2, dot, dot);
      }
      var head = xPh;
      for (x = head - 46 * k; x < head + 280 * k; x += 8 * k) {
        if (x < 0 || x > w) continue;
        var fall = x < head ? 1 : Math.exp(-(x - head) / (150 * k));
        var r = DB.hash2(Math.round(x / k) * 1.31, step * 0.77 + 3.1);
        var a = (6 + 44 * r * r) * fall * k * (0.55 + 0.45 * Math.min(1, t / 1.2));
        var m = Math.floor(a / (8 * k));
        for (j = -m; j <= m; j++) ctx.fillRect(x - dot / 2, cy + j * 8 * k - dot / 2, dot, dot);
      }
      DB.grain(ctx, w, h, 0.05, f, 2);
    }
  };

  // ------------------------------------------------------------ 1 · bird. definition card
  DB.scenes.birdcard = {
    draw: function (ctx, w, h) {
      var k = w / 840;
      DB.paper(ctx, w, h, [233, 217, 184], 11, { blot: 0.16, fine: 0.0, vignette: 0.1 });
      var ink = 'rgb(54,47,39)';
      ctx.save(); ctx.scale(k, k);
      DB.textBox(ctx, 'bird.', 57, 308, 361, 451, 400, false, ink);
      DB.textAt(ctx, '(n.) a feathered, winged animal, most of which can fly', 65, 522, 32, 400, false, ink, 702);
      DB.textAt(ctx, '(n.) a creature that carries its voice across distances no', 65, 580, 32, 400, false, ink, 705);
      DB.textAt(ctx, 'walker could', 64, 610, 32, 400, false, ink);
      ctx.restore();
      DB.grain(ctx, w, h, 0.11, 0, 3);
    }
  };

  // ------------------------------------------------------------ cached static layer
  // Renders fn once per (key, device size) and blits it every frame; for parts of a card that never change.
  var staticCache = {};
  DB.staticLayer = function (ctx, key, w, h, fn) {
    var a = ctx.getTransform().a, pw = Math.max(1, Math.ceil(w * a)), ph = Math.max(1, Math.ceil(h * a));
    var id = key + '|' + pw + 'x' + ph, c = staticCache[id];
    if (!c) {
      c = staticCache[id] = document.createElement('canvas');
      c.width = pw; c.height = ph;
      var g = c.getContext('2d');
      g.setTransform(a, 0, 0, a, 0, 0);
      fn(g);
      var keys = Object.keys(staticCache);
      if (keys.length > 48) delete staticCache[keys[0]];
    }
    ctx.drawImage(c, 0, 0, w, h);
  };

  // ------------------------------------------------------------ placeholders for scenes not written yet
  DB.stubMissing = function () {
    var cards = DB.timeline.cards;
    for (var i = 0; i < cards.length; i++) {
      (function (id) {
        if (DB.scenes[id]) return;
        DB.scenes[id] = {
          draw: function (ctx, w, h) {
            ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#5a574f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '400 ' + Math.round(Math.min(w, h) * 0.07) + 'px ' + DB.SERIF;
            ctx.fillText(id, w / 2, h / 2);
          }
        };
      })(cards[i].id);
    }
  };
  DB.stubMissing();
})();

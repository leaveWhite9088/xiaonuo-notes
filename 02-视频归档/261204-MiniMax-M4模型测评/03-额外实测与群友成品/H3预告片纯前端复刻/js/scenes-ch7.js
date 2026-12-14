(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;

  // ------------------------------------------------------------ 7 · concentric arcs of dots
  S.arcs = {
    clip: false,
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, j, a;
      ctx.save(); ctx.scale(k, k);
      var cx = 64, cy = 812, rot = t * 0.1;
      for (i = 0; i < 8; i++) {
        var rad = 96 + i * 60 + Math.sin(t * 1.6 + i * 0.7) * 6, a0 = -1.42 + rot * (i % 2 ? 1 : -1) * 0.6, a1 = -0.1 + rot * 0.3;
        var gap = DB.hash(i * 3.7) * 0.35;
        for (j = -1; j <= 1; j++) {
          var rr = rad + j * 8, n = Math.floor((a1 - a0 - gap) * rr / 7.5);
          ctx.fillStyle = 'rgba(222,112,44,' + (j === 0 ? 0.95 : 0.55).toFixed(2) + ')';
          ctx.beginPath();
          for (var q = 0; q <= n; q++) {
            a = a0 + (a1 - a0 - gap) * q / n;
            if (DB.hash2(i * 7.1 + j, q * 0.37 + Math.floor(f / 2) * 0.11) < 0.12) continue;
            var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
            ctx.moveTo(x + 2.1, y); ctx.arc(x, y, 2.1, 0, TAU);
          }
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  // ------------------------------------------------------------ 7 · turntable
  S.vinyl = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i;
      ctx.save(); ctx.scale(k, k);
      var bg = ctx.createLinearGradient(0, 0, 840, 840);
      bg.addColorStop(0, '#1c130c'); bg.addColorStop(0.6, '#120c08'); bg.addColorStop(1, '#070504');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 840, 840);
      // warm lamp glow on the right
      var wg = ctx.createRadialGradient(700, 330, 20, 700, 330, 520);
      wg.addColorStop(0, 'rgba(255,226,180,0.95)'); wg.addColorStop(0.3, 'rgba(232,170,110,0.55)'); wg.addColorStop(1, 'rgba(200,130,80,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, 840, 840);
      // record
      ctx.save(); ctx.translate(300, 470); ctx.rotate(-0.16); ctx.scale(1, 0.8);
      ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.fillStyle = '#1c120b'; ctx.fill();
      for (i = 0; i < 46; i++) {
        var r = 118 + i * 4.5;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,220,180,0.16)' : 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      }
      // sheen wedges
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 328, 0, TAU); ctx.clip();
      for (i = 0; i < 2; i++) {
        ctx.save(); ctx.rotate(t * 1.9 + i * Math.PI);
        var sg = ctx.createLinearGradient(-60, 0, 60, 0);
        sg.addColorStop(0, 'rgba(255,214,170,0)'); sg.addColorStop(0.5, 'rgba(255,214,170,0.55)'); sg.addColorStop(1, 'rgba(255,214,170,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 330, -0.2, 0.2); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      // label
      var lg = ctx.createRadialGradient(-10, -10, 6, 0, 0, 100);
      lg.addColorStop(0, '#e88a52'); lg.addColorStop(0.6, '#b9482a'); lg.addColorStop(1, '#7a2a18');
      ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.fillStyle = lg; ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill();
      ctx.restore();
      // tonearm
      ctx.strokeStyle = '#c9c2b6'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(790, 110); ctx.lineTo(560, 372); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(786, 108); ctx.lineTo(558, 368); ctx.stroke();
      ctx.fillStyle = '#2a2622'; ctx.save(); ctx.translate(552, 384); ctx.rotate(-0.82); ctx.fillRect(-22, -14, 46, 28); ctx.restore();
      ctx.fillStyle = '#8a8378'; ctx.beginPath(); ctx.arc(790, 110, 26, 0, TAU); ctx.fill();
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 20);
    }
  };

  // ------------------------------------------------------------ 7 · big serif text on tan paper
  var LT = [
    [208, [['u', 15, 126, 87], ['s', 258, 336, 88], ['e', 358, 444, 87], ['e', 464, 553, 87], ['t', 687, 759, 122], ['h', 765, 900, 134]]],
    [430, [['l', 177, 230, 134], ['i', 244, 299, 134], ['g', 319, 415, 87], ['h', 426, 539, 134], ['t', 554, 625, 122], ['c', 805, 930, 87]]],
    [685, [['e', -30, 62, 87], ['t', 85, 156, 122], ['s', 168, 243, 88], ['i', 380, 435, 134], ['n', 451, 568, 87], ['t', 588, 660, 122], ['o', 675, 782, 87]]],
    [920, [['d', 20, 112, 134], ['o', 128, 222, 87], ['o', 238, 332, 87], ['r', 356, 432, 87], ['s', 506, 586, 88], ['h', 606, 716, 134], ['u', 738, 846, 87]]]
  ];
  S.lighttext = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, li, i;
      DB.paperCard(ctx, 'lighttext', w, h, [186, 156, 112], 61, { blot: 0.22, fine: 0.0, vignette: 0.3 });
      ctx.save(); ctx.scale(k, k);
      var ink = 'rgb(24,19,14)';
      for (li = 0; li < LT.length; li++) {
        var base = LT[li][0], row = LT[li][1];
        for (i = 0; i < row.length; i++) DB.textBox(ctx, row[i][0], row[i][1], row[i][2], base - row[i][3], base, 700, false, ink);
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.14, f, 21);
    }
  };

  // ------------------------------------------------------------ 7 · wooden chair in a dim room
  S.chair = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i;
      ctx.save(); ctx.scale(k, k);
      ctx.translate(-t * 7, 0);
      var wall = ctx.createLinearGradient(0, 0, 840, 0);
      wall.addColorStop(0, '#d8c08e'); wall.addColorStop(0.55, '#b49a6c'); wall.addColorStop(1, '#6e5a3e');
      ctx.fillStyle = wall; ctx.fillRect(-40, 0, 920, 840);
      var fl = ctx.createLinearGradient(0, 700, 0, 840);
      fl.addColorStop(0, '#5a4630'); fl.addColorStop(1, '#2c2016');
      ctx.fillStyle = fl; ctx.fillRect(-40, 720, 920, 160);
      // cabinet
      ctx.fillStyle = '#23170f'; ctx.fillRect(560, 520, 340, 340);
      ctx.fillStyle = '#3a2618'; ctx.fillRect(560, 520, 340, 14);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(590, 560, 280, 120);
      ctx.fillStyle = '#a8844a'; ctx.beginPath(); ctx.arc(730, 620, 9, 0, TAU); ctx.fill();
      // shadow
      ctx.fillStyle = 'rgba(30,20,10,0.35)'; ctx.beginPath(); ctx.ellipse(430, 800, 250, 34, 0, 0, TAU); ctx.fill();
      var wood = '#6b4a2c', hi = '#9c7044', lo = '#382414';
      function bar(x0, y0, x1, y1, wd, c) { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      // back legs + uprights
      bar(196, 740, 184, 196, 15, lo); bar(470, 722, 458, 178, 15, lo);
      // spindles
      for (i = 0; i < 7; i++) { var u = (i + 0.5) / 7, sx = 188 + (456 - 188) * u, sy0 = 214 - 18 * u, sy1 = 500 - 20 * u; bar(sx, sy0, sx + 3, sy1, 7, wood); }
      // top rail
      ctx.strokeStyle = wood; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(176, 204); ctx.quadraticCurveTo(320, 160, 464, 184); ctx.stroke();
      ctx.strokeStyle = hi; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(180, 192); ctx.quadraticCurveTo(320, 150, 460, 172); ctx.stroke();
      // seat
      ctx.fillStyle = '#7c5632'; ctx.beginPath(); ctx.moveTo(186, 520); ctx.lineTo(472, 498); ctx.lineTo(528, 558); ctx.lineTo(232, 588); ctx.closePath(); ctx.fill();
      ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(186, 520); ctx.lineTo(472, 498); ctx.lineTo(476, 506); ctx.lineTo(190, 528); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lo; ctx.beginPath(); ctx.moveTo(232, 588); ctx.lineTo(528, 558); ctx.lineTo(528, 578); ctx.lineTo(232, 610); ctx.closePath(); ctx.fill();
      // front legs
      bar(236, 600, 230, 806, 17, wood); bar(522, 572, 526, 784, 17, wood);
      bar(232, 604, 227, 800, 4, hi); bar(518, 576, 522, 778, 4, hi);
      // stretcher
      bar(234, 720, 524, 700, 9, lo);
      // light falloff
      var vg = ctx.createRadialGradient(250, 420, 180, 420, 420, 720);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = vg; ctx.fillRect(-40, 0, 920, 840);
      ctx.restore();
      DB.grain(ctx, w, h, 0.12, f, 22);
    }
  };

  // ------------------------------------------------------------ 7 · Wood specimen card
  var CANOPY = [[352, 262], [330, 232], [336, 196], [372, 176], [408, 170], [446, 178], [478, 196], [504, 228], [520, 262], [512, 300], [522, 338], [500, 372], [468, 392], [436, 402], [402, 398], [368, 386], [340, 362], [322, 326], [330, 292], [352, 262]];
  S.woodcard = {
    draw: function (ctx, w, h) {
      var k = w / 840, i;
      DB.paperCard(ctx, 'woodcard', w, h, [242, 238, 228], 71, { blot: 0.1, fine: 0.0, vignette: 0.1 });
      ctx.save(); ctx.scale(k, k);
      // perforated top edge
      ctx.fillStyle = '#f4f1e8'; ctx.fillRect(0, 0, 840, 26);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (i = 0; i < 8; i++) { DB.roundRect(ctx, 3 + i * 106, 26, 38, 13, 3); ctx.fill(); }
      ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 1; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(840, 22); ctx.stroke(); ctx.setLineDash([]);
      // tree
      ctx.strokeStyle = '#1c1a17'; ctx.lineWidth = 2.1; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(CANOPY[0][0], CANOPY[0][1]);
      for (i = 1; i < CANOPY.length - 1; i++) {
        var mx = (CANOPY[i][0] + CANOPY[i + 1][0]) / 2 + (DB.hash(i * 3.1) - 0.5) * 14, my = (CANOPY[i][1] + CANOPY[i + 1][1]) / 2 + (DB.hash(i * 5.7) - 0.5) * 14;
        ctx.quadraticCurveTo(CANOPY[i][0], CANOPY[i][1], mx, my);
      }
      ctx.closePath(); ctx.stroke();
      // trunk and branches
      ctx.beginPath(); ctx.moveTo(404, 734); ctx.bezierCurveTo(398, 620, 392, 500, 396, 404); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(430, 734); ctx.bezierCurveTo(436, 620, 440, 500, 432, 404); ctx.stroke();
      ctx.lineWidth = 1.5;
      [[396, 404, 372, 330], [398, 420, 350, 300], [430, 404, 470, 320], [432, 430, 486, 300], [414, 404, 420, 300], [410, 470, 380, 420], [428, 480, 462, 420]].forEach(function (b) {
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo((b[0] + b[2]) / 2 + 6, (b[1] + b[3]) / 2, b[2], b[3]); ctx.stroke();
      });
      // roots
      ctx.lineWidth = 2;
      [[414, 734, 362, 771], [416, 734, 400, 756], [420, 734, 430, 775], [424, 734, 468, 757], [426, 734, 520, 757], [410, 736, 346, 748]].forEach(function (b) {
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo((b[0] + b[2]) / 2, b[1] + 26, b[2], b[3]); ctx.stroke();
      });
      // label
      ctx.save(); ctx.translate(398, 664); ctx.rotate(-0.025);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-98, -40, 204, 92);
      ctx.fillStyle = '#fbfaf6'; ctx.fillRect(-102, -44, 204, 90);
      ctx.restore();
      DB.textBox(ctx, 'Wood', 336, 456, 652, 683, 400, false, '#1c1a17');
      ctx.restore();
      DB.grain(ctx, w, h, 0.09, 0, 23);
    }
  };

  // ------------------------------------------------------------ 7 · wood grain with a waveform
  G.wood = {
    post: [0.5, 0.07],
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float g1 = gfbm(vec2(p.x * 1.2, p.y * 22.0));',
      '  float g2 = fbm(vec2(p.x * 6.0, p.y * 90.0));',
      '  vec3 c = mix(vec3(0.105, 0.062, 0.04), vec3(0.215, 0.135, 0.085), g1);',
      '  c *= 0.82 + 0.36 * g2;',
      '  c += vec3(0.05, 0.03, 0.02) * smoothstep(0.62, 0.8, fbm(vec2(p.x * 0.7 + 3.0, p.y * 40.0)));',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.woodwave = {
    gl: 'wood',
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, x, cy = h * 0.5;
      ctx.save(); ctx.scale(k, k);
      var grow = DB.smooth(0.05, 1.1, t), calm = DB.smooth(1.75, 2.2, t);
      function amp(xx) { return (16 + 150 * grow * (1 - 0.88 * calm)) * (0.55 + 0.45 * Math.sin(xx * 3.1 + 0.6)) * DB.smooth(0, 120, xx); }
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (x = 0; x <= 840; x += 3) {
          var y = cy + amp(x) * Math.sin(x * 0.085 - t * 9.0) * (1 - 0.5 * calm) + amp(x) * 0.25 * Math.sin(x * 0.21 + t * 5.0);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (pass === 0) { ctx.strokeStyle = 'rgba(255,170,150,0.22)'; ctx.lineWidth = 12; }
        else { ctx.strokeStyle = '#f3c2b2'; ctx.lineWidth = 3.4; }
        ctx.stroke();
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 24);
    }
  };

  // ------------------------------------------------------------ 8 · forest, motion blurred
  G.forest = {
    post: [0.5, 0.07],
    frag: [
      'vec3 sample(vec2 p, float t){',
      '  float n = fbm(vec2(p.x * 9.0 + t * 1.3, p.y * 0.5));',
      '  float trunk = smoothstep(0.50, 0.58, n);',
      '  float fol = fbm(vec2(p.x * 4.0 - t * 0.9, p.y * 4.0 + 2.0));',
      '  float fol2 = fbm(vec2(p.x * 11.0 + t * 1.6, p.y * 9.0 + 5.0));',
      '  vec3 c = mix(vec3(0.07, 0.16, 0.06), vec3(0.34, 0.52, 0.20), fol);',
      '  c = mix(c, vec3(0.46, 0.64, 0.28), smoothstep(0.55, 0.8, fol2) * 0.6);',
      '  c = mix(c, vec3(0.035, 0.045, 0.03), trunk * 0.92);',
      '  float sky = smoothstep(0.66, 0.82, fbm(vec2(p.x * 2.6 + t * 0.7, p.y * 2.4 + 9.0))) * smoothstep(0.15, -0.45, p.y);',
      '  c = mix(c, vec3(0.90, 0.96, 0.86), sky * 0.85);',
      '  c = mix(c, vec3(0.13, 0.20, 0.06), smoothstep(0.2, 0.5, p.y) * 0.8);',
      '  return c;',
      '}',
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec3 c = vec3(0.0);',
      '  for (int i = 0; i < 6; i++) c += sample(p + vec2(float(i) * 0.006, 0.0), uTime);',
      '  return c / 6.0;',
      '}'
    ].join('\n')
  };
  S.forest = { gl: 'forest' };

  // ------------------------------------------------------------ 8 · leaf close-up
  var LEAF = [[0, 0], [-60, -70], [-170, -60], [-150, -150], [-250, -210], [-160, -250], [-190, -340], [-90, -300], [-40, -420], [10, -310], [90, -380], [100, -270], [200, -290], [150, -200], [240, -150], [130, -130], [150, -50], [60, -60]];
  S.leaf = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(810);
      ctx.save(); ctx.scale(k, k);
      var bg = ctx.createLinearGradient(0, 0, 840, 840);
      bg.addColorStop(0, '#2c5220'); bg.addColorStop(0.5, '#1a3614'); bg.addColorStop(1, '#0c1c0a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 840, 840);
      for (i = 0; i < 16; i++) {
        var bx = r() * 840, by = r() * 840, br = 40 + r() * 90;
        var g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, 'rgba(150,200,90,0.22)'); g.addColorStop(1, 'rgba(150,200,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
      }
      DB.layer(ctx, 840, 840, 0, function (g) {
        g.translate(300, 760); g.rotate(-0.22 + Math.sin(t * 0.9) * 0.012); g.scale(1.72, 1.72);
        g.beginPath(); g.moveTo(LEAF[0][0], LEAF[0][1]);
        for (i = 1; i < LEAF.length; i++) g.lineTo(LEAF[i][0], LEAF[i][1]);
        g.closePath();
        var lg = g.createLinearGradient(-200, -400, 200, 0);
        lg.addColorStop(0, '#8fb556'); lg.addColorStop(0.5, '#628f38'); lg.addColorStop(1, '#3c6422');
        g.fillStyle = lg; g.fill();
        g.strokeStyle = 'rgba(40,70,20,0.8)'; g.lineWidth = 2.2; g.stroke();
        g.strokeStyle = 'rgba(52,92,28,0.85)'; g.lineCap = 'round';
        [[-40, -420], [-190, -340], [90, -380], [-250, -210], [240, -150], [200, -290], [-170, -60], [150, -50]].forEach(function (v) {
          g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(v[0], v[1]); g.stroke();
          g.lineWidth = 1.3;
          for (var q = 1; q <= 5; q++) {
            var px = v[0] * q / 6, py = v[1] * q / 6, nx = -v[1] / 400 * 34, ny = v[0] / 400 * 34;
            g.beginPath(); g.moveTo(px, py); g.lineTo(px + nx, py + ny); g.moveTo(px, py); g.lineTo(px - nx, py - ny); g.stroke();
          }
        });
      });
      ctx.restore();
      DB.grain(ctx, w, h, 0.09, f, 25);
    }
  };

  // ------------------------------------------------------------ 9 · canopy from below
  function branch(g, x, y, a, len, wd, depth, r) {
    var x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    g.strokeStyle = 'rgba(26,24,16,0.95)'; g.lineWidth = wd; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
    if (depth <= 0) return;
    var n = 2 + (r() < 0.4 ? 1 : 0);
    for (var i = 0; i < n; i++) branch(g, x1, y1, a + (r() - 0.5) * 1.1, len * (0.62 + r() * 0.2), wd * 0.66, depth - 1, r);
    // leaf clusters along the branch
    for (var j = 0; j < 22; j++) {
      var u = r(), lx = x + (x1 - x) * u + (r() - 0.5) * 90, ly = y + (y1 - y) * u + (r() - 0.5) * 90;
      g.save(); g.translate(lx, ly); g.rotate(r() * TAU);
      g.fillStyle = 'rgba(' + Math.round(90 + r() * 50) + ',' + Math.round(110 + r() * 40) + ',' + Math.round(40 + r() * 30) + ',' + (0.55 + 0.4 * r()).toFixed(2) + ')';
      g.beginPath(); g.ellipse(0, 0, 9 + r() * 9, 4 + r() * 4, 0, 0, TAU); g.fill(); g.restore();
    }
  }
  S.canopy = {
    draw: function (ctx, w, h, t, card, f) {
      var z = 1 + 0.012 * Math.sin(t * 0.9);              // slow breathing of the crown
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(z, z); ctx.translate(-w / 2, -h / 2);
      DB.staticLayer(ctx, 'canopy', w, h, function (g) {
        var k = w / 840, i;
        g.save(); g.scale(k, k);
        var sky = g.createRadialGradient(420, 400, 40, 420, 420, 620);
        sky.addColorStop(0, '#f2f6ee'); sky.addColorStop(0.6, '#d9e2d2'); sky.addColorStop(1, '#a9b89c');
        g.fillStyle = sky; g.fillRect(0, 0, 840, 840);
        DB.layer(g, 840, 840, 0.6, function (c) {
          var rr = DB.rng(846);
          for (i = 0; i < 12; i++) branch(c, 420 + (rr() - 0.5) * 60, 470 + (rr() - 0.5) * 40, i / 12 * TAU + 0.3, 120 + rr() * 50, 15, 4, rr);
          for (i = 0; i < 900; i++) {
            var ea = rr() * TAU, er = 260 + rr() * 330, ex = 420 + Math.cos(ea) * er, ey = 420 + Math.sin(ea) * er * 0.95;
            c.save(); c.translate(ex, ey); c.rotate(rr() * TAU);
            c.fillStyle = 'rgba(' + Math.round(70 + rr() * 50) + ',' + Math.round(92 + rr() * 40) + ',' + Math.round(34 + rr() * 26) + ',' + (0.5 + 0.45 * rr()).toFixed(2) + ')';
            c.beginPath(); c.ellipse(0, 0, 10 + rr() * 10, 4.5 + rr() * 4, 0, 0, TAU); c.fill(); c.restore();
          }
        });
        g.restore();
      });
      ctx.restore();
      DB.grain(ctx, w, h, 0.09, f, 26);
    }
  };
})();

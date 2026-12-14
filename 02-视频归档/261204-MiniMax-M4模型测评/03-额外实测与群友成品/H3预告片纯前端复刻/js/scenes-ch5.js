(function () {
  'use strict';
  var DB = window.DB, TAU = Math.PI * 2, S = DB.scenes, G = DB.glScenes;
  DB.SANS = '"Arial Black", "Helvetica Neue", "Arial", "Segoe UI", sans-serif';

  // ------------------------------------------------------------ 6 · matchbox label with a flame
  function flameShape(ctx, x, y, w, h, sway, c0, c1, c2) {
    ctx.save(); ctx.translate(x, y);
    function path(k) {
      var ww = w * k, hh = h * k, s = sway * k;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-ww * 0.9, -hh * 0.1, -ww * 0.75, -hh * 0.55, s * 0.4, -hh * 0.72);
      ctx.bezierCurveTo(-ww * 0.1, -hh * 0.8, s * 0.6 - ww * 0.1, -hh * 0.95, s, -hh);
      ctx.bezierCurveTo(s + ww * 0.2, -hh * 0.8, ww * 0.85, -hh * 0.6, ww * 0.8, -hh * 0.25);
      ctx.bezierCurveTo(ww * 0.8, -hh * 0.05, ww * 0.4, 0, 0, 0); ctx.closePath();
    }
    path(1); ctx.fillStyle = c0; ctx.fill();
    path(0.72); ctx.fillStyle = c1; ctx.fill();
    path(0.42); ctx.fillStyle = c2; ctx.fill();
    ctx.restore();
  }
  S.waterfire = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840;
      ctx.fillStyle = '#060506'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      ctx.translate(420, 566); ctx.rotate(-0.054);
      ctx.fillStyle = '#efe9de'; ctx.fillRect(-900, -168, 1800, 336);
      ctx.fillStyle = 'rgba(40,30,20,0.10)';
      for (var y = -164; y < 168; y += 5) ctx.fillRect(-900, y, 1800, 1.2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-900, -168, 1800, 5); ctx.fillRect(-900, 163, 1800, 5);
      ctx.font = '900 206px ' + DB.SANS; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      var tg = ctx.createLinearGradient(0, -150, 0, 80); tg.addColorStop(0, '#6d4fb8'); tg.addColorStop(1, '#4a328c');
      ctx.fillStyle = tg; ctx.fillText('WATER FIRE', 392, 74);
      ctx.restore();
      ctx.save(); ctx.scale(k, k);
      var grow = DB.smooth(0, 1.9, t), fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3);
      flameShape(ctx, 26 + 44 * grow, 726, 124 + 116 * grow, (240 + 310 * grow) * fl, 34 * Math.sin(t * 5.1) + 16, '#6a3fc0', '#e2863a', '#fff0c4');
      ctx.restore();
      DB.grain(ctx, w, h, 0.08, f, 15);
    }
  };

  // ------------------------------------------------------------ 6 · water droplets on dark metal
  S.droplets = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i, r = DB.rng(426);
      var bg = ctx.createRadialGradient(120, 760, 40, 420, 420, 760);
      bg.addColorStop(0, '#747776'); bg.addColorStop(0.4, '#2e3031'); bg.addColorStop(1, '#0c0d0e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.scale(k, k);
      for (i = 0; i < 980; i++) {
        var x = r() * 840, y = r() * 840, rad = 3.5 + r() * r() * 21, a = 0.55 + 0.45 * r();
        var g = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.35, rad * 0.1, x, y, rad);
        g.addColorStop(0, 'rgba(120,124,124,' + (0.5 * a) + ')'); g.addColorStop(0.7, 'rgba(30,32,33,' + (0.75 * a) + ')'); g.addColorStop(1, 'rgba(8,9,10,' + (0.9 * a) + ')');
        ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(x - rad * 0.34, y - rad * 0.38, Math.max(0.8, rad * 0.2), 0, TAU);
        ctx.fillStyle = 'rgba(235,240,240,' + (a * (0.6 + 0.4 * Math.sin(t * 3 + i))).toFixed(2) + ')'; ctx.fill();
      }
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 16);
    }
  };

  // ------------------------------------------------------------ 6 · horizontal flame
  G.flame = {
    post: [0.3, 0.05],
    a: function (t, f) { return [DB.smooth(432, 445, f), 0.3 + 0.75 * DB.smooth(446, 462, f) + 1.25 * DB.smooth(458, 474, f), 0, 0]; },
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  float g = uA.x, inten = uA.y;',
      '  float x = p.x + 0.5;',
      '  float n = fbm(vec2(x * 3.0 - uTime * 2.4, p.y * 5.0));',
      '  float n2 = fbm(vec2(x * 7.0 - uTime * 3.6, p.y * 9.0 + 3.0));',
      '  float len = 0.3 + 1.2 * g;',
      '  float wdt = (0.03 + 0.27 * sin(clamp(x / len, 0.0, 1.0) * 3.14159)) * (0.55 + 0.45 * g) * (0.75 + 0.6 * n);',
      '  wdt += 0.6 * smoothstep(1.0, 2.0, inten);',
      '  float d = abs(p.y + (n2 - 0.5) * 0.14) / max(wdt, 0.001);',
      '  float mask = smoothstep(1.0, 0.0, d) * smoothstep(len, len * 0.85, x) * smoothstep(-0.03, 0.04, x);',
      '  float heat = mask * (0.5 + 0.55 * inten) * (0.7 + 0.6 * n2);',
      '  vec3 c = vec3(1.0, 0.24, 0.03) * smoothstep(0.04, 0.45, heat) + vec3(1.0, 0.7, 0.2) * smoothstep(0.32, 0.78, heat) + vec3(1.0, 0.98, 0.9) * smoothstep(0.72, 1.15, heat);',
      '  c += vec3(0.5, 0.13, 0.02) * exp(-d * 1.5) * smoothstep(len * 1.1, len * 0.5, x) * 0.5 * g;',
      '  return c;',
      '}'
    ].join('\n')
  };
  S.flame = { gl: 'flame' };

  // ------------------------------------------------------------ 6 · thermometer scale
  S.thermo = {
    draw: function (ctx, w, h, t, card, f) {
      var k = w / 840, i;
      ctx.save(); ctx.scale(k, k);
      var bg = ctx.createLinearGradient(0, 0, 840, 0);
      bg.addColorStop(0, '#4a2116'); bg.addColorStop(0.3, '#9a4a2a'); bg.addColorStop(0.75, '#c96a3c'); bg.addColorStop(1, '#a8522e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 840, 840);
      var gl = ctx.createLinearGradient(0, 0, 0, 840);
      gl.addColorStop(0, 'rgba(255,220,180,0.16)'); gl.addColorStop(0.5, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, 840, 840);
      ctx.fillStyle = 'rgba(255,230,210,0.2)'; DB.roundRect(ctx, 52, 40, 86, 820, 43); ctx.fill();
      ctx.fillStyle = '#c41f2c'; DB.roundRect(ctx, 66, 230, 58, 630, 29); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; DB.roundRect(ctx, 76, 244, 10, 600, 5); ctx.fill();
      ctx.fillStyle = '#170f0c';
      for (i = 0; i < 34; i++) {
        var y = 62 + i * 22.5, long = i % 5 === 0;
        ctx.fillRect(168, y, long ? 86 : 46, 5);
      }
      ctx.font = '700 176px ' + DB.SANS; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#170f0c';
      ctx.save(); ctx.translate(318, 372); ctx.scale(0.74, 1); ctx.fillText('100', 0, 0); ctx.restore();
      ctx.save(); ctx.translate(408, 742); ctx.scale(0.74, 1); ctx.fillText('80', 0, 0); ctx.restore();
      ctx.restore();
      DB.grain(ctx, w, h, 0.1, f, 17);
    }
  };

  // ------------------------------------------------------------ 6 · match being struck
  G.matchflame = {
    post: [0.3, 0.05],
    a: function (t, f) { return [0.04 + 0.26 * DB.smooth(486, 512, f) + 1.1 * DB.smooth(512, 538, f), 0, 0, 0]; },
    frag: [
      'vec3 scene(vec2 p, vec2 uv){',
      '  vec2 c = vec2(-0.27, 0.27);',
      '  float g = uA.x;',
      '  vec3 col = vec3(0.012, 0.016, 0.03) + vec3(0.02, 0.03, 0.05) * smoothstep(0.5, -0.5, p.y);',
      '  float ds = sdSeg(p, c, vec2(0.78, -0.2)) - 0.03;',
      '  vec3 wood = mix(vec3(0.42, 0.29, 0.16), vec3(0.80, 0.64, 0.40), smoothstep(0.03, -0.03, sdSeg(p, c + vec2(0.006, 0.01), vec2(0.78, -0.2)) + 0.02));',
      '  col = mix(col, wood, smoothstep(0.003, -0.003, ds));',
      '  float dh = sdEll(p - c, vec2(0.072, 0.052));',
      '  col = mix(col, vec3(0.30, 0.10, 0.06), smoothstep(0.004, -0.004, dh));',
      '  vec2 q = (p - c - vec2(0.0, -0.05 * g)) * vec2(1.0, 0.78);',
      '  float r = length(q);',
      '  float n = fbm(q * 6.0 + vec2(0.0, -uTime * 3.2));',
      '  float rad = (0.05 + 0.8 * g) * (0.78 + 0.55 * n);',
      '  float heat = smoothstep(rad, rad * 0.15, r) * (0.65 + 0.6 * n) * (0.55 + g);',
      '  col += vec3(1.0, 0.28, 0.04) * smoothstep(0.02, 0.4, heat) + vec3(1.0, 0.82, 0.3) * smoothstep(0.25, 0.7, heat) + vec3(1.0, 1.0, 0.92) * smoothstep(0.95, 1.5, heat) * 0.7;',
      '  col *= 0.84 + 0.32 * fbm(q * 9.0 + vec2(0.0, -uTime * 2.0));',
      '  col += vec3(0.6, 0.2, 0.03) * exp(-r * 5.0) * g * 0.6;',
      '  return col;',
      '}'
    ].join('\n')
  };
  S.match = { gl: 'matchflame' };
})();

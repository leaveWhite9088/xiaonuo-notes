(function () {
  'use strict';
  var DB = window.DB;
  var canvas = null, gl = null, quad = null;
  var programs = {}, failed = {};

  var VS = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';

  var LIB = [
    '#ifdef GL_OES_standard_derivatives',
    '#extension GL_OES_standard_derivatives : enable',
    '#endif',
    'precision highp float;',
    'uniform vec2 uRes; uniform float uTime; uniform float uT; uniform float uFrame; uniform float uSeed;',
    'uniform vec4 uA; uniform vec4 uB; uniform vec2 uPost;',
    'varying vec2 vUv;',
    '#define PI 3.14159265359',
    '#define TAU 6.28318530718',
    'float sat(float x){ return clamp(x, 0.0, 1.0); }',
    'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }',
    'float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }',
    'float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
    'vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }',
    'vec3 hash32(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }',
    'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
    'float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
    'float fbm7(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 7; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }',
    'float gnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);',
    '  float a = dot(hash22(i) * 2.0 - 1.0, f), b = dot(hash22(i + vec2(1.0, 0.0)) * 2.0 - 1.0, f - vec2(1.0, 0.0));',
    '  float c = dot(hash22(i + vec2(0.0, 1.0)) * 2.0 - 1.0, f - vec2(0.0, 1.0)), d = dot(hash22(i + vec2(1.0, 1.0)) * 2.0 - 1.0, f - vec2(1.0, 1.0));',
    '  return 0.5 + 0.7 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }',
    'float gfbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * gnoise(p); p = p * 2.02 + vec2(11.3, 5.7); a *= 0.5; } return s; }',
    'vec3 voro(vec2 p){ vec2 n = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0, id = 0.0;',
    '  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = hash22(n + g); vec2 r = g + o - f; float d = dot(r, r);',
    '    if (d < d1) { d2 = d1; d1 = d; id = hash21(n + g); } else if (d < d2) { d2 = d; } }',
    '  return vec3(sqrt(d1), sqrt(d2), id); }',
    'float sdCircle(vec2 p, float r){ return length(p) - r; }',
    'float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }',
    'float sdRBox(vec2 p, vec2 b, float r){ return sdBox(p, b - r) - r; }',
    'float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }',
    'float sdEll(vec2 p, vec2 r){ float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }',
    'float sdTri(vec2 p, vec2 p0, vec2 p1, vec2 p2){ vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2; vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;',
    '  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0); vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0); vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);',
    '  float s = sign(e0.x * e2.y - e0.y * e2.x); vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));',
    '  return -sqrt(d.x) * sign(d.y); }',
    'float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }',
    'float aastep(float edge, float x){',
    '#ifdef GL_OES_standard_derivatives',
    '  float w = fwidth(x) * 0.75 + 1e-5;',
    '#else',
    '  float w = 0.004;',
    '#endif',
    '  return smoothstep(edge - w, edge + w, x); }',
    'vec3 hue(float h){ return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }',
    'vec3 post(vec3 c, vec2 uv){ vec2 q = uv - 0.5; c *= 1.0 - uPost.x * dot(q, q) * 1.25;',
    '  float g = hash21(gl_FragCoord.xy + vec2(uFrame * 13.7, uSeed * 7.3)) - 0.5; c += g * uPost.y;',
    '  return clamp(c, 0.0, 1.0); }'
  ].join('\n');

  var MAIN = [
    'vec3 scene(vec2 p, vec2 uv);',
    'void main(){ vec2 uv = vec2(vUv.x, 1.0 - vUv.y); vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);',
    '  vec3 c = scene(p, uv); gl_FragColor = vec4(post(c, uv), 1.0); }'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  function build(name) {
    var sc = DB.glScenes[name];
    if (!sc) { failed[name] = true; return null; }
    if (programs[name]) return programs[name];
    var vs = compile(gl.VERTEX_SHADER, VS);
    var fs = compile(gl.FRAGMENT_SHADER, LIB + '\n' + sc.frag + '\n' + MAIN);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(prog) + '\n' + gl.getShaderInfoLog(fs);
      if (window.console) console.error('[gl] program "' + name + '" failed:\n' + log);
      failed[name] = true;
      return null;
    }
    var u = {};
    ['uRes', 'uTime', 'uT', 'uFrame', 'uSeed', 'uA', 'uB', 'uPost'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    var p = { prog: prog, u: u, sc: sc };
    programs[name] = p;
    return p;
  }

  function init() {
    canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    var opts = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, premultipliedAlpha: false, powerPreference: 'high-performance' };
    try { gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
    if (!gl) { DB.gl.ok = false; return; }
    gl.getExtension('OES_standard_derivatives');
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    DB.gl.ok = true;
  }

  DB.gl = {
    ok: false,
    canvas: null,
    init: function () { init(); DB.gl.canvas = canvas; return DB.gl.ok; },
    // Warm up every shader so playback never hitches on first use.
    warm: function (names, done) {
      var i = 0;
      (function step() {
        var t0 = performance.now();
        while (i < names.length && performance.now() - t0 < 12) { if (!programs[names[i]] && !failed[names[i]]) build(names[i]); i++; }
        if (i < names.length) setTimeout(step, 0); else if (done) done();
      })();
    },
    resize: function (w, h) {
      if (!gl) return;
      w = Math.max(64, Math.ceil(w)); h = Math.max(64, Math.ceil(h));
      if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    },
    // Render the named scene at device size (w,h) and blit it into ctx at (x,y).
    draw: function (ctx, name, x, y, w, h, t, card, f) {
      var pw = Math.max(1, Math.round(w)), ph = Math.max(1, Math.round(h));
      if (!gl) { ctx.fillStyle = '#141414'; ctx.fillRect(x, y, w, h); return; }
      if (canvas.width < pw || canvas.height < ph) { canvas.width = Math.max(canvas.width, pw); canvas.height = Math.max(canvas.height, ph); }
      var p = build(name);
      if (!p) { ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x, y, w, h); return; }
      gl.viewport(0, 0, pw, ph);
      gl.scissor(0, 0, pw, ph);
      gl.enable(gl.SCISSOR_TEST);
      gl.useProgram(p.prog);
      var u = p.u;
      gl.uniform2f(u.uRes, pw, ph);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uT, f / DB.FPS);
      gl.uniform1f(u.uFrame, f);
      gl.uniform1f(u.uSeed, (card && card.seed) || 0);
      var A = p.sc.a || [0, 0, 0, 0], B = p.sc.b || [0, 0, 0, 0];
      if (typeof A === 'function') A = A(t, f, card);
      if (typeof B === 'function') B = B(t, f, card);
      gl.uniform4f(u.uA, A[0], A[1], A[2], A[3]);
      gl.uniform4f(u.uB, B[0], B[1], B[2], B[3]);
      var post = (card && card.post) || p.sc.post || [0.3, 0.028];
      gl.uniform2f(u.uPost, post[0], post[1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      ctx.drawImage(canvas, 0, canvas.height - ph, pw, ph, x, y, w, h);
    }
  };
  DB.glScenes = DB.glScenes || {};
})();

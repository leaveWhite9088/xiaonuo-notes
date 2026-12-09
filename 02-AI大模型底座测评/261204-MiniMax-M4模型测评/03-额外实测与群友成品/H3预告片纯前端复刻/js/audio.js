/* Procedural soundtrack, rendered in plain JavaScript: oscillators, filtered noise, a small reverb and a
   bus compressor. No samples and no Web Audio graph. The whole 60 s score is rendered once into an
   AudioBuffer (in short time slices, so the page stays responsive), so playback is sample-accurate and
   seeking is just a buffer offset.
   The arrangement follows the reference's measured structure: silence to 2 s, bird chirps, a low drone,
   a sustained A4, sub drops under the water cards, a fire roar with a 16th-note pulse (0.1745 s grid =
   86 BPM), chord hits on the cuts, a montage build and two D-minor hits (53.41 s and the logo at 56.9 s).
   tools/render-audio.js renders the same score to a WAV file for inspection. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var DB = root.DB;
  var SR = 44100, DUR = DB.DUR, STEP = 0.1745, PHASE = 0.124;
  var N = Math.ceil((DUR + 0.05) * SR);
  var LEVELS = { birds: 1, drone: 0.16, tonal: 0.45, sub: 0.55, noise: 0.35, pulse: 0.3, pluck: 0.7, fin: 0.3 };
  var MAKEUP = 3, WET = 1, OUT = 0.92;            // make-up gain (dB), reverb return, output trim
  var TAU = Math.PI * 2;

  function T(k) { return PHASE + STEP * k; }

  // ------------------------------------------------------------------ biquad (RBJ cookbook, transposed direct form II)
  function setBiquad(b, type, f, q) {
    var w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al, x;
    if (type === 'lowpass') { x = (1 - c) / 2; b.b0 = x / a0; b.b1 = (1 - c) / a0; b.b2 = x / a0; }
    else if (type === 'highpass') { x = (1 + c) / 2; b.b0 = x / a0; b.b1 = -(1 + c) / a0; b.b2 = x / a0; }
    else { b.b0 = al / a0; b.b1 = 0; b.b2 = -al / a0; }
    b.a1 = -2 * c / a0; b.a2 = (1 - al) / a0;
  }
  function biquad(type, f, q) {
    var b = { z1: 0, z2: 0, type: type, q: q };
    setBiquad(b, type, f, q);
    b.set = function (nf) { setBiquad(b, b.type, nf, b.q); };
    b.run = function (x) { var y = b.b0 * x + b.z1; b.z1 = b.b1 * x - b.a1 * y + b.z2; b.z2 = b.b2 * x - b.a2 * y; return y; };
    return b;
  }

  // ------------------------------------------------------------------ score
  // build(levels) returns the mix buffers and a list of voices; each voice renders itself into the mix.
  // Bus levels are exposed so the mix can be re-balanced without touching the score.
  function build(levels) {
    var voices = [], dryL = new Float32Array(N), dryR = new Float32Array(N), revL = new Float32Array(N), revR = new Float32Array(N);
    var rnd = DB.rng(20261130), k, q;
    function level(o) { var b = o.bus || 'tonal'; return levels && levels[b] !== undefined ? levels[b] : LEVELS[b]; }
    function panL(p) { return p ? Math.cos((p + 1) * Math.PI / 4) : 0.70710678; }
    function panR(p) { return p ? Math.sin((p + 1) * Math.PI / 4) : 0.70710678; }
    // envelope as a function of the time since the voice started; null once finished
    function mkEnv(o) {
      var a = o.a === undefined ? 0.012 : o.a, d = o.d, hold = o.hold || 0, g = o.g === undefined ? 1 : o.g, td = a + hold;
      if (o.pts) {
        var P = o.pts, kk = 0, last = P.length - 1;
        return function (t) {
          if (t <= P[0][0]) return P[0][1];
          if (t >= P[last][0]) return null;
          while (kk < last - 2 && t >= P[kk + 1][0]) kk++;
          return P[kk][1] + (P[kk + 1][1] - P[kk][1]) * (t - P[kk][0]) / (P[kk + 1][0] - P[kk][0]);
        };
      }
      if (o.exp) {
        var end = Math.max(1e-4, o.end === undefined ? 0.001 : o.end), ke = Math.log(end) / Math.max(1e-3, d - td);
        return function (t) {
          if (t < a) return g * t / a;
          if (t < td) return g;
          if (t < d) return g * Math.exp(ke * (t - td));
          if (t < d + 0.03) return g * end * (1 - (t - d) / 0.03);
          return null;
        };
      }
      return function (t) {
        if (t < a) return g * t / a;
        if (t < td) return g;
        if (t < d) return g * (1 - (t - td) / Math.max(1e-3, d - td));
        return null;
      };
    }
    // o: { t, d, f, f1, ft, type, g, a, hold, exp, end, pts, pan, rev, bus, lp }
    function tone(o) {
      voices.push(function () {
        var env = mkEnv(o), lv = level(o), gl = panL(o.pan), gr = panR(o.pan), rv = o.rev || 0;
        var n0 = Math.max(0, Math.floor(o.t * SR)), ph = 0, w0 = TAU * o.f / SR, type = o.type || 'sine';
        var glide = o.f1 ? Math.log(o.f1 / o.f) / ((o.ft || o.d) * SR) : 0;
        var lp = o.lp ? biquad('lowpass', o.lp, 0.707) : null, x, i, e, t;
        for (i = n0; i < N; i++) {
          t = (i - n0) / SR;
          e = env(t);
          if (e === null) break;
          ph += glide ? w0 * Math.exp(glide * (i - n0)) : w0;
          if (ph > TAU) ph -= TAU;
          x = type === 'sine' ? Math.sin(ph) : type === 'triangle' ? Math.asin(Math.sin(ph)) * 0.63662 : (ph / Math.PI) % 2 - 1;
          if (lp) x = lp.run(x);
          x *= e * lv;
          dryL[i] += x * gl; dryR[i] += x * gr;
          if (rv) { revL[i] += x * gl * rv; revR[i] += x * gr * rv; }
        }
      });
    }
    // o: { t, d, type, f, f1, ft, q, g, a, hold, exp, end, pts, pan, rev, bus }
    function noise(o) {
      voices.push(function () {
        var env = mkEnv(o), lv = level(o), gl = panL(o.pan), gr = panR(o.pan), rv = o.rev || 0;
        var n0 = Math.max(0, Math.floor(o.t * SR)), seed = (Math.floor(rnd() * 4294967295) + 1) >>> 0;
        var type = o.type || 'lowpass', qv = type === 'bandpass' ? (o.q === undefined ? 0.7 : o.q) : 0.707;
        var fl = biquad(type, o.f, qv), fl2 = o.lp2 ? biquad(type, o.f, qv) : null, sweep = o.f1 ? Math.log(o.f1 / o.f) / ((o.ft || o.d) * SR) : 0, x, i, e, t;
        for (i = n0; i < N; i++) {
          t = (i - n0) / SR;
          e = env(t);
          if (e === null) break;
          if (sweep && (i & 31) === 0) { fl.set(o.f * Math.exp(sweep * (i - n0))); if (fl2) fl2.set(o.f * Math.exp(sweep * (i - n0))); }
          seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
          x = fl.run((seed >>> 0) / 2147483648 - 1);
          if (fl2) x = fl2.run(x);
          x *= e * lv;
          dryL[i] += x * gl; dryR[i] += x * gr;
          if (rv) { revL[i] += x * gl * rv; revR[i] += x * gr * rv; }
        }
      });
    }
    // oscillator gated on the 16th grid: o: { k0, k1, f, g, type, bus, rev, pan, swell, acc }
    function pulse(o) {
      voices.push(function () {
        var lv = level(o), gl = panL(o.pan), gr = panR(o.pan), rv = o.rev || 0, type = o.type || 'sine';
        var t0 = T(o.k0), t1 = T(o.k1), n0 = Math.max(0, Math.floor(t0 * SR)), n1 = Math.min(N, Math.floor((t1 + 0.03) * SR));
        var steps = [], v = o.g, q2, i, t, x, kf, kk, tt, e, ph = 0, w = TAU * o.f / SR;
        for (q2 = o.k0; q2 < o.k1; q2++) { steps.push(v * (o.acc && (q2 - o.k0) % o.acc === 0 ? 1 : 0.72)); if (o.swell) v *= o.swell; }
        for (i = n0; i < n1; i++) {
          t = i / SR; kf = (t - PHASE) / STEP; kk = Math.floor(kf); e = 0;
          if (kk >= o.k0 && kk < o.k1) {
            tt = (kf - kk) * STEP;
            e = (tt < 0.008 ? 0.22 + 0.78 * tt / 0.008 : Math.pow(0.22, (tt - 0.008) / (STEP * 0.92 - 0.008))) * steps[kk - o.k0];
          } else if (t >= t1) e = steps[steps.length - 1] * 0.22 * Math.max(0, 1 - (t - t1) / 0.03);
          ph += w; if (ph > TAU) ph -= TAU;
          x = (type === 'sine' ? Math.sin(ph) : Math.asin(Math.sin(ph)) * 0.63662) * e * lv;
          dryL[i] += x * gl; dryR[i] += x * gr;
          if (rv) { revL[i] += x * gl * rv; revR[i] += x * gr * rv; }
        }
      });
    }
    function pluck(t, f, g, pan) {
      tone({ t: t, d: 0.2, f: f, g: g, a: 0.004, exp: true, end: 0.001, pan: pan, rev: 0.35, bus: 'pluck' });
      tone({ t: t, d: 0.12, f: f * 2, g: g * 0.22, a: 0.003, exp: true, end: 0.001, pan: pan, bus: 'pluck' });
    }
    function click(t, g, f, pan) {
      noise({ t: t, d: 0.012 + rnd() * 0.02, type: 'bandpass', f: f, q: 1.2, g: g, a: 0.0005, exp: true, end: 0.01, bus: 'noise', pan: pan });
    }
    function chirp(t, f0, f1, d, g, pan) {
      tone({ t: t, d: d, f: f0, f1: f1, g: g, a: 0.008, exp: true, end: 0.02, pan: pan, rev: 0.4, bus: 'birds' });
      tone({ t: t, d: d * 0.8, f: f0 * 2, f1: f1 * 2, g: g * 0.18, a: 0.006, exp: true, end: 0.02, pan: pan, bus: 'birds' });
    }

    // ------------------------------------------------------------ 1 · birds (2.0 – 5.0 s)
    var br = DB.rng(11), bt = 2.12, q;
    while (bt < 4.85) {
      var bl = 0.03 + 0.12 * DB.smooth(2.0, 4.3, bt) * (1 - 0.6 * DB.smooth(4.5, 4.9, bt));
      var bpan = (br() - 0.5) * 1.5, bbase = 2100 + br() * 1100, bn = 2 + Math.floor(br() * 4), btt = bt;
      for (q = 0; q < bn; q++) {
        var bd = 0.045 + br() * 0.07, bup = br() < 0.6;
        chirp(btt, bbase * (bup ? 0.86 : 1.12), bbase * (bup ? 1.16 : 0.9), bd, bl * (0.7 + 0.5 * br()), bpan);
        btt += bd + 0.02 + br() * 0.05;
      }
      bt = btt + 0.08 + br() * 0.22;
    }

    // ------------------------------------------------------------ 2 · low drone (5.0 – 11.4 s)
    tone({ t: 4.9, d: 6.6, f: 61.74, bus: 'drone', pts: [[0, 0], [0.7, 0.2], [2.4, 0.2], [2.8, 0.1], [4.6, 0.06], [6.5, 0]] });
    tone({ t: 4.9, d: 6.6, f: 61.74, type: 'sawtooth', lp: 180, bus: 'drone', pts: [[0, 0], [0.8, 0.05], [2.4, 0.05], [2.8, 0.02], [6.5, 0]] });
    tone({ t: 4.9, d: 6.6, f: 92.5, bus: 'drone', pts: [[0, 0], [1.0, 0.05], [2.4, 0.05], [2.8, 0.02], [6.5, 0]] });
    for (q = 0; q < 16; q++) {                                        // wing-beat texture
      var ft0 = 5.1 + q * 0.125;
      noise({ t: ft0, d: 0.07, type: 'bandpass', f: 800 + (q % 3) * 260, q: 0.6, g: 0.1 * DB.smooth(4.9, 5.8, ft0) * (1 - DB.smooth(6.4, 7.2, ft0)), a: 0.01, exp: true, end: 0.05, bus: 'noise', pan: (q % 2 ? 0.4 : -0.4) });
    }

    // ------------------------------------------------------------ 3 · sustained A4 (7.31 – 9.5 s)
    [[1, 1, 0], [2, 0.42, 0], [3, 0.2, 0], [4, 0.09, 0], [5, 0.04, 0]].forEach(function (p) {
      tone({ t: 7.31, d: 4.6, f: 440 * p[0] * (1 + 0.0004 * p[0] * p[0]), g: 0.12 * p[1], a: 0.006, hold: 2.6, exp: true, end: 0.02, rev: 0.45, bus: 'tonal', pan: -0.1 });
    });
    tone({ t: 7.31, d: 3.4, f: 392, g: 0.05, a: 0.01, hold: 1.6, exp: true, end: 0.02, rev: 0.45, bus: 'tonal', pan: 0.2 });
    noise({ t: 7.31, d: 0.05, type: 'bandpass', f: 2200, q: 0.8, g: 0.05, a: 0.002, exp: true, bus: 'noise' });

    // ------------------------------------------------------------ 4 · water (9.6 – 16 s)
    tone({ t: 9.75, d: 1.9, f: 392, g: 0.05, a: 0.3, hold: 1.0, exp: true, end: 0.05, rev: 0.5, bus: 'tonal' });
    tone({ t: 10.6, d: 0.14, f: 1046.5, g: 0.1, a: 0.004, exp: true, end: 0.01, rev: 0.4, bus: 'tonal', pan: 0.2 });
    tone({ t: 10.64, d: 4.6, f: 784, g: 0.12, a: 0.01, hold: 1.6, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: -0.15 });
    tone({ t: 10.64, d: 3.6, f: 1568, g: 0.03, a: 0.01, hold: 1.2, exp: true, end: 0.02, rev: 0.5, bus: 'tonal' });
    tone({ t: 11.5, d: 0.11, f: 420, f1: 1500, g: 0.16, a: 0.004, exp: true, end: 0.01, rev: 0.5, bus: 'tonal', pan: 0.1 });
    tone({ t: 11.62, d: 2.9, f: 92, f1: 31, ft: 2.6, g: 0.32, a: 0.015, hold: 1.6, exp: true, end: 0.12, bus: 'sub' });
    tone({ t: 11.62, d: 2.6, f: 184, f1: 62, ft: 2.6, type: 'triangle', g: 0.03, a: 0.015, hold: 0.3, exp: true, end: 0.01, bus: 'sub' });
    tone({ t: 11.7, d: 3.6, f: 587.33, g: 0.16, a: 0.08, hold: 1.8, exp: true, end: 0.03, rev: 0.5, bus: 'tonal', pan: 0.15 });
    [[13.42, 0.5, 0.1, 2600], [14.05, 0.45, 0.08, 3200], [14.85, 0.5, 0.07, 2200], [15.45, 0.4, 0.05, 2800]].forEach(function (s, idx) {
      noise({ t: s[0], d: s[1], type: 'bandpass', f: s[3], f1: s[3] * 0.6, q: 0.7, g: s[2], a: 0.02, exp: true, end: 0.01, rev: 0.3, bus: 'noise', pan: (idx % 2 ? 0.35 : -0.35) });
    });
    noise({ t: 13.4, d: 2.5, type: 'highpass', f: 5200, q: 0.5, g: 0.012, a: 0.4, hold: 1.3, exp: true, end: 0.01, bus: 'noise' });
    tone({ t: 14.3, d: 2.0, f: 130, f1: 44, ft: 1.2, g: 0.32, a: 0.012, hold: 0.9, exp: true, end: 0.08, bus: 'sub' });
    tone({ t: 14.45, d: 1.4, f: 587.33, g: 0.16, a: 0.05, hold: 0.5, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: -0.2 });
    tone({ t: 14.6, d: 1.2, f: 392, g: 0.07, a: 0.1, hold: 0.4, exp: true, end: 0.02, rev: 0.5, bus: 'tonal' });
    tone({ t: 15.95, d: 1.2, f: 784, g: 0.06, a: 0.2, hold: 0.5, exp: true, end: 0.02, rev: 0.5, bus: 'tonal' });

    // ------------------------------------------------------------ 5 · surf swell into the fire (15.4 – 26.3 s)
    noise({ t: 15.0, d: 11.4, type: 'lowpass', f: 300, f1: 420, ft: 3.2, q: 0.6, lp2: true, bus: 'noise',
      pts: [[0, 0], [0.5, 0.6], [1.0, 0.5], [1.7, 1.1], [2.5, 3.4], [3.0, 2.2], [3.4, 2.4], [4.3, 3.6], [5.6, 1.8], [6.6, 0.8], [8.6, 0.3], [11.3, 0]] });
    tone({ t: 17.2, d: 2.2, f: 1174.66, g: 0.07, a: 0.3, hold: 1.2, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: 0.2 });
    tone({ t: 17.2, d: 2.2, f: 783.99, g: 0.05, a: 0.3, hold: 1.2, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: -0.2 });
    noise({ t: 18.35, d: 8.0, type: 'lowpass', f: 260, f1: 220, q: 0.8, lp2: true, bus: 'noise', pan: -0.1,
      pts: [[0, 0], [0.25, 0.8], [0.95, 2.4], [1.65, 1.6], [2.65, 1.3], [3.65, 1.0], [4.65, 1.2], [5.65, 1.0], [6.65, 0.7], [7.95, 0]] });
    noise({ t: 18.4, d: 4.2, type: 'bandpass', f: 1300, f1: 700, q: 0.5, bus: 'noise', pan: 0.15,
      pts: [[0, 0], [0.15, 0.08], [1.0, 0.12], [2.6, 0.06], [4.1, 0]] });
    var cr = DB.rng(606), ct = 18.45;
    while (ct < 26.2) {
      var dens = 0.35 + 0.65 * DB.smooth(26.2, 19.0, ct);
      click(ct, (0.02 + 0.05 * cr()) * (0.4 + 0.6 * dens), 500 + cr() * 1500, (cr() - 0.5) * 1.4);
      ct += (0.02 + cr() * 0.11) / (0.5 + dens);
    }
    tone({ t: 19.32, d: 4.9, f: 880, g: 0.045, a: 0.01, hold: 3.6, exp: true, end: 0.02, rev: 0.4, bus: 'tonal', pan: 0.1 });
    [220, 329.63, 440, 523.25].forEach(function (f, idx) {
      pulse({ k0: 110, k1: 138, f: f, g: 0.035, type: idx ? 'triangle' : 'sine', bus: 'pulse', rev: 0.25, pan: (idx - 1.5) * 0.3 });
    });
    [19.34, 19.69, 20.39, 21.26].forEach(function (t) {
      tone({ t: t, d: 0.5, f: 110, f1: 55, ft: 0.07, g: 0.2, a: 0.006, exp: true, end: 0.01, bus: 'sub' });
    });

    // ------------------------------------------------------------ 6 · Bb chord (24.22 s), vinyl / wood (26.19 – 31.76 s)
    tone({ t: 24.22, d: 2.2, f: 58.27, g: 0.3, a: 0.01, hold: 0.9, exp: true, end: 0.05, bus: 'sub' });
    [[116.54, 0.07], [196, 0.06], [233.08, 0.06], [311.13, 0.045], [392, 0.045], [440, 0.05]].forEach(function (v, idx) {
      tone({ t: 24.22, d: 2.3, f: v[0], g: v[1], a: 0.02, hold: 1.5, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
      pulse({ k0: 138, k1: 150, f: v[0], g: v[1], type: 'triangle', bus: 'pulse', rev: 0.2, pan: (idx % 2 ? 0.3 : -0.3) });
    });
    tone({ t: 26.19, d: 1.6, f: 58.27, g: 0.4, a: 0.008, hold: 0.3, exp: true, end: 0.01, bus: 'sub' });
    [[698.46, 0.07], [392, 0.07], [466.16, 0.07], [932.33, 0.04], [116.54, 0.1]].forEach(function (v, idx) {
      tone({ t: 26.3, d: 2.6, f: v[0], g: v[1], a: 0.04, hold: 1.2, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
    });
    pulse({ k0: 150, k1: 181, f: 58.27, g: 0.3, swell: 0.92, bus: 'sub' });
    pulse({ k0: 150, k1: 181, f: 116.54, g: 0.2, swell: 0.97, type: 'triangle', bus: 'pulse' });
    var vr = DB.rng(659), vt = 26.3;
    while (vt < 31.7) { click(vt, 0.012 + 0.04 * vr(), 1200 + vr() * 3500, (vr() - 0.5) * 1.2); vt += 0.03 + vr() * 0.14; }
    noise({ t: 26.3, d: 5.5, type: 'highpass', f: 3200, q: 0.5, g: 0.012, a: 0.3, hold: 4.6, exp: true, end: 0.01, bus: 'noise' });
    [[523.25, 0.08], [392, 0.07], [311.13, 0.07], [587.33, 0.065], [698.46, 0.055], [466.16, 0.055]].forEach(function (v, idx) {
      tone({ t: 28.6, d: 3.2, f: v[0], g: v[1], a: 0.3, hold: 2.2, exp: true, end: 0.05, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.35 : -0.35) });
    });

    // ------------------------------------------------------------ 7 · forest (31.88 – 35.5 s)
    noise({ t: 31.86, d: 0.5, type: 'bandpass', f: 900, q: 0.5, g: 0.3, a: 0.01, exp: true, end: 0.01, rev: 0.4, bus: 'noise' });
    tone({ t: 31.88, d: 2.5, f: 76, f1: 32, ft: 2.2, g: 0.4, a: 0.012, hold: 1.2, exp: true, end: 0.08, bus: 'sub' });
    pulse({ k0: 182, k1: 193, f: 65.41, g: 0.12, bus: 'sub' });
    noise({ t: 31.9, d: 3.8, type: 'bandpass', f: 520, f1: 880, ft: 1.9, q: 0.8, bus: 'noise', pan: -0.2, pts: [[0, 0], [0.25, 0.25], [1.8, 0.22], [2.6, 0.15], [3.7, 0]] });
    noise({ t: 31.9, d: 3.7, type: 'highpass', f: 4200, q: 0.5, g: 0.02, a: 0.3, hold: 2.4, exp: true, end: 0.01, bus: 'noise', pan: 0.3 });
    tone({ t: 32.0, d: 1.9, f: 698.46, g: 0.05, a: 0.2, hold: 0.9, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: 0.2 });
    tone({ t: 32.0, d: 1.9, f: 587.33, g: 0.05, a: 0.2, hold: 0.9, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: -0.2 });
    tone({ t: 33.8, d: 1.0, f: 98, f1: 49, ft: 0.08, g: 0.4, a: 0.006, exp: true, end: 0.01, bus: 'sub' });
    tone({ t: 33.8, d: 1.6, f: 98, g: 0.1, a: 0.02, hold: 0.8, exp: true, end: 0.03, bus: 'sub' });
    [[587.33, 0.05], [783.99, 0.05], [392, 0.045], [1174.66, 0.02]].forEach(function (v, idx) {
      tone({ t: 33.8, d: 1.8, f: v[0], g: v[1], a: 0.015, hold: 0.9, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
    });

    // ------------------------------------------------------------ 8 · sand (35.4 – 39.1 s)
    tone({ t: 35.4, d: 1.5, f: 130, f1: 44, ft: 1.2, g: 0.35, a: 0.012, hold: 0.6, exp: true, end: 0.05, bus: 'sub' });
    pulse({ k0: 203, k1: 215, f: 49, g: 0.3, bus: 'sub' });
    pulse({ k0: 203, k1: 215, f: 98, g: 0.3, type: 'triangle', bus: 'pulse' });
    noise({ t: 35.5, d: 3.6, type: 'bandpass', f: 3000, q: 0.9, g: 0.04, a: 0.1, hold: 2.6, exp: true, end: 0.01, bus: 'noise', pan: 0.1 });
    var sr = DB.rng(935), st = 35.55;
    while (st < 39.0) {
      noise({ t: st, d: 0.03 + sr() * 0.05, type: 'bandpass', f: 1800 + sr() * 3000, q: 1.5, g: 0.025 + sr() * 0.045, a: 0.004, exp: true, end: 0.02, bus: 'noise', pan: (sr() - 0.5) * 1.2 });
      st += 0.03 + sr() * 0.07;
    }
    tone({ t: 35.6, d: 1.8, f: 587.33, g: 0.1, a: 0.15, hold: 0.9, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: -0.2 });
    tone({ t: 35.6, d: 1.8, f: 783.99, g: 0.08, a: 0.15, hold: 0.9, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: 0.2 });
    [[49, 0.12, 'sub'], [98, 0.2, 'pulse'], [146.83, 0.075, 'tonal'], [196, 0.075, 'tonal'], [293.66, 0.065, 'tonal'], [783.99, 0.05, 'tonal'], [880, 0.045, 'tonal']].forEach(function (v, idx) {
      tone({ t: 37.5, d: 1.7, f: v[0], g: v[1], a: idx < 2 ? 0.02 : 0.15, hold: 0.9, exp: true, end: 0.02, rev: idx < 2 ? 0 : 0.5, bus: v[2], pan: (idx % 2 ? 0.3 : -0.3) });
    });

    // ------------------------------------------------------------ 9 · cloud (39.1 – 43.0 s)
    noise({ t: 39.0, d: 4.1, type: 'bandpass', f: 420, q: 0.7, g: 0.12, a: 0.5, hold: 2.6, exp: true, end: 0.01, bus: 'noise', pan: -0.1 });
    noise({ t: 39.0, d: 4.1, type: 'highpass', f: 6000, q: 0.5, g: 0.02, a: 0.5, hold: 2.6, exp: true, end: 0.01, bus: 'noise' });
    [[196, 0.07], [392, 0.055], [880, 0.04], [98, 0.09], [49, 0.11]].forEach(function (v, idx) {
      tone({ t: 39.15, d: 2.2, f: v[0], g: v[1], a: 0.25, hold: 1.4, exp: true, end: 0.02, rev: 0.5, bus: idx >= 3 ? 'sub' : 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
    });
    tone({ t: 40.96, d: 2.1, f: 98, g: 0.1, a: 0.02, hold: 1.2, exp: true, end: 0.05, bus: 'sub' });
    [[196, 0.06], [466.16, 0.06], [440, 0.05], [587.33, 0.04], [932.33, 0.025]].forEach(function (v, idx) {
      tone({ t: 40.96, d: 2.6, f: v[0], g: v[1], a: 0.02, hold: 1.8, exp: true, end: 0.2, rev: 0.55, bus: 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
    });
    pulse({ k0: 241, k1: 246, f: 55, g: 0.22, swell: 1.15, bus: 'sub' });

    // ------------------------------------------------------------ 10 · seeds (43.04 – 46.5 s)
    tone({ t: 43.04, d: 1.8, f: 58.27, g: 0.4, a: 0.008, hold: 0.3, exp: true, end: 0.01, bus: 'sub' });
    pulse({ k0: 246, k1: 266, f: 58.27, g: 0.24, swell: 0.975, bus: 'sub' });
    [[196, 0.075], [233.08, 0.07], [293.66, 0.07], [440, 0.06], [466.16, 0.07], [880, 0.045], [116.54, 0.12]].forEach(function (v, idx) {
      tone({ t: 43.04, d: 3.6, f: v[0], g: v[1], a: 0.03, hold: 2.4, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.3 : -0.3) });
      pulse({ k0: 246, k1: 266, f: v[0], g: v[1] * 0.55, type: 'triangle', bus: 'pulse', rev: 0.2, pan: (idx % 2 ? 0.3 : -0.3) });
    });
    noise({ t: 43.0, d: 3.6, type: 'highpass', f: 5000, q: 0.5, g: 0.03, a: 0.2, hold: 2.6, exp: true, end: 0.01, bus: 'noise' });
    var MOTIF = [783.99, 880, 783.99, 880, 1046.5, 880, 783.99, 880];
    for (k = 246; k < 266; k++) pluck(T(k), MOTIF[(k - 246) % 8], 0.06, ((k % 2) ? 0.35 : -0.35));

    // ------------------------------------------------------------ 11 · montage (46.5 – 53.4 s)
    [[98, 0.2, 'pulse'], [196, 0.08, 'tonal'], [261.63, 0.07, 'tonal'], [293.66, 0.075, 'tonal'], [466.16, 0.07, 'tonal'], [523.25, 0.055, 'tonal'], [587.33, 0.075, 'tonal'], [783.99, 0.075, 'tonal']].forEach(function (v, idx) {
      tone({ t: 46.55, d: 2.1, f: v[0], g: v[1], a: 0.15, hold: 1.2, exp: true, end: 0.02, rev: v[2] === 'tonal' ? 0.5 : 0, bus: v[2], pan: (idx % 2 ? 0.35 : -0.35) });
    });
    var M2 = [783.99, 880, 1046.5, 1174.66, 880, 1046.5, 1174.66, 1396.91];
    for (k = 266; k < 278; k++) pluck(T(k), M2[(k - 266) % 8], 0.06, ((k % 2) ? 0.4 : -0.4));
    tone({ t: 48.5, d: 3.0, f: 92, f1: 29, ft: 2.5, g: 0.36, a: 0.012, hold: 1.8, exp: true, end: 0.06, bus: 'sub' });
    tone({ t: 48.6, d: 2.5, f: 98, g: 0.4, a: 0.05, hold: 1.6, exp: true, end: 0.02, bus: 'sub' });
    [[196, 0.055], [392, 0.05], [587.33, 0.05], [783.99, 0.05], [1046.5, 0.035], [49, 0.2]].forEach(function (v, idx) {
      tone({ t: 48.55, d: 2.2, f: v[0], g: v[1], a: 0.05, hold: 1.2, exp: true, end: 0.02, rev: idx === 5 ? 0 : 0.5, bus: idx === 5 ? 'sub' : 'tonal', pan: (idx % 2 ? 0.35 : -0.35) });
    });
    for (k = 278; k < 290; k++) pluck(T(k), M2[(k - 266) % 8], 0.065, ((k % 2) ? 0.4 : -0.4));
    [[196, 0.075], [293.66, 0.065], [392, 0.065], [587.33, 0.075], [783.99, 0.075], [1396.91, 0.055], [1174.66, 0.05]].forEach(function (v, idx) {
      tone({ t: 50.6, d: 2.85, f: v[0], g: v[1], a: 0.2, hold: 2.0, exp: true, end: 0.02, rev: 0.5, bus: 'tonal', pan: (idx % 2 ? 0.35 : -0.35) });
    });
    pulse({ k0: 290, k1: 305, f: 49, g: 0.4, swell: 1.09, bus: 'sub' });
    noise({ t: 50.9, d: 2.52, type: 'highpass', f: 700, f1: 9000, ft: 2.5, q: 0.7, bus: 'noise', pts: [[0, 0], [1.4, 0.03], [2.3, 0.1], [2.5, 0.12], [2.52, 0]] });
    tone({ t: 51.0, d: 2.4, f: 392, f1: 1568, ft: 2.4, g: 0.035, a: 1.6, exp: true, end: 0.3, rev: 0.5, bus: 'tonal' });
    for (k = 290; k < 305; k++) pluck(T(k), M2[(k - 266) % 8] * (k >= 298 ? 2 : 1), 0.07 + 0.004 * (k - 290), ((k % 2) ? 0.45 : -0.45));

    // ------------------------------------------------------------ 12 · final chord (53.41 s) and the logo hit (56.9 s)
    tone({ t: 53.41, d: 1.2, f: 73.4, f1: 36.7, ft: 0.4, g: 0.33, a: 0.006, hold: 0.2, exp: true, end: 0.003, bus: 'fin' });
    noise({ t: 53.41, d: 0.45, type: 'bandpass', f: 1600, q: 0.6, g: 0.15, a: 0.004, exp: true, end: 0.01, rev: 0.5, bus: 'fin' });
    [[293.66, 0.05], [349.23, 0.05], [440, 0.05], [587.33, 0.055], [698.46, 0.045], [880, 0.04], [1174.66, 0.035], [1396.91, 0.03]].forEach(function (v, idx) {
      tone({ t: 53.43, d: 2.4, f: v[0], g: v[1], a: 0.03, hold: 0.3, exp: true, end: 0.02, rev: 0.6, bus: 'fin', pan: (idx % 2 ? 0.4 : -0.4) });
    });
    noise({ t: 53.5, d: 4.6, type: 'bandpass', f: 1800, q: 0.5, g: 0.022, a: 0.3, hold: 2.0, exp: true, end: 0.003, rev: 0.3, bus: 'fin' });
    noise({ t: 55.5, d: 2.2, type: 'bandpass', f: 2200, q: 0.5, g: 0.075, a: 1.0, hold: 0.3, exp: true, end: 0.004, rev: 0.5, bus: 'fin' });
    tone({ t: 56.9, d: 2.8, f: 73.42, f1: 36.71, ft: 0.6, g: 0.0015, a: 0.01, hold: 0.3, exp: true, end: 0.005, bus: 'fin' });
    [[587.33, 0.00025], [880, 0.00018], [1174.66, 0.0002], [1396.91, 0.00016], [293.66, 0.00025]].forEach(function (v, idx) {
      tone({ t: 56.9, d: 2.9, f: v[0], g: v[1], a: 0.02, hold: 0.2, exp: true, end: 0.003, rev: 0.7, bus: 'fin', pan: (idx % 2 ? 0.4 : -0.4) });
    });

    return { voices: voices, dryL: dryL, dryR: dryR, revL: revL, revR: revR };
  }

  // ------------------------------------------------------------------ reverb (eight damped combs + four allpasses per side)
  var COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], APS = [556, 441, 341, 225], SPREAD = 23;
  function makeReverb() {
    var cl = [], cr = [], al = [], ar = [], i;
    for (i = 0; i < 8; i++) { cl.push({ b: new Float32Array(COMBS[i]), i: 0, f: 0 }); cr.push({ b: new Float32Array(COMBS[i] + SPREAD), i: 0, f: 0 }); }
    for (i = 0; i < 4; i++) { al.push({ b: new Float32Array(APS[i]), i: 0 }); ar.push({ b: new Float32Array(APS[i] + SPREAD), i: 0 }); }
    var fb = 0.9, damp = 0.28, inp = 0.03;
    return function (inL, inR, outL, outR, i0, i1) {
      for (var n = i0; n < i1; n++) {
        var xl = inL[n] * inp, xr = inR[n] * inp, yl = 0, yr = 0, c, o, k;
        for (k = 0; k < 8; k++) {
          c = cl[k]; o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = xl + c.f * fb; if (++c.i >= c.b.length) c.i = 0; yl += o;
          c = cr[k]; o = c.b[c.i]; c.f = o * (1 - damp) + c.f * damp; c.b[c.i] = xr + c.f * fb; if (++c.i >= c.b.length) c.i = 0; yr += o;
        }
        for (k = 0; k < 4; k++) {
          c = al[k]; o = c.b[c.i]; c.b[c.i] = yl + o * 0.5; if (++c.i >= c.b.length) c.i = 0; yl = o - yl;
          c = ar[k]; o = c.b[c.i]; c.b[c.i] = yr + o * 0.5; if (++c.i >= c.b.length) c.i = 0; yr = o - yr;
        }
        outL[n] += yl * WET; outR[n] += yr * WET;
      }
    };
  }
  // bus compressor (soft knee, 6 ms attack, 200 ms release) into a tanh soft clip
  function makeMaster() {
    var TH = -15, KN = 10, R = 3.2, att = 1 - Math.exp(-1 / (0.006 * SR)), rel = 1 - Math.exp(-1 / (0.2 * SR));
    var mk = Math.pow(10, MAKEUP / 20), norm = OUT / Math.tanh(1.6), gr = 0;
    return function (bufL, bufR, i0, i1) {
      for (var i = i0; i < i1; i++) {
        var l = bufL[i], r = bufR[i], over = 20 * Math.log10(Math.max(Math.abs(l), Math.abs(r)) + 1e-9) - TH;
        var want = over <= 0 ? 0 : over < KN ? over * over / (2 * KN) : KN / 2 + (over - KN) * (1 - 1 / R);
        gr += (want - gr) * (want > gr ? att : rel);
        var g = mk * Math.pow(10, -gr / 20);
        bufL[i] = Math.tanh(1.6 * l * g) * norm; bufR[i] = Math.tanh(1.6 * r * g) * norm;
      }
    };
  }

  // ------------------------------------------------------------------ render
  // Returns { L, R, sr } (Float32Arrays). sync = true renders in one go (Node / tooling).
  function render(levels, sync) {
    var st = build(levels), outL = st.dryL, outR = st.dryR, rv = makeReverb(), master = makeMaster();
    var i = 0, pos = 0;
    function step() {
      var t0 = Date.now();
      while (i < st.voices.length && Date.now() - t0 < 14) st.voices[i++]();
      if (i < st.voices.length) return false;
      var end = Math.min(N, pos + SR);
      rv(st.revL, st.revR, outL, outR, pos, end); master(outL, outR, pos, end); pos = end;
      return pos >= N;
    }
    if (sync) { while (!step()) {} return { L: outL, R: outR, sr: SR }; }
    return new Promise(function (resolve) {
      (function loop() { if (step()) resolve({ L: outL, R: outR, sr: SR }); else setTimeout(loop, 0); })();
    });
  }
  function toBuffer(pcm) {
    var AC = root.AudioContext || root.webkitAudioContext, buf;
    try { buf = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: SR }); } catch (e) { if (!AC) return null; buf = new AC().createBuffer(2, N, SR); }
    if (buf.copyToChannel) { buf.copyToChannel(pcm.L, 0); buf.copyToChannel(pcm.R, 1); }
    else { buf.getChannelData(0).set(pcm.L); buf.getChannelData(1).set(pcm.R); }
    return buf;
  }

  // ------------------------------------------------------------------ playback
  var ctx = null, master = null, muted = false, volume = 0.8, startCtx = 0, startT = 0, running = false, src = null, pending = false;
  var buffer = null, state = 'idle', renderMs = 0, rendering = null;

  function ensure() {
    if (ctx) return true;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : volume; master.connect(ctx.destination);
    return true;
  }
  function kill() { if (src) { try { src.stop(); } catch (e) {} try { src.disconnect(); } catch (e2) {} src = null; } }
  function now() { return startT + Math.max(0, ctx.currentTime - startCtx); }
  function play(t) {
    kill();
    src = ctx.createBufferSource(); src.buffer = buffer; src.connect(master);
    src.start(ctx.currentTime + 0.03, Math.max(0, Math.min(t, buffer.duration - 0.01)));
  }

  DB.audio = {
    get muted() { return muted; },
    get ctx() { return ctx; },
    get master() { return master; },
    get state() { return state; },
    get buffer() { return buffer; },
    get renderMs() { return renderMs; },
    levels: LEVELS,
    // Render the score (optionally with bus level overrides). Resolves with the AudioBuffer, or null.
    init: function (levels) {
      if (rendering) return rendering;
      state = 'rendering';
      var t0 = Date.now();
      rendering = render(levels || LEVELS).then(function (pcm) {
        try { buffer = toBuffer(pcm); } catch (e) { buffer = null; if (root.console) console.warn('[audio] buffer failed', e); }
        renderMs = Date.now() - t0; state = buffer ? 'ready' : 'failed';
        if (buffer && pending && running && ctx) { pending = false; play(now()); }
        return buffer;
      }, function (e) { state = 'failed'; if (root.console) console.warn('[audio] render failed', e); return null; });
      return rendering;
    },
    // Synchronous render to raw samples (used by tools/render-audio.js).
    renderSync: function (levels) { return render(levels || LEVELS, true); },
    start: function (t, silent) {
      if (!ensure()) return;
      var live = ctx.state === 'running';
      startT = t; startCtx = ctx.currentTime + 0.03; running = true; pending = false;
      kill();
      if (silent) return;                       // the imported video provides both sound and clock
      if (!buffer) { pending = true; return; }  // still rendering: join as soon as the buffer is ready
      if (live) { play(t); return; }
      // The context needs a moment to start: until it runs, clock() is null and the page keeps its own wall clock,
      // so re-base onto the audio clock once the context is running instead of losing that time.
      var wall = Date.now();
      ctx.resume().then(function () {
        if (!running || pending) return;
        startT = t + (Date.now() - wall) / 1000; startCtx = ctx.currentTime + 0.03;
        play(startT);
      }, function () {});
    },
    stop: function () { running = false; pending = false; kill(); },
    clock: function () {
      if (!running || !ctx || ctx.state !== 'running') return null;
      return startT + Math.max(0, ctx.currentTime - startCtx);
    },
    setVolume: function (v) { volume = v; if (master) master.gain.value = muted ? 0 : volume; },
    setMuted: function (m) { muted = !!m; if (master) master.gain.value = muted ? 0 : volume; }
  };
})();

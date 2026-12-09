(function () {
  'use strict';
  var DB = window.DB;
  var W = DB.W, H = DB.H, FPS = DB.FPS, FRAMES = DB.FRAMES, DUR = DB.DUR;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d', { alpha: false });
  var ref = $('ref'), wipe = $('wipe'), hud = $('hud');
  var scale = 1, cssW = 0, cssH = 0;
  var params = new URLSearchParams(location.search);
  var forceScale = parseFloat(params.get('scale') || '0');

  // ------------------------------------------------------------------ fonts
  function loadFonts(done) {
    var F = window.DB_FONTS || {}, faces = [];
    function add(data, weight, style) { if (data) faces.push(new FontFace('DB Serif', 'url(' + data + ')', { weight: weight, style: style })); }
    add(F.regular, '400', 'normal'); add(F.italic, '400', 'italic'); add(F.bold, '700', 'normal');
    if (!faces.length) { done(); return; }
    Promise.all(faces.map(function (f) { return f.load().then(function (ff) { document.fonts.add(ff); }); })).then(done, function (e) { if (window.console) console.warn('font load failed', e); done(); });
  }

  // ------------------------------------------------------------------ layout
  var mode = 'mine';            // mine | wipe | side | ref
  function layout() {
    var wrap = $('stage-wrap');
    var availW = wrap.clientWidth, availH = wrap.clientHeight;
    var w, h;
    if (mode === 'side') { w = Math.min((availW - 2) / 2, availH * 16 / 9); h = w * 9 / 16; }
    else if (mode === 'stack') { w = Math.min(availW, (availH - 2) * 16 / 9 / 2); h = w * 9 / 16; }
    else { w = Math.min(availW, availH * 16 / 9); h = w * 9 / 16; }
    w = Math.max(160, Math.floor(w)); h = Math.max(90, Math.floor(h));
    cssW = w; cssH = h;
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = forceScale > 0 ? Math.round(W * forceScale) : Math.min(W, Math.round(w * dpr));
    pw = Math.max(320, pw);
    var ph = Math.round(pw * 9 / 16);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    scale = cv.width / W;
    DB.gl.resize(cv.width, cv.height);
    applyMode();
    render(T.t * FPS);      // resizing the canvas clears it: redraw now, so a paused frame never goes blank
  }

  // ------------------------------------------------------------------ render
  function drawCard(card, f, fi) {
    var sc = DB.scenes[card.id];
    if (!sc) return;
    var r = DB.rectAt(card, f);
    var x = r[0] * scale, y = r[1] * scale, w = r[2] * scale, h = r[3] * scale;
    var t = (f - card.f0) / FPS;
    ctx.save();
    if (sc.clip !== false) { DB.roundRect(ctx, x, y, w, h, (sc.radius === undefined ? DB.RADIUS : sc.radius) * scale); ctx.clip(); }
    if (sc.gl) DB.gl.draw(ctx, sc.gl, x, y, w, h, t, card, f);
    if (sc.draw) {
      ctx.translate(x, y); ctx.scale(scale, scale);
      sc.draw(ctx, r[2], r[3], t, card, f);
    }
    ctx.restore();
  }

  function drawCaptions(f, fi) {
    var caps = DB.captionsAt(fi);
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i];
      ctx.save();
      ctx.scale(scale, scale);
      if (c.mode === 'fade') {
        var a = Math.min(DB.clamp((f - c.fin[0]) / (c.fin[1] - c.fin[0])), DB.clamp((c.fout[1] - f) / (c.fout[1] - c.fout[0])));
        DB.font(ctx, c.size, 400, false);
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = DB.rgba(c.color, a);
        ctx.fillText(c.text, c.cx, c.baseline);
      } else {
        DB.drawTyped(ctx, { text: c.text, lines: c.lines, cx: c.cx, left: c.left, baseline: c.baseline, leading: c.leading, size: c.size, t0: c.t0, s: c.s, t1: c.t1, p: c.p,
          erase: c.erase, eraseF: c.eraseF, f: f, color: c.color, scrambleColor: c.scrambleColor, fade: c.fade, striped: c.striped, glow: c.glow, glowBlur: 22 * scale, seed: c.seed });
      }
      ctx.restore();
    }
  }

  function drawLogo(fi) {
    var L = DB.timeline.logo;
    if (fi < L.f0 || fi >= L.f1) return;
    DB.drawLogo(ctx, L.cx * scale, L.cy * scale, L.scale * scale, '#ffffff');
  }

  function render(f) {
    var fi = Math.min(FRAMES - 1, Math.floor(f + 1e-6));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    if (ctx.filter) ctx.filter = 'none';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cv.width, cv.height);
    var cards = DB.cardsAt(fi);
    for (var i = 0; i < cards.length; i++) drawCard(cards[i], f, fi);
    drawCaptions(f, fi);
    drawLogo(fi);
  }

  // ------------------------------------------------------------------ transport
  var T = { playing: false, t: 0, t0: 0, perf0: 0, refAudio: false, scrubbing: false };
  function now() { return performance.now() / 1000; }

  function play() {
    if (T.playing) return;
    if (T.t >= DUR - 0.03) T.t = 0;
    T.playing = true; T.t0 = T.t; T.perf0 = now();
    if (DB.audio) DB.audio.start(T.t, T.refAudio && refReady());
    if (refReady()) ref.play().catch(function () {});
    $('b-play').classList.add('playing'); $('b-play').setAttribute('aria-label', '暂停');
    $('start').classList.add('gone');
  }
  function pause() {
    if (!T.playing) return;
    T.playing = false;
    if (DB.audio) DB.audio.stop();
    if (refReady()) ref.pause();
    $('b-play').classList.remove('playing'); $('b-play').setAttribute('aria-label', '播放');
  }
  function seek(t, keepAudio) {
    T.t = DB.clamp(t, 0, DUR);
    $('start').classList.add('gone');
    if (T.playing) {
      T.t0 = T.t; T.perf0 = now();
      if (DB.audio) { DB.audio.stop(); if (!T.scrubbing || keepAudio) DB.audio.start(T.t, T.refAudio && refReady()); }
    }
    if (refReady() && !T.scrubbing) { try { ref.currentTime = Math.min(T.t, (ref.duration || DUR) - 0.001); } catch (e) {} }
  }
  function step(n) {
    pause();
    var f = Math.round(T.t * FPS) + n;
    seek(DB.clamp(f, 0, FRAMES - 1) / FPS, true);
  }
  function currentTime() {
    if (T.refAudio && refReady() && !ref.paused) return Math.min(ref.currentTime, DUR);
    var at = DB.audio && DB.audio.clock ? DB.audio.clock() : null;
    if (at !== null && at !== undefined) return at;
    return T.t0 + (now() - T.perf0);
  }

  // ------------------------------------------------------------------ compare (import original)
  var refLoaded = false, refName = '', userMuted = false;
  function refReady() { return refLoaded && ref.readyState >= 2; }
  function applyMode() {
    var split = mode === 'wipe' || mode === 'side' || mode === 'stack';
    stage.classList.toggle('cmp', refLoaded && mode !== 'mine');
    stage.classList.toggle('side', refLoaded && mode === 'side');
    stage.classList.toggle('stack', refLoaded && mode === 'stack');
    var showWipe = refLoaded && mode === 'wipe';
    wipe.hidden = !showWipe;
    $('tagL').hidden = !(refLoaded && split);
    $('tagR').hidden = !(refLoaded && split);
    if (refLoaded) {
      if (mode === 'wipe') { ref.style.clipPath = 'inset(0 ' + (100 - wipePos).toFixed(2) + '% 0 0)'; cv.style.clipPath = 'none'; }
      else if (mode === 'ref') { ref.style.clipPath = 'none'; cv.style.clipPath = 'inset(0 0 0 100%)'; }
      else { ref.style.clipPath = 'none'; cv.style.clipPath = 'none'; }
      if (mode === 'side') { stage.style.width = (cssW * 2 + 2) + 'px'; }
      else if (mode === 'stack') { stage.style.height = (cssH * 2 + 2) + 'px'; }
    } else {
      ref.style.clipPath = 'none'; cv.style.clipPath = 'none';
    }
    var btns = $('modes').querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].dataset.m === mode);
  }
  var wipePos = 50;
  function setWipe(p) {
    wipePos = DB.clamp(p, 2, 98);
    wipe.style.left = wipePos + '%';
    if (mode === 'wipe') ref.style.clipPath = 'inset(0 ' + (100 - wipePos).toFixed(2) + '% 0 0)';
  }
  function toast(msg, ms) {
    var el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.hidden = true; }, ms || 2600);
  }
  function loadRef(file) {
    if (!file || !file.type || file.type.indexOf('video') !== 0) { toast('请选择视频文件（MP4 / WebM / MOV）'); return; }
    if (ref.src) URL.revokeObjectURL(ref.src);
    ref.src = URL.createObjectURL(file);
    refName = file.name;
    ref.muted = true;
    ref.onloadedmetadata = function () {
      refLoaded = true;
      $('modes').hidden = false; $('b-refaudio').hidden = false;
      mode = 'wipe';
      $('start').classList.add('gone');
      layout(); setWipe(50);
      try { ref.currentTime = Math.min(T.t, ref.duration - 0.001); } catch (e) {}
      $('src-note').textContent = '原片：' + file.name + ' · ' + ref.videoWidth + '×' + ref.videoHeight + ' · ' + ref.duration.toFixed(2) + 's';
      toast('已导入原片，拖动中间的分隔线进行同步比对');
    };
    ref.onerror = function () {
      refLoaded = false; T.refAudio = false; mode = 'mine';
      ref.removeAttribute('src');
      $('modes').hidden = true; $('b-refaudio').hidden = true; $('src-note').textContent = '';
      applyMute(); layout();
      toast('无法解码该视频文件');
    };
  }
  // Load the reference from a URL (the copy kept in reference/). The view mode is kept unless ?cmp= asks for one.
  function loadRefUrl(url, name) {
    if (ref.src && ref.src.indexOf('blob:') === 0) URL.revokeObjectURL(ref.src);
    refName = name;
    ref.muted = true;
    ref.onloadedmetadata = function () {
      refLoaded = true;
      $('modes').hidden = false; $('b-refaudio').hidden = false;
      var cmp = params.get('cmp');
      if (cmp === 'wipe' || cmp === 'side' || cmp === 'stack' || cmp === 'ref' || cmp === 'mine') mode = cmp;
      layout(); setWipe(wipePos);
      try { ref.currentTime = Math.min(T.t, ref.duration - 0.001); } catch (e) {}
      $('src-note').textContent = '原片：' + name + ' · ' + ref.videoWidth + '×' + ref.videoHeight + ' · ' + ref.duration.toFixed(2) + 's';
      toast('已自动载入原片，点「卷帘」「并排」或「上下」同步比对');
    };
    ref.onerror = function () {
      refLoaded = false; T.refAudio = false; mode = 'mine';
      ref.removeAttribute('src');
      $('modes').hidden = true; $('b-refaudio').hidden = true; $('src-note').textContent = '';
      applyMute(); layout();
      toast('未能载入 reference/ 里的原片，仅显示复刻');
    };
    ref.src = url;
  }
  // One place decides what is audible: the synthesized track, the reference track, or nothing.
  function applyMute() {
    if (DB.audio) DB.audio.setMuted(userMuted || T.refAudio);
    ref.muted = !(T.refAudio && !userMuted);
    var v = parseFloat($('vol').value);
    ref.volume = (isNaN(v) ? 80 : v) / 100;      // 0 must stay 0: a falsy fallback would leave the original at 0.8
    $('b-mute').classList.toggle('muted', userMuted);
  }
  function setRefAudio(on) {
    T.refAudio = !!on && refReady();
    $('b-refaudio').classList.toggle('on', T.refAudio);
    applyMute();
    if (T.playing) { if (DB.audio) { DB.audio.stop(); DB.audio.start(T.t, T.refAudio); } }
    toast(T.refAudio ? '已切换为原片声音（时钟以原片为准）' : '已切换为合成音轨');
  }
  function syncRef() {
    if (!refReady() || mode === 'mine') return;
    if (T.playing && !T.refAudio) {
      if (ref.paused) ref.play().catch(function () {});
      if (Math.abs(ref.currentTime - T.t) > 0.12) { try { ref.currentTime = Math.min(T.t, ref.duration - 0.001); } catch (e) {} }
    } else if (!T.playing) {
      if (!ref.paused) ref.pause();
      if (Math.abs(ref.currentTime - T.t) > 0.002) { try { ref.currentTime = Math.min(T.t, ref.duration - 0.001); } catch (e) {} }
    }
  }

  // ------------------------------------------------------------------ UI
  var lastCut = -99;
  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function tc(t) { var m = Math.floor(t / 60), s = t - m * 60; return pad(m, 2) + ':' + pad(Math.floor(s), 2) + '.' + pad(Math.floor((s - Math.floor(s)) * 100), 2); }
  var uiCache = {};
  function setText(el, key, v) { if (uiCache[key] !== v) { uiCache[key] = v; el.textContent = v; } }
  function updateUI(fi) {
    setText($('tc-time'), 'time', tc(T.t));
    setText($('tc-frame'), 'frame', 'F ' + pad(fi, 4));
    var pct = (T.t / DUR * 100).toFixed(3) + '%';
    if (uiCache.pct !== pct) { uiCache.pct = pct; $('seek-fill').style.width = pct; $('seek-head').style.left = pct; }
    if (!hud.hidden) {
      var cards = DB.cardsAt(fi), names = [];
      for (var i = 0; i < cards.length; i++) names.push(cards[i].id);
      var caps = DB.captionsAt(fi), cap = caps.length ? (caps[0].text || caps[0].lines.join(' / ')) : '—';
      for (var k = 0; k < cards.length; k++) if (cards[k].f0 > lastCut) lastCut = cards[k].f0;
      var cutOn = fi - lastCut < 2;
      var html = 'FRAME <b>' + pad(fi, 4) + '</b> / ' + (FRAMES - 1) + '\nTC    <b>' + tc(T.t) + '</b>\nCH    ' + DB.chapterAt(fi).name +
        '\nCARD  ' + (names.join(' · ') || '—') + '\nCAP   ' + cap + '\nCUT   <span class="beat' + (cutOn ? ' on' : '') + '"></span>' + (cutOn ? 'cut' : '') +
        '\nAUDIO ' + (T.refAudio ? '原片' : (DB.audio && DB.audio.muted ? '静音' : (DB.audio && DB.audio.state === 'rendering' ? '合成中…' : (DB.audio && DB.audio.state === 'ready' ? '合成' : '静音'))));
      if (uiCache.hud !== html) { uiCache.hud = html; hud.innerHTML = html; }
    }
  }
  function buildTicks() {
    var box = $('seek-ticks'), html = '';
    DB.timeline.chapters.forEach(function (c, i) { if (i === 0) return; html += '<i style="left:' + (c.f / (FRAMES - 1) * 100).toFixed(3) + '%"></i>'; });
    box.innerHTML = html;
  }
  function seekFromEvent(e) {
    var r = $('seek-track').getBoundingClientRect();
    var p = DB.clamp((e.clientX - r.left) / r.width);
    return p * DUR;
  }

  function bind() {
    $('b-play').onclick = function () { T.playing ? pause() : play(); };
    $('start-btn').onclick = play;
    $('b-restart').onclick = function () { seek(0, true); play(); };
    $('b-prev').onclick = function () { step(-1); };
    $('b-next').onclick = function () { step(1); };
    $('b-mute').onclick = function () { userMuted = !userMuted; applyMute(); };
    $('vol').oninput = function () { if (DB.audio) DB.audio.setVolume(this.value / 100); userMuted = false; applyMute(); };
    $('b-hud').onclick = function () { hud.hidden = !hud.hidden; this.classList.toggle('on', !hud.hidden); };
    $('b-import').onclick = function () { $('file').click(); };
    $('file').onchange = function () { if (this.files && this.files[0]) loadRef(this.files[0]); this.value = ''; };
    $('b-refaudio').onclick = function () { setRefAudio(!T.refAudio); };
    var mb = $('modes').querySelectorAll('button');
    for (var i = 0; i < mb.length; i++) mb[i].onclick = function () { mode = this.dataset.m; $('start').classList.add('gone'); layout(); };
    $('b-fs').onclick = toggleFs;

    var sk = $('seek'), tip = $('seek-tip');
    sk.addEventListener('pointerdown', function (e) {
      sk.setPointerCapture(e.pointerId); T.scrubbing = true; sk.classList.add('drag');
      if (DB.audio) DB.audio.stop();
      seek(seekFromEvent(e));
    });
    sk.addEventListener('pointermove', function (e) {
      var t = seekFromEvent(e);
      tip.hidden = false; tip.style.left = (t / DUR * 100) + '%'; tip.textContent = tc(t) + ' · F ' + pad(Math.min(FRAMES - 1, Math.floor(t * FPS + 1e-6)), 4);
      if (T.scrubbing) seek(t);
    });
    sk.addEventListener('pointerup', function () {
      if (!T.scrubbing) return;
      T.scrubbing = false; sk.classList.remove('drag');
      seek(T.t, true);
    });
    sk.addEventListener('pointerleave', function () { tip.hidden = true; });

    // wipe handle
    var dragging = false;
    wipe.addEventListener('pointerdown', function (e) { dragging = true; wipe.setPointerCapture(e.pointerId); e.preventDefault(); });
    wipe.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = stage.getBoundingClientRect();
      setWipe((e.clientX - r.left) / r.width * 100);
    });
    wipe.addEventListener('pointerup', function () { dragging = false; });

    // keep keyboard focus on the page after mouse clicks, so Space always means play / pause
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (b && e.detail > 0) b.blur();
    });

    // keyboard
    window.addEventListener('keydown', function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT') return;
      var k = e.key;
      // a focused button keeps its own Space / Enter behaviour (keyboard users); after a mouse click the
      // button is blurred (see below), so Space always means play / pause
      if (k === ' ' || k === 'Spacebar') { if (tag === 'BUTTON') return; e.preventDefault(); T.playing ? pause() : play(); }
      else if (k === 'ArrowLeft') { e.preventDefault(); step(e.shiftKey ? -10 : -1); }
      else if (k === 'ArrowRight') { e.preventDefault(); step(e.shiftKey ? 10 : 1); }
      else if (k === 'Home') { e.preventDefault(); seek(0, true); }
      else if (k === 'End') { e.preventDefault(); pause(); seek(DUR, true); }
      else if (k === 'r' || k === 'R') { seek(0, true); play(); }
      else if (k === 'm' || k === 'M') { $('b-mute').click(); }
      else if (k === 'f' || k === 'F') { toggleFs(); }
      else if (k === 'i' || k === 'I') { $('b-hud').click(); }
    });

    // drag & drop the original video
    var dragDepth = 0;
    window.addEventListener('dragenter', function (e) { e.preventDefault(); dragDepth++; $('drop').hidden = false; });
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('dragleave', function () { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('drop').hidden = true; });
    window.addEventListener('drop', function (e) {
      e.preventDefault(); dragDepth = 0; $('drop').hidden = true;
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadRef(f);
    });

    window.addEventListener('resize', layout);
    document.addEventListener('fullscreenchange', function () {
      app.classList.toggle('fs', !!document.fullscreenElement);
      layout(); poke();
    });
    var hideT = 0;
    function poke() { if (!app.classList.contains('fs')) return; $('bar').classList.add('show'); clearTimeout(hideT); hideT = setTimeout(function () { $('bar').classList.remove('show'); }, 2200); }
    window.addEventListener('mousemove', poke);
  }
  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (app.requestFullscreen) app.requestFullscreen().catch(function () { toast('浏览器拒绝了全屏请求'); });
    else toast('此环境不支持全屏');
  }

  // ------------------------------------------------------------------ loop
  var lastFi = -1, lastT = -1;
  function tick() {
    requestAnimationFrame(tick);
    if (T.playing) {
      var t = currentTime();
      if (t >= DUR - 0.001) { T.t = DUR - 0.001; pause(); }
      else T.t = t;
    }
    var f = T.t * FPS;
    var fi = Math.min(FRAMES - 1, Math.floor(f + 1e-6));
    if (T.playing || fi !== lastFi || T.t !== lastT) { render(f); lastFi = fi; lastT = T.t; }
    updateUI(fi);
    syncRef();
  }

  // ------------------------------------------------------------------ prewarm
  // Draw every card once off-screen so static layers, textures and text metrics exist before playback.
  function prewarm(done) {
    var cards = DB.timeline.cards, i = 0;
    var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    var g = c.getContext('2d');
    (function step() {
      var t0 = performance.now();
      while (i < cards.length && performance.now() - t0 < 14) {
        var card = cards[i++], sc = DB.scenes[card.id];
        if (!sc || !sc.draw) continue;
        var r = DB.rectAt(card, card.f0), f = card.f0 + 2;
        g.setTransform(scale, 0, 0, scale, r[0] * scale, r[1] * scale);
        g.save();
        try { sc.draw(g, r[2], r[3], (f - card.f0) / FPS, card, f); } catch (e) { if (window.console) console.warn('prewarm', card.id, e); }
        g.restore();
      }
      if (i < cards.length) setTimeout(step, 0); else done();
    })();
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    DB.gl.init();
    buildTicks();
    bind();
    layout();
    var f0 = parseInt(params.get('f') || '0', 10);
    if (f0 > 0) T.t = DB.clamp(f0, 0, FRAMES - 1) / FPS;
    if (params.get('ui') === '0') { $('top').style.display = 'none'; $('bar').style.display = 'none'; $('start').style.display = 'none'; layout(); }
    if (params.get('hud') === '1') $('b-hud').click();
    if (DB.audio) DB.audio.init();
    // The reference clip: the copy in reference/ by default. A single-file build can point it at an embedded
    // blob (window.DB_REF_URL) or leave it out altogether (window.DB_REF_URL === null).
    var refUrl = window.DB_REF_URL !== undefined ? window.DB_REF_URL : 'reference/minimax-h3-teaser-original.mp4';
    if (refUrl) loadRefUrl(refUrl, window.DB_REF_NAME || 'minimax-h3-teaser-original.mp4');
    render(T.t * FPS);
    var names = Object.keys(DB.glScenes || {});
    DB.gl.warm(names, function () {
      prewarm(function () {
        window.DB_READY = true;
        if (params.get('play') === '1') play();
      });
    });
    requestAnimationFrame(tick);
  }

  // small scripting surface for automated checks
  window.DBApp = {
    play: play, pause: pause, seek: seek,
    frame: function (n) { pause(); seek(DB.clamp(n, 0, FRAMES - 1) / FPS, true); render(T.t * FPS); return Math.floor(T.t * FPS + 1e-6); },
    state: function () { return { t: T.t, playing: T.playing, frame: Math.min(FRAMES - 1, Math.floor(T.t * FPS + 1e-6)), scale: scale, cw: cv.width, ch: cv.height, gl: DB.gl.ok, mode: mode }; },
    loadRef: loadRef, setMode: function (m) { mode = m; layout(); }, setWipe: setWipe
  };

  loadFonts(boot);
})();

/* NAGI COFFEE（架空のカフェ）制作サンプル
   一滴の幕・写真の湯気・3分間の淹れ方（ドリッパーとスケール）・地図の道順・なめらかなスクロール。
   JSがない／動きを減らす設定のときは、すべて静止した状態で読める（CSS側で用意）。 */
(function () {
  'use strict';
  var root = document.documentElement;
  var motion = root.classList.contains('motion');
  var narrow = window.matchMedia('(max-width: 760px)');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function sy() { return window.pageYOffset || root.scrollTop || 0; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function layoutTop(el) { var y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; }
  var VH = window.innerHeight;

  /* ---------- 写真の中の位置（湯気・カップの湯面）を、画面の位置に直す ---------- */
  var photo = $('.hero-photo'), himg = $('.hero-photo>img'), steam = $('.steam'), halo = $('.halo');
  var CUP = { x: 1150, y: 385 };                 // 珈琲の湯面の中心（元画像の座標）
  var STEAM = { x: 1080, y: 20, w: 240 };        // 写真の湯気が立つ範囲（元画像の座標）
  function fit() {
    var W = photo.clientWidth, H = photo.clientHeight, iw = 1672, ih = 941;
    var s = Math.max(W / iw, H / ih);
    var pos = getComputedStyle(himg).objectPosition.split(' ');
    var px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50') / 100;
    return { s: s, ox: (W - iw * s) * px, oy: (H - ih * s) * py };
  }
  function placeSteam() {
    if (!photo || !steam) return;
    var f = fit();
    steam.style.setProperty('--sx', (f.ox + STEAM.x * f.s).toFixed(1) + 'px');
    steam.style.setProperty('--sy', (f.oy + STEAM.y * f.s).toFixed(1) + 'px');
    steam.style.setProperty('--sw', (STEAM.w * f.s).toFixed(1) + 'px');
    steam.classList.add('is-placed');
    if (halo) {
      // 波紋の輪：カップの中心に、半径およそ300px（元画像）の輪を置く
      var R = (narrow.matches ? 270 : 300) * f.s;
      halo.style.setProperty('--hx', (f.ox + CUP.x * f.s).toFixed(1) + 'px');
      halo.style.setProperty('--hy', (f.oy + CUP.y * f.s).toFixed(1) + 'px');
      halo.style.setProperty('--hw', (R * 2 / 0.96).toFixed(1) + 'px');
      halo.classList.add('is-placed');
      if (!root.classList.contains('intro')) requestAnimationFrame(function () { halo.classList.add('is-shown'); });
    }
  }

  /* ---------- 一滴の幕：湯面に一滴が落ちて、波紋が広がり、凪になる ---------- */
  (function () {
    var drop = $('.drop');
    if (!drop || !root.classList.contains('intro')) return;
    var started = false, done = false;
    window.scrollTo(0, 0);
    function aim() {
      if (!photo) return;
      var r = photo.getBoundingClientRect(), f = fit();
      drop.style.setProperty('--px', (r.left + f.ox + CUP.x * f.s).toFixed(1) + 'px');
      drop.style.setProperty('--py', (r.top + f.oy + CUP.y * f.s).toFixed(1) + 'px');
    }
    function finish() {
      if (done) return; done = true;
      try { sessionStorage.setItem('nagi-drop', '1'); } catch (e) {}
      setTimeout(function () { root.classList.remove('intro', 'opening'); measure(); kick(); }, 1700);
    }
    function calm() {
      drop.classList.add('hit', 'calm'); root.classList.add('opening'); finish();
      // 広がった波紋が、カップのまわりに輪として残る
      if (halo) setTimeout(function () { halo.classList.add('is-shown'); }, 700);
    }
    function play() {
      if (started) return; started = true;
      aim();
      drop.classList.add('fall');
      setTimeout(function () { drop.classList.add('hit'); }, 600);
      setTimeout(calm, 820);
    }
    function soon() { setTimeout(play, 200); }
    // 写真が読めてから落とす（最長2秒待つ）
    if (himg && !himg.complete) { himg.addEventListener('load', soon, { once: true }); setTimeout(play, 2000); }
    else soon();
    ['click', 'wheel', 'touchstart', 'keydown'].forEach(function (t) {
      window.addEventListener(t, function () { aim(); started = true; calm(); }, { once: true, passive: true });
    });
  })();

  /* ---------- 計測 ---------- */
  var tones = $$('[data-tone]').filter(function (el) { return el !== root; });
  var brew = $('[data-brew]'), track = $('.brew-track'), stage = $('.brew-stage');
  var b = { top: 0, len: 1 };
  var plx = $$('.plx');
  function measure() {
    VH = window.innerHeight;
    tones.forEach(function (el) { el._top = layoutTop(el); el._h = el.offsetHeight; });
    if (brew) { b.top = layoutTop(track); b.len = Math.max(1, track.offsetHeight - stage.offsetHeight); }
    placeSteam();
  }

  /* ---------- 場面の色（上の案内は上端で、スケールは下端で判断） ---------- */
  var head = $('.head'), scale = $('.scale'), foot = $('.foot');
  function toneAt(y) {
    var t = 'milk';
    for (var i = 0; i < tones.length; i++) {
      var el = tones[i];
      if (el._top <= y) {
        t = el.getAttribute('data-tone');
        // 焙煎の帯は、半分より下を濃い色として扱う
        if (el.classList.contains('roast') && y > el._top + el._h * 0.5) t = 'espresso';
      }
    }
    return t;
  }
  var lastTone = '';
  function renderTone(y) {
    var t = toneAt(y + 32);
    if (t !== lastTone) { lastTone = t; root.setAttribute('data-tone', t); }
    if (scale) scale.setAttribute('data-tone', toneAt(y + VH - 40));
    head.classList.toggle('is-solid', y > 24);
    // 終わりの帯（ロゴ）にかからないよう、最後は秤をしまう
    if (scale && foot) scale.classList.toggle('is-away', y + VH > layoutTop(foot) + 40);
  }

  /* ---------- 3分間の淹れ方：スクロールで時間が進む ---------- */
  // 注ぐ区間（秒）と、そのあいだに増える湯の量（g）
  var POURS = [[0, 8, 0, 20], [30, 48, 20, 100], [70, 88, 100, 180], [110, 128, 180, 240]];
  var steps = $$('.steps li'), lcdT = $('.lcd-t'), lcdG = $('.lcd-g');
  var sT = $('.scale-t'), sG = $('.scale-g'), sN = $('.scale-n');
  var NAMES = ['蒸らし', '一投目', '二投目', '三投目', '落ちきる'];
  function mmss(t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function grams(t) {
    var g = 0, pour = 0;
    POURS.forEach(function (p) {
      if (t >= p[1]) g = p[3];
      else if (t > p[0]) { g = p[2] + (p[3] - p[2]) * (t - p[0]) / (p[1] - p[0]); pour = 1; }
    });
    return { g: g, pour: pour };
  }
  var lastStep = -2;
  function renderBrew(y) {
    if (!brew) return;
    var p = motion ? clamp((y - b.top) / b.len, 0, 1) : 1;
    var before = y < b.top - VH * 0.6, after = y > b.top + b.len + VH * 0.6;
    var t = p * 180, w = grams(t);
    var bloom = t <= 30 ? Math.min(1, t / 10) : 1 - 0.7 * (Math.min(t, 180) - 30) / 150;
    var level = 0.7 * clamp((t - 12) / 160, 0, 1);
    // ドリッパーの中の湯：注ぐあいだ上がり、注ぎ終えると18秒かけて落ちる
    var wet = 0;
    POURS.forEach(function (q) {
      if (t >= q[0] && t <= q[1]) wet = Math.max(wet, (t - q[0]) / (q[1] - q[0]));
      else if (t > q[1] && t < q[1] + 18) wet = Math.max(wet, 1 - (t - q[1]) / 18);
    });
    var art = brew;
    art.style.setProperty('--bloom', bloom.toFixed(3));
    art.style.setProperty('--level', level.toFixed(3));
    art.style.setProperty('--pour', w.pour);
    art.style.setProperty('--wet', motion ? wet.toFixed(3) : 0);
    art.style.setProperty('--fall', (300 + (1 - level) * 172 - 268).toFixed(1) + 'px');
    brew.classList.toggle('is-dripping', motion && t > 10 && t < 176);
    var k = 0;
    for (var i = 0; i < steps.length; i++) if (t >= parseFloat(steps[i].getAttribute('data-from'))) k = i;
    if (k !== lastStep) {
      lastStep = k;
      steps.forEach(function (li, j) { li.classList.toggle('is-on', j === k); });
    }
    if (lcdT) { lcdT.textContent = mmss(t); lcdG.textContent = Math.round(w.g) + 'g'; }
    if (!scale) return;
    // スケールの表示：淹れる前は 0:00、淹れたあとは 3:00 のまま
    var inBrew = !before && !after;
    var shown = before ? 0 : t;
    sT.textContent = mmss(shown);
    sG.textContent = Math.round(before ? 0 : w.g) + 'g';
    var nameEl = null;
    if (inBrew) sN.textContent = NAMES[k];
    else {
      for (var j = 0; j < tones.length; j++) if (tones[j]._top <= y + VH * 0.5 && tones[j].getAttribute('data-name')) nameEl = tones[j];
      sN.textContent = nameEl ? nameEl.getAttribute('data-name') : '準備';
    }
    // 淹れ方の場面では、絵の中の秤が時間と重さを受け持つ
    scale.classList.toggle('is-brewing', inBrew);
  }

  /* ---------- 写真の中だけの奥行き ---------- */
  function renderPlx() {
    if (!motion) return;
    var amp = narrow.matches ? 10 : 22;
    plx.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > VH + 100) return;
      var c = (r.top + r.height / 2 - VH / 2) / VH;
      el.style.setProperty('--py', (clamp(-c, -1, 1) * amp).toFixed(1) + 'px');
    });
  }

  function render() { var y = sy(); renderTone(y); renderBrew(y); renderPlx(); }

  /* ---------- なめらかなスクロール（マウスのホイールのときだけ） ---------- */
  var looping = false, last = 0;
  function kick() { if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(t) {
    var dt = Math.min(64, t - last); last = t;
    var moving = Smooth.step(dt);
    render();
    if (moving) requestAnimationFrame(tick); else looping = false;
  }
  var Smooth = (function () {
    var on = motion && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var c = sy(), tgt = c, running = false, tw = null;
    function maxY() { return Math.max(0, root.scrollHeight - window.innerHeight); }
    if (on) {
      root.classList.add('smooth');
      window.addEventListener('wheel', function (e) {
        if (e.ctrlKey || e.defaultPrevented) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        e.preventDefault();
        var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
        if (!running || tw) { c = sy(); tgt = c; tw = null; }
        tgt = clamp(tgt + d, 0, maxY());
        running = true; kick();
      }, { passive: false });
    }
    function step(dt) {
      if (!running) return false;
      if (tw) {
        tw.t += dt;
        var q = clamp(tw.t / tw.dur, 0, 1);
        c = tw.from + (tw.to - tw.from) * ease(q);
        if (q >= 1) { c = tw.to; tw = null; running = false; }
      } else {
        var k = 1 - Math.pow(0.9, dt / 16.667);
        tgt = clamp(tgt, 0, maxY());
        c += (tgt - c) * k;
        if (Math.abs(tgt - c) < 0.5) { c = tgt; running = false; }
      }
      window.scrollTo(0, c);
      return running;
    }
    function sync() {
      if (!on) return;
      if (!running) { c = tgt = sy(); return; }
      if (Math.abs(sy() - c) > 4) { running = false; tw = null; c = tgt = sy(); }
    }
    function to(y) {
      y = clamp(y, 0, maxY());
      if (on) {
        c = sy();
        tw = { from: c, to: y, t: 0, dur: clamp(500 + Math.abs(y - c) * 0.07, 700, 1400) };
        tgt = y; running = true; kick();
      } else {
        window.scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
      }
    }
    return { step: step, sync: sync, to: to };
  })();

  // ページ内リンク：場面の頭へ。読み上げとキーボードの位置も移す
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    var head = $('.head').offsetHeight;
    Smooth.to(id === 'top' ? 0 : layoutTop(el) - (id === 'brew' ? 0 : head * 0.4));
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ---------- 見えたら一度だけ：地図の道順 ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.4 });
    $$('.map').forEach(function (el) { io.observe(el); });
  } else {
    $$('.map').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 起動 ---------- */
  window.addEventListener('scroll', function () { Smooth.sync(); kick(); }, { passive: true });
  var rt, lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    // スマホでアドレスバーが出入りするだけなら測り直さない
    if (window.innerWidth === lastW && narrow.matches && Math.abs(window.innerHeight - VH) < 160) return;
    lastW = window.innerWidth;
    clearTimeout(rt); rt = setTimeout(function () { measure(); render(); }, 120);
  });
  if (himg && !himg.complete) himg.addEventListener('load', function () { measure(); render(); }, { once: true });
  window.addEventListener('load', function () { measure(); render(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); render(); });
  measure(); render();
  window.__nagi = { measure: measure, render: render };
})();

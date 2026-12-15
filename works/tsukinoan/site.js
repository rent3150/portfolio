/* 月乃庵（架空の宿）制作サンプル
   障子の幕・一日の時計・客室の障子・円窓・お品書き・写真の奥行き・なめらかなスクロール。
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
  var VH = window.innerHeight, VW = window.innerWidth;

  /* ---------- 障子の幕：開くと、紙に透けていた光の位置に月がある ---------- */
  (function () {
    var shoji = $('.shoji');
    if (!shoji || !root.classList.contains('intro')) return;
    var opened = false, img = $('.fv-photo img');
    window.scrollTo(0, 0);
    function open() {
      if (opened) return; opened = true;
      root.classList.add('opening');
      shoji.classList.add('open');
      try { sessionStorage.setItem('tsuki-shoji', '1'); } catch (e) {}
      setTimeout(function () { root.classList.remove('intro', 'opening'); measure(); kick(); }, 2150);
    }
    function soon() { setTimeout(open, 650); }
    // 写真が読めてから開ける（最長2.4秒待つ）
    if (img && !img.complete) { img.addEventListener('load', soon, { once: true }); setTimeout(open, 2400); }
    else soon();
    ['click', 'wheel', 'touchstart', 'keydown'].forEach(function (t) {
      window.addEventListener(t, open, { once: true, passive: true });
    });
  })();

  /* ---------- 計測 ---------- */
  var markers = $$('[data-hour]').map(function (el) {
    return { el: el, hour: parseFloat(el.getAttribute('data-hour')), time: el.getAttribute('data-time'), name: el.getAttribute('data-name'), tone: el.getAttribute('data-tone'), top: 0 };
  });
  var garden = $('.garden'), stage = $('.garden-stage'), g = { top: 0, len: 1 };
  var plx = $$('.plx');
  function measure() {
    VH = window.innerHeight; VW = window.innerWidth;
    markers.forEach(function (m, i) { m.top = layoutTop(m.el) + (i === 0 ? VH * 0.5 : 0); });
    if (garden) { g.top = layoutTop(garden); g.len = Math.max(1, garden.offsetHeight - stage.offsetHeight); }
  }

  /* ---------- 一日の時計・場面の色 ---------- */
  var dial = $('.dial'), dTime = $('.dial-time'), dName = $('.dial-name'), head = $('.head');
  var cur = -1, tone = '';
  function renderDial(y) {
    var line = y + VH * 0.5, i = 0;
    for (var k = 0; k < markers.length; k++) if (markers[k].top <= line) i = k;
    var a = markers[i], b = markers[i + 1], hour = a.hour;
    if (b && b.top > a.top) hour = a.hour + (b.hour - a.hour) * clamp((line - a.top) / (b.top - a.top), 0, 1);
    var turn = clamp((hour - 20) / 24, 0, 1);
    dial.style.setProperty('--deg', (turn * 360).toFixed(2) + 'deg');
    dial.style.setProperty('--trail', (turn * 100).toFixed(2));
    if (i !== cur) {
      cur = i;
      if (dTime.textContent !== a.time) { dTime.textContent = a.time; dName.textContent = a.name; }
    }
    if (a.tone !== tone) { tone = a.tone; root.setAttribute('data-tone', tone); }
    head.classList.toggle('is-solid', y > VH * 0.6);
  }

  /* ---------- 円窓：庭が、画面いっぱいに広がる ---------- */
  function renderGarden(y) {
    if (!motion || !garden) return;
    var p = clamp((y - g.top) / g.len, 0, 1);
    var q = ease(clamp((p - 0.06) / 0.8, 0, 1));
    var w = stage.offsetWidth, h = stage.offsetHeight;
    var r0 = narrow.matches ? VW * 0.34 : Math.min(Math.min(w, h) * 0.3, 190);
    var r1 = Math.sqrt(Math.pow(w / 2, 2) + Math.pow(h * 0.52, 2)) + 24;
    stage.style.setProperty('--rad', (r0 + (r1 - r0) * q).toFixed(1) + 'px');
    stage.style.setProperty('--gs', (1.16 - 0.16 * q).toFixed(4));
    stage.style.setProperty('--ro', clamp(1 - q * 2.2, 0, 1).toFixed(3));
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

  function render() { var y = sy(); renderDial(y); renderGarden(y); renderPlx(); }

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
    var c = sy(), tgt = c, running = false, arrive = null, tw = null;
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
        running = true; arrive = null; kick();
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
      if (!running && arrive) { var f = arrive; arrive = null; f(); }
      return running;
    }
    function sync() {
      if (!on) return;
      if (!running) { c = tgt = sy(); return; }
      if (Math.abs(sy() - c) > 4) { running = false; arrive = null; tw = null; c = tgt = sy(); }
    }
    function to(y, done) {
      y = clamp(y, 0, maxY());
      if (on) {
        c = sy();
        tw = { from: c, to: y, t: 0, dur: clamp(500 + Math.abs(y - c) * 0.07, 700, 1400) };
        tgt = y; running = true; arrive = done || null; kick();
      } else {
        window.scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
        if (done) setTimeout(done, motion ? 700 : 0);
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
    Smooth.to(id === 'top' ? 0 : layoutTop(el));
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ---------- 見えたら一度だけ：客室の障子・お品書き ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add(en.target.classList.contains('menu') ? 'is-in' : 'is-open');
        io.unobserve(en.target);
      });
    }, { threshold: 0.35 });
    $$('.reveal-shoji, .menu').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal-shoji').forEach(function (el) { el.classList.add('is-open'); });
    $$('.menu').forEach(function (el) { el.classList.add('is-in'); });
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
  window.addEventListener('load', function () { measure(); render(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); render(); });
  measure(); render();
  window.__tsuki = { measure: measure, render: render };
})();

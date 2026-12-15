/* Rento ポートフォリオ v3（最終）
   ・止まる場面では、見てほしいもの（ピント・線・枠）だけを動かす
   ・PCのマウスとトラックパッドは、慣性のある「なめらかなスクロール」にする（自作・外部ライブラリなし）
   ・端末、画面の中身、背景を違う速さで動かして、奥行きを出す
   ・事例ごとに、背景をその写真の色へ移す（v2 の「夜の色」を全事例に広げた）
   動きを減らす設定では、止まる場面・なめらかなスクロール・奥行きはすべて使わない。 */
(function () {
  'use strict';

  var root = document.documentElement;
  var motion = root.classList.contains('motion');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var sy = function () { return window.scrollY || window.pageYOffset || 0; };
  var narrow = window.matchMedia('(max-width: 959px)');
  var head = $('#head');
  var headH = function () { return head ? head.offsetHeight : 0; };
  var docTop = function (el) { return el.getBoundingClientRect().top + sy(); };
  // 現れる途中（少し下にずれている）の要素でも、本来の位置を返す
  var layoutTop = function (el) { var t = 0; for (; el; el = el.offsetParent) t += el.offsetTop; return t; };
  var VH = window.innerHeight;
  var mode = { pc: false, sp: false };

  /* ---------- 描画の進め方：スクロール中だけ毎フレーム描く ---------- */
  var looping = false, lastT = 0;
  function kick() {
    if (!looping) { looping = true; lastT = 0; requestAnimationFrame(tick); }
  }
  function tick(t) {
    var dt = lastT ? Math.min(50, t - lastT) : 16.667;
    lastT = t;
    var moving = Smooth.step(dt);
    render();
    if (moving) requestAnimationFrame(tick); else looping = false;
  }

  /* ---------- なめらかなスクロール（マウス・トラックパッドのPCだけ） ---------- */
  var Smooth = (function () {
    var on = motion && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var cur = sy(), tgt = cur, running = false, arrive = null, tw = null;
    function maxY() { return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
    // 文字欄など、中だけが動く場所ではそのまま
    function innerScroll(el, dy) {
      for (; el && el.nodeType === 1 && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1) {
          var o = getComputedStyle(el).overflowY;
          if ((o === 'auto' || o === 'scroll') &&
              ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0))) return true;
        }
      }
      return false;
    }
    if (on) {
      root.classList.add('smooth');
      window.addEventListener('wheel', function (e) {
        if (e.ctrlKey || e.defaultPrevented) return;                 // 拡大・縮小の操作は通す
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;         // 横の操作は通す
        if (innerScroll(e.target, e.deltaY)) return;
        e.preventDefault();
        var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
        if (!running || tw) { cur = sy(); tgt = cur; tw = null; }   // リンクで移動中に回したら、そこから慣性に切り替える
        tgt = clamp(tgt + d, 0, maxY());
        running = true;
        arrive = null;
        kick();
      }, { passive: false });
    }
    function step(dt) {
      if (!running) return false;
      if (tw) {                                    // ページ内リンク：距離によらず1秒前後で着く
        tw.t += dt;
        var q = clamp(tw.t / tw.dur, 0, 1);
        cur = tw.from + (tw.to - tw.from) * (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
        if (q >= 1) { cur = tw.to; tw = null; running = false; }
      } else {
        var k = 1 - Math.pow(0.9, dt / 16.667);    // 1フレームごとに、残りの距離の1割ずつ近づく（慣性）
        tgt = clamp(tgt, 0, maxY());
        cur += (tgt - cur) * k;
        if (Math.abs(tgt - cur) < 0.5) { cur = tgt; running = false; }
      }
      window.scrollTo(0, cur);
      if (!running && arrive) { var f = arrive; arrive = null; f(); }
      return running;
    }
    // キーやスクロールバーで動いたときは、そちらに合わせる
    function sync() {
      if (!on) return;
      if (!running) { cur = tgt = sy(); return; }
      if (Math.abs(sy() - cur) > 4) { running = false; arrive = null; tw = null; cur = tgt = sy(); }
    }
    function to(y, done) {
      y = clamp(y, 0, maxY());
      if (on) {
        cur = sy();
        tw = { from: cur, to: y, t: 0, dur: clamp(450 + Math.abs(y - cur) * 0.08, 600, 1150) };
        tgt = y; running = true; arrive = done || null; kick();
      } else {
        window.scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
        if (done) setTimeout(done, motion ? 650 : 0);
      }
    }
    return { step: step, sync: sync, to: to };
  })();

  /* ---------- 最初の画面：止まった画面の中で、PC → スマホへピントを送る ---------- */
  var hero = (function () {
    var track = $('.hero-track'), sec = $('.hero'), vtrack = $('.hv-track'), box = $('.hero-visual');
    if (!track || !sec || !vtrack || !box) return null;
    var pc = $('.hv-pc', box), sp = $('.hv-sp', box), af = $('.af', box), label = $('.af-label', box), scale = $('.fscale', box);
    var M = 10, A, B, top0 = 0, len = 1, stick = 0, side = 'pc', timer;
    function rect(el) { return { x: el.offsetLeft - M, y: el.offsetTop - M, w: el.offsetWidth + M * 2, h: el.offsetHeight + M * 2 }; }
    function measure() {
      track.style.height = '';
      vtrack.style.height = '';
      A = rect(pc);
      B = rect(sp);
      var hh = headH();
      if (mode.pc) {
        var h = sec.offsetHeight;
        stick = Math.min(hh, VH - h);                      // 画面より高いときは、下端をそろえて止める
        len = Math.round(VH * 0.8);
        root.style.setProperty('--hero-top', stick + 'px');
        track.style.height = (h + len) + 'px';
        top0 = docTop(track);
      } else if (mode.sp) {
        var bh = box.offsetHeight;
        stick = Math.round(hh + Math.max(32, (VH - hh - bh - 40) / 2));   // 画像が画面の中央で止まる（下の目盛りの分だけ上へ）
        len = Math.round(VH * 0.6);
        root.style.setProperty('--hv-top', stick + 'px');
        vtrack.style.height = (bh + len) + 'px';
        top0 = docTop(vtrack);
      }
    }
    function setLabel(next) {
      if (next === side) return;
      side = next;
      clearTimeout(timer);
      label.classList.add('is-swap');
      timer = setTimeout(function () {
        label.textContent = (side === 'sp' ? sp : pc).getAttribute('data-label');
        label.classList.remove('is-swap');
      }, 170);
    }
    function render(y) {
      if (!A) return;
      var p = (mode.pc || mode.sp) ? clamp((y + stick - top0) / len, 0, 1) : 0;
      // 止まってすぐは少し間を置き、7割あたりで合い終える。残りは合ったまま見せる
      var e = smooth(clamp((p - 0.1) / 0.6, 0, 1));
      af.style.left = (A.x + (B.x - A.x) * e).toFixed(1) + 'px';
      af.style.top = (A.y + (B.y - A.y) * e).toFixed(1) + 'px';
      af.style.width = (A.w + (B.w - A.w) * e).toFixed(1) + 'px';
      af.style.height = (A.h + (B.h - A.h) * e).toFixed(1) + 'px';
      af.style.zIndex = e > 0.5 ? '3' : '1';            // PCを見ている間は、手前のスマホの後ろに回る
      if (motion) {
        var bp = e * 1.8, bs = (1 - e) * 1.8;
        pc.style.filter = bp > 0.05 ? 'blur(' + bp.toFixed(2) + 'px)' : '';
        sp.style.filter = bs > 0.05 ? 'blur(' + bs.toFixed(2) + 'px)' : '';
        if (scale) scale.style.setProperty('--e', e.toFixed(3));
      }
      setLabel(e > 0.5 ? 'sp' : 'pc');
    }
    return { measure: measure, render: render };
  })();

  /* ---------- 業種の目次：言葉ごとに違う速さで流れ、文字の中の写真は少し遅れて動く ---------- */
  var index = (function () {
    var band = $('.ix'), links = $$('.ix-list a'), words = $$('.ix-word');
    if (!band || !words.length || words.length !== links.length) return null;
    var top0 = 0, h = 1, drift = [-14, 10, -8, 16];
    var base = words.map(function (w) {
      var pos = (getComputedStyle(w).getPropertyValue('--pos') || '50% 50%').trim().split(/\s+/);
      return { x: pos[0] || '50%', y: parseFloat(pos[1]) || 50 };
    });
    function measure() { top0 = docTop(band); h = band.offsetHeight; }
    function render(y) {
      if (!motion) return;
      var r = top0 - y;
      if (r > VH || r + h < 0) return;
      var c = clamp((VH - r) / (VH + h), 0, 1) - 0.5;      // -0.5（下から入る）〜 0.5（上へ抜ける）
      var k = narrow.matches ? 0.35 : 1;
      links.forEach(function (a, i) {
        a.style.transform = 'translate3d(0,' + (c * drift[i % drift.length] * 2 * k).toFixed(1) + 'px,0)';
        words[i].style.backgroundPosition = base[i].x + ' ' + clamp(base[i].y + c * 40, 0, 100).toFixed(1) + '%';
      });
    }
    return { measure: measure, render: render };
  })();

  /* ---------- 事例：背景が写真の色へ移る／窓が開く／端末と画面の中身が違う速さで動く ---------- */
  var cases = (function () {
    var wrap = $('.cases');
    if (!wrap) return null;
    var theme = wrap.getAttribute('data-theme'), world = '';
    var items = $$('.case', wrap).map(function (el) {
      return { el: el, media: $('.case-media', el), layer: $('.plx', el), imgs: $$('.case-media .browser img', el), theme: el.getAttribute('data-theme') };
    });
    var wTop = 0, wH = 1;
    function measure() {
      wTop = docTop(wrap); wH = wrap.offsetHeight;
      items.forEach(function (it) {
        it.top = docTop(it.el); it.h = it.el.offsetHeight;
        it.mTop = docTop(it.media); it.mH = it.media.offsetHeight;
      });
    }
    function render(y) {
      var mid = VH * 0.5, next = null, best = Infinity, depth = narrow.matches ? 14 : 30;
      items.forEach(function (it) {
        // 画面の中央に最も近い事例の色にする
        var d = Math.abs(it.top - y + it.h / 2 - mid);
        if (d < best) { best = d; next = it.el.getAttribute('data-theme'); }   // 月乃庵は押した案で色が変わるので、その場で読む
        if (!motion) return;
        var mt = it.mTop - y;
        if (mt > VH + 50 || mt + it.mH < -50) return;
        var o = 1 - easeOut(clamp((VH - mt) / (VH * 0.6), 0, 1));
        it.media.style.setProperty('--o', o.toFixed(3));
        it.media.classList.toggle('is-open', o < 0.002);
        var c = clamp((VH - mt) / (VH + it.mH), 0, 1);       // 0（下端）〜 1（上端）
        if (it.layer) it.layer.style.transform = 'translate3d(0,' + ((0.5 - c) * depth).toFixed(1) + 'px,0)';
        it.imgs.forEach(function (img) {
          img.style.transform = 'translate3d(0,' + (-c * 4).toFixed(2) + '%,0) scale(1.06)';
        });
      });
      if (next && next !== theme) { theme = next; wrap.setAttribute('data-theme', next); }
      // 事例を見ている間は、上の帯（ヘッダー）も同じ色に寄せる
      var inside = wTop - y < mid && wTop + wH - y > mid;
      var w = inside ? theme : '';
      if (w !== world) {
        world = w;
        if (w) root.setAttribute('data-world', w); else root.removeAttribute('data-world');
      }
    }
    return { measure: measure, render: render };
  })();

  /* ---------- 月乃庵：3案を押すと、上の画面と背景の色が切り替わる ---------- */
  (function () {
    var yado = $('#case-yado');
    if (!yado) return;
    var btns = $$('.trio-btn', yado), shots = $$('.yado-screens img', yado), live = $('[data-trio-live]', yado);
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.getAttribute('aria-pressed') === 'true') return;
        var k = btn.getAttribute('data-k');
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        shots.forEach(function (img) {
          var on = img.getAttribute('data-k') === k;
          img.classList.toggle('is-on', on);
          if (on) img.removeAttribute('aria-hidden'); else img.setAttribute('aria-hidden', 'true');
        });
        yado.setAttribute('data-theme', btn.getAttribute('data-theme'));
        if (live) live.textContent = btn.getAttribute('data-label') + 'の画面を表示しています';
        render();
      });
    });
  })();

  /* ---------- 画面に入ったら：枠が寄ってピントが合う／文が現れる ---------- */
  var targets = $$('.vf, .ba, .rv');
  if (motion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- ご依頼の流れ：PCは止まった場面で、線と枠だけが進む。スマホは読む位置に合わせる ---------- */
  var flow = (function () {
    var sec = $('.flow'), stage = $('.flow-stage'), wrap = $('.steps-wrap');
    if (!sec || !stage || !wrap) return null;
    var line = $('.steps-line', wrap), steps = $$('.step', wrap), frame = $('.flow-af', wrap);
    var stops = [], vertical = false, len = 1, pinLen = 1, stick = 0, top0 = 0, wTop = 0, cur = -1;
    function measure() {
      sec.style.height = '';
      vertical = narrow.matches;
      var first = steps[0], last = steps[steps.length - 1];
      if (vertical) {
        len = Math.max(1, last.offsetTop - first.offsetTop);
        line.style.width = ''; line.style.height = len + 'px';
        stops = steps.map(function (s) { return (s.offsetTop - first.offsetTop) / len; });
      } else {
        len = Math.max(1, last.offsetLeft - first.offsetLeft);
        line.style.height = ''; line.style.width = len + 'px';
        stops = steps.map(function (s) { return (s.offsetLeft - first.offsetLeft) / len; });
      }
      if (mode.pc) {
        var hh = headH(), h = stage.offsetHeight;
        stick = h > VH - hh ? VH - h : Math.round(hh + (VH - hh - h) / 2);
        pinLen = Math.round(VH * 1.1);
        root.style.setProperty('--flow-top', stick + 'px');
        sec.style.height = (h + pinLen) + 'px';
      }
      top0 = docTop(sec);
      wTop = docTop(wrap);
      cur = -1;
    }
    function place(s) {
      var x, yy, w, h;
      if (vertical) { x = s.offsetLeft + 26; yy = s.offsetTop - 10; w = s.offsetWidth - 16; h = s.offsetHeight - 12; }
      else { x = s.offsetLeft - 12; yy = s.offsetTop + 22; w = s.offsetWidth + 24; h = s.offsetHeight - 10; }
      frame.style.left = x + 'px'; frame.style.top = yy + 'px';
      frame.style.width = w + 'px'; frame.style.height = h + 'px';
    }
    function render(y) {
      if (!motion) return;
      var p;
      if (mode.pc) p = clamp((clamp((y + stick - top0) / pinLen, 0, 1) - 0.06) / 0.8, 0, 1);
      else if (vertical) p = clamp((VH * 0.62 - (wTop - y) - 12) / len, 0, 1);   // 読んでいる行の高さに点が付いてくる
      else p = clamp((VH * 0.82 - (wTop - y)) / (VH * 0.5), 0, 1);
      wrap.style.setProperty('--p', p.toFixed(4));
      var c = 0;
      for (var i = 0; i < stops.length; i++) if (p >= stops[i] - 0.002) c = i;
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i <= c); s.classList.toggle('is-now', i === c); });
      if (c !== cur && frame) { cur = c; place(steps[c]); }
    }
    return { measure: measure, render: render };
  })();

  /* ---------- 料金カードの「この内容で相談する」と、相談文の下書き ---------- */
  var T = {
    fix: '【ご相談】スマホ表示の修正\nページのURL：\n困っている箇所：\nご希望の時期：',
    site: '【ご相談】1ページのサイト制作\nお店の名前・業種：\n載せたい内容（メニュー・営業時間など）：\nご希望の時期：',
    auto: '【ご相談】作業の自動化\n今している作業：\n使っているもの（スプレッドシートなど）：\nご希望の時期：',
    other: '【ご相談】内容を相談したい\nお店の名前・業種：\n困っていること：'
  };
  var ta = $('#tpl-text'), status = $('#tpl-status'), copyBtn = $('#tpl-copy');
  var lastSet = ta ? ta.value : '';
  function setKind(kind) {
    if (!ta || !T[kind]) return;
    var cur = ta.value;
    if (cur === lastSet || cur.trim() === '') {
      ta.value = T[kind];                       // まだ書き込んでいなければ、ひな形ごと入れ替える
    } else {
      var lines = cur.split('\n');              // 書き込んだ内容は残し、1行目の件名だけ替える
      var first = T[kind].split('\n')[0];
      if (/^【ご相談】/.test(lines[0])) lines[0] = first; else lines.unshift(first);
      ta.value = lines.join('\n');
    }
    lastSet = ta.value;
    if (status) status.textContent = '';
  }
  $$('input[name="kind"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) setKind(r.value); });
  });
  $$('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function () {
      var kind = a.getAttribute('data-plan');
      var radio = $('input[name="kind"][value="' + kind + '"]');
      if (radio && !radio.checked) { radio.checked = true; setKind(kind); }
    });
  });
  if (copyBtn && ta && status) {
    var legacyCopy = function () {
      try {
        ta.focus(); ta.select();
        var ok = document.execCommand('copy');
        ta.setSelectionRange(ta.value.length, ta.value.length);
        return ok;
      } catch (err) { return false; }
    };
    var done = function () { status.textContent = 'コピーしました。メッセージ欄に貼り付けてください。'; };
    var fail = function () {
      ta.focus(); ta.select();
      status.textContent = 'うまくコピーできませんでした。選択された文を、そのままコピーしてください。';
    };
    copyBtn.addEventListener('click', function () {
      status.textContent = '';
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(ta.value).then(done, function () { if (legacyCopy()) done(); else fail(); });
      } else if (legacyCopy()) { done(); } else { fail(); }
    });
  }

  /* ---------- ページ内リンク：なめらかに移動し、着いたら料金カードの枠を合わせる ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1));
    var el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    var isPlan = el.classList.contains('plan');
    var y = (id === 'top' || id === 'main') ? 0 : layoutTop(el) - headH() - (isPlan ? 28 : 0);
    $$('.plan.is-target').forEach(function (p) { p.classList.remove('is-target'); });
    Smooth.to(y, function () { if (isPlan) el.classList.add('is-target'); });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!/^(A|BUTTON|INPUT|TEXTAREA|SELECT|DETAILS)$/.test(el.tagName) && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });                  // キーボード・読み上げの位置も移す
  });

  /* ---------- ヘッダーと、スマホ下部の「料金・相談」 ---------- */
  var dock = $('.dock'), heroCta = $('.hero-actions'), contact = $('#contact');
  var dockOn = false, ctaBottom = 0, contactTop = 0;
  function dockMeasure() {
    if (heroCta) ctaBottom = heroCta.getBoundingClientRect().bottom + sy();
    if (contact) contactTop = docTop(contact);
  }
  function dockRender(y) {
    if (!dock || !heroCta || !contact) return;
    var on = ctaBottom - y < 0 && contactTop - y > VH * 0.7;
    if (on !== dockOn) { dockOn = on; dock.classList.toggle('on', on); }
  }

  /* ---------- まとめて描く・測る ---------- */
  function render(yOverride) {
    var y = typeof yOverride === 'number' ? yOverride : sy();
    if (head) head.classList.toggle('is-scrolled', y > 8);
    if (hero) hero.render(y);
    if (index) index.render(y);
    if (cases) cases.render(y);
    if (flow) flow.render(y);
    dockRender(y);
  }
  function setMode() {
    mode.pc = motion && !narrow.matches;
    mode.sp = motion && narrow.matches;
    root.classList.toggle('pin-pc', mode.pc);
    root.classList.toggle('pin-sp', mode.sp);
  }
  function measureAll() {
    VH = window.innerHeight;
    setMode();
    if (hero) hero.measure();          // 上から順に測る（止まる場面の長さで、下の位置が変わるため）
    if (index) index.measure();
    if (cases) cases.measure();
    if (flow) flow.measure();
    dockMeasure();
    Smooth.sync();
    render();
  }
  window.addEventListener('scroll', function () { Smooth.sync(); kick(); }, { passive: true });
  var rt, lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    // スマホでアドレスバーが出入りするだけの高さの変化では、測り直さない（場面の長さが跳ねないように）
    if (window.innerWidth === lastW && narrow.matches && Math.abs(window.innerHeight - VH) < 160) return;
    lastW = window.innerWidth;
    clearTimeout(rt); rt = setTimeout(measureAll, 120);
  });
  window.addEventListener('load', measureAll);
  document.addEventListener('toggle', function () { measureAll(); }, true);   // よくある質問の開閉で高さが変わる
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);

  root.classList.add('ready');
  measureAll();

  // 画面確認用（表示には影響しない）
  window.__v3 = {
    render: render,
    measure: measureAll,
    settle: function () { targets.forEach(function (el) { el.classList.add('is-in'); }); }
  };
})();

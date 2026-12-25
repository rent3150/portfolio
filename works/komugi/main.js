// こむぎ畑 第5版：開く演出・メニュー・営業日の表・大きさくらべ・画面に入ったら現れる動き
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───── 営業日の表（お店の方は、ここの数字だけ書き換えれば更新できます） ───── */
  const CAL = {
    year: 2027,
    month: 1,              // 1月
    openDow: [0, 2, 5, 6], // 営業する曜日（0=日 1=月 2=火 … 6=土）
    closed: [1, 2, 3],     // 臨時のお休み（日にち）
    first: 5               // 初売りの日（なければ 0）
  };
  const buildCal = () => {
    const t = $('#cal');
    if (!t) return;
    const dow = ['日', '月', '火', '水', '木', '金', '土'];
    let h = '<thead><tr>' + dow.map(d => `<th scope="col">${d}</th>`).join('') + '</tr></thead><tbody><tr>';
    const start = new Date(CAL.year, CAL.month - 1, 1).getDay();
    const days = new Date(CAL.year, CAL.month, 0).getDate();
    for (let i = 0; i < start; i++) h += '<td></td>';
    for (let d = 1; d <= days; d++) {
      const w = (start + d - 1) % 7;
      const open = CAL.openDow.includes(w) && !CAL.closed.includes(d);
      const first = d === CAL.first;
      const cls = first ? 'on first' : open ? 'on' : 'off';
      const say = first ? '初売り' : open ? '営業日' : 'お休み';
      h += `<td class="${cls}"><span class="n">${d}</span><span class="sr">日 ${say}</span></td>`;
      if (w === 6 && d < days) h += '</tr><tr>';
    }
    const rest = (7 - ((start + days) % 7)) % 7;
    for (let i = 0; i < rest; i++) h += '<td></td>';
    t.insertAdjacentHTML('beforeend', h + '</tr></tbody>');
  };
  buildCal();

  /* ───── 最初の画面：写真の入れ替わり ───── */
  let slideTimer = 0;
  const startSlides = () => {
    const imgs = $$('.hero-ph img');
    if (imgs.length < 2 || reduce) return;
    imgs[1].loading = 'eager';
    let i = 0;
    slideTimer = setInterval(() => {
      imgs[i].classList.remove('on');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('on');
    }, 6500);
  };

  /* ───── 開く演出：Komugi の窓 → m を通り抜けて最初の画面へ ───── */
  const finishLoader = () => {
    root.classList.remove('loading');
    root.classList.add('played');
    const ld = $('.ld');
    if (ld) setTimeout(() => ld.remove(), 50);
    startSlides();
  };
  const runLoader = () => {
    const svg = $('.ld-svg'), ink = $('.ld-ink'), ld = $('.ld');
    if (!svg || !ink || !svg.animate) return finishLoader();
    // m（3文字目）の中心を、拡大の中心にする
    let ox = innerWidth / 2, oy = innerHeight / 2;
    try {
      const e = ink.getExtentOfChar(2);
      ox = e.x + e.width / 2;
      oy = e.y + e.height * .6;
    } catch (err) {}
    svg.style.transformOrigin = `${ox}px ${oy}px`;
    ink.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, delay: 500, easing: 'ease', fill: 'forwards' });
    const zoom = svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .25 }, { transform: 'scale(80)' }],
      { duration: 1700, delay: 1700, easing: 'cubic-bezier(.6,0,.85,.2)', fill: 'forwards' });
    ld.animate([{ opacity: 1 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: 1700, delay: 1700, fill: 'forwards' });
    zoom.onfinish = finishLoader;
    // 画面を押したら飛ばせる
    addEventListener('pointerdown', () => { zoom.finish(); }, { once: true });
  };
  if (root.classList.contains('loading')) {
    scrollTo(0, 0);
    const go = () => requestAnimationFrame(runLoader);
    const fontReady = document.fonts ? document.fonts.load('400 120px Marcellus') : Promise.resolve();
    Promise.race([fontReady, new Promise(r => setTimeout(r, 1800))]).then(go, go);
    setTimeout(() => { if (root.classList.contains('loading')) finishLoader(); }, 7000);
  } else {
    startSlides();
  }

  /* ───── メニュー ───── */
  const btn = $('.mbtn'), menu = $('#menu'), main = $('main'), foot = $('.foot');
  $$('.menu-list li').forEach((li, i) => li.style.setProperty('--i', i));
  let closeTimer = 0;
  const setInert = on => [main, foot].forEach(el => el && (el.inert = on));
  const openMenu = () => {
    clearTimeout(closeTimer);
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'メニューを閉じる');
    setInert(true);
    setTimeout(() => { const a = $('.menu-list a', menu); a && a.focus({ preventScroll: true }); }, 350);
  };
  const closeMenu = (focusBtn = true) => {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'メニューを開く');
    setInert(false);
    closeTimer = setTimeout(() => { menu.hidden = true; }, 800);
    if (focusBtn) btn.focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu()));
  menu.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeMenu();
    const a = e.target.closest('a[href^="#"]');
    if (a) closeMenu(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') closeMenu();
  });

  /* ───── ご予約の流れ（MORE） ───── */
  const more = $('#more');
  if (more && more.showModal) {
    $$('[data-more]').forEach(b => b.addEventListener('click', () => more.showModal()));
    $$('[data-close-more]', more).forEach(b => b.addEventListener('click', () => more.close()));
    more.addEventListener('click', e => { if (e.target === more) more.close(); });
  }

  /* ───── 大きさくらべ：押した大きさを、上から見た図で切り分ける ───── */
  const top = $('.top'), cuts = $('.top-cuts');
  const NS = 'http://www.w3.org/2000/svg';
  const drawTop = (n, d, label) => {
    if (!top) return;
    top.style.setProperty('--ds', d);
    cuts.replaceChildren();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', 0); line.setAttribute('y1', 0);
      line.setAttribute('x2', (Math.cos(a) * 80).toFixed(2)); line.setAttribute('y2', (Math.sin(a) * 80).toFixed(2));
      line.style.animationDelay = `${i * 70}ms`;
      cuts.append(line);
    }
    $('.top-n').textContent = label;
    $('.top-c').textContent = n;
  };
  const sizes = $$('.sz');
  sizes.forEach(b => b.addEventListener('click', () => {
    sizes.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    drawTop(+b.dataset.cut, +b.dataset.d, b.querySelector('.sz-name').textContent);
  }));
  const pressed = sizes.find(b => b.getAttribute('aria-pressed') === 'true');
  if (pressed) drawTop(+pressed.dataset.cut, +pressed.dataset.d, pressed.querySelector('.sz-name').textContent);

  
  /* ───── 重さのあるスクロール：ホイールの量を目標にして、毎回 7% ずつ近づく（指の操作はそのまま） ───── */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    let target = scrollY, cur = scrollY, running = false, lastT = 0;
    const maxY = () => root.scrollHeight - innerHeight;
    const blocked = () => root.classList.contains('loading') || btn.getAttribute('aria-expanded') === 'true' || (more && more.open);
    const scrollsInside = (el, dy) => {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
          if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        }
      }
      return false;
    };
    const step = t => {
      const dt = lastT ? Math.min(64, t - lastT) : 16.7;
      lastT = t;
      cur += (target - cur) * (1 - Math.pow(1 - .07, dt / 16.7));
      if (Math.abs(target - cur) < .5) { cur = target; running = false; lastT = 0; }
      scrollTo({ top: cur, behavior: 'instant' });
      if (running) requestAnimationFrame(step);
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey || blocked() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      if (!running) target = cur = scrollY;
      target = Math.max(0, Math.min(maxY(), target + e.deltaY * unit));
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: false });
    // スクロールバー・キー・メニューのリンクで動いたときは、そちらに合わせる
    addEventListener('scroll', () => {
      if (running && Math.abs(scrollY - cur) > 3) { running = false; lastT = 0; }
      if (!running) target = cur = scrollY;
    }, { passive: true });
  }

  /* ───── 写真が、ページより少しゆっくり動く（奥行き） ───── */
  if (!reduce) {
    const pars = $$('.ph, .foot-ph');
    const heroPh = $('.hero-ph');
    let queued = false;
    const para = () => {
      queued = false;
      const vh = innerHeight;
      pars.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty('--py', (p * r.height * -.07).toFixed(1) + 'px');
      });
      if (heroPh && scrollY < vh * 1.3) heroPh.style.setProperty('--hy', (scrollY * .3).toFixed(1) + 'px');
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(para); } }, { passive: true });
    addEventListener('resize', para);
    para();
  }

  /* ───── 画面に入ったら（場面ごとの見出しと写真だけ） ───── */
  const targets = $$('main .hd, .sizes-h, .ph, .or-cake, .lineup');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(t => t.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.classList.contains('lineup')) setTimeout(() => e.target.classList.add('done'), 1600);
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    targets.forEach(t => io.observe(t));
  }
})();

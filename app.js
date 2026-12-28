// Rento：三枚の面を開いて作品を見せ、最後に、見ている人の店の名前を書く
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  const san = $('.san'), ma = $$('.ma'), ji = $$('.ji'), hl = $$('.hl'), setsu = $$('.setsu'), naka = $$('.naka'), vid = $$('.naka video'), head = $('#head'), tsugi = $('#contact'), ban = $('#ban'), soko = $('#soko');
  const M = {}; let AREA = []; let W = 1, H = 1, yoko = false, Y = scrollY, sanY = 0, s = 72;

  /* ================= 面の開き方（横長の画面） ================= */
  // 画面いくつ分のスクロールで、何が起きるか。[始め, 終わり]
  const AKU = [[.10, .85], [1.45, 2.20], [2.80, 3.55]], TOMARU = [1.12, 2.48, 3.76];
  const measure = () => {
    W = root.clientWidth; const k = document.createElement('i'); k.style.cssText = 'position:fixed;top:0;height:100svh;width:0'; document.body.append(k); H = k.offsetHeight || innerHeight; k.remove();
    const y = W >= 861 && W / H > 1.12; if (y !== yoko || !measure.on) { yoko = y; root.classList.toggle('yoko', y); measure.on = 1; if (!y) { for (const e of [...ma, ...naka, ...vid]) e.style.transform = ''; for (const e of [...hl, ...setsu]) { e.style.opacity = ''; e.style.visibility = '' } } }
    s = cl(W * .05, 52, 92);
    // 文字が使ってよい高さ：上の帯の下から、説明の文のすぐ上まで
    AREA = ji.map((e, i) => { const h = e.clientHeight || 1; if (!y) return i ? [.06, .94] : [58 / h, .97]; return [cl(74 / h, .04, .12), cl((h - Math.max(...setsu.map(q => q.offsetHeight)) - 14) / h, .42, .72)] }); for (const [i, k] of ['re', 'n', 'to'].entries()) if (M[k]) M[k].area = AREA[i]; sanY = san.getBoundingClientRect().top + scrollY
  };
  const mieru = (e, o) => { o = +o.toFixed(3); if (e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible' };
  let ima = 0, mieteru = [1, 1, 1]; // 何枚目が開いているか（0=三文字）、文字が見えている幅の割合
  const narabe = () => {
    const p = (Y - sanY) / H, a = AKU.map(([b, c]) => ss((p - b) / (c - b))), w3 = W / 3;
    const x2 = mix(mix(w3, W - s * 2, a[0]), s, a[1]), x3 = mix(mix(w3 * 2, W - s, a[0]), s * 2, a[2]);
    ma[1].style.transform = `translate3d(${x2.toFixed(1)}px,0,0)`; ma[2].style.transform = `translate3d(${x3.toFixed(1)}px,0,0)`;
    const open = [a[0] * (1 - a[1]), a[1] * (1 - a[2]), a[2]];
    hl.forEach((e, i) => mieru(e, cl(1 - a[0] * 3.2))); setsu.forEach((e, i) => { const o = cl((i ? a[i] : a[0]) * 3 - 2) * (i < 2 ? cl(1 - a[i + 1] * 3) : 1); mieru(e, o); e.style.transform = `translateY(${((1 - o) * 22).toFixed(1)}px)` });
    vid.forEach((e, i) => e.style.transform = `translate3d(${(-(1 - a[i]) * 13).toFixed(2)}%,0,0)`);
    ima = a[2] > .5 ? 3 : a[1] > .5 ? 2 : a[0] > .5 ? 1 : 0;
    mieteru = [x2, x3 - x2, W - x3].map(v => v / w3); return open
  };

  /* ================= 映像：見えているものだけ流す ================= */
  const nagasu = (v, on) => {
    if (on && !v._s) { v._s = 1; v.src = v.dataset.src + (W < 861 ? '-s' : '') + '.mp4' }
    if (calm) { if (on && !v.controls) { v.controls = true } return }
    if (on && v.paused) v.play().catch(() => { }); else if (!on && !v.paused) v.pause()
  };

  /* ================= 文字の描画 ================= */
  let banE = null, mono = 'tofu', mise = '';
  const tateru = async () => {
    const f = document.fonts; await Promise.race([Promise.all([f.load('40px "Dela Gothic One"', 'ん'), f.load('40px "Zen Antique"', 'と')]), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
    measure(); for (const [i, k] of ['re', 'n', 'to'].entries()) { try { M[k] = Moji[k](ji[i]) } catch (e) { console.warn(e) } if (!M[k]) { root.classList.add('nogl'); continue } M[k].area = AREA[i]; M[k].size(); await new Promise(r => setTimeout(r, 30)); setTimeout(() => { M[k].start(); kick() }, i * 260) }
    if (!M.n && !M.to) tsugi.classList.add('nashi')
  };
  // 最後の場面では、同じ描き手を下の台へ引っこす
  const hikkosu = on => {
    const want = on ? (mono === 'tofu' ? 'n' : 'to') : null; if (banE === want) return;
    for (const k of ['n', 'to']) { const o = M[k]; if (!o) continue; const here = o.cv.parentNode === ban;
      if (k === want && !here) { ban.append(o.cv); o.mode = 'ban'; o.text = namae(); if (k === 'n') { o.size(); o.write(o.text) } else o.size(); o.start() }
      else if (k !== want && here) { o.host.prepend(o.cv); o.mode = 'ji'; o.text = k === 'n' ? 'ん' : 'と'; o.size(); o.move(k === 'n' ? .5 : null); o.wake() } }
    banE = want
  };
  // 「れ」のばねは、流れの場面で横にのびる
  const haba = $('#haba'); let naga = false;
  const nobiru = on => { const o = M.re; if (!o || naga === on) return; naga = on; (on ? haba : o.host).prepend(o.cv); o.mode = on ? 'naga' : 'ji'; o.size(); o.start() };
  const namae = () => mise || 'あなたの店';

  /* ================= 毎こま ================= */
  let raf = 0, last = 0; const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(koma) } };
  let banR = null;
  function koma(now) {
    raf = 0; const raw = Math.min(.1, Math.max(.004, (now - last) / 1000 || .016)), dt = Math.min(.034, raw); last = now; let ugoku = false;
    const sy = scrollY; if (calm || !yoko) Y = sy; else { Y += (sy - Y) * (1 - Math.exp(-dt * 11)); if (Math.abs(sy - Y) < .4) Y = sy; else ugoku = true }
    const inSan = sy < sanY + san.offsetHeight + 60; let on = [false, false, false];
    if (yoko) { if (inSan) { const o = narabe(); on = o.map((v, i) => i ? v > .04 || (i === ima - 1) : v > .02 && ima < 2); if (sy > sanY + san.offsetHeight - 40) on = [false, false, false] } }
    else on = naka.map(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight * .92 && r.bottom > innerHeight * .08 });
    vid.forEach((v, i) => nagasu(v, on[i]));
    banR = ban.getBoundingClientRect(); const nearBan = banR.top < innerHeight * 1.5 && banR.bottom > -innerHeight * .4; if (M.n || M.to) hikkosu(nearBan);
    const hr = haba.getBoundingClientRect(); nobiru(hr.top < innerHeight * 1.4 && hr.bottom > -innerHeight * .4); if (naga) M.re.p = ss((innerHeight * .96 - hr.top) / (innerHeight * .62));
    ['re', 'n', 'to'].forEach((k, i) => { const o = M[k]; if (!o) return; let v;
      if (!i && naga) v = hr.top < innerHeight && hr.bottom > 0; else if (banE === k) v = banR.top < innerHeight && banR.bottom > 0; else if (yoko) v = inSan && mieteru[i] > .55 && sy < sanY + san.offsetHeight; else { const r = o.host.getBoundingClientRect(); v = r.bottom > 0 && r.top < innerHeight }
      if (v && o.draw(dt, raw)) { ugoku = true; if (!o.deta) { o.deta = 1; o.cv.classList.add('on') } } });
    if (ugoku) raf = requestAnimationFrame(koma)
  }
  addEventListener('scroll', kick, { passive: true });

  /* ================= 上の帯・下の帯 ================= */
  let ly = scrollY;
  const obi = () => { const y = scrollY, end = sanY + san.offsetHeight - (yoko ? 40 : 0); if (Math.abs(y - ly) > 5) { const up = y < ly; head.classList.toggle('kakure', !up && y > H * .12); ly = y } if (y <= H * .1) head.classList.remove('kakure'); head.classList.toggle('men', y > H * .1);
    const r = tsugi.getBoundingClientRect(); soko.classList.toggle('on', y > H * .9 && r.top > innerHeight * .75) };
  addEventListener('scroll', obi, { passive: true });

  /* ================= 触る ================= */
  ji.forEach((e, i) => {
    const k = ['re', 'n', 'to'][i], at = v => { const r = e.getBoundingClientRect(); return [(v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height] };
    e.addEventListener('pointermove', v => { if (v.pointerType === 'mouse' && M[k] && M[k].mode === 'ji') { M[k].move(...at(v)); kick() } }, { passive: true });
    e.addEventListener('pointerleave', () => { if (M[k] && M[k].mode === 'ji') { M[k].move(k === 'to' ? null : .5); kick() } });
    e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse' && M[k] && M[k].mode === 'ji' && k !== 'to') { M[k].press(...at(v)); kick() } });
    e.addEventListener('pointerdown', v => { if (M[k] && M[k].mode === 'ji') { M[k].press(...at(v)); kick() } }, { passive: true })
  });
  haba.addEventListener('pointerdown', () => { if (naga) { M.re.press(); kick() } }, { passive: true });
  ban.parentNode.addEventListener('pointermove', v => { const o = M[banE]; if (o && v.pointerType === 'mouse') { const r = ban.getBoundingClientRect(); o.move((v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height); kick() } }, { passive: true });
  ban.addEventListener('pointerdown', v => { const o = M[banE]; if (o) { const r = ban.getBoundingClientRect(); o.press((v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height); kick() } }, { passive: true });

  /* ================= 店の名前を書く ================= */
  const inp = $('#mise'), bun = $('#bun'); let tm = 0, seq = 0;
  const kaku = async () => { const t = namae(), n = ++seq, o = M[banE]; const f = document.fonts; await Promise.race([f.load('40px "Dela Gothic One"', t), new Promise(r => setTimeout(r, 1800))]).catch(() => { }); await Promise.race([f.load('40px "Zen Antique"', t), new Promise(r => setTimeout(r, 1200))]).catch(() => { }); if (n !== seq || !o || M[banE] !== o) return; o.write(t); kick() };
  let henkan = false; inp.addEventListener('compositionstart', () => henkan = true); inp.addEventListener('compositionend', () => { henkan = false; uketoru() });
  const uketoru = () => { if (henkan) return; const v = [...inp.value.trim()].slice(0, 6).join(''); if (v === mise) return; mise = v; ban.dataset.ch = namae(); clearTimeout(tm); tm = setTimeout(kaku, 260); shitagaki() };
  inp.addEventListener('input', uketoru);
  $('#namae').addEventListener('submit', e => { e.preventDefault(); inp.blur() });
  $$('[name=mono]').forEach(r => r.addEventListener('change', () => { mono = r.value; tsugi.dataset.mono = mono; hikkosu(true); kaku(); kick() }));
  new IntersectionObserver((L, io) => { if (L.some(e => e.isIntersecting)) { io.disconnect(); kaku() } }, { rootMargin: '60%' }).observe(ban);

  /* ================= 相談の下書き ================= */
  const T = { fix: '【ご相談】スマホ表示の修正\nページのURL：\n困っている箇所：\nご希望の時期：', site: '【ご相談】1ページのサイト制作\nお店の名前・業種：\n載せたい内容（メニュー・営業時間など）：\nご希望の時期：', auto: '【ご相談】作業の自動化\n今している作業：\n使っているもの（スプレッドシートなど）：\nご希望の時期：', other: '【ご相談】内容を相談したい\nお店の名前・業種：\n困っていること：' };
  let kind = 'site'; const hina = k => T[k].replace('お店の名前・業種：', 'お店の名前・業種：' + (mise ? mise + '・' : '')); let moto = hina('site'); const shu = $$('.shu button');
  const shitagaki = k => { const nk = k || kind; if (bun.value === moto) bun.value = hina(nk); else if (k && k !== kind) { const L = bun.value.split('\n'), h = T[k].split('\n')[0]; if (/^【ご相談】/.test(L[0])) L[0] = h; else L.unshift(h); bun.value = L.join('\n') } moto = hina(nk); kind = nk; shu.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)) };
  shu.forEach(b => b.onclick = () => shitagaki(b.dataset.kind)); $$('.ryo [data-kind]').forEach(a => a.addEventListener('click', () => shitagaki(a.dataset.kind)));
  $('#copy').onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(bun.value); ok = true } catch { bun.focus(); bun.select(); try { ok = document.execCommand('copy') } catch { } } $('#dekita').textContent = ok ? 'コピーしました。サービスのメッセージ欄に貼ってください。' : '文を選びました。長押し、または Ctrl（⌘）＋C でコピーしてください。' };

  /* ================= 直した例：画面に入ったら一度だけ自分で直る。あとはボタンで行き来 ================= */
  const soto = $('.soto'), nao = $('#nao'); let naTe = false;
  const naosite = (on, iu) => { soto.classList.toggle('naotta', on); $('span', nao).textContent = on ? 'もう一度くずす' : '直す'; $('.kae i', soto).toggleAttribute('aria-hidden', on); $('.kae i+i', soto).toggleAttribute('aria-hidden', !on); $('#tel').setAttribute('aria-label', on ? '豆腐屋のページを開いたスマホ。文も、取り置きのボタンも、画面に収まっている' : '豆腐屋のページを開いたスマホ。文が途中で切れ、取り置きのボタンは画面の右の外にある'); if (iu) $('#naotta').textContent = on ? '直りました。取り置きのボタンが、画面の中に入りました。' : 'くずれた画面に戻しました。' };
  nao.onclick = () => { naTe = true; naosite(!soto.classList.contains('naotta'), true) };
  new IntersectionObserver((L, o) => L.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => naTe || naosite(true), 1300) } }), { threshold: .5 }).observe($('#tel'));

  /* ================= ページ内の移動 ================= */
  const maku = document.createElement('div'); maku.className = 'maku'; maku.setAttribute('aria-hidden', 'true'); maku.innerHTML = '<i></i><i></i><i></i>'; document.body.append(maku); let iku = false;
  const KU = { nobi: 1, kado: 2, potori: 3, works: 1, 'case-nobi': 1, 'case-hanabi': 3 };
  const ichi = (id, to) => { if (id === 'top') return 0; const n = KU[id]; if (n) return yoko ? sanY + TOMARU[n - 1] * H : setsu[n - 1].getBoundingClientRect().top + scrollY; return Math.round(to.getBoundingClientRect().top + scrollY - (/^case-/.test(id) ? 76 : 0)) };
  const menyu = on => { root.classList.toggle('menyu', on); const b = $('.hiraku'); b.setAttribute('aria-expanded', on); $('span', b).textContent = on ? 'とじる' : 'メニュー'; $('main').inert = on };
  $('.hiraku').onclick = () => menyu(!root.classList.contains('menyu')); addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menyu')) { menyu(false); $('.hiraku').focus() } });
  const suberu = (to, ms) => new Promise(r => { const a = scrollY, t0 = performance.now(); let stop = false; const x = () => stop = true; addEventListener('wheel', x, { once: true, passive: true }); addEventListener('touchstart', x, { once: true, passive: true }); (function f(n) { const u = cl((n - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo({ top: a + (to - a) * e, behavior: 'instant' }); if (u < 1 && !stop) requestAnimationFrame(f); else r() })(t0) });
  const tobu = async (id, to) => {
    const y = () => ichi(id, to), d = Math.abs(y() - scrollY), n = KU[id]; if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const tsuku = () => { const e = n ? $('h2', ma[n - 1]) : id === 'top' ? null : to; if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }) } };
    if (calm) { menyu(false); scrollTo({ top: y(), behavior: 'instant' }); Y = scrollY; tsuku(); return }
    if (d < H * .8 || (yoko && n && scrollY < sanY + san.offsetHeight - H * .5)) { menyu(false); await suberu(y(), cl(d / H * 620, 420, 1100)); tsuku(); return }
    iku = true; maku.classList.add('on'); const I = $$('i', maku), go = (a, b, ms) => Promise.all(I.map((e, i) => e.animate([{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }], { duration: ms, delay: i * 55, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished)); const up = y() > scrollY ? 1 : -1;
    try { await go(101 * up, 0, 340); menyu(false); scrollTo({ top: y(), behavior: 'instant' }); Y = scrollY; kick(); tsuku(); await new Promise(r => setTimeout(r, 90)); if (Math.abs(y() - scrollY) > 2) scrollTo({ top: y(), behavior: 'instant' }); await go(0, -101 * up, 440) } finally { maku.classList.remove('on'); maku.getAnimations({ subtree: true }).forEach(a => a.cancel()); iku = false }
  };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; let id = a.hash.slice(1); if (id === 'main') return; const to = document.getElementById(id); if (!to) return; e.preventDefault(); if (iku) return; if (yoko && KU[id] && a.classList.contains('osu') && ima === KU[id]) { return } tobu(id, to) });
  // キーボードで面の中のリンクへ来たら、その面を開く
  ma.forEach((e, i) => $('.miru', e).addEventListener('focus', () => { if (yoko && ima !== i + 1 && !iku) scrollTo({ top: sanY + TOMARU[i] * H, behavior: 'instant' }) }));

  /* ================= 熱い店（エイトカウント）：近づいたら画像を読み、画面の真ん中に来たら一度だけ 1→8 と数える ================= */
  const atsui = $('.atsui'); if (atsui) {
    const kz = [...atsui.querySelectorAll('.kazu i')];
    if (!calm) atsui.classList.add('matsu');
    const chikai = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { atsui.classList.add('mi'); chikai.disconnect() } }, { rootMargin: '150% 0px' }); chikai.observe(atsui);
    if (!calm) { const mannaka = new IntersectionObserver(async es => { if (!es.some(e => e.isIntersecting)) return; mannaka.disconnect(); atsui.classList.replace('matsu', 'kazoe'); for (const [i, e] of kz.entries()) { kz[i - 1]?.classList.remove('ima'); e.classList.add('ima'); if (i < 7) await new Promise(r => setTimeout(r, 260)) } atsui.classList.remove('kazoe') }, { rootMargin: '-45% 0px -45%' }); mannaka.observe(atsui) }
  }

  /* ================= はじめ ================= */
  let rw = 0, rh = 0; const naosu = () => { const w = innerWidth, h = innerHeight; if (w === rw && Math.abs(h - rh) < 1) return; if (w === rw && w < 861) { rh = h; return } /* スマホの帯の出入りでは何も変えない */ rw = w; rh = h; measure(); for (const k in M) M[k]?.size(); if (yoko) narabe(); kick() };
  addEventListener('resize', naosu); measure(); rw = innerWidth; rh = innerHeight; if (yoko) narabe(); obi();
  const KAE = { 'case-studio': 'nobi', 'case-cafe': 'works', 'case-yado': 'case-kirimachi' };   // 外した作品への古いリンクは、近い作品へ
  const h1 = location.hash.slice(1), h0 = KAE[h1] || h1, e0 = h0 && document.getElementById(h0); if (e0 || KU[h0]) { const go = () => { measure(); scrollTo({ top: ichi(h0, e0), behavior: 'instant' }); Y = scrollY; kick() }; history.scrollRestoration = 'manual'; go(); addEventListener('load', go) }
  addEventListener('load', () => { measure(); for (const k in M) M[k]?.size(); kick() });
  tateru().then(kick); window.__R = { M, get ima() { return ima }, get yoko() { return yoko } }
})();

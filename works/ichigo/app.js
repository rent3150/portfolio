// いちごの下：いちばん上のいちごが、カレンダーの15日に落ち着く。そこから下へ、順に降りていく
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = cl(t); return t * t * (3 - 2 * t) };
  const YOBI = '日月火水木金土', wait = ms => new Promise(r => setTimeout(r, ms));

  /* ================= 営業日（ここだけ直せば、ページ全体の営業日が変わる） ================= */
  const MISE = { yasumi: [1, 2], akeru: '10:00', shimeru: '18:00', maitsuki: [22], rinji: { '12-31': '年末', '01-01': '元日', '01-02': '正月', '01-03': '正月' }, tokubetsu: { '12-24': 1, '12-25': 1 } };
  const now = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { y: +p.year, m: +p.month - 1, d: +p.day, t: +p.hour + p.minute / 60 } };
  const N = now(), md = d => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hiraku = d => !MISE.rinji[md(d)] && (MISE.maitsuki.includes(d.getDate()) || !!MISE.tokubetsu[md(d)] || !MISE.yasumi.includes(d.getDay()));
  const hi = (d, tsuki) => `${tsuki ? d.getMonth() + 1 + '月' : ''}${d.getDate()}日（${YOBI[d.getDay()]}）`, day = (y, m, d) => new Date(y, m, d, 12);
  const tsugi = (d, n = 1) => { const e = day(d.getFullYear(), d.getMonth(), d.getDate() + n); while (!hiraku(e)) e.setDate(e.getDate() + 1); return e };
  const kyo = day(N.y, N.m, N.d), a = parseInt(MISE.akeru), s = parseInt(MISE.shimeru), tn = tsugi(kyo);
  $('#kyo-hi').textContent = `今日 ${hi(kyo)}`;
  $('#kyo-ima').textContent = !hiraku(kyo) ? `お休みです。次は ${hi(tn)}` : N.t < a ? `${a}時に開きます` : N.t < s ? `開いています。${s}時まで` : `閉まりました。次は ${hi(tn)}`;

  const hyo = $('#hyo tbody'), tsuki = $$('.tsuki button'); let mo = 0;
  tsuki.forEach((b, i) => b.textContent = (N.m + i) % 12 + 1 + '月');
  function koyomi() {
    const y = N.y, m = N.m + mo, f = day(y, m, 1), last = day(y, m + 1, 0).getDate(); let h = '<tr>' + '<td></td>'.repeat(f.getDay());
    for (let d = 1; d <= last; d++) {
      const D = day(y, m, d), o = hiraku(D), k = +D === +kyo, tag = MISE.rinji[md(D)] || (!o ? 'お休み' : k ? 'きょう' : (MISE.tokubetsu[md(D)] && MISE.yasumi.includes(D.getDay()) ? '開けます' : ''));
      const c = [!o && 'yasumi', k && 'kyou', d === 15 && 'd15', d === 22 && 'd22'].filter(Boolean).join(' ');
      h += `<td class="${c}">${d}${d === 22 ? '<img src="img/kire-c.webp" width="800" height="720" alt="ショートケーキの日">' : tag ? `<small>${tag}</small>` : ''}${d === 15 ? '<img src="img/ichigo.webp" width="1200" height="1200" alt="">' : ''}</td>`;
      if (D.getDay() === 6 && d < last) h += '</tr><tr>';
    }
    hyo.innerHTML = h + '<td></td>'.repeat(6 - day(y, m, last).getDay()) + '</tr>';
    const D22 = day(y, m, 22), mm = D22.getMonth(), L = [];
    L.push(MISE.yasumi.includes(D22.getDay()) ? `今月の22日は${YOBI[D22.getDay()]}曜日ですが、開けます。`.replace('今月', `${mm + 1}月`) : `${mm + 1}月の22日は${YOBI[D22.getDay()]}曜日です。`);
    if (mm === 11) L.push('大みそかから1月3日までは、お休みをいただきます。'); if (mm === 0) L.push('新年は、4日からの営業日に開けます。'.replace('4日からの営業日', hi(tsugi(day(D22.getFullYear(), 0, 3)))));
    $('#chu').textContent = L.join('');
  }
  koyomi();

  /* ================= いちごの旅：題字の上 → 15日のます目 ================= */
  const tsubu = $('#tsubu'), koy = $('.koyomi'), obi = $('.obi'), sou = $$('.sou'), head = $('#head'), fv = $('.fv');
  let A, B, Bo, bt = 0, vh = 1, vw = 1, chaku = 0, chakuT = 0, run = false, lastY = 0, raf = 0;
  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width } };
  function hakaru() {
    vh = innerHeight; vw = root.clientWidth; const m = $('.mi0'), h = m.offsetHeight, p = m.parentElement.getBoundingClientRect(); A = { x: p.left + scrollX - h / 2, y: p.top + scrollY + m.offsetTop, w: h };
    const c = $('.d15'), g = $('img', c); B = box(g); const k = koy.getBoundingClientRect(), q = c.getBoundingClientRect(); obi.style.cssText = `left:${q.left - k.left}px;width:${q.width}px;top:${q.top - k.top + q.height * .52}px;height:${k.bottom - q.top - q.height * .52 + 2}px`; kaku();
  }
  function kaku() {
    raf = 0; const y = scrollY, t0 = performance.now(); let again = false;
    if (run && A && !calm) {
      const s1 = Math.max(1, B.y + B.w / 2 - vh * .5), t = cl(y / s1), e = ss(t); let b = B;
      if (Bo) { const k = cl((t0 - bt) / 620); if (k < 1) { const q = ss(k); b = { x: mix(Bo.x, B.x, q), y: mix(Bo.y, B.y, q) - Math.sin(q * Math.PI) * 90, w: mix(Bo.w, B.w, q) }; again = true } else Bo = null }
      if (t >= 1 && !chaku) { chaku = 1; chakuT = t0 } if (t < .96) chaku = 0;
      let sx = 1, sy = 1; const u = (t0 - chakuT) / 1000; if (chaku && u < .7) { const q = Math.exp(-u * 7) * Math.cos(u * 26) * .15; sx = 1 + q; sy = 1 - q; again = true }
      const w = mix(A.w, b.w, Math.pow(e, .82)), k = w / 600, X = mix(A.x, b.x, e), Y = mix(A.y, b.y, e), ro = Math.sin(t * Math.PI) * -22;
      tsubu.style.transform = `translate(${X}px,${Y}px) translate(${w / 2}px,${w * .9}px) rotate(${ro}deg) scale(${k * sx},${k * sy}) translate(-300px,-540px)`;
      const kg = $('.kage'); kg.style.opacity = t > 0 ? cl(1 - t * 5) : ''; kg.style.animation = t > 0 ? 'none' : '';
    }
    // 層は、下から持ち上がって、すき間が閉じる
    if (!calm) for (let i = 1; i < sou.length; i++) { const e = sou[i], T = e._t ?? 0, r = e.getBoundingClientRect(), p = cl((vh * 1.02 - (r.top - T)) / (vh * .5)), v = (1 - (1 - (1 - p) ** 3)) * Math.min(150, vh * .16); if (Math.abs(v - T) > .2) { e._t = v; e.style.transform = v > .2 ? `translateY(${v}px)` : '' } }
    head.classList.toggle('fv-now', y < vh * .5); if (Math.abs(y - lastY) > 6) { head.classList.toggle('up', y > lastY && y > vh * .4 && !root.classList.contains('menyu-on')); head.classList.toggle('men', y > vh * .4); lastY = y }
    if (again) yobu();
  }
  const yobu = () => raf ||= requestAnimationFrame(kaku);
  addEventListener('scroll', () => { if (!run && scrollY > 4) hajime(); yobu() }, { passive: true });
  const hajime = () => { if (run) return; run = true; hakaru(); if (!calm) root.classList.add('run') };
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(hakaru, 80) }); new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(hakaru, 60) }).observe($('main'));
  tsuki.forEach((b, i) => b.addEventListener('click', () => { if (mo === i) return; mo = i; tsuki.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); const o = B; koyomi(); hakaru(); Bo = o; bt = performance.now(); setTimeout(() => { chakuT = performance.now(); yobu() }, 600); yobu() }));

  /* 開いたとき：の・下がならび、最後にいちごが落ちてくる */
  let ban = 0; const hiraki = async () => { const k = ++ban; run = false; root.classList.remove('on', 'run'); $('.kage').style.cssText = ''; fv.offsetHeight; root.classList.add('on'); await wait(calm ? 0 : 1320); if (k === ban) hajime() };
  Promise.race([Promise.all($$('.dai img').map(i => i.decode().catch(() => { }))), wait(3000)]).then(() => { hakaru(); if (scrollY > 40) { root.classList.add('on'); hajime() } else hiraki() });
  document.fonts?.ready.then(() => hakaru());

  /* ================= 予約：いちごを人数ぶん ================= */
  const OKISA = [{ go: 4, max: 4, R: 1.0, en: 2700, h: '4号は、二人から四人にちょうどいい大きさです。' }, { go: 5, max: 6, R: 1.25, en: 3500, h: '5号は15センチ。これも、いちごです。' }, { go: 6, max: 8, R: 1.5, en: 4600, h: '6号は、いちばん大きなサイズ。にぎやかな日に。' }];
  const nose = $('#nose'), kiri = $('#kiri'), maru = $('#maru'), im = $('#maru-img'), PU = 344.8, CX = 622.4, CY = 411.7, SE = .8134; let nin = 6;
  OKISA.forEach(o => { const i = new Image; i.loading = 'lazy'; o.src = `img/maru${o.go}.webp` });
  function noseru(kita) {
    const o = OKISA.find(x => nin <= x.max); if (!im.src.endsWith(o.src)) im.src = o.src;
    const r = nin === 2 ? o.R * .5 : o.R - .40, st = Math.PI * 2 / nin, of = Math.PI / 2 + (nin % 2 ? 0 : st / 2); while (nose.children.length < nin) { const e = new Image; e.src = `img/tsubu${nose.children.length % 4}.webp`; e.alt = ''; e.width = 360; e.height = 330; nose.append(e); if (kita) e.className = 'kita' } while (nose.children.length > nin) nose.lastChild.remove();
    let L = ''; [...nose.children].forEach((e, i) => { const an = of + i * st, x = CX + Math.cos(an) * r * PU, z = Math.sin(an) * r, y = CY + z * PU * SE; e.style.left = (x - 136) / 13 + '%'; e.style.top = (y - 175.5) / 10 + '%'; e.style.zIndex = Math.round(y); const c = an + st / 2, X = CX + Math.cos(c) * (o.R - .015) * PU, Y = CY + Math.sin(c) * (o.R - .015) * PU * SE; const d = `M${CX} ${CY}L${X.toFixed(1)} ${Y.toFixed(1)}` + (Math.sin(c) > .12 ? `l${(Math.cos(c) * 5).toFixed(1)} 9v${(118 + 18 * Math.sin(c)).toFixed(0)}` : ''); L += `<path d="${d}" stroke="#c9a994" stroke-width="5"/><path d="${d}" stroke="#fffdf8" stroke-width="2.4" transform="translate(3.4 1)"/>` });
    kiri.innerHTML = L; $('#nin').innerHTML = `<b>${nin}</b>人で`; $('#go').textContent = o.go + '号'; $('#cm').textContent = `直径${o.go * 3}センチ`; $('#en').textContent = o.en.toLocaleString() + '円'; $('#hito').textContent = o.h;
    $$('.ninzu button').forEach(b => b.disabled = nin + +b.dataset.d < 2 || nin + +b.dataset.d > 8); maru.setAttribute('aria-label', `いちごをひとつ増やす（いま${nin}つ）`);
  }
  noseru(); const kazu = n => { nin = cl(n, 2, 8); noseru(true); $('#kekka').hidden = true };
  $$('.ninzu button').forEach(b => b.addEventListener('click', () => kazu(nin + +b.dataset.d))); maru.addEventListener('click', () => kazu(nin === 8 ? 2 : nin + 1));
  const fj = $('#f-ji'), pj = $('#puri-ji'), pu = $('.puri');
  const puri = () => { const v = fj.value.trim(); let L = v ? v.split(/\s+/) : ['おたんじょうび', 'おめでとう']; if (L.length === 1 && [...v].length > 8) { const c = [...v], k = Math.ceil(c.length / 2); L = [c.slice(0, k).join(''), c.slice(k).join('')] } if (L.length > 2) L = [L[0], L.slice(1).join('')]; pj.replaceChildren(...L.flatMap((t, i) => i ? [document.createElement('br'), t] : [t])); const m = Math.max(...L.map(t => [...t].length)), w = pu.clientWidth; pj.style.setProperty('--f', Math.min(w * .80 / Math.max(m, 4), w * (L.length > 1 ? .118 : .16)) + 'px') };
  fj.addEventListener('input', puri); new ResizeObserver(puri).observe(pu); puri();
  $('#f-ro').innerHTML = Array.from({ length: 21 }, (_, i) => `<option${i === 6 ? ' selected' : ''}>${i ? i + '本' : 'なし'}</option>`).join('');
  const fh = $('#f-hi'), iso = d => `${d.getFullYear()}-${md(d)}`, hayai = tsugi(kyo, 3); fh.min = iso(hayai); fh.value = iso(hayai);
  const miru = () => { const [y, m, d] = fh.value.split('-').map(Number), D = day(y, m - 1, d), c = $('#hi-chu'); if (!fh.value) { c.textContent = '受け取る日をえらんでください。'; return null } if (D < hayai) { c.textContent = `ご予約は、3日前までにお願いします。いちばん早い日は${hi(hayai, 1)}です。`; return null } if (!hiraku(D)) { c.textContent = `${hi(D, 1)}はお休みです。${hi(tsugi(D), 1)}はいかがですか。`; return null } c.textContent = `${hi(D, 1)}にお渡しします。`; return D };
  fh.addEventListener('change', miru); $('#hi-chu').textContent = `ご予約は、3日前まで。いちばん早い日は${hi(hayai, 1)}です。`;
  $('#form').addEventListener('submit', e => { e.preventDefault(); const D = miru(), k = $('#kekka'); if (!D) { k.hidden = true; fh.focus(); return } const o = OKISA.find(x => nin <= x.max), v = fj.value.trim(); k.hidden = false; k.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'ご予約の内容' }), `${hi(D, 1)}の${$('#f-ji2').value}に、${o.go}号のいちごのケーキ（いちご${nin}つ）を${o.en.toLocaleString()}円で。プレートは「${v || 'おたんじょうび おめでとう'}」、ろうそくは${$('#f-ro').value}。`, document.createElement('br'), '見本のページなので、送信はされません。'); k.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' }) });

  /* ================= 地図の道のり ================= */
  const io = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.classList.add('mita'); io.unobserve(x.target) } }), { threshold: .35 }); io.observe($('.chizu'));

  /* ================= メニューと、ページ内の移動 ================= */
  const hb = $('.hiraku'), menyu = $('#menyu'), aku = v => { root.classList.toggle('menyu-on', v); hb.setAttribute('aria-expanded', v); hb.textContent = v ? '閉じる' : 'メニュー'; $('main').inert = v };
  hb.addEventListener('click', () => aku(!root.classList.contains('menyu-on'))); addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menyu-on')) { aku(false); hb.focus() } }); matchMedia('(min-width:981px)').addEventListener('change', e => e.matches && aku(false));
  const maku = $('#maku'); let iku = false; const IRO = { top: '#bcd8e4', eigyobi: '#fbf3e4', cake: '#bcd8e4', yoyaku: '#d8393c', mise: '#dca868', chizu: '#c5d995' };
  const ichi = id => { if (id === 'top') return 0; const e = document.getElementById(id); let y = e.getBoundingClientRect().top + scrollY; if (id === 'cake') y += parseFloat(getComputedStyle(e).paddingTop) - Math.min(110, innerHeight * .14); return Math.round(y) };
  const ugoku = (f, t, ms, e) => maku.animate([{ transform: `translateY(${f}px)` }, { transform: `translateY(${t}px)` }], { duration: ms, easing: e, fill: 'forwards' }).finished;
  async function tobu(id, naka) {
    const d = ichi(id) - scrollY, to = document.getElementById(id), fk = () => { if (id !== 'top') { to.tabIndex = -1; to.focus({ preventScroll: true }) } else document.activeElement?.blur() };
    if (location.hash !== '#' + id) history.pushState(null, '', id === 'top' ? location.pathname + location.search : '#' + id);
    if (!naka && (calm || Math.abs(d) < innerHeight * .7)) { aku(false); scrollTo({ top: ichi(id), behavior: calm ? 'instant' : 'smooth' }); fk(); return }
    if (iku) return; iku = true; const g = d > 0 ? 1 : -1, H = innerHeight + 150; maku.style.color = IRO[id] || '#fbf3e4'; maku.classList.add('on');
    try { await ugoku(g * H, 0, 380, 'cubic-bezier(.5,0,.2,1)'); menyu.style.transition = 'none'; aku(false); menyu.offsetHeight; menyu.style.transition = ''; if (id !== 'top') hajime(); scrollTo({ top: ichi(id), behavior: 'instant' }); await wait(60); scrollTo({ top: ichi(id), behavior: 'instant' }); fk(); naka?.(); await wait(60); await ugoku(0, -g * H, 460, 'cubic-bezier(.6,0,.25,1)') } finally { maku.classList.remove('on'); maku.getAnimations().forEach(x => x.cancel()); iku = false }
  }
  document.addEventListener('click', e => { const x = e.target.closest?.('a[href^="#"]'); if (!x || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const id = x.hash.slice(1); if (!document.getElementById(id)) return; e.preventDefault(); tobu(id) });

  /* 畑のいちごを摘む：さかさのいちごが上を向き、最初の題字へ落ちてくる */
  const tm = $('#tsumu'); tm.addEventListener('click', async () => {
    if (iku) return; if (calm) { tobu('top'); return } const r = $('img', tm).getBoundingClientRect(), w = r.width * 1.02, i = new Image; i.src = 'img/ichigo.webp'; i.id = 'tobi'; i.style.width = w + 'px'; document.body.append(i); const x = r.left + r.width / 2 - w / 2, y = r.top + r.height * .62 - w / 2;
    tm.style.animation = 'none'; tm.animate([{ transform: 'none' }, { transform: 'translateY(26px)' }, { transform: 'translateY(-120%)' }], { duration: 760, easing: 'ease-in', fill: 'forwards' }); i.animate([{ opacity: 0, transform: `translate(${x}px,${y}px) rotate(180deg)` }, { opacity: 0, offset: .16, transform: `translate(${x}px,${y + 26}px) rotate(180deg)` }, { opacity: 1, offset: .2, transform: `translate(${x}px,${y + 20}px) rotate(188deg)` }, { opacity: 1, offset: .62, transform: `translate(${innerWidth / 2 - w / 2}px,${innerHeight * .42 - w / 2}px) rotate(360deg)` }, { opacity: 1, transform: `translate(${innerWidth / 2 - w / 2}px,${-w * 1.3}px) rotate(360deg)` }], { duration: 1250, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' });
    await wait(720); ban++; await tobu('top', () => { run = false; root.classList.remove('on', 'run'); setTimeout(hiraki, 260) }); i.remove(); tm.getAnimations().forEach(q => q.cancel()); tm.style.animation = '';
  });
  if (location.hash && document.getElementById(location.hash.slice(1))) addEventListener('load', () => { hajime(); setTimeout(() => scrollTo({ top: ichi(location.hash.slice(1)), behavior: 'instant' }), 60) });
})();

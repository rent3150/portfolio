// のび：1本のばねが、名前 → 寝る → 起きる → 背骨 → 四つの動き → マシンのばね → 引いてもどす、と変わる
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const root = document.documentElement, cv = $('#cv'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { N, NO, BI, TEN, mix, cl, ss, TAU } = Kata;
  const kf = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u < K[i][0]) return mix(K[i - 1][1], K[i][1], ss((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K.at(-1)[1] };
  const rng = (u, a, b) => cl((u - a) / (b - a)), win = (u, a, b, f = .05) => ss((u - a) / f + .5) * ss((b - u) / f + .5);
  $$('.coil path').forEach(p => { let d = 'M0 10'; for (let i = 0; i < 6; i++) d += `c3 -12 13 -12 13 0s-7 12 -5 0`; p.setAttribute('d', d) });

  /* ================= 予約 ================= */
  const HIBI = ['月', '火', '木', '金', '土', '日'], WAKU = {
    月: [['10:00', 'マット', '和泉', 2], ['13:30', 'マシン', '和泉', 1], ['19:00', 'マシン', '三浦', 0], ['20:15', 'マット', '三浦', 3]],
    火: [['10:00', 'マシン', '高田', 3], ['14:00', 'マット', '高田', 2], ['18:30', 'マット', '三浦', 1], ['20:00', 'マシン', '三浦', 2]],
    木: [['10:00', 'マット', '和泉', 0], ['13:30', 'マシン', '和泉', 2], ['19:00', 'マット', '三浦', 2], ['20:15', 'マシン', '三浦', 1]],
    金: [['10:00', 'マシン', '高田', 1], ['14:00', 'マット', '高田', 4], ['18:30', 'マシン', '三浦', 0], ['20:00', 'マット', '三浦', 2]],
    土: [['9:00', 'マット', '和泉', 1], ['10:30', 'マシン', '和泉', 0], ['13:00', 'マシン', '和泉', 2], ['15:30', 'マット', '和泉', 3]],
    日: [['9:00', 'マシン', '高田', 2], ['10:30', 'マット', '高田', 1], ['13:00', 'マット', '高田', 4], ['15:30', 'マシン', '高田', 1]] };
  const KAN = ['満員', 'あと一人', 'あと二人', 'あと三人', '空きあり'], hyo = $('#hyo'), hibi = $('.hibi'), era = $('#eranda'); let sel = null;
  hyo.innerHTML = HIBI.map((d, i) => `<section aria-label="${d}曜" class="${i ? '' : 'on'}"><h3>${d}</h3>${WAKU[d].map(([t, k, s, n]) => `<button type="button" aria-pressed="false" ${n ? '' : 'disabled'} data-v="${d}曜　${t}　${k}　${s}先生"><b>${t}</b><span>${k}</span><small>${s}　${KAN[n]}</small></button>`).join('')}</section>`).join('');
  hibi.innerHTML = HIBI.map((d, i) => `<button type="button" aria-pressed="${!i}" aria-label="${d}曜">${d}</button>`).join('');
  const DS = $$('section', hyo), DB = $$('button', hibi); DB.forEach((b, i) => b.onclick = () => { DB.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); DS.forEach((x, k) => x.classList.toggle('on', k === i)) });
  hyo.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', hyo).forEach(x => x.setAttribute('aria-pressed', x === b)); sel = b.dataset.v; era.textContent = sel });
  { // いま以降で、いちばん早い空き
    const now = new Date(), W = '日月火水木金土', a = $('#tsugi'); let hit = null;
    for (let i = 0; i < 8 && !hit; i++) { const d = W[(now.getDay() + i) % 7], L = WAKU[d]; if (!L) continue; const s = L.find(([t, , , n]) => n && (i || +t.split(':')[0] > now.getHours() + 1)); if (s) hit = [d, s, i] }
    if (hit) { const [d, s, i] = hit; $('b', a).textContent = `${i ? i === 1 ? 'あした' : d + '曜' : 'きょう'} ${s[0]}　${s[1]}`; a.onclick = () => { DB[HIBI.indexOf(d)].click(); $(`[data-v^="${d}曜　${s[0]}"]`, hyo).click() } }
  }
  $('#uke').addEventListener('submit', e => { e.preventDefault(); era.textContent = sel ? `${sel}　／　${new FormData(e.target).get('k')}。ここまでが見本です。実際には送られません。` : '先に、上の時間割から一つ選んでください。' });
  // 地図の線路を、ばねで描く
  { let d = 'M-30 92'; for (let i = 0; i < 38; i++) d += 'c9 -34 34 -34 34 0s-15 30 -9 0'; $('#rail').setAttribute('d', d) }
  const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' }); $$('.b h2').forEach(e => io.observe(e));

  let F = null; try { F = Bane(cv) } catch (e) { console.warn(e) }
  const head = $('#head'), shita = $('.shita'), INKS = { haji: ['#5f3300', '#d50f24', '#fff'], jikan: ['#fff', '#fff', '#0d30cc'], ryo: ['#74061a', '#d50f24', '#fff'], sen: ['#2a1216', '#d50f24', '#fff'], shi: ['#2a1216', '#d50f24', '#fff'], ba: ['#04402a', '#d50f24', '#fff'] };
  let ly = scrollY; const tint = c => { if (head._c === c.join()) return; head._c = c.join(); for (const e of [head, shita]) { e.style.setProperty('--cb', c[1]); e.style.setProperty('--cc', c[2]) } head.style.color = c[0] };
  const bs = $$('.b').map(e => [e, e.className.match(/b-(\w+)/)[1]]); const main = $('main'); let glInk = ['#74061a', '#d50f24', '#fff'];
  const over = () => { let c = glInk, cover = false; if (main._c !== c) { main._c = c; main.style.color = c[0]; main.style.setProperty('--cb', c[1]) } for (const [e, n] of bs) { const r = e.getBoundingClientRect(); if (r.top < 50 && r.bottom > 50) c = INKS[n]; if (r.top <= 0 && r.bottom >= innerHeight) cover = true } tint(c); return cover };
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) > 6) { head.classList.toggle('up', y > ly && y > 160); ly = y } const j = $('#jikan').getBoundingClientRect(); shita.classList.toggle('hide', y < 40 ? false : j.top < innerHeight * .8 && j.bottom > innerHeight * .3) }, { passive: true });
  /* ================= ページ内の移動：行き先の色の面が通りすぎる間に、裏で移る ================= */
  const maku = document.createElement('div'); maku.className = 'maku'; maku.setAttribute('aria-hidden', 'true'); maku.innerHTML = '<svg><path/></svg><svg><path/></svg>'; document.body.append(maku); let iku = false;
  // スマホのメニュー：上から、ばねのふちの面がおりてくる
  const menyu = $('#menyu'), hiraku = $('.hiraku');
  const aku = on => { root.classList.toggle('menyu-on', on); hiraku.setAttribute('aria-expanded', on); hiraku.firstChild.textContent = on ? 'とじる' : 'メニュー'; main.inert = on };
  hiraku.onclick = () => aku(!root.classList.contains('menyu-on'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menyu-on')) { aku(false); hiraku.focus() } });
  matchMedia('(min-width:861px)').addEventListener('change', e => e.matches && aku(false));
  const tobu = async (to, id) => {
    const iti = () => id === 'top' ? 0 : Math.round(to.getBoundingClientRect().top + scrollY), d = iti() - scrollY, h2 = $('h2', to);
    const tuku = () => { if (id !== 'top') { to.tabIndex = -1; to.focus({ preventScroll: true }) } else document.activeElement?.blur() };
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    if (calm || Math.abs(d) < innerHeight * .7) { aku(false); scrollTo({ top: iti(), behavior: calm ? 'instant' : 'smooth' }); tuku(); return }
    iku = true; const s = d > 0 ? 1 : -1, bane = innerWidth < 760 ? 34 : 52, H = innerHeight + bane * 2, c = INKS[(to.className.match(/b-(\w+)/) || [])[1]] || glInk;
    maku.style.background = id === 'top' ? '#ff9eb3' : getComputedStyle(to).backgroundColor; maku.style.color = c[1];
    // 面のふちは、ばねの線
    const u = bane * .62; let p = `M${-u} ${bane / 2}`; for (let x = -u; x < innerWidth + u; x += u) p += `c${u * .3} ${-bane * .62} ${u * 1.5} ${-bane * .62} ${u * 1.5} 0s${-u * .75} ${bane * .56} ${-u * .5} 0`;
    $$('svg', maku).forEach(v => { v.style.height = bane + 'px'; v.firstChild.setAttribute('d', p) });
    maku.classList.add('on');
    const ugoku = (a, b, ms, e) => maku.animate([{ transform: `translateY(${a}px)` }, { transform: `translateY(${b}px)` }], { duration: ms, easing: e, fill: 'forwards' }).finished;
    try {
      await ugoku(s * H, 0, 360, 'cubic-bezier(.5,0,.2,1)');
      menyu.style.transition = 'none'; aku(false); menyu.offsetHeight; menyu.style.transition = '';
      scrollTo({ top: iti(), behavior: 'instant' }); tuku();
      if (h2 && id !== 'top') { io.unobserve(h2); const sp = $$('span', h2); sp.forEach(e => e.style.transition = 'none'); h2.classList.remove('on'); h2.offsetHeight; sp.forEach(e => e.style.transition = '') }
      await new Promise(r => setTimeout(r, 70)); setTimeout(() => h2?.classList.add('on'), 130);
      await ugoku(0, -s * H, 460, 'cubic-bezier(.6,0,.25,1)');
    } finally { maku.classList.remove('on'); maku.getAnimations().forEach(a => a.cancel()); if (id !== 'top') h2?.classList.add('on'); iku = false }
  };
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.hash.slice(1), to = document.getElementById(id) || (id === 'top' && root); if (!to) return; e.preventDefault(); if (!iku) tobu(to, id);
  });

  if (!F) { root.classList.add('nogl'); const f = () => over(); addEventListener('scroll', f, { passive: true }); f(); return }

  /* ================= 形（向きの並び） ================= */
  const S = F.S, arr = f => Float32Array.from({ length: N }, (_, i) => f((i + .5) / N));
  const FLAT = arr(() => 0), SC_NO = Float32Array.from(NO.th, v => v + TAU), SC_BI = BI.th;
  const SPINE = arr(u => Math.PI / 2 + kf([[0, .40], [.12, 0], [.27, -.40], [.47, 0], [.68, .36], [.85, 0], [1, -.42]], u));
  const BALL = arr(u => -1.2 + u * 5.6), SWAN = arr(u => u < .3 ? mix(-.30, 0, ss(u / .3)) : mix(0, 2.0, ss((u - .42) / .58)));
  const BRIDGE = arr(u => u < .80 ? mix(1.30, -1.18, ss((u - .08) / .66)) : mix(-1.18, 0, ss((u - .74) / .16))), TEASER = arr(u => mix(-.80, .98, ss((u - .38) / .24)));
  const HANG = arr(() => -Math.PI / 2), PEEL = new Float32Array(N), buf = new Float32Array(N);
  const C = { red: [.90, .045, .10], blue: [.045, .17, .78], yel: [1, .68, .02], grn: [0, .40, .22], ball: [.95, .90, .86] };
  const G = { pink: [[1, .62, .70], [.84, .30, .42], ['#74061a', '#d50f24', '#fff']], blue: [[.62, .80, 1], [.33, .53, .90], ['#0a1c74', '#0d30cc', '#fff']], yel: [[1, .89, .50], [.93, .70, .16], ['#5f3300', '#d50f24', '#fff']], grn: [[.60, .90, .74], [.28, .68, .49], ['#04402a', '#04402a', '#fff']], shiro: [[.965, .945, .933], [.76, .69, .69], ['#2a1216', '#d50f24', '#fff']] };
  const v3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const K = 2.15, RL = .33, WL = .072, nz = Float32Array.from(NO.z, v => v * K * .85), zz = new Float32Array(N + 1);
  const mk = (o, col, big, k) => ({ base: o, th: new Float32Array(N), L: o.L * k, L0: o.L * k, col, R: big ? RL : .22, r: WL, turns: big ? 58 : 4, small: !big, off: true, j: 0, jv: 0 });
  const M = mk(NO, C.red, 1, K), B1 = mk(BI, C.red, 1, K), T1 = mk(TEN, C.red, 0, 1.8), T2 = mk(TEN, C.red, 0, 1.8), N2 = mk(NO, C.red, 1, K), B2 = mk(BI, C.red, 1, K), T3 = mk(TEN, C.red, 0, 1.8), T4 = mk(TEN, C.red, 0, 1.8);
  S.springs = [M, B1, T1, T2, N2, B2, T3, T4]; M.z = zz; M.off = false; N2.z = nz;
  const head0 = { r: 0, x: 0, y: 0, z: 0, col: C.ball }, bl = [head0, ...[0, 1, 2].map(() => ({ r: 0, x: 0, y: 0, z: 0, col: C.ball }))]; S.balls = bl;

  /* ================= 画面の大きさ・場面の位置 ================= */
  let vw = 1, vh = 1, H = 1, port = false, sec = {}, cams = [], FOV = .21; S.fov = FOV;
  const fit = (cx, cy, w, h, x0, y0, x1, y1, yaw = -.14, pitch = .10) => { const t = 2 * Math.tan(FOV / 2), a = vw / H, k = vh / H; const d = Math.max(w / ((x1 - x0) * t * a), h / ((y1 - y0) * k * t)); return [yaw, pitch, d, cx, cy, (x0 + x1) / 2 - .5, .5 - (y0 + y1) / 2 * k, Math.max(w, h) * .62 + .6] };
  function measure() {
    vw = innerWidth; vh = innerHeight; const pr = document.createElement('i'); pr.style.cssText = 'position:fixed;height:100lvh;width:0'; document.body.append(pr); H = Math.max(vh, pr.offsetHeight); pr.remove(); port = vw / vh <= 1; root.style.setProperty('--ph', vh + 'px');
    const tb = $('.t-bane'), ts = $('.t-se'), ta = $('.t-atama'), ib = Math.max(...$$('.iro li').map(e => e.offsetHeight));
    $$('[data-s]').forEach(e => { let y = 0, o = e; while (o) { y += o.offsetTop; o = o.offsetParent } sec[e.dataset.s] = { y, h: e.offsetHeight - (e.dataset.s === 'bane' ? vh : 0) } });
    const P = port, c = {
      top: P ? fit(.42, 4.95, 6.4, 9.9, .04, .085, .97, Math.min(.71, ($('.t-top').offsetTop - 22) / vh)) : fit(.42, 2.42, 11.0, 5.0, .03, .115, .97, .81),
      line: P ? fit(0, 2.0, 7.4, 4, .02, .3, .98, .85, -.2) : fit(0, 2.2, 13.4, 4, .02, .2, .98, .92, -.22),
      oki: P ? fit(0, 1.9, 6.3, 4.4, .04, .38, .96, .78, -.2) : fit(0, 1.95, 6.8, 4.4, .38, .16, .97, .92, -.24),
      se: P ? fit(0, 3.05, 3.4, 6.7, .02, Math.max(.45, (ts.offsetTop + ts.offsetHeight + 8) / vh), .66, Math.min(.805, (ta.offsetTop - 6) / vh), -.26) : fit(0, 3.05, 4, 6.7, .40, .07, .78, .94, -.26),
      kata: P ? fit(0, 1.95, 6.8, 4.8, .03, .40, .97, .82, -.2) : fit(0, 1.9, 6.4, 4.6, .37, .14, .985, .93, -.24),
      bane: P ? fit(0, 3.6, 7.0, 7.2, .03, .0, .97, cl((tb.offsetTop - ib - 20) / vh, .3, .66), 0, .05) : fit(0, 3.5, 11.6, 7.0, .06, .0, .94, 1.0, 0, .05),
      hiku: P ? fit(0, 1.9, 6.6, 4, .0, .42, 1, .84, -.08) : fit(0, 1.75, 10, 4.2, .0, .36, 1, .94, -.10),
      nobi: P ? fit(.5, 5.4, 11.6, 10.6, .03, .36, .97, .86, -.1) : fit(.85, 2.5, 22.9, 5.4, .03, .36, .97, .86, -.1) };
    c.bane[7] = Math.max(c.bane[7], c.bane[2] * 2 * Math.tan(FOV / 2) * .5); // 影の範囲を、見えている床より広く
    const at = (s, u) => sec[s].y + u * (sec[s].h - vh);
    cams = [[at('top', .15), c.top], [at('top', .72), c.line], [at('oki', .05), c.oki], [at('oki', .84), c.oki], [at('se', .0), c.se], [at('se', .97), c.se], [at('kata', .02), c.kata], [at('kata', .99), c.kata], [at('bane', .05), c.bane], [at('bane', 1.6), c.bane]]; cams.hiku = c.hiku; cams.nobi = c.nobi;
  }
  const cam = y => { if (y <= cams[0][0]) return cams[0][1]; for (let i = 1; i < cams.length; i++) if (y < cams[i][0]) { const [a, p] = cams[i - 1], [b, q] = cams[i], t = ss((y - a) / (b - a)); return p.map((v, k) => mix(v, q[k], t)) } return cams.at(-1)[1] };
  const setCam = c => { [S.yaw, S.pitch, S.dist, S.tx, S.ty, S.ox, S.oy, S.span] = c; S.sy = c[4] };

  /* ================= 文字 ================= */
  const T = {}; for (const [k, q] of Object.entries({ top: '.t-top', oki: '.t-oki', kazu: '.kazu', se: '.t-se', atama: '.t-atama', k1: '.k1', k2: '.k2', k3: '.k3', k4: '.k4', bane: '.t-bane', hiku: '.t-hiku', nobi: '.t-nobi', foot: 'footer', made: '.made' })) T[k] = $(q);
  const show = (n, o) => { const e = T[n]; o = +o.toFixed(3); if (e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; const h = $('h2 span', e); if (h) h.style.transform = `scaleY(${(mix(.7, 1.62, 1 - Math.pow(1 - o, 3) * Math.cos(o * 5))).toFixed(3)})` };
  const hone = $$('.hone li'), iro = $$('.iro li'), kazu = $('#kazu'), say = $('#say'), yon = $$('.yon i'), te = $('#te');
  const pin = (e, x, y, o) => { e.style.opacity = o.toFixed(3); if (o > .01) { const q = F.project(x, y, 0); e.style.transform = `translate(${(q[0] * vw).toFixed(1)}px,${(q[1] * H).toFixed(1)}px)${e._t || ''}` } };
  iro.forEach(e => e._t = ' translate(-50%,0)'); hone.forEach(e => e._t = ' translate(0,-50%)');

  /* ================= 毎こま ================= */
  let y = 0, raf = 0, last = 0, q = 1, slow = 0, fast = 0, still = 0, t0 = 0, intro = calm ? 1 : 0, J = 0, JV = 0, sig = '', done = 0, fin = 0;
  const D = { p: 0, v: 0, grab: false, arm: 0, t: 0, reps: 0, key: false, cnt: 0, off: 0 };
  const NEED = 2, NOKORI = ['', 'あと一回。', 'あと二回。'];
  const letters = (set, a, dx, dy, e, big) => { // set=[の,び,点,点] を置く
    const [n, b, t, u] = set, el = .16 + .84 * e; const put = (o, src, x, by, k = 1) => { if (!o) return; o.off = e < .001; for (let i = 0; i < N; i++) o.th[i] = mix(0, src[i], cl(e, 0, 1.12)) + (J + o.j) * .22 * Math.sin((i / N) * 9 + 1); o.L = o.L0 * el; o.cx = x + dx; o.by = by + dy; o.col = C.red; o.R = o.small ? .22 : RL; o.r = WL; o.turns = o.small ? 4 : 58; o.hi = null };
    put(n, SC_NO, a[0], a[1]); put(b, SC_BI, a[2], a[3]); put(t, TEN.th, a[2] + 2.12, a[3] + 3.45); put(u, TEN.th, a[2] + 2.80, a[3] + 3.72) };
  const PL = () => port ? [-.25, 5.35, .0, .42] : [-2.42, .42, 2.28, .42];

  function pose() {
    const U = s => (y - sec[s].y) / (sec[s].h - vh), top = U('top'), oki = U('oki'), se = U('se'), ka = U('kata'), ba = U('bane'), ow = U('owari'); const gx = (a, b, t) => { const A = G[a], B = G[b]; S.ground = v3(A[0], B[0], t); S.shade = v3(A[1], B[1], t); glInk = t < .5 ? A[2] : B[2] };
    head0.r = 0; bl[1].r = bl[2].r = bl[3].r = 0; M.off = false; M.hi = null; M.stretch = null; for (const o of S.springs) if (o !== M) o.off = true; M.pinw = 0;
    const toy = y > sec.owari.y - vh * 1.2;
    const O = {}; for (const k in T) O[k] = 0; let ho = [0, 0, 0], ir = 0;
    if (!toy) {
      setCam(cam(y));
      /* 名前 → まっすぐ → 寝る */
      const e = calm ? 1 : intro, a = ss(rng(top, .10, .62)), b = ss(rng(top, .08, .55)), c = ss(rng(top, .55, 1)), pl = PL();
      letters([null, B1, T1, T2], pl, 26 * b * b, 1.2 * b, e); if (b > .98) B1.off = T1.off = T2.off = true;
      const pe = rng(oki, .06, .80), p = pe * .92, sit = ss(rng(oki, .80, 1.0)), n24 = Math.round(pe * 24); if (kazu._n !== n24) kazu.textContent = kazu._n = n24;
      // つぎの形へ渡していく
      const A = Math.min(2.55, p * 6), eb = cl(e, 0, 1.12); for (let i = 0; i < N; i++) { const u = (i + .5) / N, nm = mix(0, SC_NO[i], eb) + (J + (ba > -.5 ? 0 : M.j)) * .22 * Math.sin(u * 9); let t = mix(nm, 0, a); const pk = p > 0 ? cl((u - (1 - p)) / p) * A : 0; t = mix(t + pk * (a > .99 ? 1 : 0), SPINE[i], sit); buf[i] = t }
      const k1 = ss(rng(ka, -.16, -.01)), t1 = [k1, ss(rng(ka, .225, .27)), ss(rng(ka, .475, .52)), ss(rng(ka, .725, .77))], mv = [0, ss(rng(ka, .29, .42)), rng(ka, .54, .68), ss(rng(ka, .79, .92))];
      const bn = ss(rng(ba, -.42, .02));
      for (let i = 0; i < N; i++) { const u = (i + .5) / N; let t = buf[i]; if (k1) t = mix(t, BALL[i], k1); if (t1[1]) t = mix(t, mix(0, SWAN[i], mv[1]), t1[1]); if (t1[2]) { const w = ss(cl(mv[2] * 1.7 - u * .7)); t = mix(t, mix(0, BRIDGE[i], w), t1[2]) } if (t1[3]) t = mix(t, mix(0, TEASER[i], mv[3]), t1[3]); if (bn) t = mix(t, HANG[i], bn); M.th[i] = t + (sit + k1 > 0 ? J * .16 * (u - .2) : 0) }
      const L1 = 5.2, sq = se > .30 && k1 < .5 ? 1 - .10 * Math.exp(-rng(se, .40, .62) * 5) * Math.cos(rng(se, .40, .62) * 17) * rng(se, .37, .40) : 1;
      M.L = mix(mix(M.L0 * (.16 + .84 * e), 13.2, a), L1, c) * sq; M.turns = mix(58, 24, c); M.R = mix(RL, .40, c); M.r = mix(WL, .068, c); for (let i = 0; i <= N; i++) zz[i] = nz[i] * (1 - a);
      // 転がる：行って、もどる
      const roll = rng(ka, -.01, .225), RX = Math.sin(roll * TAU) * (port ? .9 : 1.7) * k1; if (k1 > 0 && t1[1] < 1) { const w = (1 - t1[1]) * k1; for (let i = 0; i < N; i++) M.th[i] -= RX / 1.38 * w }
      M.cx = mix(pl[0], 0, a) + RX * (1 - t1[1]); M.by = mix(pl[1], .47, a);
      // 色
      const s1 = ss(rng(se, -.30, -.05)), ks = [ss(rng(ka, -.12, -.02)), t1[1], t1[2], t1[3]]; let col = v3(C.red, C.blue, s1); [C.yel, C.red, C.grn, C.blue].forEach((x, i) => col = v3(col, x, ks[i])); M.col = col;
      if (ka < -.12) gx('pink', 'blue', s1); else if (ka < .1) gx('blue', 'yel', ks[0]); else if (ka < .4) gx('yel', 'pink', ks[1]); else if (ka < .6) gx('pink', 'grn', ks[2]); else if (ba < -.5) gx('grn', 'blue', ks[3]); else gx('blue', 'shiro', bn);
      // 首・胸・腰
      const seg = [[17 / 24, 1.01], [5 / 24, 17 / 24], [-.01, 5 / 24]], sg = [win(se, .06, .30, .03), win(se, .06, .30, .03), win(se, .06, .30, .03)], idx = se < .14 ? 0 : se < .22 ? 1 : 2; if (se > .05 && se < .31) { M.hi = seg[idx]; M.col2 = v3(M.col, C.red, win(se, .06, .30, .02)) } ho = sg.map((o, i) => ss(rng(se, .04 + i * .08, .07 + i * .08)) * (1 - ss(rng(ka, -.22, -.14))));
      // 頭
      F.line(M); const hv = rng(se, .30, .40); if (hv > 0) { const r = .56, d = .47 + r * .62, dr = M.dir; let hx = M.head[0] + Math.cos(dr) * d * .86, hy = M.head[1] + Math.sin(dr) * d * .86; const lift = r + .015 - hy; if (lift > 0 && bn < .5) { M.by += lift; hy += lift } const fall = 1 - hv * hv; head0.x = hx; head0.y = hy + fall * 5.5; head0.r = r }
      // 四本のばね
      if (bn > 0) {
        const sp = port ? 1.72 : 2.95, X = [-1.5, -.5, .5, 1.5].map(v => v * sp - (port ? 0 : .5)), LN = port ? [6.0, 4.9, 3.9, 3.1] : [5.6, 4.55, 3.2, 1.9], top0 = port ? 9.6 : 8.6, ln0 = port ? 2.0 : .5;
        M.cx = mix(M.cx, X[1], bn); const Lh = LN[1] + ln0 + (M.j || 0) * .5; M.L = mix(M.L, Lh, bn); M.by = mix(M.by, top0 - Lh, bn); F.line(M); head0.x = M.head[0] + Math.cos(M.dir) * .82; head0.y = mix(Math.max(.575, M.head[1] + Math.sin(M.dir) * .82), M.head[1] - .82, bn);
        [[N2, 0, C.yel, .06], [B1, 2, C.red, .12], [B2, 3, C.grn, .18]].forEach(([o, k, cc, dl], i) => { const e = ss(rng(ba, -.36 + dl, .02 + dl)), l = LN[k] + ln0 + (o.j || 0) * .5; o.off = e <= 0; o.th.set(HANG); o.L = l; o.cx = X[k]; o.by = top0 - l + (1 - e) * 9; o.col = cc; o.R = .40; o.r = [.050, .060, .072, .086][k]; o.turns = 24; o.z = null; o.hi = null; const b = bl[i + 1]; b.r = e > 0 ? .56 : 0; b.x = X[k]; b.y = o.by - .82 }); M.r = mix(M.r, .060, bn); N2.z = null; ir = ss(rng(ba, .02, .22));
        F._x = X; F._b = [bl[1].y, head0.y, bl[2].y, bl[3].y];
      }
      O.top = 1 - ss(rng(top, .06, .22)); O.top *= intro >= .6 || calm ? 1 : 0; O.oki = win(oki, -.02, .93, .10); O.kazu = win(oki, .02, .93, .10); O.se = win(se, .0, 1.0, .10); O.atama = win(se, .43, 1.0, .08);
      O.k1 = win(ka, .0, .225, .035); O.k2 = win(ka, .27, .475, .035); O.k3 = win(ka, .52, .725, .035); O.k4 = win(ka, .77, 1.02, .035); O.bane = ss(rng(ba, .02, .16));
    } else {
      /* 引いて、もどす */
      const f = ss(fin / 1.0), c0 = cams.hiku, c1 = cams.nobi; setCam(c0.map((v, i) => mix(v, c1[i], ss(rng(fin, 0, .7))))); gx('pink', 'pink', 0);
      const x0 = port ? -1.5 : -1.5, x1 = port ? 2.35 : 3.7, xl = port ? -6.5 : -9.5, X = mix(x0, x1, D.p) - .56, g = ss(rng(fin, .12, .75)), over = g < 1 ? g + Math.sin(g * Math.PI) * .06 : 1;
      F._t = [x0, x1]; const sag = (1 - D.p) * .02; for (let i = 0; i < N; i++) { const u = (i + .5) / N; M.th[i] = mix(J * .10 * Math.sin(u * Math.PI * 3) + sag * (u - .5), SC_NO[i], over) }
      M.L = mix(X - xl, M.L0, g); M.turns = mix(port ? 30 : 42, 58, g); M.R = mix(.40, RL, g); M.r = mix(.068, WL, g); for (let i = 0; i <= N; i++) zz[i] = nz[i] * g; M.col = C.red;
      const w = port ? [[-2.55, 5.75, 2.35, 5.75], [-2.55, .42, 2.35, .42]] : [[-8.1, .42, -3.35, .42], [2.35, .42, 7.1, .42]]; M.cx = mix((X + xl) / 2, w[0][0], g); M.by = mix(1.62, w[0][1], g); N2.z = nz;
      if (fin > .2) { const e = k => { const t = rng(fin, k, k + .5); return t <= 0 ? 0 : 1 - Math.exp(-5 * t) * Math.cos(t * 9) }; letters([null, B1, T1, T2], w[0], 0, 0, e(.30)); letters([N2, B2, T3, T4], w[1], 0, 0, e(.45)) }
      const fx = port ? 6.05 : 11.3; head0.r = .56; const by = 1.62; head0.x = mix(X + .56, fx, g); head0.y = mix(by + J * .05, .56, g) + Math.sin(g * Math.PI) * 2.2; D.y = by;
      O.hiku = ss(rng(ow, -.18, .0)) * (1 - ss(rng(fin, 0, .15))); O.made = O.hiku; T.made._x = mix(x0, x1, .74) + .02; O.nobi = ss(rng(fin, .75, 1)); O.foot = ss(rng(ow, .55, .9));
    }
    for (const k in O) show(k, O[k]); D.live = toy && !done; root.classList.toggle('grab', !!D.live);
    return { ho, ir };
  }

  /* ================= 遊び ================= */
  let idle = 0;
  const word = s => { if (say.textContent !== s) say.textContent = s };
  const clang = () => { J = 1.1; JV = 0; yon.forEach(e => e.classList.remove('on')); D.cnt = 0 };
  function toyStep(dt) {
    if (done) { fin = Math.min(1, fin + dt / (calm ? .3 : 2.6)); return fin < 1 }
    const held = D.grab || D.key; let mov = false;
    if (!held && (D.p !== 0 || D.v)) { D.v += (-D.p * 160 - D.v * 9) * dt; D.p += D.v * dt; if (D.p < 0) { D.p = -D.p * .25; if (Math.abs(D.v) > 2) J = Math.max(J, .9); D.v *= -.3 } if (Math.abs(D.p) < .002 && Math.abs(D.v) < .05) D.p = D.v = 0; mov = true }
    if (!held && !D.reps && !D.touched && !calm && scrollY > sec.owari.y - vh * .1) { idle += dt; if (idle > 2.2) { idle = -1.2; D.v = 1.5 } mov = true }
    if (held) { if (!D.arm && D.p > .72) { D.arm = 1; word('そのまま。四つ数えながら、もどします。') }
      if (D.arm === 1 && D.p < .69) { D.arm = 2; D.t0 = performance.now(); D.t = 0 }
      if (D.arm === 2) { D.t = (performance.now() - D.t0) / 1000; mov = true; const c = Math.min(4, Math.floor(D.t / .75) + 1); if (c !== D.cnt) { D.cnt = c; yon.forEach((e, i) => e.classList.toggle('on', i < c)) } if (D.p > .74) { D.arm = 1; D.cnt = 0; yon.forEach(e => e.classList.remove('on')) }
        if (D.p < .10) { if (D.t >= (D.key ? 1.4 : 2.25)) { D.reps++; D.arm = 0; D.cnt = 0; setTimeout(() => yon.forEach(e => e.classList.remove('on')), 500); if (D.reps >= NEED) { done = 1; D.grab = D.key = false; root.classList.remove('grabbing') } else word('いい戻しです。' + NOKORI[NEED - D.reps] + 'もう一度、右へ。') } else { D.arm = 0; word('はやい。ばねに、引っぱられました。もう一度。'); clang() } } } }
    return mov;
  }
  const letgo = () => { if (!D.grab) return; D.grab = false; root.classList.remove('grabbing'); if (D.arm) { word('はなすと、ガシャン。もどすところまでが、運動です。'); D.arm = 0; clang() } D.v = 0; kick() };
  const wpt = e => F.unproject(e.clientX / vw, e.clientY / H);
  cv.addEventListener('pointerdown', e => { const [x, yy] = wpt(e); if (D.live) { const dx = x - head0.x, dy = yy - head0.y; if (Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 1.6 : 1.15)) { D.grab = D.touched = true; D.off = dx; try { cv.setPointerCapture(e.pointerId) } catch { } root.classList.add('grabbing'); kick(); return } }
    if (y > sec.bane.y - vh * .4 && y < sec.hajimete0) { const k = F._x ? F._x.reduce((b, v, i, A) => Math.abs(v - x) < Math.abs(A[b] - x) ? i : b, 0) : -1; const o = [N2, M, B1, B2][k]; if (o) o.jv = 9; kick(); return } JV += 7; kick() });
  cv.addEventListener('pointermove', e => { if (D.grab) { const [x] = wpt(e), [a, b] = F._t; let p = (x - D.off - a) / (b - a); D.p = p > 1 ? 1 + (1 - Math.exp(-(p - 1) * 2)) * .08 : Math.max(0, p); kick() } });
  // なぞると、ふれた字だけがゆれる
  cv.addEventListener('pointermove', e => { if (calm || D.grab || e.pointerType === 'touch' || !(y < vh * .3 || done)) return; const [x, yy] = wpt(e); for (const o of S.springs) { if (o.off || performance.now() - (o._t || 0) < 420) continue; const P = F.line(o); for (let i = 0; i <= N; i += 6) if (Math.hypot(P[i * 3] - x, P[i * 3 + 1] - yy) < .5) { o.jv += 8.5; o._t = performance.now(); kick(); break } } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, letgo);
  te.addEventListener('input', () => { if (done) return; D.key = D.touched = true; D.p = te.value / 100; clearTimeout(te._t); kick() }); te.addEventListener('blur', () => { D.key = false; D.arm = 0; te.value = 0; kick() }); te.addEventListener('focus', () => word('右矢印で引いて、左矢印でゆっくりもどします。'));
  $('#mou').onclick = () => { done = 0; fin = 0; Object.assign(D, { p: 0, v: 0, arm: 0, reps: 0, cnt: 0, key: false }); te.value = 0; word('玉をつかんで、右へ引いてみてください。'); kick() };

  function frame(now) {
    raf = 0; let dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (F.lost) return;
    if (intro < 1 && !calm) { if (!t0) t0 = now; const t = (now - t0) / 1000 - .25; intro = t <= 0 ? .001 : t > 2.1 ? 1 : 1 - Math.exp(-3.4 * t) * Math.cos(t * 6.2) } const inOn = !calm && (!t0 || now - t0 < 2400); if (!inOn) intro = 1;
    const ty = scrollY, dy = ty - y; const y0 = y; if (calm || Math.abs(dy) > vh * 3) y = ty; else y += dy * (1 - Math.exp(-dt * 9)); if (Math.abs(ty - y) < .4) y = ty; const moving = y !== y0 || y !== ty;
    if (!calm) { JV += cl(dy * .004, -.5, .5) * dt * 12; JV += (-J * 170 - JV * 5.2) * dt; J += JV * dt; J = cl(J, -1.2, 1.2) } if (Math.abs(J) < .004 && Math.abs(JV) < .04) J = JV = 0; let js = J || JV;
    for (const o of S.springs) if (o.j || o.jv) { o.jv += (-o.j * 120 - o.jv * 3.4) * dt; o.j += o.jv * dt; if (Math.abs(o.j) < .004 && Math.abs(o.jv) < .04) o.j = o.jv = 0; js = 1 }
    const cover = over(); if (cover) { last = 0; if (moving) kick(); return }
    const tm = y > sec.owari.y - vh * 1.2 ? toyStep(dt) : false, busy = inOn || moving || js || tm || D.grab;
    let st = null; if (busy || still === 0 || sig) { st = pose(); }
    const px = vw * H, dpr = Math.min(devicePixelRatio || 1, 2), sc = Math.min(dpr, Math.sqrt(3.6e6 / px)) * q; F.size(Math.round(vw * sc), Math.round(H * sc));
    if (busy) still = 0; else still++; const n = F.frame(still > 1);
    if (st) { hone.forEach((e, i) => { const u = +e.dataset.u, L = lineAt(M, u); pin(e, L[0] + .62, L[1], st.ho[i]) }); if (F._t && T.made._o > .01) { const q = F.project(T.made._x, D.y || 1.62, 0); T.made.style.transform = `translate(${(q[0] * vw).toFixed(1)}px,${(q[1] * H).toFixed(1)}px)` } if (F._x) iro.forEach((e, i) => pin(e, F._x[i], F._b[i] - .74, st.ir)) }
    sig = busy ? 1 : 0; if (busy && !document.hidden) { const d = now - (frame.p || now); if (d > 0 && d < 200) { if (d > 22) { slow++; fast = 0 } else if (d < 17.8) { fast++; slow = Math.max(0, slow - .5) } if (slow > 6 && q > .5) { q *= .86; slow = 0 } if (fast > 90 && q < 1) { q = Math.min(1, q * 1.08); fast = 0 } } } frame.p = now;
    if (busy || n < 40) kick(); else { last = 0; frame.p = 0 }
  }
  const lineAt = (sp, u) => { const P = F.line(sp), i = Math.round(u * N) * 3; return [P[i], P[i + 1]] };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame) };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); F.lost = true; root.classList.add('nogl') });
  const re = () => { const p = port; measure(); sec.hajimete0 = sec.bane.y + sec.bane.h; still = 0; sig = 1; kick() }; addEventListener('resize', re); addEventListener('scroll', kick, { passive: true }); addEventListener('visibilitychange', () => { last = 0; frame.p = 0; kick() });
  measure(); y = scrollY; re(); document.fonts?.ready.then(re); addEventListener('load', re); new ResizeObserver(re).observe($('main'));
  window.Nobi = { F, S, D, get y() { return y }, get q() { return q }, get done() { return done }, get fin() { return fin }, get still() { return still }, kick };
})();

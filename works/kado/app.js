// 豆腐屋 かど：スクロールで豆腐を切り、町にして、最後は食べる
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const root = document.documentElement, cv = $('#cv'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  // [位置, 値] を並べた表から、なめらかに値を取り出す
  const kf = (K, u) => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u < K[i][0]) return mix(K[i - 1][1], K[i][1], ss((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1] };
  const win = (u, a, b, f = .04) => cl((u - a) / f + .5) * cl((b - u) / f + .5);

  // のれん（下の5枚の布）。立体が使えなくても動く
  const hem = $$('.hem i'), hs = hem.map(() => [0, 0]);

  let F = null; try { F = Tofu(cv) } catch (e) { console.warn(e) }
  if (!F) { root.classList.add('nogl'); $$('.t').forEach(e => e.style.opacity = 1); rappa(); return }
  const S = F.S, NX = F.NX, NZ = F.NZ, FONT = '"Dela Gothic One"';
  S.wet = .8; S.glyph = 1; S.fill = 0;

  /* ---- 店名の型と、地面の文字 ---- */
  let port = false, moji = 0;
  const stamp = () => F.glyph((x, w, h) => {
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    if (port) { x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.font = h * .70 + 'px ' + FONT; x.fillText('か', 0, -w * .065); x.fillText('ど', 0, w * .355) }
    else { x.font = h * .66 + 'px ' + FONT; x.fillText('かど', w * .5, h * .735) }
  });
  const paint = () => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 3072; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 3072); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    x.font = '460px ' + FONT; ['一丁', '半丁', '奴', '賽の目'].forEach((s, i) => x.fillText(s, 24, i * 512 + 432));
    // 町の道に描く文字。1マス = 51.2px、中心が (1024, 2560)
    const k = 51.2, X = v => 1024 + v * k, Z = v => 2560 + v * k; x.font = 2.15 * k + 'px ' + FONT; x.textAlign = 'center';
    [['一丁目', -7.3], ['二丁目', .75], ['三丁目', 8.1]].forEach(([s, a]) => x.fillText(s, X(a), Z(8.6)));
    for (const a of [-3.28, 4.72]) for (let i = 0; i < 5; i++)x.fillRect(X(a - .62), Z(5.35 + i * .30), 1.24 * k, .17 * k);
    c.id = 'paint'; F.words(c)
  };
  const ROW = i => [0, i * 512 / 3072, 1, (i + 1) * 512 / 3072];

  /* ---- 場面ごとの、カメラの置き場所 ---- */
  // [向き, 見下ろす角度, 距離, 画角, 見る点x,y,z, 画面でのずれx,y]
  const LAND = {
    white: [0, 1.5, 56, 7.9, 0, 4, -.1, 0, 0], top: [-.17, 1.13, 60, 9.8, .55, 4, .75, 0, 0], top2: [-.05, .92, 60, 10.5, 1.5, 3.4, 1.2, 0, 0],
    kadoA: [.60, .56, 44, 13.5, 5.6, 2.5, 2.6, .24, 0], kadoB: [.72, .42, 40, 12, 6.2, 2.4, 2.8, .30, .02],
    mizuA: [.52, .32, 62, 15.4, 1.0, 1.9, 0, .0, -.13], mizuB: [.40, .25, 62, 15.4, 1.0, 1.9, 0, .0, -.13],
    k1: [-.52, .60, 64, 16.4, 0, 1.6, 1.2, -.20, -.06], k2: [-.46, .66, 66, 17, 0, 1.6, 1.2, -.19, -.07], k3: [-.40, .74, 68, 17.4, 0, 1.4, 1.2, -.18, -.08], k4: [-.30, .84, 72, 17.6, 0, 1, 1.2, -.16, -.10],
    mA: [-.46, .62, 74, 16.6, 0, 1.2, 1.2, -.17, .01], mB: [-.64, .50, 70, 16.6, 0, 1.4, 1.2, -.17, .01],
    miA: [-.30, .34, 62, 10.5, 9.8, 1.9, 5.0, .20, -.02], miB: [-.20, .28, 60, 9.2, 9.8, 2.0, 5.0, .22, -.02],
    tabe: [-.40, .78, 70, 16.4, 0, 1.2, 0, -.17, -.03], owari: [-.52, .52, 60, 9.5, 6.6, 1.5, 3.0, -.20, -.02]
  };
  const PORT = {
    white: [1.5708, 1.5, 56, 15.4, .1, 4, 0, 0, 0], top: [1.42, 1.12, 70, 13.6, -.4, 4, -.2, 0, .035], top2: [1.25, .95, 70, 14, 1, 3.4, 0, 0, .02],
    kadoA: [.86, .48, 60, 16, 6.6, 2.3, 2.6, 0, .225], kadoB: [.98, .38, 56, 15, 6.8, 2.3, 2.9, 0, .225],
    mizuA: [1.02, .34, 86, 19, 1.0, 1.9, .2, .07, .10], mizuB: [.92, .27, 86, 19, 1.0, 1.9, .2, .07, .10],
    k1: [1.12, .62, 88, 19, 1.0, 1, 0, 0, -.10], k2: [1.08, .68, 92, 19.6, 1.0, 1, 0, 0, -.10], k3: [1.02, .76, 94, 19.6, .6, 1, 0, 0, -.10], k4: [.92, .88, 98, 19.8, .4, 1, 0, 0, -.10],
    mA: [-.30, .74, 122, 20.5, 0, .5, 1, 0, .09], mB: [-.74, .60, 112, 20.5, 0, .5, 1, 0, .11],
    miA: [.36, .40, 78, 13.8, 9.2, 1.6, 4.6, 0, .24], miB: [.28, .33, 76, 13, 9.2, 1.7, 4.6, 0, .24],
    tabe: [1.05, .80, 98, 19.4, 0, 1, 0, 0, .10], owari: [.80, .50, 78, 14.5, 6.6, 1.5, 3.0, 0, .10]
  };
  let sec = {}, keys = [], vh = 1, vw = 1, shY = 0, asaY = 0, asaB = 0;
  const top = e => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent } return y };
  function measure() {
    vh = innerHeight; vw = innerWidth; padX = parseFloat(getComputedStyle($('.k')).left) || 40; const p = vw / vh <= 1; if (p !== port || !measure.done) { port = S.port = p; if (ready) stamp(); measure.done = 1 }
    $$('.s').forEach(e => sec[e.dataset.s] = { y: top(e), h: e.offsetHeight - vh, e });
    shY = top($('#shina')); asaY = top($('#asa')); asaB = asaY + $('#asa').offsetHeight;
    const C = port ? PORT : LAND, at = (s, u) => sec[s].y + sec[s].h * u;
    keys = [['top', 0, 'top'], ['top', 1, 'top2'], ['kado', .05, 'kadoA'], ['kado', 1, 'kadoB'], ['mizu', .02, 'mizuA'], ['mizu', 1, 'mizuB'], ['kiru', .0, 'k1'], ['kiru', .34, 'k2'], ['kiru', .64, 'k3'], ['kiru', 1, 'k4'], ['machi', .10, 'mA'], ['machi', .50, 'mB'], ['machi', .66, 'miA'], ['machi', 1, 'miB'], ['taberu', -.5, 'tabe'], ['taberu', 1, 'tabe']].map(([s, u, c]) => [at(s, u), C[c]]);
    // 横に細い画面では、すこし引く
    { const b = $('.t-top b'), q = b.closest('.pin').getBoundingClientRect(); moji = b.getBoundingClientRect().top - q.top }
    fit = port ? Math.max(1, .5 / (vw / vh)) : Math.max(1, 1.52 / (vw / vh)); wide = port ? 1 : cl((vw / vh) / 1.6, .75, 1.35)
  }
  let fit = 1, wide = 1, ready = false, padX = 40;
  const camAt = y => { const K = keys; if (y <= K[0][0]) return K[0][1].slice(); for (let i = 1; i < K.length; i++) if (y < K[i][0]) { const t = ss((y - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[i - 1][1].map((v, j) => mix(v, K[i][1][j], t)) } return K[K.length - 1][1].slice() };

  /* ---- 切る順番 ---- */
  // [いつ, 向き(0=たて 1=よこ), 何番目]
  const CUT = [[.17, 0, 3], [.415, 1, 1], [.465, 0, 1], [.515, 0, 5], [.715, 1, 0], [.745, 1, 2], [.775, 0, 0], [.80, 0, 2], [.825, 0, 4], [.85, 0, 6]];
  const gapAt = (z, i, u, m) => {
    const c = CUT.find(c => c[1] === z && c[2] === i), a = ss((u - c[0]) / .045); if (a <= 0) return 0;
    const big = z ? i === 1 : i === 3, mid = !z && (i === 1 || i === 5);
    let g = big ? kf(z ? [[.42, 1.5], [.66, 1.5], [.74, .95]] : [[.2, 2.6], [.38, 2.6], [.46, 1.5], [.66, 1.5], [.78, .95]], u) : mid ? kf([[.5, 1.5], [.66, 1.5], [.78, .95]], u) : .95;
    const town = z ? [.55, 1.15, .55][i] : [.5, .5, 1.6, .5, 1.6, .5, .5][i];   // 町の道はば。太い道が2本
    return a * mix(g, town, m)
  };
  const HT = [2.3, 3.4, 1.7, 4.4, 2.0, 1.6, 3.6, 2.4, 1.6, 2.6, 4.9, 2.0, 3.2, 2.4, 5.4, 1.8, 3.0, 1.7, 2.2, 1.5, 4.0, 1.7, 2.1, 3.1, 1.8, 2.4, 1.5, 2.9, 1.7, 2.5, 1.6, 3.6];

  /* ---- ふるえ（ばね） ---- */
  const J = Array.from({ length: NX * NZ }, () => [0, 0, 0, 0]);
  const kick = (x, z, r = 0) => J.forEach(j => { j[1] += x + (Math.random() - .5) * r; j[3] += z + (Math.random() - .5) * r });
  const spring = (j, dt, k = 190, c = 5.2) => { for (let a = 0; a < 4; a += 2) { j[a + 1] += (-k * j[a] - c * j[a + 1]) * dt; j[a] = cl(j[a] + j[a + 1] * dt, -.7, .7) } };

  /* ---- 食べる ---- */
  const FINAL = [[-6.4, 1.9, -1.2, 4.4], [-1.4, 1.9, -1.6, 4.3], [3.3, 2.1, -2.6, 3.9], [-3.4, 1.9, 3.0, 4.2], [1.4, 2.0, 3.4, 3.8], [7.6, 2.2, -3.0, 3.6]];
  let bites = [], done = 0, shake = 0; const say = $('#say'), NEED = 6;
  function bite(x, z) {
    if (done) return; if (Math.hypot(x - 8, z - 4) < 4.1) { say.textContent = '角は、さいごに。'; kick(3, -2); return }
    if (bites.length && bites.some(b => Math.hypot(b.x - x, b.z - z) < 1.1)) { say.textContent = 'そこは、もう食べました。'; return }
    bites.push({ x, z, y: 3.7, r: 2.35 + Math.random() * .4, t: 0 }); kick((Math.random() - .5) * 7, (Math.random() - .5) * 7, 1); tick();
    const n = NEED - bites.length; say.textContent = n > 0 ? ['', 'あと、ひと口。', 'あと、ふた口。', 'あと、三口。', 'あと、四口。', 'つぎは、どこを。'][n] : 'ぜんぶ、いただきます。';
    if (n <= 0) { done = 1; setTimeout(() => { FINAL.forEach((f, i) => setTimeout(() => { bites.push({ x: f[0], y: f[1], z: f[2], r: f[3], t: 0, end: 1 }); kick((Math.random() - .5) * 5, (Math.random() - .5) * 5); tick(); if (i === FINAL.length - 1) setTimeout(() => done = 2, 700) }, calm ? 0 : i * 240)) }, calm ? 0 : 700) }
  }
  $('#again').onclick = () => { bites = []; done = 0; say.textContent = '豆腐を、押してください。'; tick(); kick(4, 3) };
  $('#spoon').onclick = () => { const T = [[-5.5, 1.5], [-5, -2.4], [-1.5, 1.8], [-.5, -2], [3, 1], [3.5, -2.8]]; const f = T.find(p => !bites.some(b => Math.hypot(b.x - p[0], b.z - p[1]) < 1.1)); if (f) bite(...f) };
  $('#spoon').style.pointerEvents = 'auto';

  /* ---- 指・マウス ---- */
  const ptr = { x: 0, y: 0, on: 0, d: 0, px: 0, pz: 0, depth: 0 }; let eat = false;
  const local = (e, h) => { const [x, z] = F.pick(e.clientX / vw, e.clientY / S.vh, h); return [x, z] };
  const inside = (x, z) => { const a = 8.1 + S.gx.reduce((p, c) => p + c, 0) / 2, b = 4.1 + S.gz.reduce((p, c) => p + c, 0) / 2; return Math.abs(x) < a && Math.abs(z) < b };
  addEventListener('pointermove', e => { if (!ready || !live) return; const [x, z] = local(e, S.h[0]); const was = ptr.on; ptr.on = inside(x, z) && e.target === cv ? 1 : 0; if (e.pointerType === 'mouse' && ptr.on && was) { const dx = cl(x - ptr.px, -1, 1), dz = cl(z - ptr.pz, -1, 1); kick(dx * 1.5, dz * 1.5) } ptr.px = x; ptr.pz = z; if (e.pointerType !== 'mouse') ptr.on = 0; tick() }, { passive: true });
  let dn = null;
  addEventListener('pointerdown', e => { if (!ready || !live || e.target !== cv) return; const [x, z] = local(e, S.h[0]); dn = [e.clientX, e.clientY, scrollY]; if (inside(x, z)) { ptr.px = x; ptr.pz = z; ptr.d = 1; tick() } }, { passive: true });
  addEventListener('pointerup', e => { ptr.d = 0; if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 12 && Math.abs(scrollY - dn[2]) < 6) { const [x, z] = local(e, S.h[0]); if (inside(x, z)) { if (eat) bite(cl(x, -7.6, 7.6), cl(z, -3.6, 3.6)); else kick((Math.random() - .5) * 6, 5) } } dn = null; tick() }, { passive: true });
  addEventListener('pointercancel', () => { ptr.d = 0; dn = null });

  /* ---- 文字の出入り ---- */
  const T = {}; $$('.t,.line,footer,.hint').forEach(e => T[(e.className.match(/t-\w+|k\d|line|hint/) || ['foot'])[0]] = e);
  const show = (n, o, dy = 26) => { const e = T[n]; if (!e || e._o === (o = +o.toFixed(3))) return; e._o = o; e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; if (n !== 'line') e.style.transform = `translateY(${((1 - o) * dy).toFixed(1)}px)` };

  /* ---- 毎コマ ---- */
  let raf = 0, last = 0, y = 0, vy = 0, t0 = 0, intro = 0, live = true, q = 1, slow = 0, fast = 0, lastCut = 0, idle = 0; const pct = $('#pct');
  const P = s => cl((y - sec[s].y) / Math.max(1, sec[s].h)), raw = s => (y - sec[s].y) / Math.max(1, sec[s].h);
  function frame(now) {
    raf = 0; const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; if (!ready) return;
    const ty = scrollY, py = y; y += (ty - y) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(ty - y) < .3) y = ty; vy = (y - py) / dt;
    if (!t0) { t0 = now; if (calm || ty > vh * .3) t0 = now - 9e3 } intro = (now - t0) / 1000;
    live = y < shY + 2 || y + vh > asaB - Math.max(560, vw * .55);
    let busy = Math.abs(ty - y) > .3 || intro < 3.4;

    // のれんのゆれ
    if (y + vh > asaY && y < asaB + vh) hem.forEach((e, i) => { const h = hs[i]; h[1] += (-60 * h[0] - 3.2 * h[1] + cl(vy / 90, -34, 34) + Math.sin(now / 900 + i * 1.3) * 1.2) * dt; h[0] += h[1] * dt; if (!calm) { e.style.transform = `rotateX(${(h[0] * -16).toFixed(2)}deg) skewX(${(Math.sin(now / 1100 + i * .9) * .8 + h[0] * (i - 2) * .7).toFixed(2)}deg)`; busy = true } });

    if (live) {
      const kiru = raw('kiru'), u = cl(kiru), mch = P('machi'), town = ss((raw('machi') + .12) / .34), end = y > shY;
      /* カメラ */
      let c = camAt(y); if (!end && intro < 3.2) { const C = port ? PORT : LAND, k = ss((intro - 1.15) / 1.9); c = C.white.map((v, i) => mix(v, c[i], k)); }
      let fz = fit; if (end && done === 2) { const C = port ? PORT : LAND; shake += (1 - shake) * (1 - Math.exp(-dt * 2.4)); if (shake < .998) busy = true } else shake *= .9;
      if (end) { const C = port ? PORT : LAND; c = C.tabe.map((v, i) => mix(v, C.owari[i], ss(shake))) }
      const intr = !end && intro < 3.2 ? ss((intro - 1.15) / 1.9) : 1; fz = mix(1, fit, intr);
      [S.yaw, S.pitch, S.dist, S.fov, S.tx, S.ty, S.tz, S.ox, S.oy] = c; S.dist *= fz * (port || end ? 1 : mix(1, cl(1.62 / (vw / vh), .80, 1), 1 - ss((y - sec.top.y) / sec.top.h))); S.ox *= S.ox > 0 && !port ? Math.max(1.06, wide) : wide;
      // 縦に短い画面（iPhone の Safari など）で「ど」の下が説明の文に重なる分だけ、絵を上げる
      if (port && !end) { const H = cv.clientHeight; S.oy -= cl(.5 + .374 / fit + (14 - moji) / H, 0, .09) * ss((intro - 1.15) / 1.9) * (1 - ss((y - sec.top.y) / sec.top.h)) }
      const heroY = !end && y < sec.kado.y ? 1 : 0;

      /* 水 */
      const m = raw('mizu'), wat = m > -.25 && kiru < .06 ? ss((m + .12) / .62) * (1 - ss((m - .98) / .16)) : 0; S.water = wat * 4 * .885; if (S.water > .01 && !calm) { S.time = now / 1000 % 1000; busy = true }
      if (pct._v !== (pct._v = (wat * 88.5).toFixed(1))) pct.textContent = pct._v;

      /* 切る */
      const uu = end ? 0 : u, mm = end ? 0 : town; for (let i = 0; i < NX - 1; i++)S.gx[i] = gapAt(0, i, uu, mm); for (let i = 0; i < NZ - 1; i++)S.gz[i] = gapAt(1, i, uu, mm);
      const sai = ss((uu - .79) / .10); for (let i = 0; i < NX * NZ; i++) { const d = ((i * 7) % 11) / 11 * .28; const g = ss((mm - d) / .72); S.h[i] = mix(mix(4, 2, sai), HT[i], g) }
      F.table();
      let kn = CUT.map(e => [Math.abs(uu - e[0]), e]).sort((a, b) => a[0] - b[0])[0][1]; const ku = uu - kn[0], show1 = !end && kiru > -.12 && uu < .90;
      if (show1) { const pos = F.cutAt(kn[1], kn[2]); const quick = kn[0] > .7; const up = quick ? 5.2 : 8.5; let ky = ku < 0 ? up * ss(-ku / (quick ? .013 : .055)) : up * ss((ku - .004) / (quick ? .013 : .05)); if (kiru < 0) ky += -kiru * 120; if (uu > .86) ky += (uu - .86) * 500; if (kn[0] === .17 && ku > .05) ky += ss((ku - .05) / .05) * 12; if (kn[0] === .415 && ku < -.06) ky += ss((-ku - .06) / .06) * 12; if (kn[0] === .515 && ku > .035) ky += ss((ku - .035) / .04) * 12; if (kn[0] === .715 && ku < -.035) ky += ss((-ku - .035) / .05) * 12; S.knife = [pos, .02 + ky, kn[1], ky < 16 ? 1 : 0] } else S.knife[3] = 0;
      const nc = CUT.filter(e => uu > e[0]).length; if (nc !== lastCut) { const e = CUT[Math.max(nc, lastCut) - 1]; if (e) e[1] ? kick(0, 0, 13) : kick(0, 0, 13); lastCut = nc }

      /* 町 */
      S.negi = end ? 0 : ss((mm - .35) / .1) > 0 ? .72 : 0; S.negiY = (1 - ss((mm - .35) / .5)) * 9; S.noren = end ? 0 : ss((mch - .30) / .12);

      /* 地面の文字 */
      S.decal = null; const Wa = port ? 11 : 15.5; if (!end && kiru > -.1 && mm < .02) { const w = [[-.05, .16], [.20, .39], [.545, .70], [.875, 1.2]]; w.forEach(([a, b], i) => { const W4 = port && i === 3 ? Wa * .79 : Wa, o = win(kiru, a, b, .03); if (o > 0) { const a0 = c[0], g = F.pick(padX / vw - .006, port ? .93 : .955, 0), lx = W4, lz = -W4 / 4; S.decal = { x: g[0] + Math.cos(a0) * lx + Math.sin(a0) * lz, z: g[1] - Math.sin(a0) * lx + Math.cos(a0) * lz, w: W4, a: a0, r: ROW(i), o } } }) }
      if (!end && mm > .25) S.decal = { x: 0, z: 0, w: 20, a: 0, r: [0, 2048 / 3072, 1, 1], o: ss((mm - .3) / .3) };
      { const wx = ss((m + .3) / .3) * (1 - ss((kiru + .1) / .2)) * (port ? 0 : 1); S.win = [mix(-7.6, 1.5, wx), mix(-7.0, -13.5, wx), 4.6, 4.4] }
      S.ground = end ? [.62, .026, .008] : [.155, .52, .76]; S.wet = end ? mix(.45, .12, shake) : .8;

      /* 醤油 */
      S.fill = end || y > vh * .4 ? 1 : calm ? 1 : ss((intro - .25) / 1.7) * 1.02;

      /* ふるえ */
      if (!calm) { const s = cl(vy / 2600, -1, 1); if (Math.abs(s) > .02 && !end) J.forEach(j => { j[3] += s * 26 * dt; j[1] += s * 7 * dt }) }
      const st = 3; let e = 0; for (let i = 0; i < J.length; i++) { if (!calm) for (let k = 0; k < st; k++)spring(J[i], dt / st); else J[i].fill(0); S.sx[i] = J[i][0]; S.sz[i] = J[i][2]; e = Math.max(e, Math.abs(J[i][0]) + Math.abs(J[i][2]) + (Math.abs(J[i][1]) + Math.abs(J[i][3])) * .05) }
      if (e < .006) J.forEach(j => j.fill(0)); else busy = true;
      if (e < .006) { S.sx.fill(0); S.sz.fill(0) }

      /* 指のへこみ */
      const whole = uu < .16, td = whole && !calm ? (ptr.d ? .95 : ptr.on ? .34 : 0) : 0; ptr.depth += (td - ptr.depth) * (1 - Math.exp(-dt * (ptr.d ? 22 : 9))); if (Math.abs(td - ptr.depth) > .003) busy = true; else ptr.depth = td;
      if (ptr.depth > .003) { S.poke[0] += (ptr.px - S.poke[0]) * (1 - Math.exp(-dt * 16)); S.poke[1] += (ptr.pz - S.poke[1]) * (1 - Math.exp(-dt * 16)); if (Math.abs(ptr.px - S.poke[0]) + Math.abs(ptr.pz - S.poke[1]) > .01) busy = true } else { S.poke[0] = ptr.px; S.poke[1] = ptr.pz } S.poke[2] = ptr.depth; S.poke[3] = ptr.d ? 2.2 : 3.4;

      /* 食べる */
      eat = end && y + vh > asaB + vh * .55; root.classList.toggle('eat', eat);
      if (end) { S.bites = bites.map(b => { if (b.t < 1) { b.t = calm ? 1 : Math.min(1, b.t + dt / .26); busy = true } const k = 1 - Math.pow(1 - b.t, 3); return [b.x, b.y + (1 - k) * 2, b.z, b.r * k] }).slice(-12); const ke = bites.filter(b => b.end).reduce((a, b) => a + b.t, 0) / FINAL.length; S.keep = ke > 0 ? mix(20, 6.1, ke) : 99 } else { S.bites = []; S.keep = 99 }

      /* 文字 */
      const tk = raw('kado'), mr = raw('machi');
      show('t-top', heroY * cl((intro - 1.9) / .7) * (1 - ss((raw('top') - .25) / .5))); show('hint', heroY * cl((intro - 2.6) / .7) * (1 - ss(raw('top') / .4)));
      show('t-kado', win(tk, -.02, .90, .22)); show('t-mizu', win(m, .06, .93, .14)); show('line', win(m, .10, .95, .10));
      show('k1', win(kiru, -.03, .155, .035)); show('k2', win(kiru, .205, .385, .035)); show('k3', win(kiru, .55, .69, .035)); show('k4', win(kiru, .88, 1.04, .035));
      show('t-machi', win(mr, .13, .50, .07)); show('t-mise', win(mr, .66, 1.16, .07));
      show('t-tabe', end && done < 2 ? cl((y - sec.taberu.y + vh * .2) / (vh * .18)) : 0); show('t-owari', end && done === 2 ? ss((shake - .45) / .4) : 0); show('foot', end ? cl((raw('taberu') - .75) / .2) * (done === 2 || done === 0 ? 1 : 0) : 0); T['t-owari'].style.pointerEvents = 'none'; $('#again').disabled = done !== 2;
      if (wat > 0) { S.vh = S.vh || vh; const a = F.project(port ? [8.1, S.water, 4.1] : [8.1, S.water, 4.1]); T.line.style.transform = `translate(${(a[0] * vw).toFixed(1)}px,${(a[1] * S.vh).toFixed(1)}px)` }

      /* 描く。動く間は軽く、止まったら細かく */
      const dpr = Math.min(devicePixelRatio || 1, 2.5), H = cv.clientHeight; S.vh = H; const px = vw * H;
      idle = busy ? 0 : idle + 1; const heavy = S.bites.length > 3 ? .72 : 1;
      let s = idle > 2 ? Math.min(dpr, Math.sqrt(3.0e6 / px)) : Math.min(dpr, q * heavy, Math.sqrt(2.0e6 / px)); if (S.fixed) s = S.fixed; F.size(vw * s, H * s); const drew = F.frame(now); if (!busy && !drew) { sleep = 1 } else sleep = 0;
      if (busy && !S.fixed) { const d = now - (frame.p || now); if (d > 0 && d < 200) { if (d > 21) { slow++; fast = 0 } else if (d < 17.6) { fast++; slow = Math.max(0, slow - .5) } if (slow > 5 && q > .42) { q *= .86; slow = 0 } if (fast > 70 && q < 1.35) { q *= 1.08; fast = 0 } } } frame.p = now
    } else sleep = !busy;
    if (!sleep) tick()
  }
  let sleep = 0; const tick = () => { if (!raf) { if (sleep) last = performance.now(), frame.p = 0; sleep = 0; raf = requestAnimationFrame(frame) } };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', () => { measure(); tick() }); new ResizeObserver(() => { measure(); tick() }).observe(document.body);
  addEventListener('visibilitychange', () => { frame.p = 0; tick() });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('nogl') });

  root.classList.add('gl');
  Promise.race([document.fonts.load('100px ' + FONT, 'かど一丁半奴賽の目二三'), new Promise(r => setTimeout(r, 3500))]).catch(() => { }).then(() => { ready = true; measure.done = 0; measure(); paint(); y = scrollY; tick() });
  rappa(); window.Kado = { F, S, get y() { return y }, get q() { return q }, get bites() { return bites }, get done() { return done }, tick };

  /* ---- ラッパの音（その場で作る） ---- */
  function rappa() {
    const b = $('#rappa'); let ac; b.onclick = () => {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .04, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), lf = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sawtooth'; o2.type = 'square'; f.type = 'bandpass'; f.Q.value = 1.1; f2.type = 'lowpass'; f2.frequency.value = 3600; lf.frequency.value = 5.6; lg.gain.value = 5; lf.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
      // トー（低）→ フー（高）
      for (const [w, d] of [[o, 1], [o2, 1.003]]) { w.frequency.setValueAtTime(452 * d, t); w.frequency.linearRampToValueAtTime(466 * d, t + .07); w.frequency.setValueAtTime(466 * d, t + .62); w.frequency.linearRampToValueAtTime(524 * d, t + .70); w.frequency.setValueAtTime(524 * d, t + 1.5); w.frequency.linearRampToValueAtTime(498 * d, t + 1.85) }
      f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500, t + .12); f.frequency.setValueAtTime(1100, t + .62); f.frequency.linearRampToValueAtTime(1700, t + .8);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .05); g.gain.setValueAtTime(.15, t + .56); g.gain.linearRampToValueAtTime(.05, t + .65); g.gain.linearRampToValueAtTime(.17, t + .74); g.gain.setValueAtTime(.16, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 1.9);
      o.connect(f); o2.connect(f); f.connect(f2); f2.connect(g); g.connect(ac.destination);[o, o2, lf].forEach(n => { n.start(t); n.stop(t + 2) }); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 1900); if (F) hs.forEach((h, i) => h[1] += 5 + i)
    }
  }
})();

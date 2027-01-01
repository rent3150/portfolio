/* くぐる — 部屋の移り変わりと、物の置き場所。どの部屋にいるかは、ページのスクロールの位置で決まる */
(() => {
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = x => (x = cl(x), x * x * (3 - 2 * x));
  const bez = (x1, y1, x2, y2) => x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 8; i++) { const u = 1 - t, f = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t - x, d = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); t -= f / (d || 1e-3) } const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t };
  const R = [
    { k: 'rento', na: 'れんと', dye: '#1d35c4', ink: '#eceffa', c: '#ffffff', bk: .26 },
    { k: 'nobi', na: 'のび', dye: '#ff6f88', ink: '#e8234f', floor: '#ff7a92', c: '#4d0a1c', bk: .07, key: [1.02, .96, .92], amb: [.80, .66, .68] },
    { k: 'kado', na: 'かど', dye: '#55bbe3', ink: '#2389bb', floor: '#66c6ea', c: '#06283a', bk: .20, amb: [.56, .58, .62] },
    { k: 'potori', na: 'ぽとり', dye: '#1b1511', ink: '#604731', floor: '#15100d', c: '#f5cf98', bk: .16, key: [.42, .38, .34], amb: [.20, .20, .24] },
    { k: 'mikomi', na: '見込', dye: '#ebe6db', ink: '#c9bda6', floor: '#e6e0d4', c: '#2a2823', bk: .12 },
    { k: 'eight', na: 'エイトカウント', dye: '#d9341b', ink: '#98160a', floor: '#d63a22', c: '#ffffff', bk: .22 },
    { k: 'kiri', na: '霧待', dye: '#bcc6c3', ink: '#1d2a27', floor: '#d0d8d5', c: '#ffffff', h: '#27322f' },
    { k: 'mise', na: '', dye: '#1d35c4', ink: '#eceffa', c: '#ffffff', bk: .26 }, { k: 'oku', na: '', dye: '#ebe6db', ink: '#c9bda6', floor: '#e6e0d4', c: '#2a2823' }], SAIGO = 6, MISE = 7;
  // 物の置き場所： x, y, 奥行き, 大きさ（れんとの部屋の5つ／自分の部屋で1つ）。t はスマホ
  const OKI = {
    eight: { m: [-.86, .86, 4.35, .62], s: [-.23, .60, 4.0, .74], mt: [-.45, 1.04, 4.35, .39], st: [.02, 1.08, 4.0, .38], p: [.85, 1.02, 4.25, .43], pt: [0, 1.32, 4.25, .24], tsuru: 1 },
    nobi: { m: [-1.60, -.24, 3.95, .50], s: [0, -.02, 4.05, .98], mt: [-.40, -.36, 3.95, .40], st: [0, -.50, 4.0, .46], p: [0, -.60, 4.1, .54], pt: [0, -.72, 4.1, .34] },
    kado: { m: [.16, -.56, 3.75, .66], s: [0, -.46, 3.9, .92], mt: [.17, -.66, 3.75, .36], st: [0, -.64, 3.95, .46], p: [0, -.74, 4.1, .56], pt: [0, -.80, 4.1, .32] },
    potori: { m: [.74, .76, 4.45, .60], s: [0, .30, 4.0, 1.0], mt: [.14, .92, 4.45, .50], st: [0, .34, 4.0, .84], p: [0, .74, 4.1, .74], pt: [0, 1.06, 4.1, .42], tsuru: 1 },
    mikomi: { m: [1.60, -.16, 4.05, .54], s: [0, .02, 4.05, .70], mt: [.46, .06, 4.05, .37], st: [.02, -.70, 3.95, .36], p: [0, -.70, 4.1, .46], pt: [0, -.80, 4.1, .30] }
  };
  const WK = ['eight', 'mikomi', 'nobi', 'kado', 'potori'];

  /* ---- 四隅の文字 ---- */
  const mihon = $('#mihon'), pin = $('#pin'), pin2 = $('#pin2'), works = $('#works'), li = Object.fromEntries($$('#fuda li').map(e => [e.dataset.k, e]));
  R.slice(0, MISE).forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--s', r.dye); b.setAttribute('aria-label', r.na); b.innerHTML = `<u></u><span aria-hidden="true">${r.na}</span>`; b.onclick = () => toRoom(i); mihon.append(b); r.b = b });
  const yo = { on: 0, v: 0, te: 0 }; // 布にページが染まっているか
  let cur = -1;
  const show = i => { if (i === cur) return; cur = i; const r = R[i]; if (i && i < SAIGO && junbi) N.peji(r.k); root.style.setProperty('--c', r.c); root.style.setProperty('--h', r.h || r.dye); $('meta[name=theme-color]').content = r.dye; pin.classList.toggle('soto2', i === SAIGO); if (i < MISE) R.slice(0, MISE).forEach((q, j) => { q.b.classList.toggle('on', j === i); q.b.toggleAttribute('aria-current', j === i); li[q.k].classList.toggle('on', j === i); li[q.k].inert = j !== i }) };

  let N = null; const cv = $('#heya');
  const sei = e => { if (e) console.warn(e); root.classList.remove('gl'); root.classList.add('sei'); $$('#fuda li').forEach(e => e.inert = false); root.style.setProperty('--c', '#fff') };
  try { N = Heya(cv, R) } catch (e) { return sei(e) } if (!N) return sei();
  const S = N.S, A = Sakuhin(N), wrap = N.wrap; let q = 1, vw = 1, vh = 1;
  const size = () => { const h = cv.parentNode; vw = h.clientWidth || innerWidth; vh = h.clientHeight || innerHeight; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.0e6 / (vw * vh))) * q; const t = N.tate; N.size(Math.round(vw * d), Math.round(vh * d)); if (t !== N.tate && junbi) { R.slice(0, SAIGO).forEach((r, i) => { N.ji(r.k); if (i) N.peji(r.k) }); N.yama().catch(console.warn); kiri(); mise.now = '' } };

  /* ---- 部屋から部屋へ ---- */
  const E = bez(.50, .10, .20, 1), nav = { a: 0, b: 0, t: 1, d: 1.6 }; let P = 0, T = 0, t0 = null, junbi = 0, basho = 0; // basho　0：上の部屋、1：最後ののれん
  const pos = u => nav.b - (nav.b - nav.a) * (nav.c === null ? 1 - E(u) : Math.pow(1 - u, 3) * (1 + nav.c * u));
  function go(b) { // 進んでいる途中で行き先が変わったら、その速さのまま曲げる
    if (b === nav.b || !root.classList.contains('hajime')) return; const p = S.P, w = b - p, n = Math.abs(w), mid = nav.t < 1 && !calm;
    let d = 2 + Math.max(0, n - 1) * .45, c = null; if (mid) { d = 1.35 + n * .5; if (S.speed * w > 0) d = Math.min(d, 3.8 * w / S.speed); c = Math.max(-.8, 3 - S.speed * d / w) }
    const from = nav.b; Object.assign(nav, { a: p, b, t: 0, d, c, g: 0 }); const v = S.pg[b] || 0; yo.v = v; yo.on = v > .5 ? 1 : 0; yo.te = yo.on; root.classList.toggle('peji', !!yo.on); for (const i of [b, b - 1]) if (Math.abs(i - p) > .9 && i < SAIGO) N.shiwa(i);
    li[R[from].k]?.classList.remove('on'); cur = -2; if (calm) { cv.style.transition = 'opacity .18s'; cv.style.opacity = 0; setTimeout(() => { nav.t = 1; S.P = S.Q = nav.b; S.pg = {}; show(nav.b); ima(); cv.style.opacity = 1 }, 200) }
  }
  const tomeru = b => { Object.assign(nav, { a: b, b, t: 1, m: 0 }); S.P = S.Q = b; S.speed = 0; S.pg = {}; yo.on = yo.v = yo.te = 0; root.classList.remove('peji'); cur = -2; show(b) }; // 動かずに、その部屋に立つ

  /* ---- スクロールの位置 → 部屋 ---- */
  const HAJI = .42, HABA = .78; let wT = 0, wH = 1, mieru = true; // 位置の目盛り。進むのは指の操作で、これは帯のつまみ・番地つきのリンク・勢いの受け皿のため
  const hakaru = () => { wT = works.getBoundingClientRect().top + scrollY; wH = works.offsetHeight };
  const tomaru = i => Math.round(wT + vh * (i ? HAJI + HABA * (i - .5) : 0)); // その部屋の、真ん中の位置
  const doko = () => { const x = (scrollY - wT) / vh, v = (x - HAJI) / HABA + 1, n = cl(Math.floor(v), 0, SAIGO); return n === nav.b - 1 && v > nav.b - .07 ? nav.b : n };
  const yubi = () => sawari || ugoki; // 指やホイールで動いているあいだは、位置では部屋を変えない
  function sync(iti) {
    const te = !iti && yubi();
    if (!root.classList.contains('gl')) return; const y = scrollY, H = innerHeight, a = y < wT + wH, r = a ? null : pin2.getBoundingClientRect(), b = r && r.top < H * 1.3 && r.bottom > -H * .3;
    if (!root.classList.contains('hajime') && !a && junbi) { t0 = 9; hajimari(0) }
    if (a && basho) { basho = 0; pin.prepend(cv); size(); tomeru(te ? SAIGO : doko()); if (calm) ima() } else if (b && !basho && junbi) { basho = 1; pin2.prepend(cv); size(); tomeru(MISE); mise.kita = 0; mise.siro = null; if (calm) { misekoma(9); misekoma(9); ima() } }
    const m = a || (b && r.top < H && r.bottom > 0); if (a) { const n = te ? nav.b : doko(); if (n !== nav.b) { if (mieru) go(n); else { tomeru(n); if (calm) ima() } } } else if (!basho && nav.t < 1 && !calm) tomeru(nav.b);
    if (b && r.top < H * .55) mise.kita = 1; if (m !== mieru) { mieru = m; if (m) kick() }
  }
  const toRoom = i => { if (i === nav.b && i && i < SAIGO && nav.t >= 1) return some(!yo.on); scrollTo({ top: tomaru(i), behavior: 'instant' }); sync(1) };

  /* ---- 1回の操作で、1部屋だけ進む ---- */
  let ugoki = 0, sawari = 0, katai = 0, tame = 0, nagori = 0, wt = -1e4, tsukatta = 0, hanashi = 0;
  const soko = () => wT + wH - vh, naka = () => !basho && scrollY <= soko() + 1, tsuita = () => nav.t >= 1 || Math.abs(nav.b - S.P) < .1, aru = d => d > 0 ? nav.b < SAIGO : nav.b > 0;
  const susumu = d => { if (!root.classList.contains('hajime') || !tsuita() || !aru(d)) return false; nav.r = 0; go(nav.b + d); scrollTo({ top: tomaru(nav.b), behavior: 'instant' }); return true };
  const ochitsuku = () => { ugoki = 1; clearTimeout(katai); katai = setTimeout(() => { if (sawari) return ochitsuku(); ugoki = 0; if (naka() && scrollY > wT - 1 && Math.abs(scrollY - tomaru(nav.b)) > 1) scrollTo({ top: tomaru(nav.b), behavior: 'instant' }) }, 280) }; // 勢いが止まったら、いまの部屋の位置へ静かに合わせる
  function hoiru(e) {
    if (e.ctrlKey || !root.classList.contains('gl') || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || !naka()) return;
    const n = performance.now(), v = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode ? vh : 1), a = Math.abs(v), d = v > 0 ? 1 : -1, gap = n - wt, nokori = nagori * Math.exp(-gap / 400); wt = n;
    const atarashii = gap > 160 || (tsukatta && tsuita() && a > nokori * 1.5 + 12); nagori = Math.max(nokori, a); if (atarashii) { if (gap > 420 || tsukatta) tame = 0; tsukatta = hanashi = 0 }
    if (!aru(d)) { if (!tsukatta && tsuita() && (hanashi || atarashii)) { hanashi = 1; return } if (e.cancelable) e.preventDefault(); return } // 端の部屋からは、ふつうのスクロールへ
    if (hanashi) return; if (!e.cancelable) return void (tsukatta = 1); e.preventDefault(); if (tsukatta || !tsuita() || !root.classList.contains('hajime')) { tsukatta = 1; return }
    if (tame * d < 0) tame = 0; tame += Math.abs(e.wheelDeltaY || 0) >= 120 && e.wheelDeltaY % 120 === 0 ? 90 * d : v; nav.r = cl(tame / 90, -1, 1) * .05; nav.rt = .22;
    if (Math.abs(tame) >= 90 && susumu(d)) { tsukatta = 1; tame = 0 }
  }
  let ts = null;
  const furu = e => { ts = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, k: naka() ? 0 : 2 } : null }, nazoru = e => {
    if (!ts || e.touches.length !== 1 || !root.classList.contains('gl') || !naka()) return; const dx = e.touches[0].clientX - ts.x, dy = e.touches[0].clientY - ts.y, w = Math.abs(dx) > Math.abs(dy) ? dx : dy, d = w < 0 ? 1 : -1; if (ts.k === 2 || !w) return;
    if (!ts.k && !aru(d) && tsuita()) { ts.k = 2; return } if (!e.cancelable) return void (ts.k = 2); e.preventDefault(); if (ts.k === 3) return; ts.k = 1; if (!aru(d) || !tsuita()) return;
    nav.r = cl(-w / 56, -1, 1) * .05; nav.rt = .22; if (Math.abs(w) >= 56 && susumu(d)) ts.k = 3
  };
  // 部屋の布に、その店のページが染まる
  const dekiru = () => nav.b > 0 && nav.b < SAIGO && nav.t >= 1 && N.peji0(R[wrap(nav.b)].k);
  function some(on) {
    if (!dekiru() || !!on === !!yo.on) return; yo.on = on ? 1 : 0; yo.te = 1; root.classList.toggle('peji', !!on); if (!calm) { N.get(nav.b).c.gust = on ? 1.1 : -.7; const k = R[wrap(nav.b)].k; if (on) A[k].kick(k === 'nobi' ? -2.2 : 1) }
    else { cv.style.transition = 'opacity .18s'; cv.style.opacity = 0; setTimeout(() => { S.pg[nav.b] = yo.v = yo.on; ima(); cv.style.opacity = 1 }, 200) }
  }

  /* ---- 見ている人の店の名前を、最後ののれんに染める ---- */
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const mise = { na: 'あなたの店', dye: '#1d35c4', ink: '#eceffa', c: '#ffffff', now: '', v: 0, kita: 0 };
  function namae(t) { // 型紙。横長の画面は横に1列、縦長の画面は縦書き
    const tt = N.tate, W = tt ? 1024 : 2048, H = 1024, c = cvs(W, H), x = c.getContext('2d'), L = [...t], n = L.length; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const put = (ch, cx, cy, w, h) => { const nobi = /[ー〜～\-－—]/.test(ch), sm = tt && /[ぁぃぅぇぉっゃゅょァィゥェォッャュョ、。]/.test(ch); x.save(); x.translate(cx + (sm ? w * .12 : 0), cy - (sm ? h * .12 : 0)); if (tt && nobi) { x.rotate(Math.PI / 2); x.scale(1, -1) } x.font = '200px "Dela Gothic One","Hiragino Sans",sans-serif'; const m = x.measureText(ch), bw = Math.max(m.width * .97, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, nobi || sm ? 200 : 1), rom = /[\x21-\x7e]/.test(ch); x.scale(Math.min(w / bw, rom ? h / 150 : 9), h / (rom ? 170 : 200)); x.fillText(ch, 0, rom ? 72 : 76); x.restore() };
    if (!tt) { const pw = [0, 620, 430, 430, 345, 276, 232][n], h = [0, 610, 590, 550, 500, 440, 390][n]; L.forEach((ch, i) => put(ch, W / 2 + (i - (n - 1) / 2) * pw, H * .47, pw * .97, h)) }
    else { const col = n > 3 ? 2 : 1, row = Math.ceil(n / col), w = col > 1 ? 200 : [0, 330, 300, 250][n], h = [0, 330, 262, 204][row]; L.forEach((ch, i) => { const a = Math.floor(i / row); put(ch, W / 2 + (col > 1 ? (.5 - a) * 208 : 0), H * (row > 2 ? .464 : .475) + (i % row - (row - 1) / 2) * h, w * .97, h * .95) }) }
    return c;
  }
  let yomi = 0; const someru = async o => { Object.assign(mise, o); const n = ++yomi, t = mise.na; await Promise.race([document.fonts.load('200px "Dela Gothic One"', t), new Promise(r => setTimeout(r, 1800))]).catch(() => 0); if (n === yomi) { mise.machi = mise.na + mise.dye; if (calm) misekoma(9), mieru && basho && ima() } };
  function misekoma(dt) { // 一度、白にもどしてから、下から染める
    const m = mise; if (!m.machi || (!m.kita && !calm)) { S.wet7 = 0; S.back = .20; if (m.siro !== true) { m.siro = true; root.style.setProperty('--c', '#26231e'); root.style.setProperty('--h', '#f3f2ee') } return }
    if (m.now !== m.machi) { m.v = m.now ? Math.max(0, m.v - dt / .55) : 0; if (m.v <= 0) { m.now = m.machi; N.kata('mise', namae(m.na)); Object.assign(R[MISE], { dye: m.dye, ink: m.ink, c: m.c }); N.iro(MISE, R[MISE]); m.siro = null; N.get(MISE).c.gust = 1.2; if (calm) m.v = 1 } } else m.v = Math.min(1, m.v + dt / 1.7);
    S.wet7 = m.now === m.machi ? ease(m.v) : m.v; S.back = .20 * (1 - S.wet7);
    const w = S.wet7 < .55; if (w !== m.siro) { m.siro = w; root.style.setProperty('--c', w ? '#26231e' : m.c); root.style.setProperty('--h', w ? '#f3f2ee' : m.dye) } // 布が白いあいだは、濃い字
  }
  // 霧の中の「霧待」。宿のサイトと同じ書体で
  async function kiri() { await Promise.race([document.fonts.load('700 300px "Zen Old Mincho"', '霧待'), new Promise(r => setTimeout(r, 3000))]).catch(() => 0); const t = N.tate, c = cvs(t ? 1024 : 2048, 1024), x = c.getContext('2d'); x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `700 ${t ? 430 : 800}px "Zen Old Mincho",serif`; [...'霧待'].forEach((s, i) => t ? x.fillText(s, 512, 440 + i * 460) : x.fillText(s, 1024 + (i - .5) * 900, 800)); N.kata('kiri', c) }

  /* ---- 物 ---- */
  const st = {}; WK.forEach(k => st[k] = { h: 0, hv: 0, on: 0, acc: 0, sw: 0, sv: 0 });
  function mono(dt) {
    const out = [], t = N.tate, f0 = Math.floor(S.P), fires = {}; const bri = t ? 1 : Math.min(1.12, Math.max(.80, N.asp / 1.6));
    for (let i = f0; i <= f0 + 2; i++) {
      const w = wrap(i), solo = w !== 0; if (i >= SAIGO) continue; const ks = solo ? [R[w].k] : WK;
      for (const [n, k] of ks.entries()) {
        const a = A[k], o = OKI[k], s = st[k]; if (!a.on) continue; const pe = solo ? ug(S.pg[i] || 0) : 0, b0 = solo ? (t ? o.st : o.s) : (t ? o.mt : o.m), b = pe ? b0.map((v, j) => mix(v, (t ? o.pt : o.p)[j], pe)) : b0, z = -(b[2] + (i - S.P) * Kuguru.D); if (z > -.1) continue;
        const f = T * (.55 + n * .07) + n * 2.1, en = solo ? 0 : 1 - deru(n), near = ss((z + 3.1) / 2.5), sd = Math.sign(b[0]) || 1, sc = b[3] * (1 + s.h * (solo ? 0 : .07)) * (solo ? (t ? 1 : Math.min(1, N.fit + .06)) : t ? 1 : mix(1, bri, .6)), h = a.h * sc;
        let x = b[0] * (t ? 1 : bri) + near * sd * 1.5 - S.mx * .05 * (5.4 - b[2]), y = b[1] + (o.tsuru ? 0 : Math.sin(f) * .035) - S.my * .03, rz = 0, rx = -S.my * .10 + Math.sin(f * .8) * .03, ry = S.mx * .16 + Math.sin(f * .7 + 1) * .05;
        if (o.tsuru) { const sw = Math.sin(f * 1.15) * (k === 'eight' ? .030 : .016) + s.sw, L = h * .5 + 1.1; rz = sw; x += Math.sin(sw) * L; y += (1 - Math.cos(sw)) * L; y += en * 2.6; rx = 0; ry *= .6 } else { y -= en * 2.3; rz = en * .5 * sd + Math.sin(f * .6) * .02 }
        if (k === 'mikomi') rz += T * .10; if (k === 'potori') rx = ry = 0;
        const m = { k, room: i, tex: a.tex, x, y, z, w: a.w * sc, h, rx, ry, rz, nosh: k === 'potori' }; out.push(m);
        if (k === 'potori') fires[i] = { x: x + Math.sin(rz) * h * .1, y: y - h * .10, z: z + .25, w: (a.light || 0) * (solo ? mix(.62, .30, pe) : .16) * (1 - en) };
      }
    }
    S.fires = fires; out.sort((p, q) => p.z - q.z); return out;
  }
  // 最初の部屋では、物が1つずつ入ってくる
  const deru = n => { if (t0 === null) return 0; const t = cl((t0 - 1.72 - [0, .30, .10, .20, .42][n]) / 1.05), u = 1 - t; return calm ? 1 : 1 - Math.pow(u, 3) * (1 - 2.1 * t * 0) + Math.sin(t * Math.PI) * .035 };
  const ug = v => bez(.55, .05, .20, 1)(cl(v * 1.12));
  let turn = 0;
  function live(dt) { // いまいる部屋の物だけを動かす。れんとの部屋では順番に
    if (calm) return; const w = Math.round(S.P); if (w >= SAIGO) return; for (const k of WK) st[k].acc += dt; const run = k => { A[k].live(st[k].acc); st[k].acc = 0 };
    if (w) { const k = R[w].k; if (Math.abs(S.P - Math.round(S.P)) < .62) run(k) } else { turn = (turn + 1) % 4; run(turn % 2 ? 'potori' : turn ? 'nobi' : 'kado') }
  }

  /* ---- 指とカーソル ---- */
  const pt = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, on: 0, l: 0 }; let last = [], ov = null, down = null;
  const pick = (x, y) => { let best = null; for (const o of last) { if (Math.abs(o.room - S.P) > .01) continue; const [a, b] = N.hit(x, y, -o.z); if (Math.abs(a - o.x) < o.w * .44 && Math.abs(b - o.y) < o.h * .46 && (!best || o.z > best.z)) best = o } return best };
  const hover = o => { const k = o ? o.k : null; if (k === ov) return; ov = k; cv.style.cursor = k || (nav.b && !basho) ? 'pointer' : ''; if (k) { A[k].kick(k === 'nobi' ? -2.6 : 1); st[k].sv += (pt.vx > 0 ? 1 : -1) * (k === 'eight' ? .55 : .3) } };
  const iti = e => { const t = basho ? cv.getBoundingClientRect().top : pin.getBoundingClientRect().top; return [e.clientX / vw * 2 - 1, 1 - (e.clientY - t) / vh * 2] };
  addEventListener('pointermove', e => { if (!mieru) return; const [x, y] = iti(e); pt.vx = x - pt.tx; pt.vy = y - pt.ty; pt.tx = x; pt.ty = y; const s = Math.hypot(pt.vx, pt.vy); if (e.target === cv && s < .5) { pt.on = Math.min(1, pt.on + s * 6); if (e.pointerType !== 'touch') hover(pick(x, y)) } else hover(null) });
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; skip() }); cv.addEventListener('pointercancel', () => down = null);
  cv.addEventListener('click', e => { const d = down; down = null; if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12 || nav.t < 1) return; const w = nav.b, p = iti(e);
    if (basho) { const [x, y] = N.hit(...p); Object.assign(N.get(MISE).c, { gust: 1.6, gx: x }); return } if (w === SAIGO || (w && yo.on)) return li[R[w].k].querySelector('a').click(); if (w) return some(1); const o = pick(...p); if (o) toRoom(R.findIndex(r => r.k === o.k)) });
  addEventListener('wheel', e => { skip(); ochitsuku(); if (!naka()) { const n = performance.now(); nagori = Math.max(nagori * Math.exp((wt - n) / 400), Math.abs(e.deltaY)); wt = n; tsukatta = 1 } }, { passive: true }); works.addEventListener('wheel', hoiru, { passive: false });
  addEventListener('touchstart', () => { sawari = 1 }, { passive: true }); addEventListener('touchmove', () => skip(), { passive: true }); for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { sawari = e.touches.length; ochitsuku() }, { passive: true });
  works.addEventListener('touchstart', furu, { passive: true }); works.addEventListener('touchmove', nazoru, { passive: false });
  addEventListener('keydown', e => { skip(); if (!mieru || basho || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const yoko = { ArrowRight: 1, ArrowLeft: -1 }[e.key], d = yoko || { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && document.activeElement === document.body ? e.shiftKey ? -1 : 1 : 0); if (d && naka() && !e.metaKey && !e.altKey && !e.ctrlKey && (aru(d) || !tsuita())) { e.preventDefault(); susumu(d) } });
  $$('#fuda a').forEach((a, i) => a.addEventListener('focus', () => { if (nav.b !== i + 1 && !basho) toRoom(i + 1) }));
  const skip = () => { if (t0 !== null && t0 < 1.95 && junbi) t0 = Math.max(t0, 1.95) };

  /* ---- 1コマ ---- */
  let lt = 0, slow = 0, cnt = 0, iki = 2.4;
  function koma(dt) {
    T += dt;
    S.T = T; if (basho) misekoma(dt);
    if (nav.t < 1 && !calm) {
      const p0 = S.P; nav.t = Math.min(1, nav.t + dt / nav.d); const w = nav.b - nav.a; S.P = pos(nav.t); S.Q = pos(Math.min(1, nav.t + .105 / Math.sqrt(Math.max(1, Math.abs(w))))); S.speed = (S.P - p0) / dt; const nokori = Math.abs(nav.b - S.P), soba = nav.b < SAIGO;
      if (w < 0 && soba) N.get(nav.b).c.modo = 5 * ss((.6 - nokori) / .45); if (nokori < .48 && cur === -2) show(nav.b);
      if (nokori < .14 && !nav.g) { nav.g = 1; if (soba) N.get(nav.b).c.gust = 3.4 * Math.sign(w); const k = R[nav.b].k; if (st[k]) { A[k].kick(k === 'nobi' ? 3.2 : 1); st[k].sv += k === 'eight' ? .9 : .35 } }
      if (nav.t >= 1) { S.P = S.Q = nav.b; S.speed = 0; nav.m = soba ? 1.6 : 0; S.pg = { [nav.b]: yo.v }; if (cur === -2) show(nav.b) }
    }
    if (nav.t >= 1 && !calm && (nav.r || S.P !== nav.b)) { nav.rt = (nav.rt || 0) - dt; if (nav.rt <= 0) nav.r = 0; S.P += (nav.b + (nav.r || 0) - S.P) * Math.min(1, dt * 11); if (!nav.r && Math.abs(S.P - nav.b) < .0006) S.P = nav.b; S.Q = S.P } // 少しだけ動かした時は、布がわずかに寄って、もどる
    if (nav.t >= 1 && !calm && yo.v !== yo.on) S.pg[nav.b] = yo.v = cl(yo.v + dt / (yo.on ? 1.9 : -1.1));
    if (nav.t < 1) iki = 0; else if (t0 > 3.4 && !calm && (iki += dt) > 1.5) { if (!yo.te && dekiru()) { iki = 0; some(1) } else if (iki > 5.2) { iki = 0; if (nav.b !== SAIGO) N.get(nav.b).c.gust = yo.on ? 1.2 : 1.9 } } // 字を見せてから、ページが染まる。あとは、ときどき風が通る
    if (nav.m > 0) { nav.m -= dt; N.get(nav.b).c.modo = Math.max(0, nav.m) * 2.4 }
    if (Math.round(S.P) !== SAIGO) { const g = N.get(Math.round(S.P)).c; g.gust *= Math.pow(.10, dt); if (Math.abs(g.gust) < .02) g.gust = 0 }
    pt.x += (pt.tx - pt.x) * Math.min(1, dt * 4); pt.y += (pt.ty - pt.y) * Math.min(1, dt * 4); if (!calm) { S.mx = pt.x; S.my = pt.y }
    pt.on *= Math.pow(.02, dt); if (pt.on > .02 && nav.t >= 1 && !calm) { const [x, y] = N.hit(pt.tx, pt.ty); S.pokes = [{ x, y, fz: -13 * pt.on, fx: cl(pt.vx * 90, -7, 7) * pt.on }] } else S.pokes = [];
    for (const k of WK) { const s = st[k]; s.h += ((ov === k ? 1 : 0) - s.h) * Math.min(1, dt * 9); s.sv += (-s.sw * 9 - s.sv * .9) * dt; s.sw += s.sv * dt }
    hajimari(dt); if (!calm) N.step(Math.min(dt, 1 / 50)); live(dt); last = mono(dt); N.draw(last);
  }
  // はじまり：白い布が、下から染まる → 灯りがつく → 物が入ってくる
  function hajimari(dt) {
    if (t0 === null) return; if (t0 < 9) { t0 += dt; if (!junbi) t0 = Math.min(t0, .62) }
    const t = calm ? 9 : t0; S.wet = ease(cl((t - .22) / 1.68)); S.yuki = 1 - ss((t - .75) / 1.0); S.lit = mix(.72, 1, ss((t - 1.5) / .6)); if (!basho) S.back = .34 * (1 - ss((t - .5) / 1.4));
    if (t > 1.98 && !root.classList.contains('hajime')) { root.classList.add('hajime'); if (cur < 0) show(nav.b); sync() }
  }
  const ease = bez(.42, .16, .52, .94), ima = () => { last = mono(0); N.draw(last) };
  let raf = 0; const tome = location.search.includes('tome'), kick = () => { if (!raf && !tome) { lt = performance.now(); raf = requestAnimationFrame(loop) } };
  function loop(n) {
    raf = 0; if (!mieru && t0 > 2) return; const raw = (n - lt) / 1000; lt = n; const dt = cl(raw, .001, .04); koma(dt); if (calm && root.classList.contains('hajime') && window.Kg.ok) return;
    if (t0 > 3 && raw < .2) { slow += raw; if (++cnt === 45) { if (slow / 45 > .0225 && q > .7) { q *= .84; size() } slow = cnt = 0 } } raf = requestAnimationFrame(loop);
  }
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw && innerWidth < 861 && 'ontouchstart' in window) return hakaru(); rw = innerWidth; size(); hakaru(); sync(); if (calm) ima(); else kick() }); // スマホの帯の出入りでは、描き直さない
  addEventListener('scroll', () => { if (yubi()) ochitsuku(); sync(); if (t0 > 0 && t0 < 1.95) skip() }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); sei() });
  window.Kg = { N, S, A, nav, go, toRoom, tomaru, hakaru, sync: () => sync(1), susumu, tomeru, someru, mise, yo, some, koma, st, R, get basho() { return basho }, get t0() { return t0 }, set t0(v) { t0 = v }, get last() { return last } }; // 点検用

  const narasu = k => { A[k].kick(k === 'nobi' ? .4 : 1); for (let i = 0; i < 3; i++) A[k].live(1 / 60); for (let i = 0; i < 60 && k === 'kado'; i += 20) A[k].live(.8) }; // 白い布のうちに、一度動かしておく（動きだしで引っかからないように）
  const kizami = window.kizami = [], ki = n => kizami.push([n, Math.round(performance.now())]);
  (async () => {
    ki('start'); root.classList.add('gl'); size(); hakaru(); S.wet = 0; S.yuki = 1; S.lit = .72; S.back = .34; root.style.setProperty('--c', '#fff');
    await Promise.all([N.orime('img/orime.webp'), N.ji('rento')]); ki('nuno'); t0 = 0; dispatchEvent(new Event('kuguru')); kick();
    const fonts = Promise.race([document.fonts.load('200px "Dela Gothic One"', 'かど'), new Promise(r => setTimeout(r, 2500))]).catch(() => 0), dq = Math.min(1.5, Math.max(1, (devicePixelRatio || 1) * .75));
    await Promise.all([A.mikomi.init(), A.eight.init()]).catch(console.warn);
    const nokori = new Set(['nobi', 'kado', 'potori']), lim = performance.now() + 4000; while (nokori.size && performance.now() < lim) { const k = A.jun().find(k => nokori.has(k)); if (k) { nokori.delete(k); if (k === 'kado') await fonts; ki(k); try { await A[k].init(dq); narasu(k) } catch (e) { console.warn(e) } ki(k + '.') } await new Promise(r => setTimeout(r, 16)) }
    junbi = 1; ki('junbi'); sync(); someru({}); for (const r of R.slice(1, SAIGO)) await N.ji(r.k); await Promise.all([N.yama(), kiri()]).catch(console.warn); for (const r of R.slice(1, SAIGO)) await N.peji(r.k).catch(console.warn); for (const k of nokori) try { await A[k].init(dq) } catch (e) { console.warn(e) } window.Kg.ok = 1; if (calm) { cur = -2; show(nav.b); ima() }
  })().catch(sei);
})();

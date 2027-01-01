/* 下のページ：直した例・料金ののれん・流れのばね・店の名前・相談の下書き・ページ内の移動 */
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t, K = () => root.classList.contains('gl') && window.Kg;
  const head = $('#head'), works = $('#works'), pin2 = $('#pin2');

  /* ---- 改行：言葉の切れ目で折る指定（auto-phrase）がない Safari などでは、切れ目に印を入れる ---- */
  if (!CSS.supports('word-break', 'auto-phrase') && window.Intl?.Segmenter) { const sg = new Intl.Segmenter('ja', { granularity: 'word' });
    for (const e of $$('p,dd')) { const T = document.createTreeWalker(e, 4), L = []; while (T.nextNode()) L.push(T.currentNode); for (const t of L) { const f = document.createDocumentFragment(); let b = ''; for (const { segment: s } of sg.segment(t.data)) { if (b && (/[、。！？]$/.test(b) && !/^[、。！？」）]/.test(s) || /[ぁ-ん」）]$/.test(b) && !/(^|[^ぁ-ん])[おご]$/.test(b) && /^[一-龠々ァ-ヶA-Za-z0-9「（]/.test(s))) { f.append(b, document.createElement('wbr')); b = '' } b += s } f.append(b); t.replaceWith(f) } e.style.wordBreak = 'keep-all'; e.style.overflowWrap = 'anywhere' } }

  /* ---- 上の帯：布の部屋では隅の文字だけ。下のページでは生成りの帯になり、下へ読むあいだは隠れる ---- */
  let ly = scrollY; const obi = () => { const y = scrollY, a = works.getBoundingClientRect().bottom > 190, r = pin2.getBoundingClientRect(), b = r.top < 40 && r.bottom > Math.min(320, innerHeight * .45), nu = a || b; head.classList.toggle('men', !nu); if (nu) head.classList.remove('kakure'); else if (Math.abs(y - ly) > 5) head.classList.toggle('kakure', y > ly); ly = y };
  addEventListener('scroll', obi, { passive: true }); obi();

  /* ---- 直した例：画面に入ったら一度だけ自分で直る。あとはボタンで行き来 ---- */
  const soto = $('.soto'), nao = $('#nao'); let naTe = false;
  const naosite = (on, iu) => { soto.classList.toggle('naotta', on); $('span', nao).textContent = on ? 'もう一度くずす' : '直す'; $('.kae i', soto).toggleAttribute('aria-hidden', on); $('.kae i+i', soto).toggleAttribute('aria-hidden', !on); $('#tel').setAttribute('aria-label', on ? '豆腐屋のページを開いたスマホ。文も、取り置きのボタンも、画面に収まっている' : '豆腐屋のページを開いたスマホ。文が途中で切れ、取り置きのボタンは画面の右の外にある'); if (iu) $('#naotta').textContent = on ? '直りました。取り置きのボタンが、画面の中に入りました。' : 'くずれた画面に戻しました。' };
  nao.onclick = () => { naTe = true; naosite(!soto.classList.contains('naotta'), true) };
  new IntersectionObserver((L, o) => L.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => naTe || naosite(true), 1300) } }), { threshold: .5 }).observe($('#tel'));

  /* ---- 料金：竿に下げた布が、スクロールとカーソルでゆれる ---- */
  const nu = $$('.sao li').map((e, i) => ({ e, a: 0, v: 0, k: 46 + i * 9, o: i })), sao = $('.sao'); let sr = 0, sl = 0, sv = 0, py = scrollY, saoOn = false;
  const yure = n => { sr = 0; const dt = cl((n - sl) / 1000, .004, .034); sl = n; let mv = Math.abs(sv) > .01; for (const s of nu) { const go = cl(sv * (1 + s.o * .22), -13, 13); s.v += ((go - s.a) * s.k - s.v * 2.5) * dt; s.a += s.v * dt; if (Math.abs(s.a) + Math.abs(s.v) > .04) mv = true; else s.a = s.v = 0; s.e.style.setProperty('--yu', s.a.toFixed(3)) } sv *= Math.pow(.002, dt); if (mv && saoOn) sr = requestAnimationFrame(yure) };
  const yureru = () => { if (!sr && !calm && saoOn) { sl = performance.now(); sr = requestAnimationFrame(yure) } };
  new IntersectionObserver(L => { saoOn = L.at(-1).isIntersecting; py = scrollY; yureru() }, { rootMargin: '20%' }).observe(sao);
  addEventListener('scroll', () => { const d = scrollY - py; py = scrollY; if (saoOn && Math.abs(d) < 400) { sv = cl(sv + d * .045, -11, 11); yureru() } }, { passive: true });
  nu.forEach(s => s.e.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { s.v += 52; yureru() } }));

  /* ---- 流れ：「のび」のばねが、5つの手順の上を、横にのびていく ---- */
  const haba = $('#haba'); let F = null, on = false, tried = false, hr = 0, hl = 0, ln = 0, lv = 0, still = 0, x0 = 0, x1 = 1, w = 0, h = 0; const Z = { L: 6, x: 0, y: 1, col: [.90, .045, .10], R: .8, r: .135, turns: 34 }, TAMA = { x: 0, y: 1, z: 0, r: .93, col: [.045, .10, .62] };
  const tateru = () => { if (tried) return; tried = true; const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); try { F = Bane(cv) } catch (e) { console.warn(e) } if (!F) return haba.style.display = 'none', 0; haba.append(cv); const N = Kata.N; Z.th = new Float32Array(N); Z.z = new Float32Array(N + 1); Object.assign(F.S, { ground: [.92, .90, .86], shade: [.30, .22, .13], kage: 1, springs: [Z], balls: [TAMA], fov: .21, yaw: 0, pitch: .20, tx: 0, ty: 1, ox: 0, oy: -.04, sy: 1 }); hirogeru(); nobi() }; // 画面に入った合図のほうが先に届いていたら、ここで描き始める
  const hirogeru = () => { if (!F) return; w = haba.clientWidth; h = haba.clientHeight; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.5e6 / Math.max(1, w * h))), vis = w < 700 ? 11.5 : 27, f = 2 * Math.tan(F.S.fov / 2); F.S.dist = vis / (f * w / h); F.S.span = vis * .62; Z.turns = w < 700 ? 15 : 38; x0 = -vis * (.5 - Math.max(20, w * .052) / w); x1 = -x0 - 1.86; F.size(Math.round(w * d), Math.round(h * d)); still = 0 };
  const nobasu = n => { hr = 0; if (!F || !on) return; const dt = cl((n - hl) / 1000, .004, .034); hl = n; const p = ss((innerHeight * .92 - haba.getBoundingClientRect().top) / (innerHeight * .60)), min = Z.turns * Z.r * 2.05, go = mix(min, x1 - x0, p); if (!ln) ln = min;
    if (Math.abs(go - ln) + Math.abs(lv) > .004) { if (calm) { ln = go; lv = 0 } else { lv += ((go - ln) * 60 - lv * 9) * dt; ln += lv * dt } still = 0 } else if (still++ > 40) return; Z.L = Math.max(min * .96, ln); Z.x = x0; Z.y = Z.R + Z.r; TAMA.x = x0 + Z.L + TAMA.r * .92; TAMA.y = TAMA.r; F.frame(still > 0); hr = requestAnimationFrame(nobasu) };
  const nobi = () => { still = 0; if (!hr && on && F) { hl = performance.now(); hr = requestAnimationFrame(nobasu) } };
  new IntersectionObserver(L => { if (L.some(e => e.isIntersecting)) tateru() }, { rootMargin: '150%' }).observe(haba); new IntersectionObserver(L => { on = L.at(-1).isIntersecting; nobi() }).observe(haba);
  addEventListener('scroll', () => on && nobi(), { passive: true }); haba.addEventListener('pointerdown', () => { lv -= 26; nobi() });

  /* ---- 最後ののれん：店の名前と、染める色 ---- */
  const IRO = [['藍', '#1d35c4', '#eceffa', '#ffffff'], ['朱', '#d9341b', '#fdf1e6', '#ffffff'], ['桃', '#ff7f97', '#7d0f2c', '#4d0a1c'], ['山吹', '#e39a10', '#3a2208', '#33200a'], ['松葉', '#1f6b4a', '#e9f3dd', '#ffffff'], ['墨', '#231d19', '#efe6d6', '#ffffff'], ['生成り', '#ebe6db', '#2a3fc0', '#26231e']];
  const iro = $('#iro'), inp = $('#mise'); let mise = '', henkan = false, tm = 0;
  IRO.forEach(([na, dye, ink, c], i) => { const l = document.createElement('label'); l.style.setProperty('--s', dye); l.innerHTML = `<input type="radio" name="iro" aria-label="${na}"${i ? '' : ' checked'}><u></u>`; l.firstChild.onchange = () => { root.style.setProperty('--some', dye); K() && Kg.someru({ dye, ink, c }) }; iro.append(l) });
  const uketoru = () => { if (henkan) return; const v = [...inp.value.trim().replace(/\s+/g, '')].slice(0, 6).join(''); if (v === mise) return; mise = v; const na = v || 'あなたの店'; pin2.dataset.ch = na; clearTimeout(tm); tm = setTimeout(() => K() && Kg.someru({ na }), 320); shitagaki() };
  inp.addEventListener('compositionstart', () => henkan = true); inp.addEventListener('compositionend', () => { henkan = false; uketoru() }); inp.addEventListener('input', uketoru); $('#namae').addEventListener('submit', e => { e.preventDefault(); inp.blur() });

  /* ---- 相談の下書き ---- */
  const T = { fix: '【ご相談】スマホ表示の修正\nページのURL：\n困っている箇所：\nご希望の時期：', site: '【ご相談】1ページのサイト制作\nお店の名前・業種：\n載せたい内容（メニュー・営業時間など）：\nご希望の時期：', auto: '【ご相談】作業の自動化\n今している作業：\n使っているもの（スプレッドシートなど）：\nご希望の時期：', other: '【ご相談】内容を相談したい\nお店の名前・業種：\n困っていること：' };
  const bun = $('#bun'), shu = $$('.shu button'); let kind = 'site'; const hina = k => T[k].replace('お店の名前・業種：', 'お店の名前・業種：' + (mise ? mise + '・' : '')); let moto = hina('site');
  const shitagaki = k => { const nk = k || kind; if (bun.value === moto) bun.value = hina(nk); else if (k && k !== kind) { const L = bun.value.split('\n'), h = T[k].split('\n')[0]; if (/^【ご相談】/.test(L[0])) L[0] = h; else L.unshift(h); bun.value = L.join('\n') } moto = hina(nk); kind = nk; shu.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)) };
  shu.forEach(b => b.onclick = () => shitagaki(b.dataset.kind)); $$('.ryo [data-kind]').forEach(a => a.addEventListener('click', () => shitagaki(a.dataset.kind)));
  $('#copy').onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(bun.value); ok = true } catch { bun.focus(); bun.select(); try { ok = document.execCommand('copy') } catch { } } $('#dekita').textContent = ok ? 'コピーしました。サービスのメッセージ欄に貼ってください。' : '文を選びました。長押し、または Ctrl（⌘）＋C でコピーしてください。' };

  /* ---- ページ内の移動：近くへはすべり、遠くへは、のれんを1回くぐって着く ---- */
  const maku = document.createElement('div'); maku.className = 'maku'; maku.setAttribute('aria-hidden', 'true'); maku.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.append(maku); let iku = false;
  const HEYA = { top: 0, works: 1, nobi: 1, kado: 2, potori: 3, 'case-mikomi': 4, 'case-eight': 5, 'case-kirimachi': 6 }, KAE = { 'case-studio': 'nobi', 'case-nobi': 'nobi', 'case-hanabi': 'potori', 'case-cafe': 'works', 'case-yado': 'case-kirimachi', more: 'case-mikomi' }; // 前のページの番地。応募の文章に入れて送った物なので、消さない
  const ichi = id => { const n = HEYA[id]; if (n !== undefined && K()) { Kg.hakaru(); return Kg.tomaru(n) } return id === 'top' ? 0 : Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY) }, tobe = y => scrollTo({ top: y, behavior: 'instant' });
  const suberu = (to, ms) => new Promise(r => { const a = scrollY, t0 = performance.now(); let stop = false; const x = () => stop = true; addEventListener('wheel', x, { once: true, passive: true }); addEventListener('touchstart', x, { once: true, passive: true }); (function f(n) { const u = cl((n - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; tobe(a + (to - a) * e); if (u < 1 && !stop) requestAnimationFrame(f); else r() })(t0) });
  const tsuku = id => { const e = HEYA[id] === undefined ? document.getElementById(id) : null; if (e) { e.tabIndex = -1; e.style.outline = 'none'; e.focus({ preventScroll: true }) } };
  async function tobu(id) {
    const y = ichi(id), d = Math.abs(y - scrollY); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); const heya = HEYA[id] !== undefined && works.getBoundingClientRect().bottom > innerHeight * .6;
    if (calm || (heya && K())) { tobe(y); K() && Kg.sync(); return tsuku(id) } if (d < innerHeight * 1.2) { await suberu(y, cl(d / innerHeight * 620, 420, 1000)); return tsuku(id) }
    iku = true; maku.classList.add('on'); const I = $$('i', maku), S = R => R.map(i => I[i]), go = (a, b, ms, ez) => Promise.race([new Promise(r => setTimeout(r, ms + 500)), Promise.all(S([1, 2, 0, 3]).map((e, i) => e.animate([{ transform: `translateY(${a}%)` }, { transform: `translateY(${b}%)` }], { duration: ms, delay: (i >> 1) * 70, easing: ez, fill: 'both' }).finished))]);
    try { await go(-104, -2, 460, 'cubic-bezier(.5,0,.1,1)'); tobe(ichi(id)); K() && Kg.sync(); tsuku(id); await new Promise(r => setTimeout(r, 120)); if (Math.abs(ichi(id) - scrollY) > 2) tobe(ichi(id)); await go(-2, -104, 560, 'cubic-bezier(.6,0,.2,1)') } finally { maku.classList.remove('on'); maku.getAnimations({ subtree: true }).forEach(a => a.cancel()); iku = false }
  }
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const id = a.hash.slice(1); if (!document.getElementById(id)) return; e.preventDefault(); if (!iku) tobu(id) });
  // 外のリンクから、番地つきで開いた時
  const saki = () => { const x = location.hash.slice(1), id = KAE[x] || x; return id && (HEYA[id] !== undefined || document.getElementById(id)) ? id : null }, tsukeru = () => { const id = saki(); if (id) { tobe(ichi(id)); K() && Kg.sync() } };
  if (saki()) { history.scrollRestoration = 'manual'; tsukeru(); addEventListener('kuguru', tsukeru, { once: true }); addEventListener('load', () => setTimeout(tsukeru, 60), { once: true }) } addEventListener('popstate', () => { tsukeru(); setTimeout(tsukeru, 0) }); // ブラウザが自分で動かした分を、上書きする
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; hirogeru(); nobi() } });
  window.Sh = { get F() { return F }, nobasu, yure, tobu, ichi, naosite }; // 点検用
})();

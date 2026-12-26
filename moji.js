// れんと：一文字ずつ、別の店の物で書く。
// れ＝ばね（のび）　ん＝豆腐としょうゆ（かど）　と＝線香花火のあかり（ぽとり）
// 作品を入れ替えるときは、下の Moji.xx を1つ差し替える（形は { el, size, draw, press, move } だけ）
(() => {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = host => { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); host.prepend(c); return c };
  const dens = (w, h, cap) => Math.min(devicePixelRatio || 1, 2, Math.sqrt(cap / Math.max(1, w * h)));

  /* ---------- れ：ばね ---------- */
  const Bane_ = host => {
    const cv = canvas(host), F = Bane(cv); if (!F) { cv.remove(); return null } const S = F.S, { N, stroke } = Kata;
    const TATE = stroke([[-.60, 1.0], [-.585, .4], [-.60, -.3], [-.60, -1.0]], () => -.32);
    const YOKO = stroke([[-1.08, .50], [-.78, .54], [-.36, .66], [-.50, .24], [-.80, -.22], [-1.14, -.62]], s => mix(.20, .12, ss(s * 2)));
    const YAMA = stroke([[-.47, .02], [-.20, .36], [.14, .68], [.45, .60], [.47, .12], [.38, -.40], [.44, -.80], [.74, -.92], [1.08, -.58]], () => -.02);
    const k = 2.15, red = [.90, .045, .10], mk = (o, turns, v = 0) => ({ th: new Float32Array(N), base: o.th, tate: v, L: 1, L0: o.L * k, z: o.z.map(v => v * k), bx: o.x0 * k, by0: 2.72 + o.y0 * k, col: red, R: .295, r: .070, turns, j: 0, v: 0 });
    const A = mk(YOKO, 27), B = mk(TATE, 23, 1), C = mk(YAMA, 40), G = [A, C, B]; S.springs = G;
    // 流れの場面で使う、横に一本のびるばね（先に白い球）
    const Z = { th: new Float32Array(N), L: 6, z: new Float32Array(N + 1), x: 0, y: 1, col: red, R: .8, r: .135, turns: 34 }, TAMA = { x: 0, y: 1, z: 0, r: .93, col: [.96, .95, .93] }; let ln = 0, lv = 0, x0 = 0, x1 = 1;
    Object.assign(S, { ground: [1, .62, .70], shade: [.84, .30, .42], pitch: .10, fov: .21, tx: 0, ty: 2.72, span: 5.4 });
    let t = -1, w = 1, h = 1, yaw = -.16, goal = -.16, still = 0;
    const o = {
      host, cv, F, mode: 'ji', p: 0, start() { t = Math.max(t, 0); still = 0 }, wake() { still = 0 },
      size() { w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; const d = dens(w, h, 1.5e6);
        if (o.mode === 'naga') { S.springs = [Z]; S.balls = [TAMA]; const vis = w < 700 ? 11.5 : 27, f = 2 * Math.tan(S.fov / 2); Object.assign(S, { yaw: 0, pitch: .20, dist: vis / (f * w / h), tx: 0, ty: 1, ox: 0, oy: -.04, span: vis * .62, sy: 1 }); Z.turns = w < 700 ? 15 : 38; x0 = -vis * (.5 - Math.max(20, w * .028) / w); x1 = -x0 - 1.86; F.size(Math.round(w * d), Math.round(h * d)); still = 0; return }
        S.springs = G; S.balls = []; Object.assign(S, { yaw, pitch: .10, tx: 0, ty: 2.72, span: 5.4, sy: undefined }); const P = o.fit(w, h), f = 2 * Math.tan(S.fov / 2); S.dist = Math.max(5.5 / (f * w / h * P.w), 5.1 / (f * P.h)); S.oy = .5 - P.cy; S.ox = P.cx - .5; F.size(Math.round(w * d), Math.round(h * d)); still = 0 },
      fit: (w, h) => { const [t, b] = o.area || [.08, .92]; return w < h ? { w: .93, h: b - t, cx: .5, cy: (t + b) / 2 } : { w: .50, h: b - t, cx: .275, cy: (t + b) / 2 } },
      press() { if (o.mode === 'naga') { lv -= 26; still = 0; return } A.v += 8; C.v += 9; B.v -= 6; still = 0 }, move(x) { goal = -.16 + (x - .5) * .34; still = 0 },
      draw(dt) {
        if (t < 0) return false;
        if (o.mode === 'naga') {
          const min = Z.turns * Z.r * 2.05, go = mix(min, x1 - x0, o.p); if (!ln) ln = min; if (Math.abs(go - ln) + Math.abs(lv) > .004) { if (calm) { ln = go; lv = 0 } else { lv += ((go - ln) * 60 - lv * 9) * dt; ln += lv * dt } still = 0 } else { if (still > 40) return false; still++ }
          Z.L = Math.max(min * .96, ln); Z.x = x0; Z.y = Z.R + Z.r; TAMA.x = x0 + Z.L + TAMA.r * .92; TAMA.y = TAMA.r; F.frame(still > 0); return true
        }
        if (still > 40) return false; t += dt;
        const u = calm ? 1 : cl(t / 1.5), e = calm ? 1 : 1 - Math.exp(-t * 4.2) * Math.cos(t * 9.5); yaw += (goal - yaw) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - yaw) < .0006) yaw = goal;
        let mv = u < 1 || t < 1.9 || yaw !== goal; S.yaw = yaw;
        for (const s of G) { s.v += (-s.j * 210 - s.v * 5.5) * dt; s.j += s.v * dt; if (Math.abs(s.j) + Math.abs(s.v) * .05 < .002) s.j = s.v = 0; else mv = true; const v = s.tate; const q = v ? cl(e, 0, 1.2) : e;
          for (let i = 0; i < N; i++) s.th[i] = (v ? s.base[i] : mix(.25, s.base[i], q)) + s.j * (v ? .16 : .24) * Math.sin(i / N * 9 + 1); s.L = s.L0 * (.12 + .88 * Math.max(.02, q)); s.x = s.bx; s.y = v ? mix(.62, s.by0, q) : s.by0 + (1 - q) * .3 }
        if (mv) still = 0; else still++; F.frame(!mv); return true
      }
    }; return o
  };

  /* ---------- ん：豆腐としょうゆ（文字は何でも彫れる） ---------- */
  const Tofu_ = (host, text = 'ん') => {
    const cv = canvas(host), F = Tofu(cv); if (!F) { cv.remove(); return null } const S = F.S, FONT = '"Dela Gothic One"'; S.wet = .8; S.fill = 0;
    let t = -1, w = 1, h = 1, port = null, cut = '', pk = 0, pv = 0, wx = 0, gx = 0, last = true;
    const o = {
      host, cv, F, text, mode: 'ji', start() { t = 0; last = true }, wake() { last = true },
      carve() {
        const yk = o.mode === 'ji' && !port, key = text0() + port + o.mode; if (key === cut) return; cut = key; const s = text0();
        F.glyph((x, W, H) => { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.translate(yk ? W * .23 : port ? W * .37 : W / 2, H / 2); if (port) x.rotate(-Math.PI / 2); const lw = port ? H * .90 : yk ? W * .42 : W * .88, lh = port ? W * .8 : H * .80; let f = 400; x.font = f + 'px ' + FONT; const m = x.measureText(s), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight; const z = Math.min(lw / (l + r), lh / (a + d), port ? 9 : H * .92 / 400); x.font = f * z + 'px ' + FONT; x.fillText(s, (l - r) / 2 * z, (a - d) / 2 * z) })
      },
      write(s) { o.text = s; cut = ''; o.carve(); S.fill = 0; t = .25; last = true },
      size() {
        w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; const p = o.mode === 'ji' && w < h; if (p !== port) port = p; o.carve(); const d = dens(w, h, innerWidth < 760 ? .9e6 : 1.25e6);
        // 文字の大きさ（画面に対する割合）と中心を決めてから、カメラを合わせる
        const a = w / h, [t0, b0] = o.area || [.08, .92], at = (cx, cy) => ({ ox: (.5 - cx) * a, oy: cy - .5 });
        Object.assign(S, port ? { yaw: 1.5708 - .15, pitch: 1.06, dist: 70, fov: Math.max(6.1 / a, 4.75 / (b0 - t0)), tx: -2.08, ty: 4, tz: 0, ...at(.5, (t0 + b0) / 2) } : o.mode === 'ji' ? { yaw: -.17, pitch: 1.10, dist: 60, fov: Math.max(8.4, 7.4 / a / .52), tx: -4.32, ty: 4, tz: 0, ...at(.275, .5) } : { yaw: -.24, pitch: .98, dist: 64, fov: Math.max(11.4, 17.4 / a), tx: 0, ty: 2.4, tz: 0, ...(a > 1 ? at(.58, .50) : at(.5, .47)) });
        F.size(w * d, h * d); last = true
      },
      press(x = .5, y = .5) { const [a, b] = F.pick(x, y, 4); S.poke[0] = cl(a, -7, 7); S.poke[1] = cl(b, -3.4, 3.4); pv = 5.5; last = true }, move(x) { gx = (x - .5) * 7; last = true },
      draw(dt) {
        if (t < 0) return false; t += dt; const f = calm ? 1 : ss(cl((t - .35) / 1.7)); let mv = S.fill !== f; S.fill = f;
        pv += (-pk * 260 - pv * 7) * dt; pk += pv * dt; if (Math.abs(pk) + Math.abs(pv) * .04 < .003) pk = pv = 0; else mv = true; S.poke[2] = pk * .55; S.poke[3] = 2.4;
        wx += (gx - wx) * (1 - Math.exp(-dt * 5)); if (Math.abs(gx - wx) < .01) wx = gx; else mv = true; S.win[0] = -7.6 + wx;
        if (mv) last = true; if (!last) return false; last = F.frame(); return true
      }
    }; const text0 = () => o.text || '　'; return o
  };

  /* ---------- と：線香花火のあかり ---------- */
  const Hi_ = (host, text = 'と') => {
    const cv = canvas(host), F = Fire(cv); if (!F) { cv.remove(); return null } const S = F.S, FONT = '"Zen Antique",serif'; if (calm) F.calm();
    let t = -1, w = 1, h = 1, d = 1, hx = 0, hy = 0, bx = 0, by = 0, vx = 0, vy = 0, px = null, py = null, tx = [], q = 1, slow = 0, n = 0;
    const o = {
      host, cv, F, text, mode: 'ji', start() { t = 0; n = 0 }, wake() { n = 0 },
      type() {
        tx.forEach(F.drop); tx = []; S.words = []; const s = [...(o.text || '')]; if (!s.length) return; const P = o.fit(w, h, s.length), z = P.z, g = document.createElement('canvas'), x = g.getContext('2d');
        s.forEach((ch, i) => { const p = Math.min(900, Math.round(z * d)), m = Math.round(p * .14); g.width = g.height = p + 2 * m; x.font = p + 'px ' + FONT; x.fillStyle = '#fff'; x.fillText(ch, m, m + p * .88); const k = z / p, T = F.word(g); tx.push(T); S.words.push({ tex: T, x: P.x + i * z * P.k - m * k, y: P.y + (P.dy ? P.dy[i % P.dy.length] * z : 0) - m * k, w: g.width * k, h: g.height * k }) });
        hx = P.hx; hy = P.hy; S.R = P.R
      },
      fit(w, h, n) {
        if (o.mode === 'ji') { const [t0, b0] = o.area || [.04, .96], yk = w >= h, z = yk ? Math.min(w * .56, h * .98) : Math.min(w * 1.0, h * (b0 - t0) * 1.02), x = yk ? w * .275 - z * .5 : (w - z) / 2, y = (yk ? h * .5 : h * (t0 + b0) / 2) - z / 2; return { z, k: 1, x, y, hx: x + z * .665, hy: y + z * .19, R: cl(z * .052, 11, 26) } }
        const z = Math.min(w * .92 / (n * .96), h * .62), x = (w - z * (n * .96 + .04)) / 2, y = h * (w < h ? .46 : .50) - z / 2; return { z, k: .96, x, y, dy: [-.04, .05, -.02, .06], hx: x + z * Math.min(.96, n - .3), hy: Math.max(h * .16, y + z * .10), R: cl(z * .062, 10, 24) }
      },
      write(s) { o.text = s; o.type(); n = 0 },
      size() { w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; d = dens(w, h, innerWidth < 760 ? .9e6 : 1.3e6) * q; F.size(w, h, d); o.type(); bx = hx; by = hy; vx = vy = 0; n = 0 },
      press() { F.burst(9); vx += (Math.random() - .5) * 260; vy += 160; n = 0 }, move(x, y) { px = x == null ? null : x * w; py = y == null ? null : y * h },
      draw(dt, raw = dt) {
        if (t < 0) return false; if (calm && ++n > 90) return false; t += dt;
        if (raw > .024) { if (++slow > 50 && q > .55) { q *= .84; slow = 0; o.size() } } else slow = Math.max(0, slow - 1);
        const gx = px == null ? hx : hx + cl(px - hx, -w * .16, w * .16) * .5, gy = py == null ? hy : hy + cl(py - hy, -h * .10, h * .16) * .4;
        vx += ((gx - bx) * 70 - vx * 7.5) * dt; vy += ((gy - by) * 90 - vy * 9) * dt; bx += vx * dt; by += vy * dt;
        S.x = bx + (calm ? 0 : Math.sin(t * .9) * 1.4); S.y = by; S.cx = S.x; S.cy = S.y; S.ax = hx + S.R * .5; S.ay = -60; S.bx = mix(S.ax, S.cx, .7) - vx * .03; S.by = mix(S.ay, S.cy, .5);
        S.fire = ss((t - .05) / .8); S.lit = ss((t - .1) / 1.3); S.quiet = t > .7; S.phase = calm ? 1.4 : mix(.4, 2, ss(t / 2.2)) - (t > 6 ? .55 * (.5 - .5 * Math.cos((t - 6) * .45)) : 0); S.H = cl(w * .05, 14, 26); S.hl = S.H * 2.1; S.amb = .06; F.frame(dt); return true
      }
    }; return o
  };
  window.Moji = { re: Bane_, n: Tofu_, to: Hi_ }
})();

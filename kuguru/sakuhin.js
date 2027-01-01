/* くぐる — 部屋に浮かぶ作品5つ。前に作った描き手（mono/）で、その場で描く */
window.Sakuhin = function (N) {
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = x => (x = cl(x), x * x * (3 - 2 * x)), gl = N.gl;
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  // 描いた絵を、布の部屋の側へ渡す
  const send = o => { if (!o.tex) { o.tex = N.tex(o.cv, { pre: true }); o.w0 = o.cv.width; return } N.put(o.tex, o.cv, true); gl.generateMipmap(gl.TEXTURE_2D) };
  const A = {};
  // 重い準備は、先に裏で始めておく
  const moto = {}, dry = {}; for (const [k, f] of [['nobi', Bane], ['kado', Tofu], ['potori', Fire]]) { moto[k] = document.createElement('canvas'); try { dry[k] = f(moto[k], true) } catch (e) { console.warn(e) } }
  A.jun = () => ['nobi', 'kado', 'potori'].filter(k => dry[k] && dry[k]());

  /* のび：赤いばね。着くたびに、つぶれて、のびて、戻る */
  A.nobi = (() => {
    const o = { w: 1.55, h: 1.95 }; let B, sp, ball, y = 0, v = 0, T = 0;
    return Object.assign(o, {
      init(q) {
        o.cv = moto.nobi; B = Bane(o.cv); if (!B) return; const { N: n } = Kata, S = B.S, th = new Float32Array(n).fill(Math.PI / 2);
        S.ground = [1, .62, .70]; S.shade = [.84, .30, .42]; sp = { th, L: 3.4, x: 0, y: .3, R: 1.0, r: .175, turns: 6.25, col: [.93, .045, .10] }; ball = { x: 0, y: 4.6, z: 0, r: .74, col: [.96, .92, .88] };
        S.springs = [sp]; S.balls = [ball]; S.fov = .20; S.tx = 0; S.ty = 2.72; S.sy = 2.7; S.span = 4.4; S.dist = 6.3 / (2 * Math.tan(.10)); S.yaw = -.35; S.pitch = .17; B.size(Math.round(620 * q), Math.round(780 * q)); o.pose(0, 8); send(o); o.on = true;
      },
      pose(e, k = 1) { // e：のび縮み
        const L = 3.35 * (1 + e); sp.L = L; sp.y = .22; sp.R = 1.0 * (1 - e * .16); sp.th.fill(Math.PI / 2); const lean = Math.sin(T * 1.3) * .05 + e * .10; for (let i = 0; i < sp.th.length; i++) sp.th[i] = Math.PI / 2 - lean * (i / sp.th.length) * 1.7;
        B.line(sp); ball.x = sp.head[0]; ball.y = sp.head[1] + .175 + ball.r * .93; for (let i = 0; i < k; i++) B.frame(i > 0);
      },
      kick(a) { v += a },
      live(dt) { if (!o.on) return; T += dt; const s = Math.min(dt, .034) / 2; for (let i = 0; i < 2; i++) { v += (-y * 92 - v * 2.6) * s; y += v * s } o.pose(y + Math.sin(T * 1.9) * .022); send(o) }
    });
  })();

  /* かど：角の立った豆腐。店名に、しょうゆが流れこむ */
  A.kado = (() => {
    const o = { w: 2.18, h: 1.66 }; let F, T = 0, fill = 0;
    return Object.assign(o, {
      async init(q) {
        o.cv = moto.kado; F = Tofu(o.cv); if (!F) return; const S = F.S; await document.fonts.load('200px "Dela Gothic One"', 'かど').catch(() => 0);
        F.glyph((x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = h * .66 + 'px "Dela Gothic One"'; x.fillText('かど', w * .5, h * .735) });
        Object.assign(S, { wet: .8, glyph: 1, fill: 1, yaw: .40, pitch: .62, dist: 60, fov: 16.4, tx: 0, ty: 1.9, tz: 0, ground: [.30, .55, .66] }); fill = 1; F.size(Math.round(1000 * q), Math.round(1000 * 1.66 / 2.18 * q)); for (let i = 0; i < 6; i++) F.frame(); send(o); o.on = true;
      },
      kick() { fill = 0 },
      live(dt) { if (!o.on) return; T += dt; fill = Math.min(1, fill + dt * .42); const S = F.S; S.fill = ss(fill); S.yaw = .40 + Math.sin(T * .42) * .30; S.pitch = .62 + Math.sin(T * .31 + 1) * .07; F.frame(); send(o) }
    });
  })();

  /* ぽとり：線香花火。火の光が布に当たる */
  A.potori = (() => {
    const o = { w: 2.3, h: 3.2, room: 3 }; let F, T = 0, H = 1060, W = 760;
    return Object.assign(o, {
      init(q) {
        o.cv = moto.potori; F = Fire(o.cv); if (!F) return; const S = F.S; W = 760; H = Math.round(W * o.h / o.w); F.size(W, H, q);
        Object.assign(S, { R: 15, x: W / 2, y: H * .60, ax: W / 2 + 6, ay: -60, bx: W / 2 - 14, by: H * .28, wall: [0, 0, 0], ink: [0, 0, 0], amb: .30, lit: 1.35, phase: 1.9, cord: 1, smoke: .5, words: [], clip: -100 });
        for (let i = 0; i < 40; i++) F.frame(1 / 60); send(o); o.on = true;
      },
      kick() { F && F.burst(16) },
      light: 0,
      live(dt) { if (!o.on) return; T += dt; const S = F.S; S.phase = 1.75 + Math.sin(T * .35) * .55; S.x = W / 2 + Math.sin(T * .9) * 5; S.bx = W / 2 - 14 + Math.sin(T * .7) * 6; F.frame(Math.min(dt, .034)); o.light = F.light; send(o) }
    });
  })();

  /* 見込：茶碗を上からのぞく（写真）　エイトカウント：革のグローブ（写真） */
  A.mikomi = { w: 1.62, h: 1.62, async init() { this.tex = N.tex(await N.load('img/chawan.webp'), { pre: true }); this.on = true }, live() { }, kick() { } };
  A.eight = { w: 1, h: 1, async init() { const i = await N.load('img/glove.webp'); this.h = 2.55; this.w = 2.55 * i.width / i.height; this.tex = N.tex(i, { pre: true }); this.on = true }, live() { }, kick() { this.v = (this.v || 0) + 1.5 } };
  return A;
};
